/* eslint-disable @typescript-eslint/no-explicit-any -- qualification harness: untyped wire payloads */
// L1/L2 executor: the engine in a Node 20 process, one pool per database URL.
import http from "node:http";
import { getApps, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { createPostgresPool } from "../../../../functions/src/infrastructure/postgres/postgresPool";
import { loadPostgresConfig } from "../../../../functions/src/infrastructure/postgres/postgresConfig";
import { recordPurchase } from "../../../../functions/src/domains/purchase/services/recordPurchaseCommand";
import { confirmRedemption } from "../../../../functions/src/domains/purchase/services/confirmRedemptionCommand";
import { processBusinessHeldPurchases } from "../../../../functions/src/domains/purchase/services/heldPurchaseRecovery";
import { createHeldPurchaseProcessorDeps } from "../../../../functions/src/composition/heldPurchaseProcessorWiring";
import { describeError, pgOp, type Op } from "./pgOps";

const db = getFirestore(getApps()[0] ?? initializeApp({ projectId: "demo-11thonus" }));
const pools = new Map<string, ReturnType<typeof createPostgresPool>>();
function poolFor(url: string) {
  let p = pools.get(url);
  if (!p) {
    p = createPostgresPool(
      loadPostgresConfig({
        PLATFORM_ENV: "test",
        PLATFORM_POSTGRES_URL: url,
        PLATFORM_POSTGRES_POOL_MAX: process.env.QA1_POOL_MAX ?? "10",
        PLATFORM_POSTGRES_CONNECTION_TIMEOUT_MS: "5000",
      }),
    );
    pools.set(url, p);
  }
  return p;
}
// Deliberately no pool.on("error"): the engine's createPostgresPool attaches none, and a crash is an observation.

async function run(op: Op) {
  const pool = poolFor(op.dbUrl);
  const a = op.args;
  if (op.op === "record") {
    const r = await recordPurchase(db, pool, {
      userId: a.userId,
      request: { ...a.request, purchaseDate: new Date(a.request.purchaseDate) },
      idempotencyKey: a.key,
      correlationId: a.corr,
    });
    return { purchaseId: r.purchase.id };
  }
  if (op.op === "redeem") {
    const r = await confirmRedemption(db, pool, {
      userId: a.userId,
      businessId: a.businessId,
      request: { rewardId: a.rewardId },
      idempotencyKey: a.key,
      correlationId: a.corr,
    });
    return { redemptionId: r.redemption.id, rewardId: r.reward.id };
  }
  if (op.op === "processHeld") {
    const s = await processBusinessHeldPurchases(createHeldPurchaseProcessorDeps(db, pool), {
      businessId: a.businessId,
      trigger: "recovery",
      correlationId: a.corr,
    });
    return {
      admitted: s.head.admitted + (s.tail?.admitted ?? 0),
      held: s.head.held,
      failed: s.head.failedPermanent + s.head.failedTransient,
      passError: s.head.passError ?? null,
    };
  }
  return pgOp(pool, op);
}

http
  .createServer((req, res) => {
    let body = "";
    req.on("data", (c) => (body += c));
    req.on("end", async () => {
      let out: any;
      try {
        out = { ok: true, result: await run(JSON.parse(body)) };
      } catch (e) {
        out = { ok: false, error: describeError(e) };
      }
      res.end(JSON.stringify(out));
    });
  })
  .listen(55438, "127.0.0.1", () => console.log("ready"));
