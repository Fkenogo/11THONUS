# 11THONUS-REALIGN-001-Q-A1: proposed release brief

31 December 2026 · **PROPOSED. Not authorised, not executed.** Expands section 6.4 of the [reviewed preflight](../02-technical/11THONUS-REALIGN-001-Q-A0-TECHNOLOGY-PREFLIGHT.md). Budget: USD 0.

**Title:** existing-engine local transaction characterisation.

**Question:** does today's transaction engine keep its own integrity when the connection path or runtime changes? It does **not** ask whether the engine or any candidate meets target rules.

## 1. Entry

1. Technical Lead final closure of Q-A0, any merge it requires under separate authority, and a separate Q-A1 release.
2. The release approves the installs in section 3.
3. START-01 and PRG-01 completed.

## 2. Baseline and isolation

- **Implementation baseline:** `main` `e7cefe4c7cd5890c0c6f69a9bdfbb8f811cef8a2`. PR #322 changes documentation only. If `main` has moved at release, the release names the exact SHA; any difference under `functions/`, `firebase.json`, `docker-compose.postgres.yml` or the lockfile is reported before testing.
- **Worktree:** `/Volumes/PRODUCTION/Projects/11THONUS-worktrees/qualification-qa1`, new branch `qualification/11thonus-q-a1-engine-characterisation` from the baseline. All other worktrees and uncommitted files stay untouched.
- **Allowed changes:** harness, configuration and evidence under `qualification/q-a1/` only. `apps/`, `functions/`, migrations, lockfile, root configuration and CI stay byte-identical to the baseline; the handover proves this with `git diff`.

## 3. Environment

| Component | Requirement |
|---|---|
| Node | Node 20, matching `functions` `engines` and CI. End of life: local use only, recorded. The author's machine had Node 22.23.2 |
| Packages | `pnpm@9.15.9`, `pnpm install --frozen-lockfile` |
| PostgreSQL | 16 (CI uses `postgres:16-alpine`); record the exact image digest or build |
| PgBouncer | `pool_mode = transaction`; record version and full config. Not found on the author's machine |
| Firestore emulator | Repository `firebase-tools ^15.24`, project `demo-11thonus`, JDK 21 or later |
| Workers runtime | `wrangler` and `workerd`, exact versions pinned in a harness-local package file; `nodejs_compat` recorded |
| Containers | Docker was installed but its daemon was not running when checked |

Missing tools or a failed install are recorded as BLOCKED, not worked around with a hosted service.

### 3.1 Local resource isolation

- Bind to `127.0.0.1` only. Use a dedicated compose project (`-p 11thonus-qa1`), its own volume and database names, and ports not used by `firebase.json` (28101–28108), the compose default (54329) or CI (28110). Proposed: PostgreSQL 55431, PgBouncer 55432, Firestore emulator 55433, emulator hub 55434. Check each port is free first.
- Do **not** run `pnpm postgres:up` or `postgres:down` (the latter is `down -v`), or any `preview:*` command.
- The existing suites drop tables and the `public` schema. Before every run, the harness checks that the target is the Q-A1 database on the Q-A1 port and aborts otherwise.
- No credential beyond throwaway local values. `PLATFORM_ENV=test`; never `production`. Stop if any process tries to reach a non-loopback address during a test run. Package and tool downloads happen before testing and are listed.

## 4. Lanes

| Lane | Path | Runs |
|---|---|---|
| L1 | Node, direct PostgreSQL | Existing suites, then Q-A1 cases |
| L2 | Node, PgBouncer transaction mode | Existing suites, then Q-A1 cases |
| L3 | Local `workerd`, direct PostgreSQL | Separate harness, Q-A1 cases |
| L4 | Local `workerd`, PgBouncer | Separate harness, Q-A1 cases |

Report every lane separately. Run existing suites with `PLATFORM_ENV=test`, `PLATFORM_POSTGRES_URL` set to the lane's endpoint, inside `firebase emulators:exec --only firestore` using a harness-local Firebase config for the Q-A1 ports. They run serially by file (`fileParallelism: false`). If a suite cannot run through PgBouncer for setup reasons (schema reset, migration), run setup on the direct connection from the harness, or mark it BLOCKED with the reason.

L3/L4 call the unmodified engine modules from a harness Worker. The command modules depend on `firebase-admin` Firestore, whose behaviour in `workerd` is unverified. **Where the runtime or a dependency cannot support the existing engine without application changes, report BLOCKED.** Do not edit, fork, copy-and-patch or stub engine logic to obtain a pass. A harness stub of a Firestore-backed check invalidates that case as evidence. A PostgreSQL-driver-only probe may be reported, labelled as driver evidence and not engine evidence.

## 5. Fixtures and workload

Synthetic only: two businesses; two programmes; items A and B; participants with unique, duplicate and recycled telephone numbers; one organisation; owner, manager, staff and two platform administrators; pending, held, verified and rejected purchases; outstanding and redeemed rewards; trial and paid capacity including exhausted. No production, customer or preview data.

| Profile | Concurrent clients | Offered requests/second |
|---|---|---|
| Pilot | 20 | 10 |
| Growing | 100 | 50 |
| Stress | 500 | 200 |

Planning assumptions, not service levels. Before running, the plan fixes and records: operation mix, duration, warm-up, data volume, key contention, random seed, `PLATFORM_POSTGRES_POOL_MAX` (code default 3), process count, PgBouncer pool sizes and PostgreSQL `max_connections`. If the machine cannot offer a profile's load, report the achieved rate and mark that profile BLOCKED.

## 6. Cases

| ID | Case | Observe |
|---|---|---|
| C1 | Concurrent record of the same and distinct purchases, including a repeated idempotency key | One effect per logical request |
| C2 | Concurrent verification, including the same purchase twice and two first verifications for one participant and item | Units allocated once; one current cycle where the existing engine defines it |
| C3 | Concurrent redemption of one reward; redemption racing verification | One redemption; no lost or duplicated units or rewards |
| C4 | Held-purchase admission with the gate enabled (`PURCHASE_ADMISSION_GATE_MODE`), concurrent release and capacity exhaustion | No admission beyond capacity; each held purchase processed at most once |
| C5 | Interrupted transaction: kill the client process, terminate the database backend and drop the pooler connection, each before commit and around commit | Atomic outcome; connection recovered; no orphaned lock |
| C6 | Retry after each interruption, same idempotency key, including a lost commit acknowledgement | Original outcome returned or effect applied once |

Fault points are injected from outside the engine (proxy, database-side lock or process signal). A point that cannot be reached that way is BLOCKED. Each concurrency and interruption case is repeated; the plan fixes the count before running (proposed: 100) and reports all runs, not only the last.

## 7. Integrity checks

After every case and load profile, run harness SQL reconciliation from the records, not from command responses:

- **Loyalty units:** every verified purchase's units accounted for exactly once across cycles and pending positions; no unit without a source.
- **Rewards:** expected count per completed cycle; no duplicate reward or redemption.
- **Commercial charges:** expected consumption claims and events; exactly one unit per completed earning circle; none added at redemption; ledger and balances reconcile.
- **Idempotency and events:** no duplicate idempotency record or outbox entry; every Firestore-side record consistent with PostgreSQL.
- **Connections:** peak never above the configured maximum; none left idle in transaction.

The harness first proves each check can fail, using a deliberately corrupted copy of the data. Where `main` cannot express an accepted rule, the check states the existing behaviour and labels it.

## 8. LEGACY labels

Label in every result, per test case:

| Test under `functions/src/domains` | Superseded expectation | Accepted rule |
|---|---|---|
| `purchase/services/confirmRedemptionCommand.postgres.test.ts` lines 472, 517, 2025 | Redemption opens the next cycle | DEC-LOY-021 |
| Migration `0010_loyalty_cycles.sql` | One current cycle per customer and programme | DEC-LOY-019 |
| `commercial/commercialAdministration.postgres.test.ts` lines 457–602 | Trial grant of 3 to 5 units | DEC-SUB-015 (exactly 3) |

To classify before the run: pending-allocation expectations in `confirmRedemptionCommand.postgres.test.ts` (from lines 1180 and 1226) and `purchaseCommands.postgres.test.ts` line 1559. The same-item race at `purchaseCommands.postgres.test.ts` line 1616 stays a target requirement. The list is not a full audit. A LEGACY pass is never evidence of target compliance.

## 9. Evidence and exit

Under `qualification/q-a1/`: harness source; one command per lane that reproduces it from a clean checkout; exact versions, digests and configuration; seeds and parameters; raw logs; a PASS/FAIL/BLOCKED matrix per case and lane with reasons; integrity query output; connection counts; latency as observation only.

**Exit:** every case has a result in every lane, with zero unexplained duplicate or lost unit, reward or charge and connections within limits for any PASS. A FAIL is a valid finding and is reported, not fixed.

**Stop** on: any duplicate or loss (preserve the evidence first); a need to change the engine; a need for credentials, hosted resources or spend; an isolation breach.

## 10. Independent R2 review

A fresh-context reviewer who did not author the harness reviews the exact candidate SHA: docs and harness-only diff; lane separation; that no engine logic was altered or stubbed; that checks can fail; LEGACY labels; a re-run of at least L1 and L2 and of any claimed duplicate or loss from the stated commands; and that claims stay within the evidence. The verdict is committed or posted as its own artifact naming the SHA. Blocking findings are resolved and re-reviewed.

## 11. Cleanup

Stop only processes Q-A1 started, by recorded ID. Remove only the `11thonus-qa1` containers, network and volume, the Q-A1 database and the harness's temporary files. Confirm the ports are free and the other worktrees unchanged. Keep the worktree and evidence until the Technical Lead disposes of them. No system-wide prune.

## 12. Excluded

Provider accounts, hosted Neon, Hyperdrive or Cloudflare, deployment, application or schema changes, identity testing, merge, expenditure. No local result is hosted qualification or a target-system compliance or parity claim. Stop at Technical Lead handover.
