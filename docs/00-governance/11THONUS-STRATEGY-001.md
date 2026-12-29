# 11THONUS-STRATEGY-001 — Strategic repositioning working record

Date: 2026-12-27
Status: Living strategic discussion; Founder directions recorded below; not implementation authority.
Baseline: main at ebcc5d06771f69cf4f8001948e10646f451a83ab.
Scope: documentation only. Development remains on hold. No code, deployment, migration, integration or programme restart authorised.

## Founder direction (27 December 2026)

- Reposition 11thONUS from a primarily standalone product towards reusable loyalty infrastructure, retaining independent business and customer experiences and commercial independence.
- Expose reusable capabilities to PEWA and other menus, platforms, websites and applications. PEWA is close to launch and must not depend on this work; integration is a later-phase opportunity.
- Businesses adopting 11thONUS through PEWA incur separate 11thONUS consumption units. Exact charging and settlement rules remain open.
- Reevaluate the technology stack for reuse; Firebase dependencies are progressively being removed, not assumed eliminated.
- Review documentation progressively; preserve existing accepted engineering and historical decisions pending formal reconciliation.
- Integrated customers do not need a separate 11thONUS account. Their relationship remains with PEWA or the respective distributor; 11thONUS supports the loyalty experience in the background.
- Co-branding is the standard integration model.
- A business should be able to operate the same loyalty programme across multiple authorised channels.

Founder evidence (verbatim excerpts from discussion):
> Individuals experiencing 11thONUS through PEWA know PEWA as the one whom they have a relationship. No need of 11thONUS account. 11thONUS works in the background to support the loyalty experience. So no need for an 11thONUS account for the PEWA user or similar distributors

> I agree on co-branding as the standard integration model,
> also agreed that a business should be able to operate the same loyalty programme across multiple authorised channels.

## Existing foundations to preserve

Fixed 10+1 mechanism, business-defined qualifying items, verification, verified units, cycles, reward issuance, redemption and trust. See [qualifying-item Founder decision](decisions/evidence/FD-REWARD-QUALIFYING-ITEM-001-founder-decision-2026-09-18.md). Existing PostgreSQL transactional engine is a reuse candidate, not a newly approved stack. No existing decision is superseded by this working record.

## Technical Lead proposals — not yet approved specifications

- One authoritative loyalty engine consumed by standalone and integrated experiences.
- Logical separation of core loyalty, platform identity/commercial services, integration interfaces and distribution experiences; no decision to split into microservices.
- Host-owned catalogue and customer relationship; 11thONUS-owned loyalty rules and records. External item references rather than duplicated catalogue management.
- Integration models: standalone, embedded, connected POS/systems and native platform integration.
- Partner-scoped opaque customer identifiers and authorised business/channel mappings; no automatic cross-partner identity matching or account creation. Cross-channel recognition requires a safe mechanism, still to be decided.
- Direct or partner-mediated billing, wholesale and revenue-sharing are options only; white-label is not approved.

## Open discussion sequence

1. Identity and business/channel mapping: how a business is recognised across channels; how a customer is recognised without a separate account; consent, privacy, account recovery, partner exit.
2. Commercial architecture: consumption event, payer, settlement, partner arrangements, refunds and reconciliation.
3. Integration and trust: API boundaries, transaction evidence, idempotency, verification and redemption; accepted orders are not automatically proof of purchase.
4. Technology assessment: current Firebase dependencies, transactional engine reuse, authentication, hosting, recovery and operational costs.
5. Documentation and programme reconciliation: map affected Constitution, PRD, TRD, decision register and traceability records; apply formal decision workflow and amendments before implementation.

## Portfolio boundary

PEWA launch continues independently. Possible non-food offerings expansion is a separate strategic workstream, not an approved PEWA engineering assignment. No cross-project implementation is authorised.

## Governance and continuity

This record captures Founder direction and discussion proposals separately. It does not amend the Constitution or replace the decision register. Follow [decision governance workflow](decision-governance-workflow.md) and [decision update procedure](decision-update-procedure.md) for formal reconciliation, including change log, affected documents and required review. Maintain this working record progressively as discussion advances.

Documentation-only starting-point receipt: remote main checked via GitHub API; exact baseline above; repository AGENTS.md and decision governance workflow consulted. Local worktrees and runtime not inspected; no application changes or preview involved. No engineering START-01 pass claimed. Next owner: Technical Lead with Founder, identity and channel discussion. No coding agent assignment.

## Discussion update — telephone-based identity (2026-12-27)

Founder proposed using telephone as the unique identifier, reconciling customer details supplied through participating platforms in the background and reusing an existing loyalty code for the same telephone. Names and optional emails are supporting details. No mandatory standalone account.

Technical Lead recommendation (pending Founder confirmation): use a verified, internationally normalised telephone number as the primary matching reference, not the immutable database key. Retain a permanent opaque loyalty identity and reusable pass across authorised businesses; keep programme records and transaction references separate. Replace the earlier proposed manual-linking-only default with this candidate approach, subject to verification and privacy safeguards. Do not match unverified numbers or silently transfer existing rewards on recycled/shared numbers. Require authorised partner assertions, lawful transparent data sharing, conflict handling, number-change/recovery controls, and step-up verification where risk warrants. A pass identifies a participant but is not proof of purchase or redemption authority. Exact verification, matching, recovery and pass-token mechanisms remain open. No engineering authorised.

## Founder reaffirmation — existing loyalty mechanics (2026-12-27)

Founder reaffirmed that 11thONUS commercial consumption is triggered at the tenth verified unit. At that threshold the next circle is triggered and the eleventh reward becomes available for redemption. The next qualifying verified purchase starts accumulating in the next circle regardless of whether the previous reward has been redeemed. Redemption is the individual's choice under existing programme terms. Do not confuse verified loyalty units with billable consumption units or charge each purchase. Existing purchase verification decisions and mechanisms are to be preserved, not reopened by strategic repositioning. Review their authoritative records before defining external integration contracts; no new verification mechanism, charging policy, reward rule or engineering is authorised by this update. Remaining commercial discussion concerns distributor billing and settlement, not the established consumption trigger.

## Distributor commercial discussion — 2026-12-27

Authority reviewed on main: [FD-COM-001 / DEC-SUB-014](decisions/evidence/FD-COM-001-core-commercial-model-founder-decision-2026-09-29.md), [commercial design](../05-implementation/reports/11THONUS-COMMERCIAL-DESIGN-001-consumption-first-commercial-domain-and-architecture-design-2026-09-30.md), [WP-COM-05b report](../05-implementation/reports/wp-com-05b-commercial-admission-gate-earmarks-and-held-purchase-processor-implementation-report-2026-10-01.md). Preserve USD 2 equivalent per completed earning circle, no redemption charge, trial 3–5, deferred tiers, capacity reservation and new-circle admission restrictions, active-circle grace, recoverable negative balances, earned-reward protection and manual settlement. Next-circle admission is independent of prior reward redemption but subject to existing capacity rules. Complimentary arrangements DEC-SUB-013 remain open. Existing implementation reports are not evidence of production activation; WP-COM-05b reports gate default off and callable, not automatically scheduled, held-purchase processor.

Proposals for discussion, not approved: direct billing, distributor-managed billing (preferred for PEWA), future wholesale capacity arrangements. Keep business-level capacity and authoritative 11thONUS consumption records; distributor may present consolidated commercial UI and collect/settle payments without merging ledgers. Attribute consumption to business and funding arrangement; channel attribution must not duplicate charges or override existing earmarks. Consider distributor remuneration, settlement frequency, credit risk, trial funding and exit/transfer of outstanding commitments separately. No new price, discount, commission, pooled wallet, trial grant or settlement policy approved. PEWA launch unaffected. No engineering or merge authorised. Next owner: Technical Lead and Founder to settle distributor funding and remuneration principles.

## Referral-led loyalty and booking opportunities — 2026-12-27

Founder identified hotel/tour operator referral bookings as an opportunity: a code holder generates qualifying sales by bringing other customers to a business and earns the eleventh reward. Founder also agreed with the identified distributor categories as potential integration opportunities (digital menus, POS, commerce, business management, booking and business websites). This is strategic direction, not approval of distributor commercial terms or engineering.

Existing [PRD05 sections 10–13](../01-product/prd/05-purchase-verification.md) already describe shared loyalty numbers where programmes permit them, purchase attribution to the registered code holder, and verification by that holder. Preserve the existing 10+1 mechanism and commercial consumption trigger. Explore referral-led acquisition as an application of shared codes, not a separate points engine. Assess actual implemented support and governing decisions before claiming readiness. Open questions: individual versus organisation code ownership and authorised representatives; programme opt-in and eligible booking/stay event; attribution when purchaser also has a loyalty identity (no automatic double credit); duplicate/cancelled bookings and corrections under existing verification rules; safe shareable referral reference distinct from authentication or redemption credentials; privacy and cross-channel attribution. No commission, new reward rules, new verification rules or engineering approved. PEWA launch remains unaffected.

## Reusable capability architecture discussion — 2026-12-28

Proposed logical layers: core loyalty engine; platform services (identity, business/channel, distributor, commercial); governed integration interfaces; standalone and partner experiences; infrastructure foundation. Standalone and external experiences should consume the same authoritative capabilities. No microservice split or provider selection approved. External access via authorised commands/queries/events, not direct database access or independent loyalty calculation. Preserve purchase verification, commercial admission and reward lifecycle. Referral-led acquisition should reuse shared-code mechanics where supported; organisation ownership and attribution remain open.

Authority reconciliation: [FD-IDENTITY-001 / DEC-IDENTITY-001](decisions/evidence/FD-IDENTITY-001-founder-decision-package-2026-08-01.md) already separates permanent identity, authentication and progressive verification; ordinary participation including standard redemption does not require mandatory phone verification. Proposed verified-phone cross-platform matching must preserve that distinction; require reliable proof for linking existing identities, not universal verification for ordinary participation. Any change to constitutional principles requires formal Founder disposition. [September Cloudflare assessment](../05-implementation/reports/11thonus-cf-001-cloudflare-capability-and-architecture-alignment-assessment-2026-09-19.md) is historical and describes Firestore-era architecture; do not treat it as current runtime inventory given subsequent PostgreSQL engineering. Next assessment should inventory current code/dependencies, reusable transactional services, identity and integration boundaries, and hosting options before selecting a stack. No engineering, merge, deployment or programme restart authorised.

## Open-source reuse and technology reassessment — 2026-12-28

Founder directed that historical implementation and technology must not constrain the revised architecture; research external open-source libraries and allow components to be rebuilt where justified. Preserve governed product behaviour, not necessarily code. No implementation restart authorised.

Initial manifest inspection on main: functions/package.json declares Node 20, firebase-admin, firebase-functions and pg; apps/web/package.json declares Firebase SDK, React/Vite, TanStack Query/Table, Zod, i18next, qrcode.react and Vitest. This is not a complete import/runtime audit.

Initial upstream research candidates (not selections): [LoyaltyOS](https://github.com/jvillatox/loyaltyos) MIT, points/coalition architecture; [OfferKit](https://github.com/offerkit/offerkit) MIT first-party packages, promotion/referral architecture; [Open Incentives](https://github.com/squeakycheese75/open-incentives) roadmap/maturity needs validation; Open Loyalty older public editions have commercial restrictions, benchmark only pending licence review. [Better Auth](https://github.com/better-auth/better-auth) MIT authentication candidate; [Svix](https://github.com/svix/svix-webhooks) MIT webhook service candidate; [OpenMeter](https://github.com/openmeterio/openmeter) Apache-2.0 usage billing, multi-service operational overhead; [Lago](https://github.com/getlago/lago) AGPLv3 billing platform, legal/operational review needed. Additional candidates for investigation: Hono/OpenAPI, libphonenumber-js, standard webhook signing, QR scanning, workflow and testing libraries. Compare managed services and OSS against actual requirements, including Cloudflare Workers + Hyperdrive versus Node/container runtime. Do not assume compatibility. Keep commercial admission and verified-unit truth authoritative; external billing must not independently mutate loyalty or double charge.

Next assessment: exact source baseline and dependency map; compare retain/adapt/replace/build options per capability, upstream release/security/licence/maintenance evidence, integration cost, hosting and exit costs, behavioural parity, and migration/rollback plan. No package installation, fork, deployment, schema or application changes. All candidates preliminary; no tests or compatibility qualification performed.

## Research workstream 01 — loyalty and referral engines (2026-12-28)
Founder agreed to proceed with research; composable reconstruction is preferred working approach, not final stack approval. Upstream README review: https://github.com/jvillatox/loyaltyos (MIT, points ledger, idempotency, modular rewards, Lit widget, Fastify/Prisma/Postgres/Redis); https://github.com/offerkit/offerkit (MIT first-party packages, advocate codes, dual-sided referrals, points ledger, atomic promotion redemption, typed SDK, Docker/Postgres/Redis). Historical Open Loyalty public edition limited to 200 members per https://github.com/zainalsalamun/OpenLoyalty/blob/master/README.md; benchmark only. Neither reviewed README establishes parity with verified purchase admission, independent circles, reward entitlement and commercial capacity/consumption atomicity. Recommend selective component investigation rather than full engine adoption at this stage; inspect widget, referral attribution, SDK and reward patterns. Existing engine is benchmark, not mandatory implementation. No upstream code audit, pinned release qualification, installation, security or licence audit performed. Next research: identity and integration libraries, then commercial infrastructure. No engineering authorised.

## Research workstream 02 — identity and authentication (2026-12-29)
Documentation-level assessment: [WorkOS AuthKit users and organizations](https://workos.com/docs/authkit/users-organizations) uses email-centric user identity; [M2M](https://workos.com/docs/authkit/connect/m2m) supports partner client credentials. [Keycloak](https://www.keycloak.org/) provides self-hosted OIDC/SAML brokering and federation. [Better Auth Cloudflare guide](https://better-auth.com/docs/guides/cloudflare) documents Workers compatibility requirements; candidate embedded authentication library, not qualified. [libphonenumber-js](https://www.npmjs.com/package/libphonenumber-js) MIT candidate for parsing/normalisation, not proof of ownership. Recommend separate native loyalty identity registry, provider-independent authentication adapter, scoped partner service credentials and customer assertions, and business/distributor authorization. Preserve FD-IDENTITY-001 ordinary participation without mandatory phone verification; verified phone matching for cross-channel reconciliation is proposed, not automatic merge or immutable key. Organisational beneficiaries require separate organisation identity and delegated representatives, not shared employee credentials. Keep attribution code distinct from authentication/redemption authority. Miledge managed-provider-first direction (WorkOS preferred qualification candidate, Keycloak principal self-hosted alternative) must be reconciled with current authoritative Miledge decisions before selection; Better Auth is additional research candidate, not override. No separate account for integrated users. No provider selected, code installed, runtime tests, full licence/security review or engineering restart. Next: API, SDK and integration infrastructure.
