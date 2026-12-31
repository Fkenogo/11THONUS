> **R05 closed; Q-A0 candidate — 2026-12-31:** R05-D Founder decisions D01–D03 [approved](https://github.com/Fkenogo/11THONUS/pull/320#issuecomment-8247761012); [PR #320](https://github.com/Fkenogo/11THONUS/pull/320) merged (reviewed head `cb3e6d15a0fbf4beb96565226aa20008ac6e2042`, main `e7cefe4c7cd5890c0c6f69a9bdfbb8f811cef8a2`); [closure receipt](https://github.com/Fkenogo/11THONUS/pull/320#issuecomment-8247792424). Earlier hold/pending-review notes below are dated history. [Q-A0 documentary preflight](../02-technical/11THONUS-REALIGN-001-Q-A0-TECHNOLOGY-PREFLIGHT.md) ([issue #321](https://github.com/Fkenogo/11THONUS/issues/321)) passed independent review with non-blocking findings at `8c4fd5ca` and has [conditional Technical Lead acceptance](https://github.com/Fkenogo/11THONUS/pull/322#issuecomment-8249138725); final closure is pending ([closure record](11THONUS-REALIGN-001-Q-A0-CLOSE-001.md)). A [Q-A1 release brief](11THONUS-REALIGN-001-Q-A1-RELEASE-BRIEF-PROPOSED.md) is proposed, not authorised. Q-A/Q-B execution and engineering E-A onward remain on HOLD; no provider selected.

> **R05-B — 2026-12-30:** R05-A historical receipt retained; 997 was combined count (934 records + 63 summary rows). R05-B candidate prepared, R05-C independent review next. [Detailed reconciliation](11THONUS-REALIGN-001-R05-B-DETAILED-RECONCILIATION.md) records the current candidate: 934 requirement records, 35 commercial dispositions, 47 historical work packages mapped; no promotion of historical implementation/acceptance statuses. Independent R05-C review pending, engineering and qualification on HOLD. No merge or deployment authorised.

# 11THONUS-REALIGN-001 — R05 programme and governance reconciliation

2026-12-30 · Technical Lead · **INITIAL CLOSURE CANDIDATE — NOT CLOSED; ENGINEERING HOLD**. Founder authorised beginning R05 documentation after R04. This is a reconciliation and review candidate, not engineering authorisation, provider selection, decision freeze, independent review or merge.

## 1. Authority and START-01

Repository Fkenogo/11THONUS; branch docs/11thonus-strategy-001 at efa802ff9c21a977aaa4957e86ced58a61577490; PR #320 open draft, unmerged. Remote main/merge-base ebcc5d06771f69cf4f8001948e10646f451a83ab, 26 ahead / 0 behind, 37 changed files all documentation. Current AGENTS, Founder Office Technical Lead Operating Alignment (blob da9cfd1c6ba2df47dd024540accb27fa8a03ae33), strategic record, Constitution, register, all 11 PRD/17 TRD chapter files, RTM, Master Workflow, EIP, prompt register, implementation history, R03/R04 inspected. R04 portfolio references remain pinned.

Source/ancestry CONFIRMED; authority CONFLICTED for DEC-LOY-019 identifier and stream scope, as discovered in §2; affected implementation STOP, documentation correction allowed. Local tree/dirty state, active hosted routes and preview SHA UNKNOWN; no local or hosted inspection. PASS WITH EXPLICIT LIMITATIONS for documentation only. START FROM PR #320 candidate and preserved Founder-approved behaviour, including October item decision; DO NOT START FROM programme-wide pooling, deprecated redemption-dependent progression, discretionary 3–5 trial, old preview or unmerged code without reconciliation.

[Strategic record](../00-governance/11THONUS-STRATEGY-001.md), [Constitution](../00-governance/platform-constitution.md), [Decision Register](../00-governance/decisions/decision-register.md), [PRD](../01-product/prd/README.md), [R03](../02-technical/11THONUS-REALIGN-001-R03-CAPABILITY-ARCHITECTURE.md), [R04](../02-technical/11THONUS-REALIGN-001-R04-TECHNOLOGY-QUALIFICATION-REQUIREMENTS.md) and [RTM](../00-governance/requirements-traceability-matrix.md) govern. This coordinates the [Master Workflow](11thonus-master-workflow.md), [EIP](change-tracking/engineering-implementation-programme.md) and [prompt register](change-tracking/coding-agent-prompt-register.md), not a competing framework.

## 2. Critical reconciliation: October decision on unmerged stack

[PR #311](https://github.com/Fkenogo/11THONUS/pull/311) was merged at 023bf3ef599d27fcd998043c0bca6926aa82356e **into the Staff Counter branch, open PR #307**, not main. Its record was absent at main even though #311 reports merged. Founder decision FD-LOY-ITEM-CIRCLE-001 dated 2026-10-13 already used **DEC-LOY-019**. R01 reused that identifier for December independent earning; this was an identifier collision and missed evidence, not authority to revoke item scope.

Preserve DEC-LOY-019 for item-specific Circle scope. Restore the October [original Founder evidence](../00-governance/decisions/evidence/FD-LOY-ITEM-CIRCLE-001-founder-decision-2026-10-13.md) and [assessment](reports/11THONUS-item-specific-loyalty-circle-architecture-impact-assessment-2026-10-13.md) verbatim from the merged stacked branch. Environment/migration findings and earlier ready statements are dated evidence only, not current clearance. Restore the October register entry and amended DEC-LOY-002; append December boundary adjustment, allocate **DEC-LOY-021** to independent earning/redemption (already approved, no new policy; checked unused in main/candidate and PR #312 register). DEC-LOY-020 remains organisational/referral participation. Candidate count 128 records, 75 confirmed. Prior R01–R04 references corrected; append-only log preserved with explicit mapping.

| Rule | Authority |
|---|---|
| Permanent participant and reusable code, telephone matching not access proof | DEC-ID-007 |
| Permanent business, authorised channels and business-owned programmes | DEC-ID-008 |
| Item-specific Circle; programme may group multiple items; no pooling or generic reward | DEC-LOY-019 |
| One active earning Circle per business + beneficiary + programme + qualifying item; different streams may be active concurrently; outstanding rewards do not occupy earning slot | DEC-LOY-002, DEC-LOY-019, DEC-LOY-021 |
| 10 of same item earns its reward and one consumption; next admitted earning independent of redemption | DEC-LOY-021, DEC-SUB-014/015 |
| Exactly 3 standard trial units; business capacity, item-stream reservation/grace; separate settlement/ledger authority | DEC-SUB-014/015, DEC-LOY-019 |
| Individual and organisation beneficiaries; authorised representative; verified qualifying purchase; no automatic double attribution | DEC-LOY-020, DEC-PROD-002/014/015, DEC-LOY-007 |
| Once-only permission-based online confirmation of exact reward; no fee at redemption | DEC-LOY-018, DEC-SUB-015 |

Example: 5 blow-dries + 5 hair washes in one programme yields two 5/10 tracks, zero rewards/consumption. 36 verified units of **the same item**, sufficient admission, gives 3 rewards, 3 consumption, 6/10 progress; redeem one and 2 remain outstanding. Active-Circle grace is item-specific. Exact overflow admission/order and historical pending allocation remain unresolved; no partial-admission or new pricing rule approved.

## 3. Actual programme and repository position

The old EIP and prompt register contain dated status snapshots; preserve prior completed work and do not infer launch readiness. Relevant PR metadata verified 2026-12-30:

| Evidence / package | State and disposition |
|---|---|
| #300 Customer Identity & Circle (A), merged facf59c73ddea3404d70469a490dd6cbc8e6d126 | Historical Founder accepted per Master Workflow; preserve experience, later adapt item and earning semantics. |
| #304 Business Review, merged 75ae6acf30d66f6a39270ce400ca927258bbadeb | Historical accepted/merged; retain pending vs verified, reviewer distinct from recorder and audit; threshold not exposed. |
| #281 Redemption engine, merged ea1e00508dc0ef5597efb44015921e081270911d | Accepted historical engine; Capability 6 not complete. Adapt progression, retain permission/once-only evidence. |
| #293 WP-COM-06a, merged c064f43659d87922d14bb4a245d94a5dfe8d918d | Held purchase/recovery merged; EIP closure previously outstanding. Live gate unknown. |
| #294 Local preview foundation, merged ae4f05f346eb0f0864bc35b29371957d80c1b94c | Historical preview foundation; no current preview verified. |
| #306 Staff Counter authorisation, merged 4bc9c49261c1db8bfdacb3d91b68d51ad59e47f9 | Historic D1–D8 approval; realignment hold controls. |
| **#307 Staff Counter**, open head 023bf3ef599d27fcd998043c0bca6926aa82356e | PR body reports implemented, Founder Preview Pass 3 accepted, physical-phone validation and independent review pending; #311 subsequently merged to head. Exact-head acceptance/technical-review parity not established; no merge. |
| **#310 physical-phone preview**, open 190b3a6ece9af04a4210f34569260425b681f5f0 | Stacked on Staff Counter; hold; no hosting action. |
| **#312 item-specific additive schema B**, open 73575800df6dfada8980fef5d9c83b43d2af7464 | Stacked on #307; author reports migration 0030 and nullable item fields, no behavioral cutover. Tests author-reported, not reproduced. Hold, reassess compatibility with DEC-LOY-021; no migration. |
| #308 website source audit, open draft 4b25e9ce2dd514dc5f15498b8d9b8b409ff4c2e7 | Hold; later align claims. |
| #313 CI reconciliation, open 3813ce42390e44ea0b4b9c79626f907af2052380; #314 cancellation/restoration, open draft 48166e6449035af32038fb0f27a576151f390f71 | Separate CI authority; no current billing or CI success inferred. |
| #315–319 lifecycle guidance | Confirmed merged; preserve START-01, HOV-01, applicable Modern Web Guidance. |

Risk-prioritised inventory, not exhaustive historical re-audit. CDR, accepted-review evidence and all remaining EIP/prompt-register rows require reconciliation before release. Old Ready/Authorised labels are historical; add hold notices to all three programme trackers. No merger, rebase, cherry-pick, abandonment or closure of open PRs.

## 4. Initial requirements reconciliation

All 11 PRD and 17 TRD chapter files inspected; all TRD files carry scoped R05 notices, preserving prior body and IDs. PRD4/6 item semantics restored; PRD1/2 obsolete subscription language corrected where clear; canonical/R03/R04 references reconciled. RTM has 63 directly affected existing rows mapped to candidate Q streams, including 12 item-scope rows. Existing implementation status fields, historic physical mappings and IDs not advanced; qualification NOT RUN.
| TRD chapter | Disposition | Qualification |
|---|---|---|
| 1–7 | Logical boundaries, provider-neutral authority | Q-01/02/03 |
| 8 | Firebase baseline; compare candidates | Q-01/04 |
| 9 | Scoped multi-channel integration | Q-03/05 |
| 10 | Item-specific stream & independent lifecycle; mixed store | Q-02/06 |
| 11 | Verification/admission/allocation/redemption, transport parity | Q-01/02/08 |
| 12 | Recognition, permissions, isolation, revocation | Q-03 |
| 13 | Locale, notifications and scoped events | Q-01/05/07 |
| 14 | Optional classification and owned items | Q-05 if affected |
| 15 | Separate pending, progress, earned, redeemed, consumed | Q-02/05/07 |
| 16 | Accepted UI/integrated journeys; obsolete login assumptions | Q-01/03/04 |
| 17 | Superseded subscription body; consumption-first rewrite | Q-02/07/08 |
| 18 | Canonical activation and admin authority | Q-03/05 |
| 19 | Existing tests baseline; target parity matrix | Q-01–08 |
| 20 | Isolation, recovery, cost, operations | Q-04/06/07 |
| 21 | Data minimisation and partner/actor scopes | Q-03/06/07 |
| 22 | Historic phase order not release authority | Q-08 |
| 23 | Old overflow decision superseded; traceability closure | Q-08 |

Remaining: direct provider-specific TRD body rewrite, Chapter 17 full consumption-first technical rewrite, full unaffected vs changed RTM classification and source/test mapping, stable ID additions if needed, CDR and EIP status resync, documentation manifest/canonical cleanup and independent review. Notices do not claim full reconciliation or erase historic evidence.

## 5. Candidate work sequence (no release)

Proposed work groups, not new engineering package IDs or assignments. Coordinate existing programme rather than create another framework.

| Sequence | Owner / work | Exit condition |
|---|---|---|
| R05-A now | TL / Decision Controller authority repair, stack map, initial TRD/RTM, hold | Unique references, restored evidence, exact docs-only PR head |
| R05-B next | TL / Programme Controller detailed requirements, historical work and traceability reconciliation | Full dispositions, explicit residual blockers and product policy asks, no unapproved claims |
| R05-C | Independent architecture/governance reviewer, not author | Exact final candidate review, no blocking findings, verify original evidence, CF-001 and hold |
| R05-D | TL with Founder; Miledge owner where applicable | Documentation acceptance and separate merge authority; genuine unresolved policy/qualification decisions. Not engineering release. |
| Q-A later | Separately authorised Q-01/02/03/04 read-only or isolated candidate evaluation | Inventory, engine/host/auth compatibility and cost evidence; no production access |
| Q-B later | Separately authorised Q-05/06/07/08 | API/migration/recovery/negative/regression evidence, reviewed edge rules |
| E-A future | Approved core reconciliation, fresh START-01 | Item-scoped earning/admission, independent lifecycle, 3-unit trial, historical preservation; evaluate #312 reuse first |
| E-B future | Provider port/migration only after technology disposition | Compatibility, rollback, parity, identity/business/permission scope; no forced cutover |
| E-C future | Product experiences and controlled integrations | Reconcile #307 preserving accepted journeys; independent and integrated experiences; PEWA later/independently governed |
| E-D future | Independent end-to-end/operational validation | Exact evidence, Founder preview/acceptance and separately authorised merge/deploy/pilot |

### Earlier technology decision

[CF-001 assessment](https://github.com/Fkenogo/11THONUS/pull/262) merged at 96b0ff087e4ff9b7062885b73d220919db252e86. The accepted disposition recorded in [implementation history](../changes/IMPLEMENTATION_CHANGES.md) rejected Workers application logic and Pages for the then-current runtime; Cloudflare edge/security/delivery potentially later. R04 shortlist is a proposed reconsideration under expanded mandate, not a reversal, provider selection or new evaluation permission. Node/PostgreSQL mixed source baseline retained. Miledge WorkOS/Keycloak candidate order and isolation remain as R04; VIUWA authority not transferable. No live pricing, runtime, region or operational capability evidence.

## 6. Residual decisions and owners

| Subject | Authority and next action |
|---|---|
| Identifier correction/item scope | Both prior approved directions preserved; independent review, no repeat Founder approval. |
| Overflow and multi-quantity admission | TL design/evidence, preserve whole-record hold, grace and item streams; Founder only if policy changes. |
| Organisation/referral conflicts | TL defines representative/attribution policy bounds; DEC-LOY-020 no automatic double credit or self-verification; escalate material beneficiary choice. |
| Telephone conflict/recovery vs staff lookup | DEC-ID-007; DEC-ID-004 open. TL design; Founder if privilege changes. |
| Settlement and distributor exit | DEC-ID-008/SUB-015; no commission, wholesale, pooled credit or new payment provider; Founder explicit agreements when needed; complimentary arrangement DEC-SUB-013 open. |
| Provider selection and cost | R04 candidates only; CF-001 historical current authority until revised. Miledge/TL coordinate qualification; Founder reserved permission. |
| Existing PRs and restart | TL preserves accepted evidence; independent review and Founder gates before merges or implementation. |

## 7. HOV-01

Remote-only start SHA in §1. Final exact commit and file verification in PR #320/TL return. Author self-assessment only; no independent review, tests, CI, deployment, live resource, migration or preview newly verified. Original stack untouched. Next owner Technical Lead for R05-B detailed documentation reconciliation, then independent reviewer for closure candidate; no new coding agent prompt, procurement, provider access or merge. Stop any affected activity if competing authority or product choice requires Founder decision. R05 remains open, USD 0 additional expenditure.
