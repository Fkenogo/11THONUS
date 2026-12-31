# 11THONUS-REALIGN-001-Q-A0: documentary technology qualification preflight

31 December 2026 · Qualification research agent · **Documentary candidate. Independent focused review pending. No provider selected. No test run. Q-A, Q-B and engineering remain on HOLD.**

Authority: [issue #321](https://github.com/Fkenogo/11THONUS/issues/321), [R05-D03](https://github.com/Fkenogo/11THONUS/pull/320#issuecomment-8247761012). Budget and spend: USD 0.

## 0. Headline findings for the Technical Lead

1. **The baseline runtime is past end of life.** `functions/package.json` pins Node 20. Google's [runtime support table](https://docs.cloud.google.com/functions/docs/runtime-support) lists Node 20 decommissioned on 30 October 2026, after which workloads on it cannot be created or updated. The [Firebase page](https://firebase.google.com/docs/functions/manage-functions) still lists Node 20 without dates. The "retain Firebase/Node" comparator therefore needs a runtime upgrade of its own. Deployed runtime state was not inspected.
2. **Hosted AuthKit does not show how to meet two needs.** WorkOS documentation states AuthKit access tokens carry no `amr`, `acr` or MFA-completion claim, and phone SMS sign-in was not found in hosted AuthKit (standalone MFA SMS is stated as US numbers only). The current code accepts `phone_otp`, and DEC-SEC-005 R3/R9 require server-verified MFA evidence.
3. **R5 is documentary-unproven for every identity candidate.** Nothing read gives a confirmed revoke-all-sessions operation by user ID that also ends already-issued access tokens. Prior repository evidence (AUTH-ARCH-003 §G) records Keycloak's logout as synchronous for sessions only, with issued tokens valid until expiry, and Supabase as unproven. An 11thONUS-side cutoff is a candidate mitigation to test, not an assumed pass.
4. **`main` does not yet implement three accepted rules** (section 1.6). Parity testing against current `main` would certify superseded behaviour.
5. **A Workers target is not a lift-and-shift.** 60 callables, one scheduled job, one Firestore trigger and Firestore-held identity, permission and business authority all need a destination. PostgreSQL access through Hyperdrive looks plausible on paper and is untested.

## 1. Source inventory

Source: `Fkenogo/11THONUS` `main` at `e7cefe4c7cd5890c0c6f69a9bdfbb8f811cef8a2` (merged [PR #320](https://github.com/Fkenogo/11THONUS/pull/320)). Static reading and text search only. Counts are source occurrences, not runtime evidence. Deployed artifact, configuration values and data were not inspected.

### 1.1 Compute, transport and jobs

| Dependency | Evidence | Portability consequence |
|---|---|---|
| Functions runtime | `functions/package.json`: Node 20, `firebase-functions ^7`, `firebase-admin ^13.6`, `pg ^8.13.1` (lockfile 8.22.0) | See headline 1 |
| Global options | `functions/src/index.ts:178`: `europe-west1`, `maxInstances: 10` | Region and concurrency ceiling must be restated on any target |
| Exports | `functions/src/index.ts` (2,800 lines): 60 `onCall`, `ping` (`onRequest`), `recoverHeldPurchases` (`onSchedule`, every 5 minutes, `maxInstances: 1`, `retryCount: 0`), `reevaluateHeldPurchasesOnSignal` (Firestore `onDocumentWritten`, `retry: false`) | Callable envelope, auth context and error mapping (`toHttpsError`) are Firebase protocol; trigger has no direct non-Firestore equivalent |
| Held-purchase signalling | `composition/heldPurchaseProcessorWiring.ts`: coalesced Firestore signal documents, stated to be "not a transactional outbox"; sweep recovers lost signals | Needs a queue or sweep-only design; Admission gate (`PURCHASE_ADMISSION_GATE_MODE`) defaults `off` |
| Outbox | `shared/outbox/*`: Firestore `outboxEntries`; `processOutboxEntries` has **no production caller**. PostgreSQL also has domain outbox tables (`rewardProgramOutboxRepository.ts`, `purchaseOutboxRepository.ts`) with no drain found | No event delivery exists to port; delivery must be designed and qualified, not assumed |
| Server exports with no web caller found | `activateBusinessAfterVerification`, `approveBusinessReview`, `rejectBusinessReview`, `listBusinessReviewQueue`, `closeBusiness`, `confirmRedemption`, `linkAuthenticationProvider`, `unlinkAuthenticationProvider`, `recoverAuthenticatedIdentity`, `listQualifyingNodesForCategory` | Still in scope for mapping. Absence of a caller is not evidence they are retirable |

### 1.2 PostgreSQL

| Aspect | Evidence |
|---|---|
| Pooling | `infrastructure/postgres/postgresPool.ts` wraps `pg.Pool`; `index.ts` creates **two** lazy pools (reward program, purchase), each default max 3 (`PLATFORM_POSTGRES_POOL_MAX`) |
| Transactions | `postgresTransaction.ts`: one `BEGIN`/`COMMIT` on a pooled client |
| Locks | Extensive `SELECT … FOR UPDATE` / `FOR SHARE` with a documented global order (`purchase/services/admitOrHoldPurchase.ts`, `confirmRedemptionCommand.ts`); transaction-level `pg_advisory_xact_lock` in `commercialPriceRepository.ts` and migrations 0021/0022 |
| Schema logic | 28 up migrations (0001–0028) with PL/pgSQL guard functions, triggers, deferred constraint triggers. No row-level security and no `CREATE ROLE`/`GRANT` found |
| Session features | No `LISTEN`, `NOTIFY`, `SET SESSION` or session advisory lock found in the searched domain and infrastructure code |
| Migration runner | `migrationRunner.ts` reads SQL files from disk with checksums; invoked by local preview tooling. No hosted migration path found |
| Configuration | `PLATFORM_ENV`, `PLATFORM_POSTGRES_URL`, `PLATFORM_POSTGRES_SSL`, `_POOL_MAX`, `_IDLE_TIMEOUT_MS`, `_CONNECTION_TIMEOUT_MS` (names only) |
| Local/CI | `docker-compose.postgres.yml` and `.github/workflows/ci.yml` use `postgres:16-alpine` |

Open [PR #312](https://github.com/Fkenogo/11THONUS/pull/312) carries migration 0030 on a stacked branch. It is **not** part of this baseline.

### 1.3 Firestore and other Firebase services

- **Collections in server code:** `users`, `customerProfiles`, `authenticationReferences`, `recoveryProofReferences`, `loyaltyNumbers`, `qrIdentityRecords`, `businesses`, `businessBranches`, `businessCodeReservations`, `businessMemberships`, `businessMembershipInvitations`, `businessTermsAcceptances`, `platformConfig`, `platformAdministrators` (and administration audit records), `trustRecords`, `knowledgeNodes`, `knowledgeTags`, `knowledgeTranslations`, `idempotencyRecords`, `outboxEntries`, `heldPurchaseReevaluationSignals`, `heldPurchaseProcessorState`, `heldPurchaseProcessorRuns`, plus test fixtures.
- **Authority split:** identity, permissions, business and membership are read from Firestore while loyalty and commercial records are in PostgreSQL. This is the transition baseline DEC-DATA-008 does not accept as the target.
- **Rules and indexes:** `firestore.rules` (77 lines), `firestore.indexes.json`, `storage.rules` (deny all).
- **Storage:** web SDK initialised (`apps/web/src/infrastructure/firebase/storage.ts`); no upload or download path found. CF-001 recorded the same.
- **App Check:** web client only (`appCheck.ts`, reCAPTCHA v3). No server `enforceAppCheck` found.

### 1.4 Web client

- React/Vite SPA with `firebase ^12`: `firebase/app`, `auth`, `functions`, `firestore`, `storage`, `app-check`. 50 distinct callable names are used through API modules under `apps/web/src/{business,customer,identity,authentication}`. No direct Firestore reads found outside initialisation; `noDirectFirestore.test.ts` guards this.
- Region pinned in `infrastructure/firebase/functions.ts`.
- Routes (`App.tsx`): `/`, `/customer/*`, `/business`, `/business/new`, `/business/:businessId`, `/business/:businessId/dashboard/*`, `/profile`, `/auth/mfa/enroll`, `/invitations/:invitationReference/accept`, and `/dev/*` routes.
- Build modes (`vite.config.ts`, `viteBuildModes.ts`): ordinary, `test-harness`, `sign-in-preview`, `founder-qa-preview`; PWA service worker only in ordinary builds.
- Hosting (`firebase.json`): SPA rewrite, `no-cache` HTML, immutable `/assets/**`, `noindex`, and a CSP naming Google auth and `europe-west1-eleventh-on-us-dev` endpoints.
- Observability: `@sentry/react` behind a provider boundary with sanitisation; client correlation IDs.

### 1.5 Authentication, session and administrator recovery

- Sign-in: phone OTP, Google, email/password (`MVP_REFERENCE_TYPES`).
- `firebaseTokenVerifier.ts` calls `verifyIdToken(token, true)` (revocation checked), derives provider from `sign_in_provider`, MFA from `sign_in_second_factor`, freshness from `auth_time`. It sits behind `TokenVerifierPort`, which is the reusable seam.
- TOTP enrolment and challenge use Firebase SDK types (`apps/web/src/authentication/mfa/*`).
- **MFA recovery (DEC-SEC-005 R1–R10) is not implemented.** No session revocation or factor removal call was found.

### 1.6 Accepted rules that `main` does not yet implement

| Accepted rule | Observed on `main` |
|---|---|
| DEC-LOY-019: one stream per business, beneficiary, programme **and qualifying item** | `0010_loyalty_cycles.sql:65` unique current cycle on `(customer_identity_id, reward_program_id)` |
| DEC-LOY-021: earning continues independently of redemption | `confirmRedemptionCommand.ts` opens the next cycle at redemption; `reward_available` keeps the single slot occupied |
| DEC-SUB-015: exactly 3 standard trial units | `commercialAdministration.ts:19-20` allows 3–5 |
| DEC-LOY-020, DEC-ID-008: organisation/representative and distributor participation | No implementation found in application source |

These are engineering reconciliation items, not provider criteria. No policy is changed here.

### 1.7 Custody, records and tests

- Test files: 264 under `functions/src` (21 `*.postgres.test.ts`, 67 `*.emulator.test.ts`) and 129 under `apps/web/src`, plus `tests/e2e` and `tests/preview`. None was run.
- No production export, restore, backup or cross-store reconciliation tooling was found. CF-001 records backup and recovery (DEC-TECH-010, DEC-PROV-006) as open.

## 2. Candidate comparison

All public pages accessed 31 December 2026. Vendor page dates are quoted where shown. Several pages were read through a summarising fetch tool, so **re-read any figure before it drives a decision**. Unpublished or unread items are marked unknown, not assumed.

### 2.1 Prior authority preserved

- DEC-DATA-008: PostgreSQL authoritative; Cloud SQL preferred host, accessed through the Functions/API boundary.
- CF-001 ([PR #262](https://github.com/Fkenogo/11THONUS/pull/262)): Workers rejected for application logic and Pages not needed, for the then-current runtime. Still in force.
- DEC-AUTH-002: separately controlled external **managed** IdP boundary. AUTH-ARCH-003: Supabase Auth self-hosted qualification preference, Keycloak fallback/control. Whether self-hosted candidates satisfy "managed" needs an explicit TL reading; this report does not decide it.
- DEC-SEC-005 R1–R10 are fixed.

### 2.2 PostgreSQL hosting

| Criterion | Neon (candidate) | Cloud SQL (prior preferred) |
|---|---|---|
| Regions | EU: Frankfurt, London; no African region listed; fixed at project creation ([regions](https://neon.com/docs/introduction/regions), 2026-11-21) | `europe-west1` is the current platform region; per-feature availability not re-verified |
| Price | Launch $0.106 per CU-hour, Scale $0.222; storage $0.35/GB-month; history $0.20/GB-month; 500 GB egress included then $0.09/GB ([pricing](https://neon.com/pricing), 2026-12-23) | Read prices are **Iowa only**: vCPU $0.0413/h, memory $0.007/GiB-h, SSD $0.000232877/GiB-h; HA about 2× ([pricing](https://cloud.google.com/sql/pricing)). `europe-west1` price unknown |
| Pooling | PgBouncer transaction mode; no session `SET`, `LISTEN`, session advisory locks; protocol prepared statements supported ([pooling](https://neon.com/docs/connect/connection-pooling), 2026-12-22). Transaction advisory locks not stated | Built-in managed pooling requires Enterprise Plus ([page](https://docs.cloud.google.com/sql/docs/postgres/managed-connection-pooling)); Cloud Run built-in socket limit 100 connections per instance ([page](https://docs.cloud.google.com/sql/docs/postgres/connect-run)) |
| Idle behaviour | Suspends after 5 minutes (can be disabled on paid plans); wake "a few hundred milliseconds" ([lifecycle](https://neon.com/docs/introduction/compute-lifecycle), 2026-09-16) | Always-on instance |
| Recovery | History window 6 h Free, up to 7 days Launch, 30 days Scale ([restore](https://neon.com/docs/introduction/branch-restore), 2026-12-30) | PITR creates a new instance; automated backups configurable 1–365 retained ([backups](https://docs.cloud.google.com/sql/docs/postgres/backup-recovery/backups)); log retention days unknown |
| SLA | Service credits below 99.95%, Business/Scale plans only ([SLA](https://neon.com/docs/legal/sla), 2026-10-23); Launch not covered | Shared-core types excluded from SLA; dedicated percentage not read |
| Unresolved | Pages conflict on whether spend limits suspend or only alert | Smallest supported production shape in region |

### 2.3 Compute and static delivery

| Criterion | Cloudflare Workers + static assets (candidate) | Firebase Functions 2nd gen / Cloud Run + Hosting (baseline; conventional Node) |
|---|---|---|
| Price | Paid from $5/month: 10M requests and 30M CPU-ms included, then $0.30/M and $0.02/M CPU-ms; static asset requests free ([pricing](https://developers.cloudflare.com/workers/platform/pricing/), 2026-12-21) | Cloud Run request-based us-central1: $0.000024/vCPU-s, $0.0000025/GiB-s, $0.40/M requests, with free tier ([pricing](https://cloud.google.com/run/pricing)); Scheduler 3 jobs free |
| Limits | 128 MB memory; CPU 30 s default, 5 min max; 6 simultaneous outgoing connections; cron wall time 15 min ([limits](https://developers.cloudflare.com/workers/platform/limits/), 2026-12-22) | Up to 32 GiB; HTTP 60 min, scheduled 30 min, event 9 min ([quotas](https://firebase.google.com/docs/functions/quotas)) |
| Node / `pg` | `nodejs_compat`; `pg` minimum 8.16.3, met by lockfile ([Hyperdrive node-postgres](https://developers.cloudflare.com/hyperdrive/examples/connect-to-postgres/postgres-drivers-and-libraries/node-postgres/), 2026-04-21); manifest range would need raising | Current code |
| DB connectivity | Hyperdrive transaction-mode pooling; transaction advisory locks supported, session ones not; 60 s statement maximum; query caching available and not invalidated by writes ([concepts](https://developers.cloudflare.com/hyperdrive/concepts/how-hyperdrive-works/), 2026-07-05; [limits](https://developers.cloudflare.com/hyperdrive/platform/limits/), 2026-12-15). Authoritative reads must be tested with caching disabled | Direct `pg` or Cloud SQL socket |
| Schedules | Cron changes can take 15 minutes and be missed; automatic retry not stated ([cron](https://developers.cloudflare.com/workers/configuration/cron-triggers/), 2026-12-22). Sweep is idempotent by design; verify | Current `onSchedule` |
| Firestore dependence | No Firestore trigger. Whether `firebase-admin` Firestore works in Workers was **not verified** | Native |
| SPA | `not_found_handling = "single-page-application"` ([assets](https://developers.cloudflare.com/workers/static-assets/), 2026-11-30); 25 MiB per file | Current rewrite |
| Latency | Placement can move `fetch` execution near the database, not `scheduled` ([placement](https://developers.cloudflare.com/workers/configuration/placement/), 2026-12-22) | Co-located in region. No measurement for either |

### 2.4 Identity

| Criterion | WorkOS AuthKit | Supabase Auth self-hosted | Keycloak (26.8.4) |
|---|---|---|---|
| R7: list factor IDs, delete exactly one | List endpoint documented; delete-factor reference **not read**; ID immutability not stated | `admin.mfa.listFactors` / `deleteFactor({id, userId})` documented ([ref](https://supabase.com/docs/reference/javascript/auth-admin-mfa-deletefactor)); immutability not stated | Not re-read today. Prior repository evidence, [AUTH-ARCH-003](../05-implementation/reports/AUTH-ARCH-003-authentication-architecture-and-candidate-reassessment-2026-09-10.md) §G (10 September 2026): `GET …/users/{id}/credentials` and `DELETE …/credentials/{credentialId}`, verified against source; race behaviour unproven |
| R5: revoke all sessions, confirmed | Revoke is per `session_id`; list then loop; synchronicity not stated ([sessions](https://workos.com/docs/reference/authkit/session)) | Admin `signOut` takes a user JWT, not a user ID; no admin revoke-by-user endpoint found; issued JWTs appear usable until expiry (1 h default) ([sessions](https://supabase.com/docs/guides/auth/sessions)) | Not re-read today. Prior §G evidence: logout call is synchronous for session invalidation; issued access tokens stay valid until expiry; ordering before credential delete unproven |
| R3/R9: server-verifiable MFA | **No MFA claim in token**; vendor suggests app-held session-bound record ([MFA](https://workos.com/docs/authkit/mfa)) | `aal`, `amr` claims ([MFA](https://supabase.com/docs/guides/auth/auth-mfa)) | `acr` stated; `amr` unknown |
| Phone / Google / email | Phone sign-in not found; social login and email/password listed; Google not named on pages read | Phone, Google, password | Google and TOTP listed; SMS not stated |
| Cost | AuthKit free to 1M MAU; custom domain $99/month; audit streaming and retention extra ([pricing](https://workos.com/pricing)) | Software free; infrastructure and operation are ours ([self-hosting](https://supabase.com/docs/guides/self-hosting)); managed Pro differs from self-hosting | Software free; hosting and operation ours |
| Residency | Not stated ([security](https://workos.com/security)) | Chosen host | Chosen host |
| Export/import | Migration guides exist, not read; TOTP secret accepted on factor create | Not read | Not read |
| Audit | Paid add-ons; default retention unknown | Managed plans list retention; self-hosted unknown | User and admin events listed, detail unread |

**R-invariant fit.** R1, R2, R4, R6, R8 and R10 and the persistent request record in R7 are application-owned under any candidate and must be built and tested by 11thONUS. Provider fit turns on R5, R7 (exact deletion and replacement safety) and R9 (fresh challenge and server evidence). R3, R9 and R10 wording refers to Firebase claims; a provider change needs a controlled mapping of that evidence requirement with no weakening.

No candidate passes or fails on this evidence.

### 2.5 Tenancy and privacy

Tenant isolation is enforced in application code (no database row-level security), so no host or identity change supplies it. Neon and Cloudflare would add processors and move data to Frankfurt or London at nearest; Cloudflare execution is global unless restricted. DEC-LEGAL-006 covers the current cross-border position; whether it extends to new processors or regions is a question for the legal owner. No compliance claim is made.

### 2.6 Cost scenarios

**All volumes and sizes below are invented planning inputs, not forecasts.** USD per month, excluding tax, egress, history/backup storage, logs, support and staff time.

| Input | Pilot | Operating | Peak |
|---|---|---|---|
| API requests / avg CPU | 1M / 20 ms | 10M / 20 ms | 50M / 20 ms |
| DB size (always on, 730 h) / storage | 0.25 CU / 1 GB | 1 CU / 10 GB | 4 CU / 50 GB |
| Neon Launch | 19.70 | 80.88 | 327.02 |
| Neon Scale (SLA-eligible) | 40.87 | 165.56 | 665.74 |
| Workers Paid | 5.00 | 8.40 | 36.40 |
| Cloud SQL, **Iowa reference**, no HA (db-f1-micro 1 GB; 1 vCPU/3.75 GiB 10 GB; 4 vCPU/15 GiB 50 GB) | 7.84 | 51.01 | 205.75 |
| Same with HA (about 2×) | 15.67 | 102.02 | 411.49 |
| Cloud Run request-based (100 ms billed, 1 vCPU, 0.25 GiB, no concurrency; upper bound) | about 0 | about 23 | about 137 |
| WorkOS base (authenticated actors under 1M) | 0 (+99 custom domain) | 0 (+99) | 0 (+99) |
| Supabase / Keycloak self-hosted | unpriced: at least a runtime, database, backups, monitoring and an operator |||

Rows are not like-for-like: db-f1-micro has no SLA, Neon CU and Cloud SQL vCPU shapes differ, and HA differs by product. Decision boundary: at these volumes, list price alone does not separate the hosting options enough to justify a migration; engineering effort, R5/R7 fit, recovery and operating ownership should dominate.

## 3. Reusable Miledge evidence

Only the references already pinned by R04 at `Fkenogo/miledge-ventures` `747052dd665000afd25fb24c03933c61fe6edbda` are relied on ([R04 §1](11THONUS-REALIGN-001-R04-TECHNOLOGY-QUALIFICATION-REQUIREMENTS.md)); that repository was not re-read in this assignment, and no other project's resources were accessed. No Q4ME, PEWA or VIUWA test result is cited. Reusable as method: MTAIP-001, MPI-001/004 isolation and custody, MV-IDENTITY-QUAL-002 candidate order, MOA-001 separation. Gaps specific to 11thONUS: R1–R10, item-stream concurrency, commercial ledger, reusable participant code, channel attribution.

## 4. Qualification streams

Status for every stream: **NOT TESTED**. Size is relative assignment size (S, M, L), not a time estimate.

| Q | Direct documentary evidence | Unknown / unproven | Proposed test | Pass / fail | Owner · prerequisite · size |
|---|---|---|---|---|---|
| 01 Portability | §1.1, 1.3, 1.4 | Per-callable contract, caller, error and retry map | Export-by-export map; replay contract fixtures through a port adapter | Pass: every export mapped or explicitly retired with consumer evidence, same results and errors. Fail: unmapped path or core rewrite to fit a host | Qualification agent · exact baseline · M |
| 02 Data semantics | §1.2; vendor pooling pages | Behaviour under transaction pooling, caching, crash/retry | Fresh migrate and upgrade; concurrent record/verify/redeem through PgBouncer transaction mode and local Workers runtime; process kill mid-transaction | Pass: zero lost/duplicate unit, reward, charge; schema checksums match; least-privilege runtime role. Fail: any duplicate or loss | Qualification agent + TL · item-stream design decided for target assertions · L |
| 03 Identity | §1.5, §2.4 | R5, R7, R9, phone sign-in, subject migration | R1–R10 negative suite including F1→F2 stale recovery, revoke failure, token reuse; wrong issuer/audience/expiry | Pass: all invariants observed. Fail: any R5/R7 bypass or unconfirmed revoke treated as success | TL + qualification agent · managed/self-hosted reading; permission to install local candidates · L |
| 04 Runtime/hosting | §2.3 | Cold/warm latency, connection budget, CPU use, Firestore access from Workers | Same workload on Node and `workerd` locally; hosted p50/p95/p99 only under a later gate | Pass: no unsupported dependency; limits hold at agreed load. Fail: dropped job, double effect | Qualification agent · TL sets load and SLO · M |
| 05 Integration/events | §1.1 outbox finding | No channel, partner or event delivery implementation | Contract tests for two-channel journey, replay and dedup on a designed outbox | Pass: same identity and stream, no cross-tenant access. Fail: partner self-verification or duplicate reward | TL · integration contract design (absent) · M, blocked |
| 06 Migration/recovery | §1.3, 1.7 | No inventory counts, tooling, RPO/RTO | Synthetic export/import, idempotent rerun, shadow compare, independent restore | Pass: counts and checksums reconcile; restore meets agreed RPO/RTO. Fail: any unexplained difference | TL + Miledge recovery owner · RPO/RTO and source-of-truth map · L, blocked |
| 07 Cost/ops/privacy | §2 | Regional prices, support, residency, operator load | Dated quote sheet per scenario; owner and access register | Pass: every resource owned and priced, constraints reviewed. Fail: unbounded billing or unowned recovery | TL + Founder/legal as needed · realistic volumes · S |
| 08 Regression/review | §1.6, 1.7 | Target behaviour not implemented | R04 rule tests (36 units; 8+5; 5 A + 5 B; hold/grace; trial 3; no redemption charge) then independent review | Pass: all observed on exact candidate. Fail: any rule deviation | Independent reviewer · engineering E-A or a test-only harness · L, blocked |

## 5. Blockers (no new policy proposed)

| Topic | Blocker | Needed from |
|---|---|---|
| Item streams | Schema on `main` is programme-wide | TL: engineering sequencing versus target-model fixtures; evaluate #312 |
| Overflow and whole-record hold | Admission order and pending-allocation mechanics unresolved | TL design; Founder only if policy changes |
| Representative and distributor revocation | No model or code; in-flight revocation semantics undefined | TL design |
| Attribution | Winner and conflict rules for channel/organisation not defined | TL; Founder for material beneficiary choice |
| Settlement | Distributor exit and liability; DEC-SUB-013 open | Founder agreement where needed |
| Migration/recovery | RPO/RTO, record inventory, DEC-TECH-010 / DEC-PROV-006 open | TL, Miledge recovery owner, Founder |
| Related open items | DEC-ID-004, DEC-LEGAL-002 | Existing owners; fail closed |

## 6. Proposed next work (each needs its own authorisation)

**Fixtures (synthetic only):** two businesses; two programmes; items A and B; participants with unique, duplicate and recycled telephone numbers; one organisation; owner, manager, staff and two platform administrators; pending, held, verified and rejected purchases; outstanding and redeemed rewards; trial and paid capacity, including exhausted.

| Phase | Content | Entry | Exit evidence | Stop when |
|---|---|---|---|---|
| **Q-A1 (smallest recommended first)** | Q-02 transaction harness for the **existing** engine: local PostgreSQL 16 direct versus PgBouncer transaction mode, Node versus local `workerd`. No provider account, no application source change (harness kept separate) | Review PASS on this report; permission to install local tools (`wrangler`, PgBouncer) and run tests; pinned SHA | Logs of existing PostgreSQL suites and concurrency cases, connection counts, `pg` behaviour in `workerd`; each case PASS/FAIL/BLOCKED | Any duplicate/loss; a needed change to engine code; any need for credentials or spend |
| Q-A2 | Q-03 local R5/R7/R9 suite on self-hosted Supabase Auth; Keycloak only if a hard invariant fails (AUTH-ARCH-003) | Managed/self-hosted reading; container download approval | Per-invariant observed result | Hard-invariant failure (report, do not work around) |
| Q-A3 | WorkOS documentary close-out of unread items and vendor questions (R5, R7, phone, residency); live test only under a separate account gate | TL request | Written vendor answers or documented gaps | Account or terms acceptance needed |
| Q-A4 | Q-01 contract map and Q-07 cost/ownership sheet | TL volumes | Complete map and sheet | — |
| Q-B | Q-05, Q-06, Q-08 | Designs in §5; RPO/RTO; engineering direction | Per §4 | §4 fail conditions |

A local run is **not** evidence about Neon, Hyperdrive or Cloudflare hosted behaviour; those need a later hosted gate. **Budget: USD 0 for Q-A1 to Q-A4 as scoped.** Any account, hosted resource or spend needs separate approval.

## 7. Limitations

- No installation, test, build, provider or account access, deployment or data access. Live runtime, preview, environment configuration and Firestore/PostgreSQL contents are **unknown**.
- Source inventory is by text search and targeted reading, not call-graph analysis.
- Vendor facts are one-day documentary reads; unread items: Cloud SQL `europe-west1` prices and log retention, WorkOS factor deletion and export guides, Keycloak credential/session/timeout sections (not re-read today), Supabase export/restore.
- This report is the author's assessment, not independent review.
