> **R05-B (2026-12-30):** [Detailed reconciliation](../05-implementation/11THONUS-REALIGN-001-R05-B-DETAILED-RECONCILIATION.md) governs the candidate disposition; historical execution and acceptance statuses remain unchanged. Engineering, provider qualification, merge and deployment remain on HOLD.

> **R05 navigation:** [R05 programme and governance reconciliation](../05-implementation/11THONUS-REALIGN-001-R05-PROGRAMME-GOVERNANCE-RECONCILIATION.md) is the current candidate reconciliation record; historic provider/programme detail needs review, not automatic adoption. No implementation or qualification authority.

> **R05 authority reconciliation (2026-12-30):** DEC-LOY-019 is the Founder-approved October item-specific Circle decision from PR #311 (merged to the open Staff Counter branch, not main); DEC-LOY-021 is the December independent earning/redemption amendment originally mislabelled DEC-LOY-019 on PR #320. Each stream is business + permanent beneficiary + programme + qualifying item. No pooling across distinct items; one active earning Circle per item stream, independently outstanding rewards; different item streams may earn concurrently. Existing business-level capacity and item-specific reservation/grace apply. No engineering authority.

> **2026-12-30 — R04 navigation (candidate, not new authority):** [Technology qualification requirements](../02-technical/11THONUS-REALIGN-001-R04-TECHNOLOGY-QUALIFICATION-REQUIREMENTS.md) record source and Miledge alignment, candidate comparison and required evidence. No provider selected, qualification run or engineering authority inferred. R05 closure and independent review remain.

> **2026-12-30 — R03 navigation (candidate, not a new authority):** [Capability architecture](../02-technical/11THONUS-REALIGN-001-R03-CAPABILITY-ARCHITECTURE.md) maps approved R01/R02 directions to logical technical boundaries and source conflicts. Existing Firebase-native descriptions, coupled earning/redemption and 3–5 trial are historical where incompatible; no replacement provider, new technical decision or implementation selected. R04 qualification, R05 full TRD/RTM and governance reconciliation outstanding. Engineering held.

## 2026-12-29 — 11THONUS-REALIGN-001 / R01
Founder explicitly approved D-01 and D-02, documentation only, engineering remains on hold. DEC-GOV-012 and DEC-LOY-021 recorded; Constitution v1.2 amendment candidate revises Articles 1–4 and Pillar One. DEC-LOY-008 superseded; DEC-LOY-002 restriction on outstanding rewards alongside further earning is superseded to that extent only. New earning is independent of redemption subject to commercial admission. Historical text remains evidence, not current direction where conflicting. PRD/TRD/RTM, canonical reference body, documentation index and programme reconciliation remain pending; no implementation authority. Changes classified Major / Constitutional amendment. Register and Constitution commits f0c3a8c09270ba34e801d218abb13bb4097804fc and 016aaf0ddea616594a39d2d5fc41cfd41a8e76ea. PR #320 remains unmerged.


---

> **Title:** 11thONUS Canonical Reference  
> **Version:** 1.0 (Phase 1 consolidation) · **Status:** Controlled navigation/reference document · **Classification:** Working (controlled reference — does not override Constitution, PRD or TRD)  
> **Governing document:** 11thONUS Platform Constitution; PRD; TRD  
> **Source-of-truth path:** `docs/00-governance/canonical-reference.md`  
> **Last controlled update:** 2026-12-30 (R02-D04 / DEC-SUB-015 — distributor commercial arrangements and fixed three-unit trial; documentation only). Prior: 2026-12-30 (R02-D03 / DEC-LOY-020 — Founder-approved individual and organisational referral participation; documentation only). Prior: 2026-12-30 (R02-D02 / DEC-ID-008 — Founder-approved business identity and distributor participation; documentation only). Prior: 2026-12-30 (R02-D01 / DEC-ID-007 — Founder-approved product identity direction; documentation only). Prior: 2026-12-30 (11THONUS-REALIGN-001 / R02 candidate; documentation only). Prior: 2026-08-01 (`IDENTITY-ALIGN-001` — §10 MVP Boundaries corrected: "customer identity (phone auth, loyalty number, QR)" baked phone authentication into the scope statement, contradicted by `DEC-IDENTITY-001`'s Authentication Principle (equal providers) and Standard Participation Principle (no mandatory phone verification); corrected to describe identity as provider-independent. See the [Decision Register](decisions/decision-register.md) `DEC-IDENTITY-001` entry.) Previously: 2026-07-16 (Phase 4 — §11 updated: requirement-ID renumbering executed per DEC-GOV-006)

# 11thONUS Canonical Reference

**Version:** 1.0 (Phase 1 consolidation)
**Date:** 16 July 2026
**Status:** Controlled navigation and canonical-reference document for the authoritative documentation suite. It consolidates approved content for quick lookup; it does **not** override the Constitution, PRD or TRD
**Rule:** This document contains **only** information already approved elsewhere in the suite. Every entry cites its source. Where a matter is an open decision, it is marked OPEN and is **not** resolved here. If this document ever conflicts with the Constitution, PRD or TRD, those documents govern and this reference must be corrected.

---

## 1. Product Identity

- **11thONUS is independent, reusable customer-verified loyalty infrastructure for customer acquisition and retention via its own and authorised third-party experiences.** (Constitution v1.2 Article 1; DEC-GOV-012; PRD0)
- "Cloud-based" / "cloud-hosted" may describe technical delivery only — never the product category. "Verified Commerce™" is the long-term direction, never an MVP deliverable label. (Consolidation Audit §3.1–3.2)
- **Brand promise:** "Every 11th. On Us." Customer-facing voice: appreciation, not discounting — "This one's on us." (PRD0 §2.3–2.5; Constitution Article 2)
- **Mission:** strengthen customer–business relationships through trusted, simple, transparent loyalty. (Constitution Article 3)
- **Three Pillars:** Loyalty, Trust, Simplicity — every feature must strengthen at least one. (Constitution Part III)
- **Initial market:** Burundi; planned expansion: Rwanda, Uganda, Kenya. (PRD0 §8; PD-002/PD-003)
- **Technology direction:** DEC-DATA-008 already approves PostgreSQL as authoritative durable transactional datastore, with Cloud SQL for PostgreSQL the previously approved preferred server-side managed host/access direction. The mixed Firebase/PostgreSQL implementation is a transition baseline, not approved dual authoritative target. Neon/Cloudflare evaluation candidates require a governed comparison and new disposition if selected; no automatic supersession, provisioning or migration. DEC-AUTH-002 already approves a separately controlled external managed IdP boundary (Firebase Auth is not the target) and DEC-SEC-004/005 TOTP-only internal Administrator recovery invariants remain binding, including R5 confirmed provider-session revocation before factor removal, R7 exact enrollment/stale replacement protection, no bypass, no self-approval. Project AUTH-ARCH-003 (PR #243) records Supabase Auth self-hosted qualification preference, Keycloak fallback/control, Auth0 incomplete/not selected; Miledge WorkOS preferred managed candidate is a proposed comparison, not automatic supersession. No provider chosen; MOA applicability and any change to prior project-specific policy require explicit reconciliation. R04 is a comparison plan, not selection or authority to execute.
- **Delivery:** mobile-first standalone experience and authorised co-branded integrated experiences. Integrated participants do not need a separate 11thONUS account; the same business programme can operate across authorised channels. (DEC-GOV-012; strategic record; PRD0–3)

**Business participation (DEC-ID-008):** one permanent business identity, direct or authorised distributor-led adoption, and multiple authorised channels. Reward Program ownership and loyalty records stay with the participating business when distributor relationships change. Integrated adoption requires no separate login solely for that purpose. Distributor permissions are scoped; DEC-BUS-ACT-001 canonical activation and current owner Terms acceptance remain unchanged. Exact matching, authorisation/exit and settlement are not resolved by this decision.

## 2. Core Reward Model

- **Rule:** Ten customer-verified qualifying units complete the earning requirement; the next eligible product or service is provided by the business as the **On Us Moment** (position 11 in the relationship). (PRD0 PD-006, §13.1–13.2; PRD6 §4.4; Consolidation Audit §4)
- **Technical threshold:** `requiredVerifiedUnits = 10` — **fixed platform rule in the MVP, not business-configurable**, stored in versioned configuration. (Consolidation Audit §4.2; TRD10 §10.9.2 Threshold Rule)
- Recommended progress wording: "7 of 10 toward your next one on us." (TRD23 §23.10)
- One Purchase Record may contain multiple qualifying units (e.g., five coffees → five Verified Units after verification). Legitimate multi-item purchases are never auto-rejected; high quantities may trigger review visibility only. (PD-009/PD-022; PRD6 §11; Consolidation Audit §8)
- **One active earning circle** per participant per Reward Program and qualifying item; multiple earned rewards may remain available. At ten verified units of that qualifying item the corresponding reward becomes available and one commercial consumption unit is recorded; subsequent earning progresses independently of redemption, subject to existing commercial admission. (DEC-LOY-021; DEC-LOY-002 partially superseded; DEC-SUB-014; PRD6 BR-063/065)
- Earned rewards do not auto-expire in the MVP; expiry is architecturally supported. (PRD6 §20; Consolidation Audit §7.8)
- **OPEN:** detailed overflow allocation, ordering/version binding and admission boundary behaviour must be reconciled in R03. DEC-LOY-008 is superseded; hold-until-redemption is not current direction. Redemption is performed by the authorized business user after online validation; it is atomic and once-only. (TRD23 §23.12)

**Commercial model (DEC-SUB-014 as amended by DEC-SUB-015):** USD 2 equivalent per completed earning circle, exactly **3 free commercial units** as the standard trial (former 3–5 range superseded), no redemption charge. Direct or authorised distributor-managed collection, funding and settlement may be used under separately approved arrangements; 11thONUS owns authoritative business-level consumption, usable capacity and reconciliation. Preserve admission, active-circle grace, recoverable negative balance, earned reward protection, manual administration authority and immutable commercial history. Specific distributor terms, wholesale and complimentary arrangements remain unapproved.

## 3. Trust Principles (non-negotiable)

**Participant recognition (DEC-ID-007):** one permanent loyalty identity, one reusable Loyalty Number/code, telephone as primary matching reference rather than immutable identity. An established match across authorised participating channels reuses that identity; integrated users need no separate account. Existing DEC-IDENTITY-001 progressive verification, DEC-ID-001 portability and code/QR semantics remain. A matching number alone grants no access or transfer, and DEC-ID-004 business-staff phone lookup remains open; safe linking and recovery design belong to R03.

1. **Every Purchase Record remains pending (`waiting_for_customer`) until the entitled participant verifies it through an authorised experience (for an organisation, an authorised accountable representative; exact authority design pending R03) — regardless of recorder:** owner, manager, staff, POS, API or offline sync. No actor is exempt. (PRD0 §14.1–14.2, PD-013/PD-014; PRD1 AP-005/BR-005/BR-009; PRD5 BR-052/BR-058; Consolidation Audit §3.5, §9.1)
2. Only verified Purchase Records create **Verified Units**; pending, rejected and disputed records never contribute. (PRD4 CVLE-003..006)
3. Verified Units are immutable credits/reversals, always traceable to their originating Purchase Record — never a mutable balance. (TRD10 §10.11.1, DA-002/DA-003; Consolidation Audit §3.6)
4. **Shared/referral loyalty number (DEC-LOY-020 / DEC-LOY-007):** individuals and organisations may own codes; personal, shared and referred qualifying purchases may be attributed to the entitled beneficiary where the applicable Reward Program permits, with one beneficiary per record and mandatory verification. An organisation acts through authorised accountable representatives; exact grants and evidence are R03 items. Knowing a number never grants account access or authentication; no personal delegation, automatic double credit or business/distributor verification bypass. (BR-006/BR-016/BR-021/BR-022)
5. Commercial history is immutable; corrections occur through reversal/replacement events, never edits or deletions. (PD-016/PD-017; TAP-007; DAP-004)
6. **Clients never write authoritative records** (Purchase Records, verification outcomes, Verified Units, Loyalty Cycles, rewards, redemptions, commercial accounts/ledgers, roles, rules, taxonomy, Trust Events) — trusted server processes only. (DAP-003; Consolidation Audit §19.2)
7. Every significant action is attributable (individual accounts; shared staff accounts prohibited) and recorded as a **Trust Event**. (BR-001/BR-002; PRD5 PVL-007; TRD10 §10.13)
8. Review before restriction: unusual activity becomes visible for review; it is not automatically punished or blocked. (PRD8 OI-004/OI-005, BR-080)
9. **Rejection is strictly individual:** there is no batch or multi-select rejection; every rejected Purchase Record records its own reason. (DEC-LOY-010, confirmed 16 July 2026; PRD0 §14.3; TRD23 §23.13)
10. **Purchase Record monetary fields are reporting metadata only:** an optional Unit Value + Currency may be recorded, but money never influences Verified Units, Reward Program progression, Loyalty Cycles or reward eligibility, unless a future founder decision explicitly introduces amount-based Reward Programs. (DEC-DATA-003, confirmed 16 July 2026; PRD5 §5; TRD10 §10.10.1)

## 4. Canonical Terminology

| Canonical (engineering/product) | Customer-facing UI | Never use (superseded) |
|---|---|---|
| Customer-Verified Loyalty Platform | — | cloud-based loyalty platform (as category), points/discount platform |
| Reward Program | Reward Program / business display name | loyalty product, loyalty item, listing, campaign, "Programme" spelling |
| Purchase Record | Purchase | transaction (for the record), punch |
| Verified Unit | Progress ("7 of 10") | points, balance |
| Loyalty Cycle | (not exposed) | punch card cycle |
| On Us Moment; reward entitlement/redemption | "Your next one is on us", "Your On Us Moments" | Reward History (as customer heading) |
| Customer | — | shopper, consumer, participant |
| Business | — | vendor, merchant |
| Owner / Manager / Staff Member / Platform Super Administrator | — | shared/generic accounts |
| Loyalty number (+ QR code) | loyalty number | customer code (in normative text), shopper_code |
| Trust Event / Administrative Audit Record / Security Log (three distinct record classes) | History / Activity | interchangeable use of "audit log" |

Backend vocabulary (**engine, ledger, lifecycle, state machine, event, token**) must never appear in customer copy. (TRD23 §23.9; Consolidation Audit §3)
Sources: Consolidation Audit §3; TRD23 §23.9; PRD4 §3 (official vocabulary).

## 5. Domain Model (15 domains — current logical ownership)

Identity · Commerce Knowledge · Rules · Reward Programs · Purchase · Loyalty · Reward · Trust · Notification · Reporting · Search · Commercial · Integration · Administration · Intelligence (future).
(TRD23 §23.7; DEC-SUB-014/015 supersede the earlier Subscription mandate; Consolidation Audit §5.1 is historical for that domain.)

## 6. Ownership Model

| Domain | Authoritative ownership |
|---|---|
| Identity | Users, customers, businesses, branches, memberships, consent identity |
| Commerce Knowledge | Industries, categories, business types, standard products/services, tags, translations |
| Rules | Rule definitions, versions, assignments, effective-rule resolution |
| Reward Programs | Reward Program identity, versions, commercial configuration, shared-number policy, state |
| Purchase | Purchase Records, disputes, corrections, purchase timeline |
| Loyalty | Verified Units, Loyalty Cycles, progress, reward eligibility |
| Reward | Reward entitlement, redemption, On Us Moments |
| Trust | Trust Events, audit records, operational reviews |
| Notification | Notification intent, templates, message state |
| Reporting | Metric definitions, projections, exports, freshness |
| Search | Search projections, indexing, discovery, search analytics |
| Commercial | Business commercial accounts, consumption units, distributor attribution, capacity reservations, settlement and audit; subscriptions are historical where incompatible. |
| Integration | Provider adapters, webhooks, external requests, delivery responses |
| Administration | Platform governance, support cases, feature flags, administrator access — **workflows and interfaces only; never the authoritative identity or commercial records** |
| Intelligence | Future models, recommendations, analytical intelligence |

(TRD23 §23.7–23.8) Key clarifications: Identity — not Administration — owns the business record; Commercial — not Administration — owns business commercial accounts, capacity, consumption and settlement records; Integration exclusively owns provider adapters; Trust Events ≠ administrative audit records ≠ security logs. (Consolidation Audit §5)

## 7. Canonical State Models

(Consolidation Audit §7 is the historical Phase 1 baseline. Current product rules prevail under DEC-LOY-019/021 and DEC-SUB-014/015. Stored-state lists below retain useful baseline semantics, not approval of a new physical model; explicitly historical subscription and payment-attempt lists are not current target states.)

- **User:** pending · active · locked · suspended · closed · archived
- **Business:** draft · pending_verification · trial · active · suspended · expired · closed · archived
- **Business membership:** invited · active · suspended · removed
- **Reward Program:** draft · active · paused · retired · archived
- **Purchase Record:** waiting_for_customer · verified · rejected · under_review · corrected · cancelled · expired · archived — UI may say "Pending verification"/"Waiting for You"; the stored state is `waiting_for_customer`
- **Purchase dispute:** open · business_review · resolved_verified · resolved_rejected
- **Loyalty Cycle (historical stored-state model, R03 reconciliation pending):** active · reward_available · reward_redeemed · closed. DEC-LOY-021 governs independent earning and entitlement; this list is not a target state-model choice.
- **Reward:** available · redeemed · cancelled · expired (expiry not auto-enabled in MVP)
- **Redemption:** completed · reversed
- **Commercial (current logical requirements):** business-level usable capacity, reservation and grace, recoverable negative balance, auditable consumption and settlement, restriction/restoration without loss of earned rewards. Exact physical state model remains subject to R04 qualification.
- **Subscription (historical only — tier-first model superseded):** draft · trial · active · past_due · grace_period · suspended · cancelled · expired · archived
- **Payment attempt (historical provider workflow; no launch payment integration required or selected):** created · submitted · pending_customer_approval · confirmed · failed · timed_out · cancelled · reversed · refunded · requires_review
- **Notification:** queued · processing · partially_delivered · delivered · failed · suppressed · cancelled
- **Knowledge object:** draft · in_review · approved · published · retired · archived
- **Rule version:** draft · approved · scheduled · active · superseded · suspended · retired

## 8. Glossary

- **Customer-Verified Loyalty:** the defining differentiator — the business records, the customer verifies, only then does progress exist. (PRD0 §12)
- **Purchase Record:** business-submitted record of qualifying commercial activity awaiting or having received customer action; not necessarily proof of payment. (Consolidation Audit §3.4)
- **Verified Unit:** immutable credit created only from a customer-verified Purchase Record; the sole calculation unit of the Loyalty Engine. (PRD6 §9; Consolidation Audit §3.6)
- **Loyalty Cycle:** one beneficiary's progress toward one item-specific On Us reward within one Reward Program. (Consolidation Audit §3.7)
- **On Us Moment:** the customer-facing redemption experience. (PRD4 §3; Consolidation Audit §3.8)
- **Trust Ledger:** product-level concept for the append-only commercial history; implemented as the `trustEvents` collection. (PRD4 §21; TRD10 §10.13)
- **Knowledge Studio:** editorial governance of the Commerce Knowledge Layer (one taxonomy platform-wide). (Knowledge Studio doc; CP-008)
- **Rules Studio:** governed, typed configuration of business behavior; MVP uses predefined typed rules, not a rule language. (Rules Studio doc; TRD23 §23.16)
- **Progressive KYC:** registration stays lightweight; profile data collected progressively. (CP-007; CKS Part XII)

## 9. Document Hierarchy

Per the Platform Constitution Part VII (the highest governance document, amended 16 July 2026 — version 1.1):

1. 11thONUS Platform Constitution *(governing)* — `docs/00-governance/platform-constitution.md`
2. Product Requirements Document (PRD0–PRD10) — `docs/01-product/prd/`
3. Technical Requirements Document (Chapters 1–23) — `docs/02-technical/trd/`
4. Commerce Knowledge Standard — `docs/03-standards/commerce-knowledge-standard.md`
5. Platform Design System *(not yet authored)*
6. Engineering Standards *(not yet authored)*
7. Operational Playbooks *(not yet authored)*
8. API & Integration Guide *(not yet authored)*
9. Decision Register — `docs/00-governance/decisions/decision-register.md`
10. Implementation Change Log — `docs/00-governance/documentation-changes-log.md`

Lower-level documents may not contradict higher-level documents; where they conflict, the higher document governs, the conflict is recorded, and the lower document is corrected. (Constitution Part VII; TRD23 §23.3)

> **CONFIRMED (DEC-GOV-001, 16 July 2026):** The Constitution was formally amended (Part VII, Amendment Record #1) to adopt this hierarchy. No Vision & Product Strategy document will be authored; it has been formally dropped. This reference previously flagged the two lists as conflicting (audit DOC-P1-008) — the conflict is now resolved.

**Superseded documents (historical only):** `docs/99-archive/superseded/product-definition-superseded-v1.md`, `docs/99-archive/superseded/legacy-data-model-superseded-v1.md` — marked with status banners in Phase 1 and archived in Phase 2.

## 10. MVP Boundaries (summary of TRD22)

**In scope (candidate PRD/TRD realignment, not an approved implementation expansion):** permanent participant identity and reusable Loyalty code, telephone primary matching, no mandatory standalone account for integrated users; governed business/distributor onboarding; staff and permission boundaries; programme and item-specific purchase verification, ten verified units per item Circle, independent earning and redemption; business-level commercial capacity, exact three-unit trial, governed distributor attribution; existing trust, audit, reporting, accessibility and localisation requirements. New delivery channels and distributor/referral capability require separately authorised work packages. Historical MVP delivery dates and provider specifics are not current commitments.

> **Note (`DEC-LOY-016` / `FD-REWARD-QUALIFYING-ITEM-001`, 2026-09-18):** "governed launch taxonomy" (above) and "Reward Programs with fixed 10-unit threshold" together no longer imply that a Reward Program's qualifying item(s) must themselves be governed-taxonomy (Commerce Knowledge `standard_product`/`standard_service`) entries. A Business defines its own qualifying item(s) directly; the governed launch taxonomy remains authoritative for Industry/Business Category/Business Type and for optional product/service classification, but is not a Phase 1 qualification prerequisite. See [Decision Register `DEC-LOY-016`](decisions/decision-register.md) and its [evidence file](decisions/evidence/FD-REWARD-QUALIFYING-ITEM-001-founder-decision-2026-09-18.md).

**Explicitly deferred (TRD22 §22.6):** wallet, gift cards, reward gifting/transfer, marketplace, nearby search and map discovery, AI recommendations, configurable thresholds, points/tiers, combined promotional reward stacking (not independent outstanding earned rewards permitted by DEC-LOY-021), auto-expiry, legacy promotions/referrals/birthday rewards (historical MVP exclusions; DEC-LOY-020 now approves shared-code referral participation at product level, not a new promotional engine or implementation restart), benchmarking, predictive analytics, franchises, multi-branch operation, public API, POS/CRM/accounting integrations, complete Kirundi/Swahili/Kinyarwanda translation (architecture-ready only), Experience Studio, Intelligence Studio.

**Offline MVP boundary (TRD22 §22.33; TRD23 §23.19):** offline permits only cached app shell, safe cached QR, cached reference data, queued Purchase Record creation with visible sync status. Customer verification, rejection, disputes, redemption, payment and administration always require online confirmation. Unsynchronized records are non-authoritative.

**Localization (TRD23 §23.34):** English and French complete for all launch-critical journeys; Kirundi, Swahili, Kinyarwanda architecture-ready; all customer-facing strings use translation keys; no backend terminology in customer copy.

**Scope protection (TRD22 §22.7):** a capability enters the MVP only if the launch journey requires it, its absence creates unacceptable risk, and it is approved as a formal scope change.

## 11. What This Reference Does Not Decide

Open items remain open — authoritative status now in the **[Decision Register](decisions/decision-register.md)** (`docs/00-governance/decisions/`, created Phase 3; audit extraction remains historical input): plan names and staff limits (tiers deferred), detailed trial administration/settlement design (standard allowance fixed at three under DEC-SUB-015), detailed overflow allocation/order/version-binding and commercial-admission reconciliation, reward-during-suspension policy, phone lookup, public profiles, gender values, birthday visibility, permission-inheritance semantics, all provider selections, all legal dependencies.

**Resolved 16 July 2026 (Phase 3B — Batch A, all four D0 freeze blockers):** document hierarchy / Vision & Product Strategy disposition (DEC-GOV-001), requirement-ID renumbering approval (DEC-GOV-006), batch-rejection conflict (DEC-LOY-010), Purchase Record monetary fields (DEC-DATA-003). See §3 items 9–10 above and the Decision Register for full text.

**Also resolved 16 July 2026 (Phase 4 — mechanical execution of DEC-GOV-006):** the requirement-ID renumbering itself is now complete. `FR-RP` (PRD1 §18) → `FR-AUTHZ-001..010`; `FR-RP` (PRD10 §19) → `FR-RBAC-001..008`; PRD6 §25 keeps `FR-RP-001..012`; TRD20 §20.75 rule table `OP-*` → `OR-001..018` (PRD0 §11's `OP-*` ONUS Principles are unchanged); TRD23 §23.25 assumptions `A-*` → `AS-001..015`; PRD4 §19 gained `FR-CVLE-001..013`. Full record: [Requirement ID Mapping](requirement-id-mapping.md).
