# 11THONUS-REALIGN-001 — R03 capability architecture

> **R05-B prior architecture authority:** DEC-DATA-008 already approves PostgreSQL as authoritative durable transactional datastore, with Cloud SQL for PostgreSQL the previously approved preferred server-side managed host/access direction. The mixed Firebase/PostgreSQL implementation is a transition baseline, not approved dual authoritative target. Neon/Cloudflare evaluation candidates require a governed comparison and new disposition if selected; no automatic supersession, provisioning or migration. DEC-AUTH-002 already approves a separately controlled external managed IdP boundary (Firebase Auth is not the target) and DEC-SEC-004/005 TOTP-only internal Administrator recovery invariants remain binding, including R5 confirmed provider-session revocation before factor removal, R7 exact enrollment/stale replacement protection, no bypass, no self-approval. Project AUTH-ARCH-003 (PR #243) records Supabase Auth self-hosted qualification preference, Keycloak fallback/control, Auth0 incomplete/not selected; Miledge WorkOS preferred managed candidate is a proposed comparison, not automatic supersession. No provider chosen; MOA applicability and any change to prior project-specific policy require explicit reconciliation.

> **R05 authority reconciliation (2026-12-30):** DEC-LOY-019 is the Founder-approved October item-specific Circle decision from PR #311 (merged to the open Staff Counter branch, not main); DEC-LOY-021 is the December independent earning/redemption amendment originally mislabelled DEC-LOY-019 on PR #320. Each stream is business + permanent beneficiary + programme + qualifying item. No pooling across distinct items; one active earning Circle per item stream, independently outstanding rewards; different item streams may earn concurrently. Existing business-level capacity and item-specific reservation/grace apply. No engineering authority. Item-specific additive schema PR #312 remains unmerged; source baseline observations still apply to main. R05 supersedes prior programme-only stream recommendation.


Date: 2026-12-30 · Owner: Technical Lead · Status: documentation candidate, not a technical freeze or implementation authorisation.
Source baseline: `Fkenogo/11THONUS` main `ebcc5d06771f69cf4f8001948e10646f451a83ab`; draft PR #320 branch `docs/11thonus-strategy-001` at `35de8c9a7cfd7a1d0500e282f5e8b0a23af78e61` before R03. Source observations are limited to that revision; they are not runtime or deployment claims.

## 1. Authority and scope

[Constitution v1.2 candidate](../00-governance/platform-constitution.md), [Decision Register](../00-governance/decisions/decision-register.md), [R02 working record](../00-governance/11THONUS-STRATEGY-001.md), [PRD](../01-product/prd/README.md) and [RTM](../00-governance/requirements-traceability-matrix.md) govern. DEC-GOV-012, DEC-LOY-021, DEC-ID-007/008, DEC-LOY-020 and DEC-SUB-015 are Founder directions. Prior DEC-LOY-008 superseded; DEC-LOY-002 only partially superseded; DEC-SUB-014 only narrowed for trial. Preserve non-conflicting decisions and previous implementation evidence. This record proposes logical boundaries, not new approved product decisions, physical services, providers, schemas, or engineering tasks.

**Recommendation:** one independent loyalty infrastructure core, shared across first-party and authorised partner experiences. Reuse domain services and transactional evidence where suitable; adapt genuine mismatches; replace Firebase-specific dependencies subject to qualification. Do not split into networked microservices merely because capabilities are named separately. PEWA launch remains independent and no integration is authorised.

## 2. Target logical capability map

| Capability | Owns / authoritative state | Explicit boundary |
|---|---|---|
| Participant and recognition | Permanent person/organisation ID, reusable code, telephone matching references, recovery/association history | Telephone, code, QR, partner account and authentication subject are references, not account access. No mandatory standalone account for integrated users or ordinary initial participation. |
| Authentication and authorisation | Evidence of actor/session and scoped role/grant evaluation, accountable representative | Separate acting person, beneficiary, business, channel, and payer; no automatic trust from channel token or code. |
| Business and channel relationships | One business ID, owner, branches, distributor agreements, channel grants and revocation | Business owns its programmes and history; distributor is not owner or canonical activation authority. |
| Programme and eligibility | Business-owned programme identity, version, qualifying items and policy | Same programme across authorised channels, no distributor-created duplicate stream; programme-version policy governs eligibility. |
| Purchase and attribution | Immutable purchase evidence, originating channel, beneficiary, policy/version, verification and review decisions | A booking/referral is not verification; quote identifies beneficiary not authority; no automatic dual allocation. |
| Earning and reward | Verified-unit allocation, circle sequence, earned reward and independent redemption evidence | One active earning circle per beneficiary/programme/qualifying item (business scoped); distinct item streams may be active concurrently; completed circles can have outstanding rewards; no commercial charge at redemption. |
| Commercial | Business account, capacity, reservation, consumption, price snapshot, payer relationship, settlement and audit | Exactly 3 initial standard trial units; one commercial unit consumed per completed circle; distributor funder is not loyalty owner; no pooled credit or implied wholesale. |
| Experience and integration | First-party interfaces and authorised partner presentation, commands, projections and event delivery | Core owns outcomes; channels cannot mutate core rows or assert verification/permission without authority. Co-branding; standalone experience retained; partner-specific identity and session lifecycle separate. |
| Platform administration / operations | Canonical activation, sensitive grants, commercial adjustment, support/audit and reconciliation | Platform Administrator + current owner Terms for activation; least-authority commands; no distributor or staff escalation. |
| Supporting capabilities | Commerce classification, notifications, reporting, observability and recovery | Read models do not decide entitlements; qualification of transport and hosting separate from domain rules. |

Illustrative data flow (logical, not a deployment topology):

```text
First-party / authorised distributor channels
                 |
         scoped command boundary
                 |
Identity + actor/grant resolution -> business + programme policy
                 |
Purchase evidence -> verification/review -> admission decision
                 |                             |
                 |                      commercial reservation
                 v                             |
       verified units + earning allocation ----+
                 |
         threshold 10 -> reward available -> independent redemption
                 |             |
                 |       durable completion evidence
                 |             v
                 |      commercial consumption / reconciliation
                 v
       scoped read models, audit and events
```

## 3. Source evidence and disposition

Paths are relative to repository root. Observed source is neither accepted target architecture nor proof of deployed behaviour. Retain/adapt refers to design and source candidates subject to compatibility tests, not a code decision.

| Capability | Current source observation at baseline | Candidate disposition |
|---|---|---|
| Runtime | `functions/package.json`: Node 20, firebase-admin, firebase-functions, pg; `apps/web/package.json` includes Firebase; `functions/src/index.ts` uses Firebase HTTPS, scheduler, Firestore triggers | Replace runtime-specific coupling progressively; no provider selection; map each trigger, callable and auth adapter before withdrawal. |
| Identity | `functions/src/domains/identity/repositories/customerIdentityRepository.ts` uses Firestore transaction, requires review of identity/reference creation; `identity/services/identityLifecycleService.ts` recovers existing ID; `loyaltyNumber/services/loyaltyNumberIssuanceService.ts` takes existing assignment and eligibility | Retain identity continuity/code semantics; adapt storage, recognised account-less participation, phone collision/recovery and organisation ownership. |
| Permissions/business | `functions/src/domains/permissions/service/evaluatePermissionService.ts` Firestore orchestrator delegates to pure evaluator; `business/services/businessActivationCommand.ts` explicitly preserves administrator-only activation | Reuse pure decision semantics and audited commands; adapt backing store, distinguish scoped distributor, owner and individual representative; preserve Terms/activation boundary. |
| Programme | `functions/src/domains/rewardProgram/`, `qualifyingItem/` and SQL migrations `0001_create_reward_programs.sql`, `0002_create_reward_program_versions.sql`, `0016_create_qualifying_items.sql`, `0017_create_reward_program_version_qualifying_items.sql` under `functions/src/infrastructure/postgres/migrations/` are present | Retain programme/version/qualifying-item ownership as candidate; add channel/attribution policy crosswalk; do not move historical purchases to a new programme/version. |
| Verification | `functions/src/domains/purchase/services/verifyPurchaseCommand.ts` describes locked transaction, creation version and verify, with optional admission port; `purchaseAdmissionGate.ts` default is off; index reads `PURCHASE_ADMISSION_GATE_MODE` | Adapt actor resolution/beneficiary, eligibility, review, idempotency and mandatory target admission; qualify every transport path and fail closed. Actual hosted mode unknown. Do not equate optional source gate with target enforcement. |
| Earning | `functions/src/domains/purchase/services/admitPurchaseToLoyalty.ts` allocates only to current active cycle and leaves remaining quantity pending; inserts reward at threshold 10. Migration `0010_loyalty_cycles.sql` unique current index includes active AND reward_available | Material adaptation necessary; preserve transactional allocation, event history and threshold uniqueness; replace redemption-dependent current-slot invariant with one active earning circle per item stream; require forward-allocation and reservation qualification. |
| Redemption | `functions/src/domains/purchase/services/confirmRedemptionCommand.ts` comments and workflow close cycle, create next and forward-allocate pending; current permission, idempotency and lock semantics documented | Retain once-only authorised online confirmation and evidence; remove earning progression side effect under governed future engineering. Reward selection must resolve exact reward and governing version. No token/PIN/offline substitute or extra fee. |
| Commercial | `functions/src/domains/commercial/services/commercialAdmission.ts` uses purchase-defined port; lock after purchase/stream/cycle, reservation/earmarks recorded in same transaction; `projectCommercialConsumption.ts` projects from eligible reward source, not redemption; `grantTrial.ts` explicitly allows administrator choice 3–5 | Retain ledger, reservations, hold/recovery, commercial projection and idempotent reconciliation; adapt exact standard grant 3 and funding/settlement relationships; qualify admission across multiple circles and projection replay. Do not retrospectively change grants or historical ledger. |
| Experience | `apps/web/src/RootEntry.tsx` uses Firebase Auth and redirects unauthenticated users to sign-in; customer/business areas under `apps/web/src/`; composition root binds customer identity and commercial admission | Retain useful experience and projections; adapt participant entry/partner context and transport; shared core, distinct interfaces, no new PEWA dependency. |
| Cross-cutting | PostgreSQL migration runner and migrations exist alongside Firebase source and opaque Firestore references in `0010_loyalty_cycles.sql` | Hybrid source baseline; R04 must inventory authoritative data, dual-store invariants, migration/recovery, identity references and provider replacement risk. Historical Firebase-native classification not a target technology decision. |

No end-to-end test, provider evaluation, live infrastructure or deployment check conducted. Reuse candidates require independent validation; no claim that a capability is complete.

## 4. Lifecycle and capacity design constraints

- Stream key is canonical beneficiary + business + programme + qualifying item (not channel, payer, telephone or authentication subject). Maintain stable references; version recorded on purchase and governing cycle without rewriting previous reward terms. Existing creation-time version and first-allocation binding are the candidate starting point.
- At each threshold of 10 admitted verified units, create exactly one reward and one durable completion/consumption identity. Do not await redemption to make room for a next earning circle. Reward remains available independent of next circle; one active earning circle per item stream at a time; no duplicate reward under replay or concurrency.
- Commercial account remains authoritative; preserve prior admitted position grace, capacity reservation, fair hold order, earned reward protection, recoverable negative balance and price snapshots. Existing code reserves capacity using earmarks; consumption projection may follow asynchronously. R04 must prove completion, reservation and exactly-once accounting with atomic durable evidence, loss/replay recovery and reconciliation. Do not claim synchronous ledger debit is already implemented or mandate a new physical transaction arrangement.
- Proposed technical reconciliation: allocate admitted overflow in deterministic order across successive earning circles without waiting on redemption; reserve each newly begun position as required; preserve purchase-date ordering and first allocated unit version as prior design evidence (DEC-LOY-008 itself remains superseded). Define ordering for equal timestamps, concurrent arrivals, old pending history, version change and correction. 
- Insufficient capacity: preserve existing whole-record admission/hold, active-position grace and immutable evidence; do not silently introduce partial verification/admission, unallocated loss, bypass, or a second commercial rule. An example beginning in an active 8/10 circle with quantity 5 of the same item, and sufficient newly required capacity: complete at 10, retain 3 in next active circle and count one completion. If capacity is insufficient, resolve through the existing governed admission/hold contract; exact indivisible-purchase vs admitted-position grace interaction is an outstanding technical reconciliation requiring evidence before approval. No new commercial policy inferred.
- Existing pending verified units and outstanding rewards require migration/reconciliation design with historical provenance; no bulk release or retroactive charging authorised. Corrections preserve original facts and separate auditable adjustments.

## 5. Identity, integration and commercial contracts to design

- **Recognition:** telephone primary matching reference, canonical ID immutable, one code; normalisation and duplicate detection with safe ambiguity handling, shared/recycled number cases, change/recovery and verified channel assertion. No automatic merge or disclosure solely by phone/code; DEC-ID-004 remains open. Define non-auth ordinary participation and higher-assurance operations independently, with no separate login solely due to channel. 
- **Organisation:** beneficiary owns code; representative is individually attributable and permission-checked at action time; owner grant, delegation, revocation and audit; individual non-delegation unchanged. Programme eligibility identifies qualifying paid/referral event; purchaser, recorder, beneficiary and verifier distinct; no self-verification bypass, synthetic actor or double attribution. Competing attribution and cancellation/reversal rules remain candidates.
- **Business:** authorised distributor proposes/enables onboarding, owner accepts Terms, authorised Platform Administrator activates; revocation ends scoped access, does not delete business, rewards or records; preserve owner and programme authority; reconcile outstanding reporting and settlement on exit.
- **Commercial:** business-level capacity ledger and reporting authoritative; payer relationship separate, scoped to explicit agreement with effective intervals, provenance and reconciliation; direct and distributor collection/settlement identity supported without selecting arrangements or creating pooled credits. USD 2 equivalent per completed circle subject to authorised price snapshots, trial exactly 3 standard units, no redemption fee. No automatic repeat grants, retrospective standardisation or complimentary entitlement (DEC-SUB-013 remains open).
- **Partner boundary:** propose versioned command/query/event contracts for recognition, programme visibility, purchases, verification, reward status/redemption (where authorised), commercial administration (separate restricted scope). Explicit tenant, channel, actor, beneficiary and correlation identifiers; idempotency and replay handling; data minimisation and purpose-bound projection, revocation, scoped errors and event reconciliation. No SDK, live endpoint, webhook, token format or integration build selected.

## 6. Traceability and documentation reconciliation

The following are capability-level mapping anchors, not new requirement IDs or completed technical/test mappings. Read with the RTM rows and the PRD R02 amendments. Historical TRD technical mappings may not be used as target selections.

| Authority / existing RTM anchors | Target capabilities | TRD reconciliation and qualification evidence |
|---|---|---|
| DEC-GOV-012, DEC-ID-007 · OP-005, BR-017/018, FR-CI-001/003/004 | Recognition, experience, integration | Ch 1–9, 10–12, 16, 21: duplicate-safe cross-channel recognition, no required standalone account, reference change preserves code/rewards, denied ambiguous or unauthorised lookup |
| DEC-ID-008 · OP-006, BR-027/031/035 | Business, distributor, channel, programme | Ch 6–12, 18: two channels same business/programme, owner Terms and administrator activation, revoked partner denied while records stay |
| DEC-LOY-020 · PD-010, BR-005/006/016/020/021/022/023, FR-CI-007/008/010 | Referral policy, representative authority, capture and verification | Ch 9–12, 18, 21: intended beneficiary verification, organisation grant/revoke, rejected double attribution/unauthorised recorder, correction audit |
| DEC-LOY-019, DEC-LOY-021, DEC-LOY-002/008 disposition, DEC-LOY-018 | Earning, rewards, commercial admission and projections | Ch 10–11, 15, 17, 19: 36 units of one qualifying item → three completed circles, two outstanding if one redeemed, 6/10 current, three consumption facts; threshold/replay/concurrency and insufficient capacity; old pending/reward history |
| DEC-SUB-015/014 · PD-004/019, BR-028/030 | Commercial, onboarding, reporting | Ch 9–11, 15, 17–20: exact 3 trial grant, one charge per completed circle, no charge at redemption, direct and distributor funding reconciled to same business ledger; preserve earned rewards and negative balance recovery |

TRD 1–7, 8, 9, 10, 11, 12 and 23 carry bounded authority notices; TRD17 already supersession-bound, retained pending governed rewrite. R04 supplies evidence requirements for runtime/database/identity and hosting; R05 closes full TRD chapter-by-chapter and row-level RTM, requirement IDs, index/canonical hierarchy, technology decisions, source-to-test mapping and programme dependencies. No historical status has been promoted to implemented, tested, accepted, merged or deployed.

## 7. R04 qualification handover

> Subsequent documentation: [R04 qualification requirements candidate](11THONUS-REALIGN-001-R04-TECHNOLOGY-QUALIFICATION-REQUIREMENTS.md). It elaborates these inputs, not evidence that qualification or independent review occurred.

| Qualification stream | Required evidence before any selection or implementation |
|---|---|
| Q1 domain/transport separation | Portability inventory of Firebase callables/triggers/auth/session/Firestore access and web SDK; proposed provider-neutral boundaries with equivalence criteria; bounded cost and operational implications. |
| Q2 transactional persistence | Candidate comparison against existing PostgreSQL source; identity uniqueness, locks/concurrent allocation, reservations/ledger, version integrity/outbox; audit, backup/restore and reversible migration for mixed-store baseline. |
| Q3 identity and authorisation | Consult authoritative Miledge portfolio identity direction and project legal/identity constraints; managed and self-hosted candidate comparison, explicit staff/owner vs ordinary participant roles, external assertions, revocation, phone recovery; no provider selection inferred. |
| Q4 application hosting and integration | Runtime compatibility, scheduled/outbox delivery, inbound API idempotency/auth, private data/isolation, logs/recovery, expected usage and bounded cost; compare existing architecture and alternatives without provisioning. |
| Q5 migration and regression | Historical data integrity and testable rollout/rollback criteria for old verification/redemption, pending units, trial grants, accounts, active/outstanding rewards; independent review and acceptance gates. |
| Q6 governance | Update existing Miledge infrastructure disposition only through authorised review; establish exact qualifying requests and costs; no engineering, expenditure or provider sign-up implicit in R04. |

## 8. START-01 / HOV-01

START-01: PR #320 open draft/unmerged; branch start 35de8c9a7cfd7a1d0500e282f5e8b0a23af78e61, main/merge-base ebcc5d06771f69cf4f8001948e10646f451a83ab (24 ahead, 0 behind at check). AGENTS, approved decisions/strategic record, canonical reference, TRD, RTM and selected source reviewed. PASS WITH EXPLICIT LIMITATIONS: remote documentation only; local working tree, runtime, preview, live provider configuration and tests not inspected. No additional spend authorised.

HOV-01 candidate: R03 source assessment, capability map, recommendation, conflicts, crosswalk and R04 inputs recorded. Author self-check only; independent architecture/governance review outstanding. Exact overflow/capacity interaction, historical migration, organisation/partner attribution and grants, and contractual settlement detail unresolved; where they require product policy, return to Founder rather than assume approval. Current owner Technical Lead; next R04 qualification requirements documentation and R05 controlled closure, not coding. Stop before implementation, provider selection/provisioning, migration, testing against live data, merge or deployment. Review exact published candidate before any change of gate.
