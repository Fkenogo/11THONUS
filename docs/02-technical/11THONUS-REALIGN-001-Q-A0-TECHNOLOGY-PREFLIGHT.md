# 11THONUS-REALIGN-001-Q-A0: documentary technology qualification preflight

31 December 2026 · Qualification research agent · **Documentary candidate, corrected under Q-A0-CORR-001. Independent focused review is recorded on [PR #322](https://github.com/Fkenogo/11THONUS/pull/322), not here. No provider selected. No test run. Q-A, Q-B and engineering remain on HOLD.**

Authority: [issue #321](https://github.com/Fkenogo/11THONUS/issues/321), [R05-D03](https://github.com/Fkenogo/11THONUS/pull/320#issuecomment-8247761012). Corrections follow the [Technical Lead disposition](https://github.com/Fkenogo/11THONUS/pull/322#issuecomment-8248285912). Budget and spend: USD 0.

## 0. Headline findings for the Technical Lead

1. **The baseline runtime is past end of life.** `functions/package.json` pins Node 20. Google's [runtime support table](https://docs.cloud.google.com/functions/docs/runtime-support) lists Node 20 as deprecated on 30 April 2026 and decommissioned on 30 October 2026: workloads can no longer be created or updated on it, and existing ones "may be disabled". The [Firebase page](https://firebase.google.com/docs/functions/manage-functions) still lists Node 20 without dates. The "retain Firebase/Node" comparator therefore needs a runtime upgrade of its own. Deployed runtime state was not inspected.
2. **WorkOS leaves two needs open.** Its documentation states AuthKit access tokens carry no `amr`, `acr` or MFA-completion claim. Exact factor removal for AuthKit users needs confirmation (delete is in the standalone MFA API reference). No phone or SMS primary sign-in was found for hosted AuthKit (hosted MFA is TOTP; SMS appears as a standalone MFA API for US numbers and a risk challenge). The current code accepts `phone_otp`, and DEC-SEC-005 R3/R9 require server-verified MFA evidence.
3. **R5 is documentary-unproven for every identity candidate.** Nothing read gives a confirmed revoke-all-sessions operation by user ID that also ends already-issued access tokens as seen by a service verifying them offline. Supabase states access tokens of revoked sessions stay valid until expiry, and Keycloak's admin guide says the realm-wide sign-out of all sessions does not revoke outstanding access tokens; its per-user wording differs, and the effect on offline verification is unproven. An 11thONUS-side cutoff is a candidate mitigation to test, not an assumed pass.
4. **`main` does not yet implement three accepted rules** (section 1.6). Testing current `main` shows how the existing engine behaves; it cannot show target parity (section 6).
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
- **DEC-AUTH-002** (CONFIRMED, 8 September 2026): "a separately controlled external managed identity-provider boundary". It approves no provider; its text still records Auth0 as the then-leading, unselected candidate. This report changes none of it.
- **AUTH-ARCH-003** ([§A.11](../05-implementation/reports/AUTH-ARCH-003-authentication-architecture-and-candidate-reassessment-2026-09-10.md)): Supabase Auth self-hosted is the Founder **qualification preference**, Keycloak the principal fallback/control, neither selected; the Founder clarification records that the external managed IdP boundary is unchanged.
- **Miledge direction:** [MV-IDENTITY-QUAL-002](https://github.com/Fkenogo/miledge-ventures/blob/747052dd665000afd25fb24c03933c61fe6edbda/docs/miledge-ventures-knowledge/08-reports/MV-IDENTITY-QUAL-002/01-QUAL-001-Closure-and-Decision-Reconciliation.md) D-02: WorkOS the preferred **managed** qualification candidate, Keycloak the principal self-hosted alternative, no final selection. MTAIP-001 lets products differ.

Two questions are separate:

| Question | What it fixes | Status |
|---|---|---|
| **External identity authority** | Credentials, factors and sessions are issued and held by an identity system separate from 11thONUS application code and data; 11thONUS keeps permanent identity, membership and permissions behind an adapter | Required by DEC-AUTH-002; applies to all three candidates, and each deployment must show it (separate runtime, database and administrative credentials) |
| **Managed-service operation** | Who patches, scales, backs up and answers incidents | Managed-provider-first is the portfolio preference (WorkOS). Self-hosted Supabase Auth and Keycloak put operation on us |

WorkOS, Supabase Auth self-hosted and Keycloak all remain qualification candidates. Whether a self-operated provider satisfies the word "managed" must be disposed of before any self-hosted **selection**; it does not block local testing. R1–R10 apply unchanged whoever operates the service.

### 2.2 PostgreSQL hosting

| Criterion | Neon (candidate) | Cloud SQL (prior preferred) |
|---|---|---|
| Regions | EU: Frankfurt, London; no African region listed; fixed at project creation ([regions](https://neon.com/docs/introduction/regions), 2026-11-21) | `europe-west1` is the current platform region; per-feature availability not re-verified |
| Price | Launch $0.106 per CU-hour, Scale $0.222; storage $0.35/GB-month; history $0.20/GB-month; 500 GB egress included then $0.09/GB ([pricing](https://neon.com/pricing), 2026-12-23) | Region of the read figures **unconfirmed** (the page lists Iowa first): vCPU $0.0413/h, memory $0.007/GiB-h, SSD $0.000232877/GiB-h; HA vCPU $0.0826/h, HA memory and storage rates not rechecked ([pricing](https://cloud.google.com/sql/pricing)). `europe-west1` price unknown |
| Pooling | PgBouncer transaction mode; no session `SET`, `LISTEN`, session advisory locks; protocol prepared statements supported ([pooling](https://neon.com/docs/connect/connection-pooling), 2026-12-22). Transaction advisory locks not stated | Built-in managed pooling requires Enterprise Plus ([page](https://docs.cloud.google.com/sql/docs/postgres/managed-connection-pooling)); Cloud Run built-in socket limit 100 connections per instance ([page](https://docs.cloud.google.com/sql/docs/postgres/connect-run)) |
| Idle behaviour | Suspends after 5 minutes (can be disabled on paid plans); wake "a few hundred milliseconds" ([lifecycle](https://neon.com/docs/introduction/compute-lifecycle), 2026-09-16) | Always-on instance |
| Recovery | History window: 6 h Free; default 1 day, maximum 7 days Launch and 30 days Scale ([history window](https://neon.com/docs/postgres/backup-restore/history-window), 2026-11-29) | PITR creates a new instance; automated backups configurable 1–365 retained ([backups](https://docs.cloud.google.com/sql/docs/postgres/backup-recovery/backups)); log retention days unknown |
| SLA | Service credits below 99.95%, Business/Scale plans only ([SLA](https://neon.com/docs/legal/sla), 2026-10-23); Launch not covered | Shared-core types excluded from SLA; dedicated percentage not read |
| Unresolved | Pages conflict on whether spend limits suspend or only alert | Smallest supported production shape in region |

### 2.3 Compute and static delivery

| Criterion | Cloudflare Workers + static assets (candidate) | Firebase Functions 2nd gen / Cloud Run + Hosting (baseline; conventional Node) |
|---|---|---|
| Price | Paid from $5/month: 10M requests and 30M CPU-ms included, then $0.30/M and $0.02/M CPU-ms; static asset requests free ([pricing](https://developers.cloudflare.com/workers/platform/pricing/), 2026-12-21) | Cloud Run request-based us-central1: $0.000024/vCPU-s, $0.0000025/GiB-s, $0.40/M requests, with free tier ([pricing](https://cloud.google.com/run/pricing)); Scheduler 3 jobs free per billing account, then $0.10 per job per 31 days ([pricing](https://cloud.google.com/scheduler/pricing)) |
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
| R7: list factor IDs, delete exactly one | `GET …/users/{id}/auth_factors` ([ref](https://workos.com/docs/reference/authkit/mfa)); delete by ID documented only in the standalone MFA API, `DELETE /auth/factors/{id}` ([ref](https://workos.com/docs/reference/mfa/factor/delete)); the [MFA guide](https://workos.com/docs/authkit/mfa) points to it for removing a TOTP factor, but the AuthKit MFA reference lists no delete; applicability to AuthKit user factors needs confirmation, and ID immutability and race behaviour are not stated | [`listFactors`](https://supabase.com/docs/reference/javascript/auth-admin-listfactors) and [`deleteFactor`](https://supabase.com/docs/reference/javascript/auth-admin-mfa-deletefactor) documented; deletion lowers sessions verified with that factor to `aal1`; immutability not stated | Admin `GET …/credentials`, `DELETE …/credentials/{credentialId}` in [`UserResource.java`](https://raw.githubusercontent.com/keycloak/keycloak/main/services/src/main/java/org/keycloak/services/resources/admin/UserResource.java) (main branch, not a release tag); race behaviour unproven |
| R5: revoke all sessions, confirmed | List, then revoke per `session_id`; synchronicity and effect on issued tokens not stated ([sessions](https://workos.com/docs/reference/authkit/session)) | The [`signOut` reference](https://supabase.com/docs/reference/javascript/auth-admin-signout) read takes a user JWT, not a user ID; no revoke-by-user-ID operation found in the pages read; revoked sessions' access tokens stay valid until `exp` ([signout](https://supabase.com/docs/guides/auth/signout)) | Admin `POST …/logout` removes all user sessions and sets the user's not-before (same source); [admin guide](https://www.keycloak.org/docs/latest/server_admin/index.html) (26.8.4): realm-wide sign-out does not revoke outstanding access tokens, while its per-user compromised-account wording says that user's active tokens are invalidated; confirmed effect on offline verification unproven |
| R3/R9: server-verifiable MFA | **No MFA claim in token**; vendor suggests app-held session-bound record ([MFA](https://workos.com/docs/authkit/mfa)) | `aal`, `amr` claims ([MFA](https://supabase.com/docs/guides/auth/auth-mfa)) | `acr` stated in earlier read; `amr` unknown |
| Phone / Google / email | Phone primary sign-in not found; social login and email/password listed; Google not named on pages read | Phone, Google, password | Google and TOTP listed; SMS not stated |
| Cost | AuthKit free to 1M MAU; custom domain $99/month; audit streaming and retention extra ([pricing](https://workos.com/pricing)) | Software free; infrastructure and operation are ours ([self-hosting](https://supabase.com/docs/guides/self-hosting)); managed Pro differs from self-hosting | Software free; hosting and operation ours |
| Residency | Not stated ([security](https://workos.com/security)) | Chosen host | Chosen host |
| Export/import | Migration guides exist, not read; TOTP secret accepted on factor create | Not read | Not read |
| Audit | Paid add-ons; default retention unknown | Managed plans list retention; self-hosted unknown | User and admin events listed, detail unread |

**R-invariant fit.** R1, R2, R4, R6, R8 and R10 and the persistent request record in R7 are application-owned under any candidate and must be built and tested by 11thONUS. Provider fit turns on R5, R7 (exact deletion and replacement safety) and R9 (fresh challenge and server evidence). R3, R9 and R10 wording refers to Firebase claims; a provider change needs a controlled mapping of that evidence requirement with no weakening.

No candidate passes or fails on this evidence. Prior [AUTH-ARCH-003](../05-implementation/reports/AUTH-ARCH-003-authentication-architecture-and-candidate-reassessment-2026-09-10.md) §G findings are consistent with the Keycloak rows.

### 2.5 Tenancy and privacy

Tenant isolation is enforced in application code (no database row-level security), so no host or identity change supplies it. Neon and Cloudflare would add processors and move data to Frankfurt or London at nearest; Cloudflare execution is global unless restricted. DEC-LEGAL-006 covers the current cross-border position; whether it extends to new processors or regions is a question for the legal owner. No compliance claim is made.

### 2.6 Cost scenarios

**All volumes and sizes below are invented planning inputs, not forecasts.** Monthly request counts here are not the test rates in section 4.1: 1M, 10M and 50M average about 0.4, 3.8 and 19 requests/second, whereas 10, 50 and 200 requests/second sustained for 730 h would be about 26M, 131M and 526M requests. USD per month, excluding tax, egress, history/backup storage, logs, support and staff time.

| Input | Pilot | Operating | Peak |
|---|---|---|---|
| API requests / avg CPU | 1M / 20 ms | 10M / 20 ms | 50M / 20 ms |
| DB size (always on, 730 h) / storage | 0.25 CU / 1 GB | 1 CU / 10 GB | 4 CU / 50 GB |
| Neon Launch | 19.70 | 80.88 | 327.02 |
| Neon Scale (SLA-eligible) | 40.87 | 165.56 | 665.74 |
| Workers Paid | 5.00 | 8.40 | 36.40 |
| Cloud SQL, **region unconfirmed**, no HA (db-f1-micro 1 GB; 1 vCPU/3.75 GiB 10 GB; 4 vCPU/15 GiB 50 GB) | 7.84 | 51.01 | 205.75 |
| Same with HA (assumed 2×) | 15.67 | 102.02 | 411.49 |
| Cloud Run request-based (100 ms billed, 1 vCPU, 0.25 GiB, no concurrency; illustrative at 100 ms, longer database waits cost more) | about 0 | about 23 | about 137 |
| WorkOS base (authenticated actors under 1M) | 0 (+99 custom domain) | 0 (+99) | 0 (+99) |
| Supabase / Keycloak self-hosted | unpriced: at least a runtime, database, backups, monitoring and an operator |||

Arithmetic: Neon = CU × 730 × CU-hour rate + GB × $0.35. Workers = $5 + $0.30 per million requests above 10M + $0.02 per million CPU-ms above 30M. Cloud SQL dedicated = 730 × (vCPU × $0.0413 + GiB × $0.007) + GB × $0.17 (read hourly storage rate × 730; GB and GiB treated as equal). The db-f1-micro figure uses a shared-core rate from the first read that the recheck did not re-confirm. Cloud Run = vCPU-seconds above 180,000 × $0.000024 + GiB-seconds above 360,000 × $0.0000025 + requests above 2M × $0.40 per million.

**Regional comparison is unsupported.** Cloud SQL figures have no confirmed region, Cloud Run figures are us-central1, neither is `europe-west1`, and Neon and Workers publish no regional split on the pages read. Do not rank hosts on this table. Rows are not like-for-like: db-f1-micro has no SLA, Neon CU and Cloud SQL vCPU shapes differ, and HA differs by product. Judgement, not a price comparison: at these volumes, differences of this size would not by themselves justify a migration; engineering effort, R5/R7 fit, recovery and operating ownership should dominate.

## 3. Reusable Miledge evidence

Read read-only at `Fkenogo/miledge-ventures` `747052dd665000afd25fb24c03933c61fe6edbda` (the commit R04 pins). No other project's resources were accessed and no other project's test result is cited. Reusable as method: MTAIP-001, MPI-001/004 isolation and custody, MV-IDENTITY-QUAL-002 candidate order, MOA-001 separation. Gaps specific to 11thONUS: R1–R10, item-stream concurrency, commercial ledger, reusable participant code, channel attribution.

### 3.1 Recovery standards

A text search of that repository's `docs/` found **no portfolio RPO, RTO, backup-retention or restore-drill standard**. This does not cover other repositories or systems.

| Applicable material | What it covers | Limit |
|---|---|---|
| MPI-004 §4 | Recovery of local development credentials (separately stored encrypted backup; local-only is insufficient) | Not application data |
| MOA-001 §4.1 | Lost-MFA recovery for Operators: owned, audited, no self-service bypass | Operator access only; conditionally approved |
| MTAIP-001 | Provider qualification must test recovery and revocation where security-critical | No targets |
| `MV-RECOVERY-001` | Named by MPI-004 §4 | **Referenced, not located** in that clone; ask the Miledge recovery owner |
| MV-IDENTITY-QUAL-002 D-08 | Resolve production ownership, security and recovery before adoption | VIUWA-scoped qualification; no targets |

**Unresolved:** RPO and RTO per data class; retention; restore-drill frequency; backup location independent of the primary provider; key custody; named recovery owner; identity-provider data and factor recovery; a consistent Firestore/PostgreSQL recovery point during transition. DEC-TECH-010 and DEC-PROV-006 remain open. Owners: Technical Lead and Founder. None is proposed here.

## 4. Qualification streams

Status for every stream: **NOT TESTED**. Stage for each stream is in section 6. Size is relative assignment size (S, M, L), not a time estimate.

| Q | Direct documentary evidence | Unknown / unproven | Proposed test | Pass / fail | Owner · prerequisite · size |
|---|---|---|---|---|---|
| 01 Portability | §1.1, 1.3, 1.4 | Per-callable contract, caller, error and retry map | Export-by-export map; replay contract fixtures through a port adapter | Pass: every export mapped or explicitly retired with consumer evidence, same results and errors. Fail: unmapped path or core rewrite to fit a host | Qualification agent · exact baseline · M |
| 02 Data semantics | §1.2; vendor pooling pages | Behaviour under transaction pooling, caching, crash/retry | Fresh migrate and upgrade; concurrent record/verify/redeem, run separately on the lanes in section 6.1; process kill mid-transaction | Pass: zero lost/duplicate unit, reward, charge; schema checksums match; least-privilege runtime role. Fail: any duplicate or loss | Qualification agent + TL · item-stream design decided for target assertions · L |
| 03 Identity | §1.5, §2.4 | R5, R7, R9, phone sign-in, subject migration | R1–R10 negative suite including F1→F2 stale recovery, revoke failure, token reuse; wrong issuer/audience/expiry | Pass: all invariants observed. Fail: any R5/R7 bypass or unconfirmed revoke treated as success | TL + qualification agent · managed/self-hosted reading; permission to install local candidates · L |
| 04 Runtime/hosting | §2.3 | Cold/warm latency, connection budget, CPU use, Firestore access from Workers | Same workload on Node and `workerd` locally; hosted p50/p95/p99 only under a hosted gate | Pass: no unsupported dependency; limits hold at agreed load. Fail: dropped job, double effect | Qualification agent · TL sets load and SLO · M |
| 05 Integration/events | §1.1 outbox finding | No channel, partner or event delivery implementation | Contract tests for two-channel journey, replay and dedup on a designed outbox | Pass: same identity and stream, no cross-tenant access. Fail: partner self-verification or duplicate reward | TL · integration contract design (absent) · M, blocked |
| 06 Migration/recovery | §1.3, 1.7 | No inventory counts, tooling, RPO/RTO | Synthetic export/import, idempotent rerun, shadow compare, independent restore | Pass: counts and checksums reconcile; restore meets agreed RPO/RTO. Fail: any unexplained difference | TL + Miledge recovery owner · RPO/RTO and source-of-truth map · L, blocked |
| 07 Cost/ops/privacy | §2 | Regional prices, support, residency, operator load | Dated quote sheet per scenario; owner and access register | Pass: every resource owned and priced, constraints reviewed. Fail: unbounded billing or unowned recovery | TL + Founder/legal as needed · realistic volumes · S |
| 08 Regression/review | §1.6, 1.7 | Target behaviour not implemented | R04 rule tests (36 units; 8+5; 5 A + 5 B; hold/grace; trial 3; no redemption charge) then independent review | Pass: all observed on exact candidate. Fail: any rule deviation | Independent reviewer · engineering E-A or a test-only harness · L, blocked |

### 4.1 Proposed synthetic workload profiles

| Profile | Concurrent clients | Offered requests/second |
|---|---|---|
| Pilot | 20 | 10 |
| Growing | 100 | 50 |
| Stress | 500 | 200 |

**Planning assumptions only.** They are not approved service levels, forecasts or capacity claims, and no latency, availability, RPO or RTO target is attached. Operation mix, payload size, duration and data volume are unresolved; a test must record the values it uses.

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

## 6. Qualification sequence (proposed; each stage needs its own authorisation)

**Fixtures (synthetic only):** two businesses; two programmes; items A and B; participants with unique, duplicate and recycled telephone numbers; one organisation; owner, manager, staff and two platform administrators; pending, held, verified and rejected purchases; outstanding and redeemed rewards; trial and paid capacity, including exhausted.

### 6.1 Two claims that must not be mixed

**Existing-engine characterisation** asks whether today's code keeps its own transaction integrity when the connection path or runtime changes. **Target-rule qualification** asks whether a candidate satisfies accepted requirements. A pass on the first says nothing about the second, and no parity claim follows from it.

Existing tests that expect legacy behaviour (under `functions/src/domains`), to be labelled **LEGACY** in any results:

| Test | Legacy expectation | Accepted requirement |
|---|---|---|
| `purchase/services/confirmRedemptionCommand.postgres.test.ts` lines 472, 517, 2025 | Redemption opens the next cycle | Earning independent of redemption (DEC-LOY-021) |
| Schema migration `0010_loyalty_cycles.sql` | One current cycle per customer and programme | One stream per qualifying item (DEC-LOY-019) |
| `commercial/commercialAdministration.postgres.test.ts` lines 457–602 | Trial grant of 3 to 5 units accepted | Exactly 3 standard trial units (DEC-SUB-015) |

The same-item race in `purchaseCommands.postgres.test.ts` line 1616 (exactly one current cycle) stays a target requirement, although its count query is not scoped by item. **To classify** before use as parity evidence: the pending-allocation expectations in `confirmRedemptionCommand.postgres.test.ts` (from lines 1180 and 1226) and `purchaseCommands.postgres.test.ts` line 1559.

This list comes from test names and targeted reading; it is not a full audit. Target requirements stay as accepted: item-specific earning streams; earning and redemption independent; three standard trial units; one commercial consumption unit per completed earning circle; no further consumption charge at redemption; existing verification, admission, hold, grace and reward protection.

Evidence lanes, reported separately:

| Lane | Shows | Does not show |
|---|---|---|
| L1 Node, direct PostgreSQL 16 | Baseline engine behaviour | Pooling or edge behaviour |
| L2 Node, PostgreSQL through local PgBouncer in transaction mode | Behaviour under transaction pooling | Neon's or Hyperdrive's pooler |
| L3 Local `workerd`, direct PostgreSQL | Driver and runtime compatibility locally | Pooled behaviour, hosted limits, latency |
| L4 Local `workerd` through local PgBouncer | Combined local path | Hyperdrive, Neon or Cloudflare |
| H Hosted (later gate) | The provider actually used | Other providers |

The existing purchase suites also need the Firestore emulator (`FIRESTORE_EMULATOR_HOST`) and run under vitest on Node. They serve L1 and L2 only. L3 and L4 need a separate harness, and cases that depend on Firestore may be BLOCKED there, because `firebase-admin` in Workers is unverified.

**No local lane is hosted Neon, Hyperdrive or Cloudflare qualification.**

### 6.2 Stages

| Stage | Streams and content | Entry | Measurable exit | Stop when |
|---|---|---|---|---|
| **Q-A1** (first; Firestore emulator needed, see 6.4) | Q-02 characterisation of the existing engine, L1 to L4; Q-04 local compatibility only | Separate assignment (section 6.4) | Every selected case has PASS/FAIL/BLOCKED per lane; zero duplicate or lost unit, reward or charge; connections never exceed the configured maximum | Any duplicate or loss; engine change needed; credentials or spend needed |
| Q-A2 | Q-03 local R5/R7/R9 suite on self-hosted Supabase Auth; Keycloak if a hard invariant fails (AUTH-ARCH-003) | Install and container approval | Each invariant observed PASS/FAIL/BLOCKED | Hard-invariant failure |
| Q-A3 | Documentary only: WorkOS open items (revocation effect, factor deletion for AuthKit users, factor immutability, phone, residency) and written vendor questions | TL request | Each item sourced or recorded as a gap | Account or terms acceptance needed |
| Q-A3-LIVE | Q-03 tests against a hosted identity provider | Separate account, terms and data gate | As Q-A2, on the provider | Spend or real data needed |
| Q-A4 | Q-01 contract map; Q-07 dated cost, region and ownership sheet | TL volumes and region | Every export mapped or blocked; every resource has a price source and owner | — |
| Q-E | Engineering prerequisites (section 6.3) | Separate engineering release | Accepted and merged under programme rules | Outside qualification authority |
| Q-B1 | Q-02 and Q-08 target-rule tests | Q-E items 1 to 3 | R04 rule tests all observed on an exact candidate | Any rule deviation |
| Q-B2 | Q-05 integration and events; Q-06 migration and recovery | Q-E items 4, 6 and 7; agreed RPO/RTO | Replay without duplicate; counts and checksums reconcile; restore meets targets | Unexplained difference |
| Q-H | Q-02, Q-04, Q-07 hosted, using the profiles in 4.1 | Q-A1 result; account, budget and region approval | Integrity holds; latency, errors and connections recorded, judged only against approved targets | Spend limit or integrity failure |
| Q-B3 | Q-08 independent review of the exact candidate and evidence | All relevant stages | Review verdict with no open blocker | Blocker open |

### 6.3 Engineering prerequisites for target-system verification

None is released or implemented by this report.

1. Item-specific streams in schema and allocation (evaluate PR #312).
2. Earning independent of redemption, with multiple outstanding rewards.
3. Fixed three-unit standard trial.
4. A delivered, replay-safe event path (no outbox drain has a production caller).
5. Identity adapter, subject mapping and DEC-SEC-005 recovery for the candidate under test.
6. One PostgreSQL authority for identity, membership and permissions, with migration tooling.
7. Participant code, representative and channel model.
8. Compute adapter for the 60 callables, scheduled job and trigger on the candidate runtime.

Admission, hold and grace verification also needs the admission gate deliberately enabled in the test configuration.

### 6.4 Updated proposed Q-A1 assignment (not authorised, not executed)

- **Title:** 11THONUS-REALIGN-001-Q-A1, existing-engine transaction characterisation.
- **Baseline:** an exact `main` SHA fixed at release.
- **Scope:** lanes L1 to L4 (existing suites on L1 and L2, separate harness on L3 and L4); existing PostgreSQL suites plus concurrent record, verify and redeem, held-purchase admission with the gate enabled, and process kill mid-transaction. Harness kept outside application source.
- **Permissions needed:** install PostgreSQL 16, PgBouncer, `wrangler`, the Firebase CLI with the Firestore emulator and its Java runtime, and the repository's existing dependencies, all locally; run tests on synthetic data.
- **Parameters:** profiles in 4.1; record mix, duration and pool sizes used.
- **Evidence:** exact versions and config, logs per lane, PASS/FAIL/BLOCKED per case, LEGACY labels, connection counts, latency as observation only.
- **Excluded:** provider accounts, hosted resources, application or schema changes, target parity claims, spend (USD 0).
- **Entry:** Technical Lead closure of Q-A0 and a separate Q-A1 release. **Stop** at Technical Lead handover.

## 7. Limitations

- No installation, test, build, provider or account access, deployment or data access. Live runtime, preview, environment configuration and Firestore/PostgreSQL contents are **unknown**.
- Source inventory is by text search and targeted reading, not call-graph analysis.
- Vendor facts are one-day documentary reads through a summarising fetch tool. Rechecked on 31 December 2026: Node 20 dates; WorkOS MFA, sessions and factor endpoints; Supabase sign-out, factor and MFA pages; Keycloak admin source and guide; Neon, Workers, Cloud Run, Cloud SQL and Scheduler prices; Workers, Hyperdrive and Neon limits. Not rechecked: Neon regions and idle behaviour, Cloudflare cron, placement and assets pages, Cloud Run/Functions quotas, Cloud SQL feature pages, WorkOS security, custom-domain and add-on prices.
- Unread: Cloud SQL `europe-west1` prices and log retention, WorkOS export guides, Supabase export/restore.
- This report is the author's assessment, not independent review.
