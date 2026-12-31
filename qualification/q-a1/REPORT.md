# 11THONUS-REALIGN-001-Q-A1: transaction engine characterisation

Authority: [Issue #323](https://github.com/Fkenogo/11THONUS/issues/323), Founder FD-01 and FD-02, merged PR #322. Review level R2. Expenditure: USD 0. Run date: 2026-12-31.

Raw results: [evidence/MATRIX.md](evidence/MATRIX.md), `evidence/<lane>/results.json` and `runs.jsonl`.

This report describes what the existing engine on main does. It makes no claim about hosted equivalence or compliance with target rules.

## Result

- **No loss or duplication was found** by the 14 integrity queries after any case or load profile in any lane.
- **Node lanes (L1, L2) do not survive a lost database connection.** The process exits on an unhandled `pg` client `error` event.
- **Node lanes deadlock under concurrent load** (PostgreSQL `40P01`).
- **Workerd lanes (L3, L4) cannot run any command that needs Firestore.** Recording, redemption and the held-purchase processor wiring are BLOCKED.
- **The existing suites are not clean through transaction pooling** because of a test, not the engine.

| Lane | Path                                | PASS | FAIL | BLOCKED | N/A |
| ---- | ----------------------------------- | ---- | ---- | ------- | --- |
| L1   | Node 20, direct PostgreSQL          | 18   | 4    | 2       | 6   |
| L2   | Node 20, PgBouncer transaction mode | 22   | 6    | 2       | 0   |
| L3   | workerd, direct PostgreSQL          | 21   | 1    | 2       | 6   |
| L4   | workerd, PgBouncer transaction mode | 27   | 0    | 3       | 0   |

## Findings

### F1. A terminated or dropped connection kills the Node process (L1, L2)

Every terminate, lost-acknowledgement and (L2) drop fault ended the engine process: 100 of 100 runs at each point. `createPostgresPool` and `withPlatformTransaction` attach no `error` listener, and `functions/src` adds none to the pool it creates. Minimal reproduction: `harness/repro.sh L1` or `L2` (output in `evidence/probe/client-error-*.txt`).

- Data was correct every time: absent or applied once, no orphaned lock, and the first retry with the same key succeeded **after the harness restarted the process**.
- C5 requires the connection to recover, so those C5 series are **FAIL**. C6 (retry) passes.
- The C7 interrupted series passed, but on L1 and L2 their terminate, drop and lost-acknowledgement runs also went through a process restart.
- Inference, not tested: a deployed Node runtime would end the instance and any other request it was serving.

### F2. Deadlocks under concurrent load (L1, L2)

`40P01` errors appeared in record, verify and redeem at every load profile in the full runs, including pilot (L1 5 errors, L2 6). The PostgreSQL log extract is in `evidence/probe/deadlocks.txt`. The recurring shape: recording locks the reward programme row and then its version row `FOR UPDATE`; a first verification or redemption inserting a loyalty cycle takes foreign-key share locks on the same two rows.

- The lock-order explanation is read from the log and the code. It has not been confirmed by a controlled two-transaction reproduction.
- Targeted bursts of concurrent record, redeem and verify requests did **not** reproduce it. That trial case and its output were not retained, so it is not evidence either way. The load profiles do reproduce it (`harness/lane.sh L1 --diagnose`), but not on every run: the pilot re-run had none. `evidence/probe/deadlocks.txt` was extracted from the local server log with a one-off script; no committed command regenerates it.
- A deadlocked request was rolled back whole. No integrity violation resulted.

### F3. Firestore cannot run in workerd (L3, L4)

`firebase-admin` Firestore fails with `EvalError: Code generation from strings disallowed for this context` (protobufjs), for reads, writes and transactions, including with `preferRest` (`evidence/probe/workerd-*.txt`, `harness/probe.sh`). The engine imports and `pg` queries work. Verification, admission re-evaluation and reconciliation ran; C1, C3 and record/redeem interruption did not.

### F4. A test leaks session state through the pooler (L2)

Unmodified suites run serially through PgBouncer: 45 of 746 failed and 23 were skipped. `heldPurchaseProcessor.postgres.test.ts` (lines 1099 and 1241) runs `SET session_replication_role = replica`, which stays on the pooled server connection and disables triggers and foreign keys for later clients. Run one file at a time against a fresh pooler, all 746 pass (`evidence/L2/isolated/summary.txt`). Limit: within that file, later assertions may run on a replica-role connection. No session-level `SET`, `LISTEN` or session advisory lock was found in engine code.

### F5. Reconciliation reports an interrupted item instead of rejecting

When a connection is terminated mid-projection, `reconcileCommercialConsumption` catches the error and returns a report with `failed > 0` (seen in workerd, where the process survives). After a lost acknowledgement it can report `failed` for an item that did commit. A re-run reaches zero backlog with exactly one claim and unit. A caller must read the report, not rely on rejection.

## Capacity observations

Latency is observation only, on one 8-CPU, 16 GB laptop with the load generator, emulator and servers sharing it.

- **L1, L2 growing and stress: BLOCKED.** Offered load was not reached. Uncategorised errors in the diagnosis re-run were all `timeout exceeded when trying to connect`: a harness pool of 10 (code default 3) against 100 or 500 clients. Whether the database or the Firestore emulator was the limit was not isolated.
- **L3 stress: FAIL.** `53300 too many clients`. The harness opens one pool per request, so direct connection exhausts `max_connections = 200`.
- **L4 stress: BLOCKED.** 70 of 200 rps, with 112 reconcile requests failing in transport. Cause not diagnosed.
- Workerd load uses only verify (90%) and reconcile (10%), so L3 and L4 load results are **not comparable** with L1 and L2.

## Method

| Item                      | Value                                                                                                                                                                                                                                            |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Base                      | `e7b9447d4e3a3e83fc8897339a593462b766f542`                                                                                                                                                                                                       |
| Versions and digests      | [evidence/versions.txt](evidence/versions.txt)                                                                                                                                                                                                   |
| Fixed before run          | [config/plan.json](config/plan.json): seed 20261231, 100 repetitions per concurrency case and fault point                                                                                                                                        |
| Commercial gate           | `admissionGateMode: "enforce"` with `createCommercialAdmissionPort()`; unmodified reconciliation with `admissionEarmarkResolver` until `unprojectedRewardCount` is 0                                                                             |
| Positive evidence         | C3 per Node lane: 100 redemptions, 100 charged units, 0 claims added by redemption. C4: 300 holds, 300 releases, 500 admissions                                                                                                                  |
| Fault injection           | Outside the engine: a wire proxy holds or drops at `COMMIT`; a harness-only deferred trigger on an advisory lock, in the disposable case database, holds the server inside `COMMIT`. A run counts only when the harness observed the fault point |
| Integrity checks          | Shown able to fail on a corrupted copy in every lane (`CHECKS:detect-corruption`)                                                                                                                                                                |
| Existing behaviour labels | LEGACY table in the matrix; a LEGACY pass is not target compliance                                                                                                                                                                               |

Reproduce from a clean checkout (macOS arm64):

```bash
npx pnpm@9.15.9 install --frozen-lockfile
cd qualification/q-a1 && npx pnpm@9.15.9 install --ignore-workspace --frozen-lockfile
# PgBouncer 1.26.2: unpack the release tarball under .local/dl, ./configure --without-openssl --without-cares, make pgbouncer,
# copy the binary to .local/pgbouncer/bin/
./harness/stack.sh start
./harness/existing-suites.sh L1          # and L2; ./harness/l2-isolated.sh for per-file L2
./harness/lane.sh L1                     # one lane; L2, L3, L4 likewise. ./harness/all-lanes.sh runs all four
node harness/matrix.mjs && npx prettier --write evidence/MATRIX.md
./harness/stack.sh stop
```

## Classification of the pending-allocation expectations

The release brief asked for these to be classified before the run; this was done after the runs. `confirmRedemptionCommand.postgres.test.ts` (lines 1180, 1226) and `purchaseCommands.postgres.test.ts` (line 1559) expect overflow to wait until redemption. They are labelled **LEGACY** (DEC-LOY-021: earning does not wait for redemption). The same-item race at line 1616 remains a target requirement.

## Downloads and isolation

- Downloaded before testing: PostgreSQL 16.16 and the Node packages from the npm registry (`@embedded-postgres/darwin-arm64`, wrangler, miniflare, workerd, esbuild, repository dependencies); the PgBouncer 1.26.2 source tarball from its GitHub release (SHA-256 matched the release digest). Homebrew was not used.
- All services bound to 127.0.0.1 (ports 55431 to 55438). Synthetic data only. No credentials, hosted service, or deployment.
- Isolation was observed by sampling `lsof` over the harness process tree every few seconds: no non-loopback socket in the lane runs. Sampling can miss short connections and there was no firewall block. The existing-suite runs were not sampled.

## Limitations

- **Connection limits were not evaluated by the harness.** Peak server backends were sampled but never compared with a limit. L4 peaked at 41 against a PgBouncer `default_pool_size` of 40; the cause was not investigated, so the brief's "never above pool size" condition is **not demonstrated** for L4.
- **Consistency between Firestore records and PostgreSQL was not checked.** The integrity queries are PostgreSQL only.
- Some verdict rules are lenient and could hide a failure: same-key errors in C1, processor failures in C4, retry counts in C6, and the accepted-refusal pattern. The reviewer found no case of this in the committed evidence.
- Isolation sampling does not cover the Firebase CLI or the Firestore emulator process.
- Results vary between runs. In the review re-run `LOAD:pilot` passed on L1 and L2, and the serial L2 suites had 20 failures (703 passed, 23 skipped), against 45 here. The number of failures from F4 depends on which clients receive the affected pooled connection.
- Lint and format fixes were applied to the harness, and Prettier reformatted the evidence JSON and Markdown (whitespace only), after the full runs. The harness was then re-checked with 3-repetition smoke runs, not repeated at full size.
- Fixtures do not include duplicate or recycled telephone numbers, an organisation, separate manager and staff users, platform administrators, two programmes with items A and B, rejected purchases or trial capacity, all of which release brief §5 lists. The harness cases do not exercise those behaviours.
- Node 22.23.2 hosted wrangler and miniflare, which require it. The engine ran on Node 20 (L1, L2) and workerd (L3, L4).
- One executor process for Node lanes; multi-instance behaviour was not tested.
- L3 and L4 characterise verification, held-purchase re-evaluation and reconciliation only.

## Cleanup

The stack is stopped after each session and ports 55431 to 55438 have no listeners. Databases live under the git-ignored `.local/` directory, which is retained with the worktree. No container, hosted resource or system-wide package was created.

## START-01 and PRG-01

This receipt records observations made before harness work. It was written into this file at completion, not published separately before execution.

- Authority: Issue #323 and the release brief. Remote main `e7b9447d`, verified. `e7cefe4c..e7b9447d` changes seven documentation files only.
- Start from: `e7b9447d`. Do not start from the main checkout's branch `infra/slice-b-phone-preview`, which holds unrelated uncommitted work that was not touched.
- Open PRs at start: 314, 313, 312, 310, 308, 307, 164, 34. None changes the main baseline.
- Status: PASS WITH EXPLICIT LIMITATIONS.
- PRG-01: all changes are under `qualification/q-a1/`. No application, schema, lockfile, root configuration or CI change.

## Recommendations (for the Technical Lead; none released)

1. Attach error handlers to the pool and to checked-out clients, then re-run C5.
2. Reproduce F2 with a controlled two-transaction test and fix the lock order.
3. Decide the workerd strategy for Firestore before any Cloudflare runtime commitment.
4. Stop the held-purchase test using a session-level setting on a pooled connection.
5. Repeat load profiles on a representative host with an agreed pool size.

Local home and checkout paths in the committed logs were replaced with `~` and `<repo>`.
