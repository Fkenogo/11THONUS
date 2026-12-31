/* eslint-disable @typescript-eslint/no-explicit-any -- qualification harness: untyped wire payloads */
// Q-A1 orchestrator: one lane per invocation. Usage: node orchestrator.mjs L1|L2|L3|L4 [--only C1,C5] [--reps N] [--skip-load]
import { spawn, execFileSync, type ChildProcess } from "node:child_process";
import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import {
  closePostgresPool,
  createPostgresPool,
  type PlatformPostgresPool,
} from "../../../../functions/src/infrastructure/postgres/postgresPool";
import { migrateUp } from "../../../../functions/src/infrastructure/postgres/migrationRunner";
import { recordPurchase } from "../../../../functions/src/domains/purchase/services/recordPurchaseCommand";
import { FaultProxy, type Session } from "./proxy";
import { CHECKS, runChecks } from "./integrity";
import * as W from "./world";

const QA1 = process.env.QA1!;
const lane = process.argv[2] as "L1" | "L2" | "L3" | "L4";
if (!["L1", "L2", "L3", "L4"].includes(lane)) throw new Error("lane L1..L4 required");
const flag = (n: string) => {
  const i = process.argv.indexOf(n);
  return i < 0 ? null : (process.argv[i + 1] ?? "");
};
const plan = JSON.parse(readFileSync(path.join(QA1, "config/plan.json"), "utf8"));
const REPS = Number(flag("--reps") ?? plan.concurrencyRepetitions);
const FREPS = Number(flag("--reps") ?? plan.faultRepetitionsPerPoint);
const only = flag("--only")?.split(",") ?? null;
const worker = lane === "L3" || lane === "L4";
const pooled = lane === "L2" || lane === "L4";
const serverPort = pooled ? 55432 : 55431;
const dbName = `qa1_cases_${lane.toLowerCase()}`;
const directUrl = `postgres://postgres:postgres@127.0.0.1:55431/${dbName}`;
const laneUrl = `postgres://postgres:postgres@127.0.0.1:${serverPort}/${dbName}`;
const proxyUrl = `postgres://postgres:postgres@127.0.0.1:55437/${dbName}`;
const outDir = path.join(
  QA1,
  "evidence",
  lane + (flag("--reps") ? "-smoke" : process.argv.includes("--diagnose") ? "-diagnosis" : ""),
);
mkdirSync(outDir, { recursive: true });
const log = (o: unknown) =>
  appendFileSync(path.join(outDir, "runs.jsonl"), JSON.stringify(o) + "\n");
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

if (process.env.PLATFORM_ENV !== "test" || !/^qa1_/.test(dbName))
  throw new Error("guard: not a Q-A1 test target");
if (!process.env.FIRESTORE_EMULATOR_HOST?.includes("55433"))
  throw new Error("guard: not the Q-A1 emulator");

let admin: PlatformPostgresPool; // harness-only direct connection: fixtures, checks, fault controls
const q = async (sql: string, params: unknown[] = []) =>
  (await admin.query(sql, params)).rows as any[];
const n = async (sql: string, params: unknown[] = []) => Number((await q(sql, params))[0]?.n ?? 0);

// ---------------------------------------------------------------- executor
let child: ChildProcess | null = null;
let childLog = "";
let executorStarts = 0;
const executorCrashes: string[] = [];
let crashContext = "";
let starting: Promise<void> | null = null;
function ensureExecutor() {
  if (child && !starting) return Promise.resolve();
  starting ??= startExecutor().finally(() => {
    starting = null;
  });
  return starting;
}
async function startExecutor() {
  childLog = "";
  const [bin, args] = worker
    ? [
        `${process.env.NODE22_BIN}/node`,
        [
          path.join(QA1, "harness/executor/workerd-host.mjs"),
          path.join(QA1, ".local/build/worker.mjs"),
        ],
      ]
    : [`${process.env.NODE20_BIN}/node`, [path.join(QA1, ".local/build/node-executor.mjs")]];
  const c = spawn(bin, args, {
    cwd: QA1,
    detached: true,
    stdio: ["ignore", "pipe", "pipe"],
    env: process.env,
  });
  child = c;
  executorStarts++;
  await new Promise<void>((resolve, reject) => {
    const t = setTimeout(() => reject(new Error("executor start timeout: " + childLog)), 30000);
    c.stdout!.on("data", (d) => {
      childLog += d;
      if (childLog.includes("ready")) {
        clearTimeout(t);
        resolve();
      }
    });
    let firstError = "";
    c.stderr!.on("data", (d) => {
      childLog = (childLog + d).slice(-20000);
      firstError ||= childLog.match(/^(?:\w*[Ee]rror|error): .*$/m)?.[0] ?? "";
    });
    c.on("exit", (code, signal) => {
      if (signal !== "SIGKILL")
        executorCrashes.push(
          `[${crashContext}] exit ${code}/${signal}: ${firstError || childLog.slice(0, 600)}`,
        );
      if (child === c) child = null;
      clearTimeout(t);
      reject(new Error(`executor exited ${code} ${childLog}`));
    });
  });
}
async function killExecutor() {
  const c = child;
  if (!c) return { killed: false, pid: null };
  const gone = new Promise<void>((r) => c.once("exit", () => r()));
  try {
    process.kill(-c.pid!, "SIGKILL");
  } catch {
    /* already gone */
  }
  await gone;
  return { killed: c.signalCode === "SIGKILL", pid: c.pid };
}
type Reply = { ok: true; result: any } | { ok: false; error: { code: string; message: string } };
async function call(op: string, args: unknown, dbUrl = laneUrl): Promise<Reply> {
  await ensureExecutor();
  try {
    const res = await fetch("http://127.0.0.1:55438/", {
      method: "POST",
      body: JSON.stringify({ op, args, dbUrl }),
      signal: AbortSignal.timeout(60000),
    });
    return (await res.json()) as Reply;
  } catch (e: any) {
    return {
      ok: false,
      error: { code: "QA1_TRANSPORT", message: String(e?.cause?.code ?? e?.message) },
    };
  }
}

// ---------------------------------------------------------------- helpers
async function must(op: string, args: unknown) {
  const r = await call(op, args);
  if (!r.ok) throw new Error(`${op} failed: ${r.error.code} ${r.error.message}`);
  return r.result;
}
/** Fixture purchase. Recorded by the unmodified command in this Node process (in every lane). */
async function fixturePurchase(w: W.World, c: W.Customer, quantity: number): Promise<string> {
  const a = W.recordArgs(w, c, quantity);
  const r = await recordPurchase(W.db, admin, {
    userId: a.userId,
    request: { ...a.request, purchaseDate: new Date(a.request.purchaseDate) },
    idempotencyKey: a.key,
    correlationId: a.corr,
  });
  return r.purchase.id;
}
async function reconcileToZero(businessId?: string) {
  const reports: any[] = [];
  for (let attempt = 1; attempt <= 50; attempt++) {
    const r = await must("reconcile", { businessId, corr: W.id("corr") });
    reports.push(r);
    if (r.metrics.unprojectedRewardCount === 0) return { ok: true, attempts: attempt, last: r };
  }
  return { ok: false, attempts: 50, last: reports.at(-1) };
}
const errorsOf = (rs: Reply[]) => rs.flatMap((r) => (r.ok ? [] : [r.error.code]));
// Domain refusals a losing concurrent request is meant to get. Anything else (driver, deadlock, transport) is unexpected.
const EXPECTED =
  /^PurchaseDomainError:(INVALID_STATE_TRANSITION|CONCURRENCY_CONFLICT|IDEMPOTENCY_CONFLICT|DUPLICATE_REQUEST|CONFLICT|RESOURCE_CONFLICT)$/;
function tally(h: Record<string, number>, codes: string[]) {
  for (const c of codes) h[c] = (h[c] ?? 0) + 1;
}

type CaseResult = {
  status: "PASS" | "FAIL" | "BLOCKED" | "N/A";
  reason?: string;
  [k: string]: unknown;
};
const results: Record<string, CaseResult> = {};
const connectionPeak = { serverBackends: 0, idleInTxAfterCases: 0 };
let sampling = true;
async function sampleConnections() {
  while (sampling) {
    const c = await n(
      `SELECT count(*) AS n FROM pg_stat_activity WHERE datname = $1 AND application_name <> 'qa1-harness' AND pid <> pg_backend_pid()`,
      [dbName],
    ).catch(() => 0);
    connectionPeak.serverBackends = Math.max(connectionPeak.serverBackends, c);
    await sleep(100);
  }
}
const nonLoopback = new Set<string>();
let lsofSamples = 0;
function sampleIsolation() {
  try {
    const ps = execFileSync("ps", ["-axo", "pid=,ppid="])
      .toString()
      .trim()
      .split("\n")
      .map((l) => l.trim().split(/\s+/).map(Number));
    const own = new Set<number>([process.ppid, process.pid]);
    for (let grew = true; grew;) {
      grew = false;
      for (const [pid, ppid] of ps)
        if (own.has(ppid) && !own.has(pid)) {
          own.add(pid);
          grew = true;
        }
    }
    for (const f of ["pgbouncer.pid", "pgdata/postmaster.pid"])
      own.add(Number(readFileSync(path.join(QA1, ".local", f), "utf8").split("\n")[0]));
    let out = "";
    try {
      out = execFileSync("lsof", ["-a", "-nP", "-i", "-p", [...own].join(",")]).toString();
    } catch (e: any) {
      out = e.stdout?.toString() ?? "";
    }
    lsofSamples++;
    for (const line of out.split("\n").slice(1)) {
      const addr = line.trim().split(/\s+/)[8];
      if (
        addr &&
        addr !== "*:*" &&
        !/^(127\.0\.0\.1|\[::1\])[:]\d+(->(127\.0\.0\.1|\[::1\]):\d+)?$/.test(addr)
      )
        nonLoopback.add(`${line.split(/\s+/)[0]} ${addr}`);
    }
  } catch {
    /* sampling is best effort; count records coverage */
  }
}

async function runCase(name: string, fn: () => Promise<CaseResult>) {
  const key = name.split(":")[0];
  if (only && !only.includes(key === "C6" ? "C5" : key)) return;
  if (process.argv.includes("--diagnose") && !name.startsWith("LOAD:")) return;
  const t = Date.now();
  let r: CaseResult;
  try {
    r = await fn();
  } catch (e: any) {
    r = {
      status: "BLOCKED",
      reason: "harness could not complete the case: " + String(e?.stack ?? e).slice(0, 800),
    };
  }
  const integrity = await runChecks(q);
  const broken = Object.entries(integrity)
    .filter(([, v]) => v.violations > 0)
    .map(([k]) => k);
  await sleep(300);
  const idle = await n(
    `SELECT count(*) AS n FROM pg_stat_activity WHERE datname=$1 AND state LIKE 'idle in transaction%'`,
    [dbName],
  );
  connectionPeak.idleInTxAfterCases = Math.max(connectionPeak.idleInTxAfterCases, idle);
  if (broken.length)
    r = { ...r, status: "FAIL", reason: `integrity violation: ${broken.join(", ")}` };
  if (idle > 0 && r.status === "PASS")
    r = { ...r, status: "FAIL", reason: "idle-in-transaction connections remained" };
  results[name] = {
    ...r,
    integrity,
    idleInTransaction: idle,
    seconds: Math.round((Date.now() - t) / 1000),
  };
  console.log(name, results[name].status, r.reason ?? "", `${results[name].seconds}s`);
  save();
}
function save(extra: object = {}) {
  writeFileSync(
    path.join(outDir, "results.json"),
    JSON.stringify(
      {
        lane,
        reps: REPS,
        faultReps: FREPS,
        results,
        connectionPeak,
        executorStarts,
        executorCrashes: [...new Set(executorCrashes.map((c) => c.replace(/ rep \d+/, "")))].slice(
          0,
          20,
        ),
        executorCrashCount: executorCrashes.length,
        isolation: { lsofSamples, nonLoopback: [...nonLoopback] },
        ...extra,
      },
      null,
      2,
    ),
  );
}
const verdict = (failures: string[], positive: boolean, extra: object): CaseResult =>
  failures.length
    ? {
        status: "FAIL",
        reason: failures.slice(0, 3).join(" | "),
        failureCount: failures.length,
        ...extra,
      }
    : positive
      ? { status: "PASS", ...extra }
      : { status: "BLOCKED", reason: "positive precondition not met", ...extra };
const blocked = (reason: string): CaseResult => ({ status: "BLOCKED", reason });
const RECORD_BLOCKED =
  "firebase-admin Firestore cannot run in workerd (dynamic code generation), so this command cannot execute there";

// ---------------------------------------------------------------- C1..C4
async function c1(): Promise<CaseResult> {
  if (worker) return blocked(RECORD_BLOCKED);
  const w = await W.seedWorld(admin, 0);
  const failures: string[] = [],
    errors: Record<string, number> = {};
  let effects = 0;
  for (let rep = 0; rep < REPS; rep++) {
    const c = await W.seedCustomer();
    const same = W.recordArgs(w, c, 2);
    const distinct = Array.from({ length: 5 }, () => W.recordArgs(w, c, 2));
    const rs = await Promise.all([
      ...Array.from({ length: 5 }, () => call("record", same)),
      ...distinct.map((a) => call("record", a)),
    ]);
    tally(errors, errorsOf(rs));
    const replay = await must("record", same);
    const ids = new Set(rs.slice(0, 5).flatMap((r) => (r.ok ? [r.result.purchaseId] : [])));
    const rows = await n(
      `SELECT count(*) AS n FROM purchase_records WHERE customer_identity_id=$1`,
      [c.customerId],
    );
    effects += rows;
    if (rows !== 6) failures.push(`rep ${rep}: ${rows} purchases for 6 logical requests`);
    if (ids.size > 1 || (ids.size === 1 && !ids.has(replay.purchaseId)))
      failures.push(`rep ${rep}: same key returned different outcomes`);
    if (rs.slice(5).some((r) => !r.ok))
      failures.push(`rep ${rep}: distinct request failed: ${errorsOf(rs.slice(5))}`);
    log({ case: "C1", rep, rows, errors: errorsOf(rs) });
  }
  return verdict(failures, effects > 0, { purchases: effects, errorCodes: errors });
}

async function c2(): Promise<CaseResult> {
  const w = await W.seedWorld(admin, 100000);
  const failures: string[] = [],
    errors: Record<string, number> = {};
  let verified = 0;
  for (let rep = 0; rep < REPS; rep++) {
    const c = await W.seedCustomer();
    const p1 = await fixturePurchase(w, c, 6),
      p2 = await fixturePurchase(w, c, 6);
    const a = W.verifyArgs(c, p1);
    const rs = await Promise.all([
      call("verify", a),
      call("verify", a),
      call("verify", W.verifyArgs(c, p1)),
      call("verify", W.verifyArgs(c, p2)),
    ]);
    tally(errors, errorsOf(rs));
    const s = (
      await q(
        `SELECT (SELECT count(*) FROM verified_units WHERE customer_identity_id=$1)::int AS units,
      (SELECT coalesce(sum(quantity),0) FROM verified_units WHERE customer_identity_id=$1)::int AS qty,
      (SELECT count(*) FROM loyalty_cycles WHERE customer_identity_id=$1 AND state IN ('active','reward_available'))::int AS current,
      (SELECT count(*) FROM rewards WHERE customer_identity_id=$1)::int AS rewards,
      (SELECT coalesce(sum(allocated_quantity),0) FROM verified_unit_allocations WHERE customer_identity_id=$1 AND state='pending')::int AS pending`,
        [c.customerId],
      )
    )[0];
    verified += s.units;
    if (s.units !== 2 || s.qty !== 12 || s.current !== 1 || s.rewards !== 1 || s.pending !== 2)
      failures.push(`rep ${rep}: ${JSON.stringify(s)}`);
    const unexpected = errorsOf(rs).filter((e) => !EXPECTED.test(e));
    if (unexpected.length) failures.push(`rep ${rep}: unexpected errors ${unexpected}`);
    log({ case: "C2", rep, ...s, errors: errorsOf(rs) });
  }
  const rec = await reconcileToZero(w.businessId);
  if (!rec.ok) failures.push("reconciliation backlog did not reach zero");
  return verdict(failures, verified > 0, {
    verifiedUnitRows: verified,
    errorCodes: errors,
    reconciliation: rec,
  });
}

async function c3(): Promise<CaseResult> {
  if (worker) return blocked("redemption requires Firestore authorisation; " + RECORD_BLOCKED);
  const w = await W.seedWorld(admin, 100000);
  const failures: string[] = [],
    errors: Record<string, number> = {};
  let redeemed = 0,
    claimsAdded = 0;
  for (let rep = 0; rep < REPS; rep++) {
    const c = await W.seedCustomer();
    const p1 = await fixturePurchase(w, c, 10);
    await must("verify", W.verifyArgs(c, p1));
    const reward = (
      await q(`SELECT id FROM rewards WHERE customer_identity_id=$1`, [c.customerId])
    )[0];
    const before = await reconcileToZero(w.businessId);
    const claims0 = await n(
      `SELECT count(*) AS n FROM commercial_consumption_claims WHERE business_id=$1`,
      [w.businessId],
    );
    const p2 = await fixturePurchase(w, c, 3);
    const a = W.redeemArgs(w, reward.id);
    const rs = await Promise.all([
      call("redeem", a),
      call("redeem", a),
      call("redeem", W.redeemArgs(w, reward.id)),
      call("verify", W.verifyArgs(c, p2)),
    ]);
    tally(errors, errorsOf(rs));
    const s = (
      await q(
        `SELECT (SELECT count(*) FROM redemptions WHERE customer_identity_id=$1)::int AS redemptions,
      (SELECT coalesce(sum(quantity),0) FROM verified_units WHERE customer_identity_id=$1)::int AS qty,
      (SELECT coalesce(sum(allocated_quantity),0) FROM verified_unit_allocations WHERE customer_identity_id=$1)::int AS positioned,
      (SELECT count(*) FROM rewards WHERE customer_identity_id=$1)::int AS rewards`,
        [c.customerId],
      )
    )[0];
    const after = await reconcileToZero(w.businessId);
    const claims1 = await n(
      `SELECT count(*) AS n FROM commercial_consumption_claims WHERE business_id=$1`,
      [w.businessId],
    );
    claimsAdded += claims1 - claims0;
    redeemed += s.redemptions;
    if (s.redemptions !== 1 || s.qty !== 13 || s.positioned !== 13 || s.rewards !== 1)
      failures.push(`rep ${rep}: ${JSON.stringify(s)}`);
    if (claims1 !== claims0)
      failures.push(`rep ${rep}: redemption added ${claims1 - claims0} claim(s)`);
    if (!before.ok || !after.ok) failures.push(`rep ${rep}: reconciliation backlog`);
    const unexpected = errorsOf(rs).filter((e) => !EXPECTED.test(e));
    if (unexpected.length) failures.push(`rep ${rep}: unexpected errors ${unexpected}`);
    log({ case: "C3", rep, ...s, claims0, claims1, errors: errorsOf(rs) });
  }
  const charges = await n(
    `SELECT coalesce(sum(unit_count),0) AS n FROM commercial_consumption_events WHERE business_id=$1`,
    [w.businessId],
  );
  return verdict(failures, redeemed > 0 && charges > 0, {
    redemptions: redeemed,
    chargedUnits: charges,
    claimsAddedByRedemption: claimsAdded,
    errorCodes: errors,
  });
}

async function c4(): Promise<CaseResult> {
  const release = worker ? "processHeldCore" : "processHeld";
  const failures: string[] = [],
    errors: Record<string, number> = {};
  let holds = 0,
    releases = 0,
    admissions = 0;
  for (let rep = 0; rep < REPS; rep++) {
    const w = await W.seedWorld(admin, 2);
    const items = [] as { c: W.Customer; p: string }[];
    for (let i = 0; i < 5; i++) {
      const c = await W.seedCustomer();
      items.push({ c, p: await fixturePurchase(w, c, 10) });
    }
    const rs = await Promise.all(items.map(({ c, p }) => call("verify", W.verifyArgs(c, p))));
    tally(errors, errorsOf(rs));
    const state = async () =>
      (
        await q(
          `SELECT (SELECT count(*) FROM purchase_records WHERE business_id=$1 AND status='verified')::int AS verified,
      (SELECT count(*) FROM purchase_records WHERE business_id=$1 AND status='pending_admission')::int AS held,
      (SELECT count(*) FROM commercial_admissions WHERE business_id=$1)::int AS admissions,
      (SELECT count(*) FROM commercial_admission_blocks WHERE business_id=$1)::int AS blocks,
      (SELECT count(*) FROM commercial_admissions WHERE business_id=$1 AND decided_by='admission_processor')::int AS by_processor`,
          [w.businessId],
        )
      )[0];
    const s0 = await state();
    holds += s0.held;
    if (s0.verified !== 2 || s0.held !== 3 || s0.blocks !== 2)
      failures.push(`rep ${rep} initial: ${JSON.stringify(s0)} ${errorsOf(rs)}`);
    const releaseOnce = () =>
      Promise.all(
        [1, 2, 3].map(() => call(release, { businessId: w.businessId, corr: W.id("corr") })),
      );
    await W.addCapacity(admin, w.businessId, 2);
    const r1 = await releaseOnce();
    const s1 = await state();
    if (s1.blocks > 4 || s1.verified !== 4 || s1.held !== 1)
      failures.push(`rep ${rep} after +2: ${JSON.stringify(s1)}`);
    await W.addCapacity(admin, w.businessId, 1);
    const r2 = await releaseOnce();
    const s2 = await state();
    releases += s2.by_processor;
    admissions += s2.admissions;
    if (s2.blocks !== 5 || s2.verified !== 5 || s2.held !== 0 || s2.admissions !== 5)
      failures.push(`rep ${rep} after +1: ${JSON.stringify(s2)}`);
    tally(errors, errorsOf([...r1, ...r2]));
    const processorFailures = [...r1, ...r2].reduce((t, r) => t + (r.ok ? r.result.failed : 1), 0);
    if (processorFailures) tally(errors, Array(processorFailures).fill("PROCESSOR_ITEM_FAILURE"));
    const rec = await reconcileToZero(w.businessId);
    const charged = await n(
      `SELECT count(*) AS n FROM commercial_consumption_events WHERE business_id=$1`,
      [w.businessId],
    );
    if (!rec.ok || charged !== 5)
      failures.push(
        `rep ${rep}: charged ${charged}, backlog ${rec.last.metrics.unprojectedRewardCount}`,
      );
    log({ case: "C4", rep, s0, s1, s2, charged, errors: errorsOf([...rs, ...r1, ...r2]) });
  }
  return verdict(failures, holds > 0 && releases > 0 && admissions > 0, {
    holds,
    releases,
    admissions,
    errorCodes: errors,
    releasePath: worker
      ? "reevaluatePendingAdmissions (processor core only; Firestore-backed wiring cannot run in workerd)"
      : "processBusinessHeldPurchases via createHeldPurchaseProcessorDeps",
  });
}

// ---------------------------------------------------------------- C7 concurrent/repeated
async function c7(): Promise<CaseResult> {
  const failures: string[] = [],
    errors: Record<string, number> = {};
  let charges = 0;
  for (let rep = 0; rep < REPS; rep++) {
    const w = await W.seedWorld(admin, 100);
    for (let i = 0; i < 4; i++) {
      const c = await W.seedCustomer();
      await must("verify", W.verifyArgs(c, await fixturePurchase(w, c, 10)));
    }
    const rs = await Promise.all(
      [1, 2, 3, 4].map(() => call("reconcile", { businessId: w.businessId, corr: W.id("corr") })),
    );
    tally(errors, errorsOf(rs));
    const rec = await reconcileToZero(w.businessId);
    const again = await must("reconcile", { businessId: w.businessId, corr: W.id("corr") });
    const s = (
      await q(
        `SELECT (SELECT count(*) FROM rewards WHERE business_id=$1)::int AS rewards,
      (SELECT count(*) FROM commercial_consumption_claims WHERE business_id=$1)::int AS claims,
      (SELECT coalesce(sum(unit_count),0) FROM commercial_consumption_events WHERE business_id=$1)::int AS units,
      (SELECT count(*) FROM commercial_projection_failures WHERE business_id=$1)::int AS failures`,
        [w.businessId],
      )
    )[0];
    charges += s.units;
    if (
      s.rewards !== 4 ||
      s.claims !== 4 ||
      s.units !== 4 ||
      s.failures !== 0 ||
      again.projected !== 0 ||
      !rec.ok
    )
      failures.push(`rep ${rep}: ${JSON.stringify(s)} errors ${errorsOf(rs)}`);
    log({
      case: "C7",
      rep,
      ...s,
      attempts: rec.attempts,
      parallel: rs.map((r) =>
        r.ok
          ? {
              projected: r.result.projected,
              already: r.result.alreadyProjected,
              failed: r.result.failed,
            }
          : r.error.code,
      ),
    });
  }
  return verdict(failures, charges > 0, { chargedUnits: charges, errorCodes: errors });
}

// ---------------------------------------------------------------- C5 / C6 / C7 interrupted
type Fault = "kill" | "terminate" | "drop" | "lostAck";
type Point = "before" | "around";
type Subject = "record" | "verify" | "redeem" | "reconcile";
type Prepared = {
  op: Subject;
  args: any;
  state: () => Promise<"applied" | "absent" | string>;
  checkReplay: (result: any) => Promise<string | null>;
};

async function prepare(subject: Subject, w: W.World): Promise<Prepared> {
  const c = await W.seedCustomer();
  if (subject === "record") {
    const args = W.recordArgs(w, c, 2);
    return {
      op: "record",
      args,
      state: async () => {
        const s = (
          await q(
            `SELECT (SELECT count(*) FROM purchase_records WHERE customer_identity_id=$1)::int AS p,
          (SELECT count(*) FROM idempotency_keys WHERE idempotency_key=$2)::int AS k,
          (SELECT count(*) FROM purchase_outbox o JOIN purchase_records r ON o.aggregate_id::text=r.id::text WHERE r.customer_identity_id=$1)::int AS o`,
            [c.customerId, args.key],
          )
        )[0];
        return s.p === 1 && s.k === 1 && s.o === 1
          ? "applied"
          : s.p + s.k + s.o === 0
            ? "absent"
            : `partial ${JSON.stringify(s)}`;
      },
      checkReplay: async (r) =>
        (
          await q(`SELECT id FROM purchase_records WHERE customer_identity_id=$1`, [c.customerId])
        )[0]?.id === r.purchaseId
          ? null
          : "replay returned a different purchase",
    };
  }
  if (subject === "verify") {
    const p = await fixturePurchase(w, c, 10);
    const args = W.verifyArgs(c, p);
    return {
      op: "verify",
      args,
      state: async () => {
        const s = (
          await q(
            `SELECT (SELECT status FROM purchase_records WHERE id=$1) AS status,
          (SELECT count(*) FROM verified_units WHERE purchase_record_id=$1)::int AS u,
          (SELECT count(*) FROM rewards WHERE customer_identity_id=$2)::int AS r,
          (SELECT count(*) FROM commercial_admissions WHERE purchase_record_id=$1)::int AS a,
          (SELECT count(*) FROM idempotency_keys WHERE idempotency_key=$3)::int AS k`,
            [p, c.customerId, args.key],
          )
        )[0];
        if (s.status === "verified" && s.u === 1 && s.r === 1 && s.a === 1 && s.k === 1)
          return "applied";
        return s.status === "waiting_for_customer" && s.u + s.r + s.a + s.k === 0
          ? "absent"
          : `partial ${JSON.stringify(s)}`;
      },
      checkReplay: async (r) =>
        (await q(`SELECT id FROM verified_units WHERE purchase_record_id=$1`, [p]))[0]?.id ===
        r.verifiedUnitId
          ? null
          : "replay returned a different unit",
    };
  }
  const p = await fixturePurchase(w, c, 10);
  await must("verify", W.verifyArgs(c, p));
  const reward = (
    await q(`SELECT id FROM rewards WHERE customer_identity_id=$1`, [c.customerId])
  )[0].id;
  if (subject === "redeem") {
    const args = W.redeemArgs(w, reward);
    return {
      op: "redeem",
      args,
      state: async () => {
        const s = (
          await q(
            `SELECT (SELECT state FROM rewards WHERE id=$1) AS state,
          (SELECT count(*) FROM redemptions WHERE reward_id=$1)::int AS d,
          (SELECT count(*) FROM idempotency_keys WHERE idempotency_key=$2)::int AS k,
          (SELECT count(*) FROM loyalty_cycles WHERE customer_identity_id=$3)::int AS cycles`,
            [reward, args.key, c.customerId],
          )
        )[0];
        if (s.state === "redeemed" && s.d === 1 && s.k === 1 && s.cycles === 2) return "applied";
        return s.state === "available" && s.d === 0 && s.k === 0 && s.cycles === 1
          ? "absent"
          : `partial ${JSON.stringify(s)}`;
      },
      checkReplay: async (r) =>
        (await q(`SELECT id FROM redemptions WHERE reward_id=$1`, [reward]))[0]?.id ===
        r.redemptionId
          ? null
          : "replay returned a different redemption",
    };
  }
  // reconcile: exactly this one reward is unprojected (world is drained first).
  return {
    op: "reconcile",
    args: { businessId: w.businessId, corr: W.id("corr") },
    state: async () => {
      const s = (
        await q(
          `SELECT (SELECT count(*) FROM commercial_consumption_claims WHERE source_reward_id=$1)::int AS k,
        (SELECT count(*) FROM commercial_consumption_events e JOIN commercial_consumption_claims k ON k.id=e.claim_id WHERE k.source_reward_id=$1)::int AS e`,
          [reward],
        )
      )[0];
      return s.k === 1 && s.e === 1
        ? "applied"
        : s.k + s.e === 0
          ? "absent"
          : `partial ${JSON.stringify(s)}`;
    },
    checkReplay: async (r) =>
      r.metrics.unprojectedRewardCount === 0 ? null : "backlog after re-run",
  };
}

const GATE = 7311;
async function installGate() {
  await q(
    `CREATE OR REPLACE FUNCTION qa1_commit_gate() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN PERFORM pg_advisory_xact_lock(${GATE}); RETURN NULL; END $$`,
  );
  for (const t of ["idempotency_keys", "commercial_consumption_events"]) {
    await q(`DROP TRIGGER IF EXISTS qa1_commit_gate ON ${t}`);
    await q(
      `CREATE CONSTRAINT TRIGGER qa1_commit_gate AFTER INSERT ON ${t} DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION qa1_commit_gate()`,
    );
  }
}
async function removeGate() {
  for (const t of ["idempotency_keys", "commercial_consumption_events"])
    await q(`DROP TRIGGER IF EXISTS qa1_commit_gate ON ${t}`);
  await q(`DROP FUNCTION IF EXISTS qa1_commit_gate()`);
}
async function waitFor<T>(fn: () => Promise<T | null>, ms = 8000): Promise<T | null> {
  const end = Date.now() + ms;
  for (;;) {
    const v = await fn();
    if (v !== null) return v;
    if (Date.now() > end) return null;
    await sleep(10);
  }
}
const orphanFree = () =>
  waitFor(async () => {
    const busy = await n(
      `SELECT count(*) AS n FROM pg_stat_activity WHERE datname=$1 AND application_name <> 'qa1-harness' AND state <> 'idle'`,
      [dbName],
    );
    const locks = await n(
      `SELECT count(*) AS n FROM pg_locks l JOIN pg_database d ON d.oid=l.database WHERE d.datname=$1 AND l.locktype='advisory'`,
      [dbName],
    );
    return busy === 0 && locks === 0 ? true : null;
  });

async function faultSeries(fault: Fault, point: Point, subjects: Subject[]) {
  const proxy = new FaultProxy(serverPort);
  await proxy.listen();
  const gate = await admin.connect();
  const crashes0 = executorCrashes.length;
  const out = {
    executorCrashes: 0,
    runs: 0,
    fired: 0,
    applied: 0,
    absent: 0,
    lockFree: 0,
    retriedOnce: 0,
    bySubject: {} as Record<string, number>,
    c5Failures: [] as string[],
    c6Failures: [] as string[],
    errors: {} as Record<string, number>,
    notFired: [] as string[],
  };
  const w = await W.seedWorld(admin, 100000);
  await reconcileToZero();
  try {
    for (let rep = 0; rep < FREPS; rep++) {
      const subject = subjects[rep % subjects.length];
      const prepared = await prepare(subject, w);
      out.runs++;
      crashContext = `${fault}-${point} ${subject} rep ${rep}`;
      out.bySubject[subject] = (out.bySubject[subject] ?? 0) + 1;
      let session: Session | null = null;
      const reached = new Promise<Session>((resolve) => {
        const mode = point === "before" ? "hold" : fault === "lostAck" ? "dropAck" : "observe";
        proxy.arm({ mode, reached: resolve });
      });
      const inServer = point === "around" && fault !== "lostAck";
      if (inServer) await gate.query(`SELECT pg_advisory_lock(${GATE})`);
      const pending = call(prepared.op, prepared.args, proxyUrl);
      session = await Promise.race([reached, sleep(15000).then(() => null)]);
      let evidence: any = null;
      if (session) {
        if (point === "before") {
          // COMMIT is held at the proxy: the backend must be sitting in an open transaction.
          evidence = await waitFor(
            async () =>
              (
                await q(
                  `SELECT pid, state, left(query,60) AS last_query FROM pg_stat_activity WHERE datname=$1 AND application_name <> 'qa1-harness' AND state='idle in transaction'`,
                  [dbName],
                )
              )[0] ?? null,
            3000,
          );
        } else if (inServer) {
          evidence = await waitFor(
            async () =>
              (
                await q(
                  `SELECT pid, state, query, wait_event_type, wait_event FROM pg_stat_activity WHERE datname=$1 AND query='COMMIT' AND wait_event='advisory'`,
                  [dbName],
                )
              )[0] ?? null,
          );
        } else {
          evidence = session.serverSaid.includes("CommandComplete COMMIT")
            ? { server: "CommandComplete COMMIT", ackForwarded: false }
            : null;
        }
      }
      let actionConfirmed = false;
      if (evidence) {
        if (fault === "kill") actionConfirmed = (await killExecutor()).killed;
        else if (fault === "terminate")
          actionConfirmed =
            (await q(`SELECT pg_terminate_backend($1, 5000) AS t`, [evidence.pid]))[0].t === true;
        else if (fault === "drop") {
          session!.destroyBoth();
          actionConfirmed = true;
        } else actionConfirmed = true;
        if (point === "before" && fault === "kill") session!.destroyUpstream();
        if (point === "before" && fault === "terminate") session!.forwardHeld();
      }
      proxy.arm(null);
      if (inServer) await gate.query(`SELECT pg_advisory_unlock(${GATE})`);
      const first = await pending;
      if (!evidence || !actionConfirmed) {
        out.notFired.push(
          `rep ${rep} ${subject}: reached=${!!session} evidence=${JSON.stringify(evidence)}`,
        );
        await killExecutor();
        continue;
      }
      out.fired++;
      // Reconciliation catches per-candidate errors and returns a report: the fault is signalled by metrics, not a rejection.
      const reportedFailed = subject === "reconcile" && first.ok && first.result.failed > 0;
      if (reportedFailed) tally(out.errors, ["REPORTED_FAILED_IN_RECONCILE_REPORT"]);
      if (first.ok && fault !== "drop" && !reportedFailed)
        out.c5Failures.push(`rep ${rep}: caller received success despite ${fault}`);
      if (!first.ok) tally(out.errors, [first.error.code]);
      const free = await orphanFree();
      if (free) out.lockFree++;
      else out.c5Failures.push(`rep ${rep} ${subject}: orphaned lock or busy backend`);
      const state = await prepared.state();
      if (state === "applied") out.applied++;
      else if (state === "absent") out.absent++;
      else out.c5Failures.push(`rep ${rep} ${subject}: non-atomic ${state}`);
      if (point === "before" && state !== "absent")
        out.c5Failures.push(
          `rep ${rep} ${subject}: effect present although COMMIT never reached the server`,
        );
      if (fault === "lostAck" && state !== "applied")
        out.c5Failures.push(`rep ${rep} ${subject}: server acknowledged COMMIT but effect missing`);
      // C6: same key, same executor where it survived (connection recovery), through the passthrough proxy.
      let retry = await call(prepared.op, prepared.args, proxyUrl);
      let retries = 1;
      while (!retry.ok && retries < 4) {
        tally(out.errors, ["RETRY_" + retry.error.code]);
        await sleep(100);
        retry = await call(prepared.op, prepared.args, proxyUrl);
        retries++;
      }
      if (retries === 1) out.retriedOnce++;
      if (!retry.ok)
        out.c6Failures.push(
          `rep ${rep} ${subject}: retry failed ${retry.error.code} ${retry.error.message}`,
        );
      else {
        const after = await prepared.state();
        const mismatch =
          after === "applied"
            ? await prepared.checkReplay(retry.result)
            : `state after retry ${after}`;
        if (mismatch) out.c6Failures.push(`rep ${rep} ${subject}: ${mismatch}`);
      }
      log({
        fault,
        point,
        rep,
        subject,
        fired: true,
        evidence,
        first: first.ok ? "ok" : first.error,
        stateAfterFault: state,
        retries,
      });
      if (subject !== "reconcile" && (subject === "verify" || subject === "redeem"))
        await reconcileToZero(w.businessId);
      else if (subject === "record") {
        /* nothing to project */
      }
    }
  } finally {
    gate.release();
    await killExecutor();
    await proxy.close();
  }
  out.executorCrashes = executorCrashes.length - crashes0;
  crashContext = "";
  return out;
}

async function faults(label: "C5C6" | "C7i") {
  if (only && !only.includes(label === "C5C6" ? "C5" : "C7")) return;
  const points: [Fault, Point][] = [
    ["kill", "before"],
    ["kill", "around"],
    ["terminate", "before"],
    ["terminate", "around"],
    ["lostAck", "around"],
  ];
  if (pooled) points.push(["drop", "before"], ["drop", "around"]);
  await installGate();
  const subjects: Subject[] =
    label === "C7i" ? ["reconcile"] : worker ? ["verify"] : ["record", "verify", "redeem"];
  for (const [fault, point] of points) {
    const tag = `${fault}-${point}`;
    let series: Awaited<ReturnType<typeof faultSeries>> | null = null;
    const wrap = (failures: "c5Failures" | "c6Failures") => async (): Promise<CaseResult> => {
      series ??= await faultSeries(fault, point, subjects);
      const s = series;
      const extra = {
        runs: s.runs,
        fired: s.fired,
        appliedAfterFault: s.applied,
        absentAfterFault: s.absent,
        lockFree: s.lockFree,
        firstRetrySucceeded: s.retriedOnce,
        operations: s.bySubject,
        errorCodes: s.errors,
        executorProcessCrashes: s.executorCrashes,
      };
      if (label === "C5C6" && failures === "c5Failures" && s.executorCrashes > 0)
        return {
          status: "FAIL",
          reason: `connection not recovered in process: the engine process terminated on an unhandled pg client error in ${s.executorCrashes}/${s.runs} runs (outcomes atomic and lock-free; non-atomic/lock failures: ${s.c5Failures.length})`,
          ...extra,
          atomicityOrLockFailures: s.c5Failures.length,
        };
      if (s[failures].length)
        return {
          status: "FAIL",
          reason: s[failures].slice(0, 3).join(" | "),
          failureCount: s[failures].length,
          ...extra,
        };
      if (s.fired !== s.runs || s.runs === 0)
        return {
          status: "BLOCKED",
          reason: `fault not proven on ${s.runs - s.fired}/${s.runs} runs: ${s.notFired.slice(0, 2).join(" | ")}`,
          ...extra,
        };
      return {
        status: "PASS",
        ...(worker && label === "C5C6"
          ? { scope: "verify operation only; record and redeem BLOCKED in workerd" }
          : {}),
        ...extra,
      };
    };
    if (label === "C5C6") {
      await runCase(`C5:${tag}`, wrap("c5Failures"));
      await runCase(`C6:${tag}`, wrap("c6Failures"));
    } else {
      await runCase(`C7:interrupted:${tag}`, async () => {
        const a = await wrap("c5Failures")();
        const b = await wrap("c6Failures")();
        const failures = await n(`SELECT count(*) AS n FROM commercial_projection_failures`);
        if (a.status !== "PASS") return { ...a, projectionFailureRows: failures };
        return { ...b, projectionFailureRows: failures };
      });
    }
  }
  await removeGate();
}

// ---------------------------------------------------------------- integrity checks must be able to fail
async function proveChecksFail(): Promise<CaseResult> {
  const copy = `qa1_corrupt_${lane.toLowerCase()}`;
  await q(`DROP DATABASE IF EXISTS ${copy} WITH (FORCE)`);
  await closePostgresPool(admin);
  const server = adminPool(`postgres://postgres:postgres@127.0.0.1:55431/postgres`);
  await server.query(
    `SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname='${dbName}'`,
  );
  await server.query(`CREATE DATABASE ${copy} TEMPLATE ${dbName}`);
  await closePostgresPool(server);
  admin = adminPool(directUrl);
  const bad = adminPool(`postgres://postgres:postgres@127.0.0.1:55431/${copy}`);
  const reward = `(SELECT id FROM rewards ORDER BY id LIMIT 1)`;
  const unit = `(SELECT verified_unit_id FROM verified_unit_allocations ORDER BY id LIMIT 1)`;
  const corruptions: Record<string, string> = {
    U1_verified_purchase_without_exactly_one_matching_credit: `UPDATE verified_units SET quantity = quantity + 1 WHERE id = ${unit}`,
    U2_unit_quantity_not_fully_positioned_once: `DELETE FROM verified_unit_allocations WHERE verified_unit_id = ${unit}`,
    U3_unit_without_verified_source: `UPDATE verified_units SET purchase_record_id = gen_random_uuid() WHERE id = ${unit}`,
    U4_cycle_total_differs_from_positions_or_overfilled: `UPDATE loyalty_cycles SET allocated_units = allocated_units - 1 WHERE id=(SELECT id FROM loyalty_cycles WHERE allocated_units > 0 ORDER BY id LIMIT 1)`,
    R1_reward_count_wrong_for_cycle_state: `DELETE FROM rewards WHERE id = ${reward}`,
    R2_redemption_count_wrong_for_reward: `UPDATE rewards SET state = CASE WHEN state='redeemed' THEN 'available' ELSE 'redeemed' END WHERE id = ${reward}`,
    L1_more_than_one_current_cycle: `DROP INDEX loyalty_cycles_one_current_per_customer_program; INSERT INTO loyalty_cycles (business_id,customer_identity_id,reward_program_id,opened_under_version_id,sequence_number,correlation_id) SELECT business_id,customer_identity_id,reward_program_id,opened_under_version_id,sequence_number+100,'corrupt' FROM loyalty_cycles WHERE state IN ('active','reward_available') LIMIT 1; INSERT INTO loyalty_cycles (business_id,customer_identity_id,reward_program_id,opened_under_version_id,sequence_number,correlation_id) SELECT business_id,customer_identity_id,reward_program_id,opened_under_version_id,sequence_number+200,'corrupt' FROM loyalty_cycles WHERE correlation_id='corrupt' LIMIT 1`,
    C1_completed_circle_without_exactly_one_claim_and_unit: `DELETE FROM commercial_consumption_events WHERE id=(SELECT id FROM commercial_consumption_events ORDER BY id LIMIT 1)`,
    C2_claim_without_reward_or_event: `DELETE FROM commercial_consumption_events WHERE claim_id=(SELECT id FROM commercial_consumption_claims ORDER BY id LIMIT 1)`,
    C3_account_counters_differ_from_ledger: `UPDATE commercial_accounts SET paid_reserved_units = paid_reserved_units + 1 WHERE business_id=(SELECT business_id FROM commercial_accounts ORDER BY 1 LIMIT 1)`,
    C4_balance_differs_from_grants_less_consumption: `UPDATE commercial_accounts SET paid_balance_units = paid_balance_units + 1 WHERE business_id=(SELECT business_id FROM commercial_accounts ORDER BY 1 LIMIT 1)`,
    I1_idempotency_left_processing: `UPDATE idempotency_keys SET status='processing' WHERE idempotency_key=(SELECT idempotency_key FROM idempotency_keys LIMIT 1)`,
    I2_duplicate_outbox_event: `DO $$ DECLARE r purchase_outbox; BEGIN SELECT * INTO r FROM purchase_outbox LIMIT 1; r.id := gen_random_uuid(); INSERT INTO purchase_outbox VALUES (r.*); END $$`,
    I3_verified_purchase_missing_outbox_or_record_event: `DELETE FROM purchase_outbox WHERE event_type='purchase_verified' AND aggregate_id=(SELECT aggregate_id FROM purchase_outbox WHERE event_type='purchase_verified' LIMIT 1)`,
  };
  const detected: Record<string, { before: number; after: number }> = {};
  const failures: string[] = [];
  for (const [name, sql] of Object.entries(corruptions)) {
    const c = await bad.connect();
    try {
      // DDL corruption (L1) cannot run inside a rolled-back data-only scope, so each runs in one transaction.
      await c.query("BEGIN");
      await c.query("SET LOCAL session_replication_role = replica");
      const before = (await c.query(CHECKS[name].sql)).rows.length;
      await c.query(sql);
      const after = (await c.query(CHECKS[name].sql)).rows.length;
      detected[name] = { before, after };
      if (!(after > before))
        failures.push(`${name} did not detect its corruption (${before}->${after})`);
    } catch (e: any) {
      failures.push(`${name}: corruption could not be applied: ${e.message}`);
    } finally {
      await c.query("ROLLBACK").catch(() => {});
      c.release();
    }
  }
  await closePostgresPool(bad);
  await q(`DROP DATABASE ${copy} WITH (FORCE)`);
  return verdict(failures, Object.keys(detected).length === Object.keys(CHECKS).length, {
    detected,
  });
}

// ---------------------------------------------------------------- load
function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

async function load(profile: { name: string; clients: number; rps: number }) {
  const rand = rng(plan.seed);
  const { warmupSeconds, durationSeconds } = plan.load;
  const total = profile.rps * (warmupSeconds + durationSeconds);
  const w = await W.seedWorld(admin, 1000000);
  const customers: W.Customer[] = [];
  for (let i = 0; i < plan.load.fixtureCustomers; i++) customers.push(await W.seedCustomer());
  const pick = <T>(a: T[]) => a[Math.floor(rand() * a.length)];
  // Fixtures the lane cannot create itself (workerd) or that redemption needs up front.
  const waiting: { c: W.Customer; p: string }[] = [];
  const rewards: string[] = [];
  const need = worker ? Math.ceil(total * plan.load.mixWorker.verify * 1.1) : 50;
  for (let i = 0; i < need; i++) {
    const c = pick(customers);
    waiting.push({ c, p: await fixturePurchase(w, c, 1 + Math.floor(rand() * 5)) });
  }
  if (!worker)
    for (let i = 0; i < Math.ceil(total * plan.load.mixNode.redeem * 1.2); i++) {
      const c = await W.seedCustomer();
      await must("verify", W.verifyArgs(c, await fixturePurchase(w, c, 10)));
      rewards.push(
        (await q(`SELECT id FROM rewards WHERE customer_identity_id=$1`, [c.customerId]))[0].id,
      );
    }
  const lat: number[] = [],
    errors: Record<string, number> = {};
  const messages: Record<string, number> = {};
  const ops: Record<string, number> = {};
  let inFlight = 0,
    offered = 0,
    completed = 0,
    okCount = 0,
    shed = 0;
  let lastRecord: any = null,
    lastVerify: any = null;
  const start = Date.now();
  const all: Promise<void>[] = [];
  const issue = async (measured: boolean) => {
    inFlight++;
    const x = rand();
    let op: string, args: any;
    const dup = rand() < 0.1;
    if (worker) {
      if (x < plan.load.mixWorker.reconcile) {
        op = "reconcile";
        args = { businessId: w.businessId, corr: W.id("corr") };
      } else {
        op = "verify";
        const it = waiting.pop();
        args =
          dup && lastVerify
            ? lastVerify
            : it
              ? (lastVerify = W.verifyArgs(it.c, it.p))
              : lastVerify;
      }
    } else if (x < plan.load.mixNode.record) {
      op = "record";
      args =
        dup && lastRecord
          ? lastRecord
          : (lastRecord = W.recordArgs(w, pick(customers), 1 + Math.floor(rand() * 5)));
    } else if (x < plan.load.mixNode.record + plan.load.mixNode.verify && waiting.length) {
      op = "verify";
      const it = waiting.shift()!;
      args =
        dup && lastVerify
          ? (waiting.unshift(it), lastVerify)
          : (lastVerify = W.verifyArgs(it.c, it.p));
    } else if (rewards.length) {
      op = "redeem";
      args = W.redeemArgs(w, rewards.pop()!);
    } else {
      op = "record";
      args = lastRecord = W.recordArgs(w, pick(customers), 1);
    }
    const t = performance.now();
    const r = await call(op, args);
    inFlight--;
    if (r.ok && op === "record" && !worker)
      waiting.push({
        c: customers.find((c) => c.ln === args.request.loyaltyNumberValue)!,
        p: r.result.purchaseId,
      });
    if (!measured) return;
    completed++;
    ops[op] = (ops[op] ?? 0) + 1;
    lat.push(performance.now() - t);
    if (r.ok) okCount++;
    else {
      tally(errors, [`${op}:${r.error.code}`]);
      if (r.error.code === "Error") tally(messages, [String(r.error.message).slice(0, 80)]);
    }
  };
  for (let i = 0; i < total; i++) {
    const due = start + (i * 1000) / profile.rps;
    if (due > Date.now()) await sleep(due - Date.now());
    const measured = i >= profile.rps * warmupSeconds;
    if (measured) offered++;
    if (inFlight >= profile.clients) {
      if (measured) shed++;
      continue;
    }
    all.push(issue(measured));
    if (i % (profile.rps * 5) === 0) sampleIsolation();
  }
  await Promise.all(all);
  const elapsed = (Date.now() - start) / 1000 - warmupSeconds;
  const rec = await reconcileToZero(w.businessId);
  lat.sort((a, b) => a - b);
  const pct = (p: number) =>
    Math.round(lat[Math.min(lat.length - 1, Math.floor(p * lat.length))] ?? 0);
  const achieved = completed / Math.max(elapsed, durationSeconds);
  return {
    w,
    offered,
    completed,
    ok: okCount,
    shedAtClientLimit: shed,
    achievedRps: Number(achieved.toFixed(1)),
    latencyMs: { p50: pct(0.5), p95: pct(0.95), p99: pct(0.99) },
    operations: ops,
    errorCodes: errors,
    uncategorisedErrorMessages: messages,
    reconciliation: {
      ok: rec.ok,
      attempts: rec.attempts,
      backlog: rec.last.metrics.unprojectedRewardCount,
    },
  };
}

async function loadCase(profile: any): Promise<CaseResult> {
  const { w, ...r } = await load(profile);
  void w;
  const unexpected = Object.entries(r.errorCodes).filter(
    ([k]) => !EXPECTED.test(k.slice(k.indexOf(":") + 1)),
  );
  if (!r.reconciliation.ok)
    return { status: "FAIL", reason: "reconciliation backlog remained", ...r };
  if (r.achievedRps < profile.rps * 0.95)
    return {
      status: "BLOCKED",
      reason: `offered ${profile.rps} rps, achieved ${r.achievedRps}; unexpected errors ${JSON.stringify(Object.fromEntries(unexpected))}`,
      ...r,
    };
  if (unexpected.length)
    return {
      status: "FAIL",
      reason: `unexpected errors ${JSON.stringify(Object.fromEntries(unexpected))}`,
      ...r,
    };
  return { status: "PASS", ...r };
}

function adminPool(url: string) {
  return createPostgresPool({
    connectionString: url + "?application_name=qa1-harness",
    environment: "test",
    ssl: false,
    poolMax: 6,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000,
  });
}

async function main() {
  admin = adminPool(directUrl);
  await migrateUp(admin, path.join(QA1, "../../functions/src/infrastructure/postgres/migrations"));
  writeFileSync(path.join(outDir, "runs.jsonl"), "");
  sampleIsolation();
  const sampler = sampleConnections();
  const iso = setInterval(sampleIsolation, 5000);
  await runCase("C1", c1);
  await runCase("C2", c2);
  await runCase("C3", c3);
  await runCase("C4", c4);
  await runCase("C7:concurrent-repeated", c7);
  await faults("C5C6");
  await faults("C7i");
  if (process.argv.indexOf("--skip-load") < 0 && !only)
    for (const p of plan.load.profiles) await runCase(`LOAD:${p.name}`, () => loadCase(p));
  sampling = false;
  await sampler;
  clearInterval(iso);
  await killExecutor();
  if (!only) await runCase("CHECKS:detect-corruption", proveChecksFail);
  const poolBound = worker ? null : plan.nodeExecutor.poolMax;
  save({
    connectionLimits: {
      executorPoolBound: poolBound,
      pgbouncerDefaultPoolSize: pooled ? 40 : null,
      postgresMaxConnections: 200,
    },
  });
  await closePostgresPool(admin);
  process.exit(0);
}
main().catch(async (e) => {
  console.error(e);
  save({ fatal: String(e?.stack ?? e) });
  await killExecutor();
  process.exit(1);
});
