# 11THONUS-REALIGN-001-Q-A0-CLOSE-001: Q-A0 documentary closure record

31 December 2026 · Documentation only · USD 0 · **Awaiting Technical Lead final closure. Not merged. Q-A1 not authorised or executed.**

## 1. Technical Lead conditional acceptance

The [closure disposition](https://github.com/Fkenogo/11THONUS/pull/322#issuecomment-8249138725) gives **conditional documentary acceptance** of exact reviewed head `8c4fd5ca3e608f710764672a8c4ae09ab1d2fad3` against remote main `e7cefe4c7cd5890c0c6f69a9bdfbb8f811cef8a2`. Its conditions and this record's response:

| Condition | Response |
|---|---|
| Verify an independent exact-head receipt | Section 2 |
| Reconcile stale review-pending pointers by a documentation-only delta | README, master workflow and R05 record |
| Independent targeted confirmation of that delta | Result to be posted on PR #322, so that this file does not certify itself |
| Required CI | Section 3 |

It selects no provider and releases no install, qualification execution, spend or application engineering. Q-A1 is proposed separately, after closure and applicable merge and release authority.

## 2. Independent R2 review receipt

Reviewer: a fresh-context general-purpose agent (session agent `aa853f9400768a582`), separate from the author's conversation and started by the author. Both verdicts below are **transcribed by the author** from the reviewer's session transcript, which is a local file and not a repository artifact. The closure reviewer is asked to compare the transcription with that transcript. The [preflight report](../02-technical/11THONUS-REALIGN-001-Q-A0-TECHNOLOGY-PREFLIGHT.md) is unchanged since `8c4fd5ca3e608f710764672a8c4ae09ab1d2fad3`.

The three earlier blocking findings were: B1, a valid same-item race test labelled LEGACY; B2, WorkOS exact factor deletion overstated; B3, the Firestore emulator missing from Q-A1. All three are recorded as resolved at `8c4fd5ca3e608f710764672a8c4ae09ab1d2fad3`. N6 (PR body), then open, was updated afterwards and is not part of the reviewed commit.

### 2.1 First verdict, on `6edf80f241e66d21203c7de3a4f2b718bcb38c79` (2026-12-31T08:30:25.650Z)

> **Verdict: FAIL.** Three blocking findings, each a small documentation edit. Reviewed SHA: `6edf80f241e66d21203c7de3a4f2b718bcb38c79` (local HEAD and remote branch head; main `e7cefe4c7cd5890c0c6f69a9bdfbb8f811cef8a2` matches the remote and is an ancestor). I changed nothing.
>
> File below: `docs/02-technical/11THONUS-REALIGN-001-Q-A0-TECHNOLOGY-PREFLIGHT.md`.
>
> **BLOCKING**
>
> **B1. A valid test is labelled LEGACY (:241).**
> - The report cites `purchaseCommands.postgres.test.ts` line 1616 as expecting one current cycle per customer and programme, against item-specific streams.
> - That test ("two concurrent first verifications create exactly one current cycle") records both purchases for the same `qualifyingItemId`. Exactly one cycle is also correct under DEC-LOY-019.
> - Only its count query is not scoped by item. Labelling it LEGACY would discount a concurrency protection that must be preserved.
> - Fix: drop the line 1616 citation and keep schema `0010` as the legacy evidence. Optionally say the 1616 same-item race stays a target requirement.
>
> **B2. Exact factor removal for WorkOS is overstated (:136).**
> - The R7 cell pairs the AuthKit list `GET …/users/{id}/auth_factors` with `DELETE /auth/factors/{id}`.
> - I fetched both pages. The AuthKit MFA reference documents only enroll and list, with no delete. The delete page is the standalone MFA API.
> - Nothing I read says that delete applies to AuthKit user factors. C04 named exact factor removal specifically.
> - Fix: say "delete is documented only in the standalone MFA API reference; applicability to AuthKit user factors not stated". Add it to the Q-A3 open items (:264) and headline 2 or 3.
>
> **B3. The Q-A1 lanes and permissions omit the Firestore emulator (:250–253, :292–293).**
> - The existing purchase PostgreSQL suites require `FIRESTORE_EMULATOR_HOST`; `purchaseCommands.postgres.test.ts:132-134` throws without it. 11 of the 21 `*.postgres.test.ts` files use Firebase or Firestore.
> - Permissions list only PostgreSQL 16, PgBouncer and `wrangler`, so L1–L4 cannot run the stated record, verify and redeem cases.
> - For L3 and L4, the report itself says `firebase-admin` Firestore in Workers is unverified (:128). The existing suites also run under vitest on Node, not `workerd`.
> - Fix: add the Firestore emulator (with its Java and Firebase CLI needs) to permissions and prerequisites. State that L3 and L4 need a separate harness, and that cases depending on Firestore may come out BLOCKED there.
>
> **NON-BLOCKING**
>
> - **N1, recovery standards (:180–189).** MPI-004:154, at the pinned Miledge commit, names `MV-RECOVERY-001`. I found no such document in that clone. R04 also says to locate the authoritative recovery detail with the Miledge owner. Fix: list it as "referenced, not located; ask the Miledge recovery owner". I recommend doing this before closure, since C05 asks for it.
> - **N2, Keycloak (:11, :137).** The admin guide's "does not revoke outstanding access tokens" sentence is about the realm-wide "Sign out all active sessions". Its compromised-account section says the per-user action sets not-before and "invalidates only that user's active tokens". Fix: say the statement is realm-wide, the guide's per-user wording differs, and the offline-verification effect is unproven.
> - **N3, legacy list (:236–244).** It is disclosed as incomplete, but the pending-allocation expectations are also legacy candidates: `confirmRedemptionCommand.postgres.test.ts` :1180 and :1226, and the test just above `purchaseCommands…:1616` expecting pending positions. Fix: add them as "to classify".
> - **N4, Cloud Run "upper bound" (:166).** It assumes 100 ms billed per request. Longer database-bound requests would cost more. Fix: call it "illustrative at 100 ms".
> - **N5, stray bullet (:105).** "DEC-SEC-005 R1–R10 are fixed." repeats line 104. Delete it.
> - **N6, PR #322 body.** It still gives end HEAD `553532db`, links the old report and says review has not started. Update it for HOV-01.
> - **N7, pointer heading** (`docs/README.md:1`, master workflow :1, R05 record :1). "11THONUS-REALIGN-001 closed / Q-A0" can read as Q-A0 being closed, although the body says it awaits review. Fix: "R05 closed; Q-A0 candidate".
>
> **Verified**
> - The diff is five files, all documentation; `git diff --check` is clean; the relative report links resolve.
> - No provider is selected and no engineering is released.
> - DEC-AUTH-002, DEC-SEC-005 (R1–R9 text; R10 only in summary), DEC-LOY-021 and DEC-SUB-015 are represented consistently. The Keycloak and Supabase standing matches AUTH-ARCH-003.
> - Legacy test lines 472, 517, 2025 and 457–602 hold.
> - Source counts hold: Node 20, `pg` range, 2,800 lines, 60 `onCall`, 28 up migrations, test file counts, trial range 3–5, and the `0010` unique index.
> - All Neon, Workers, Cloud SQL and Cloud Run arithmetic and the request-rate figures recompute correctly.
> - Q-01 to Q-08 are all mapped to stages.
> - Primary pages support:
>   - Node 20 dates and the Firebase page listing Node 20 without dates.
>   - WorkOS: no MFA claim in tokens, per-session revoke, US-only SMS, and free to 1M users.
>   - Supabase: revoked-session tokens valid until `exp`, `aal1` downgrade, and sign-out taking a JWT.
>   - Keycloak admin source: logout sets not-before; credential delete exists.
>   - Neon prices, pooling and SLA.
>   - Cloud SQL Iowa rates (the `db-f1-micro` $0.0105/h the author could not re-confirm is confirmed), Cloud Run and Scheduler rates.
>   - Workers limits, Hyperdrive 60 s and advisory locks, and Firebase quotas.
> - The Miledge clone is at `747052dd`, and my search found no RPO or RTO standard there.
>
> **Not verified**
> - Workers pricing page, Neon regions and idle behaviour, and Cloudflare cron, placement and assets pages.
> - Cloud SQL backup and pooling pages, WorkOS security page and $99 custom domain, Supabase `listFactors`, and the Keycloak version number.
> - The 50-callable web count, the no-web-caller export list, CF-001 and DEC-LEGAL-006.
> - Deployed or runtime state, CI, and any test execution.
> - Vendor pages were read through a summarising fetch or text extraction.

### 2.2 Final verdict, on `8c4fd5ca3e608f710764672a8c4ae09ab1d2fad3` (2026-12-31T08:31:22.245Z)

> **Verdict: PASS WITH NON-BLOCKING FINDINGS.** B1–B3, N1–N5 and N7 are resolved, and I found nothing new that is wrong. Only N6 (the PR body) remains open, as you planned.
>
> **Reviewed SHA: `8c4fd5ca3e608f710764672a8c4ae09ab1d2fad3`.** It is the local HEAD and the remote branch head, and descends from `6edf80f2`. Remote main is still `e7cefe4c7cd5890c0c6f69a9bdfbb8f811cef8a2`. The diff against main is the same five documentation files, `git diff --check` is clean and the worktree is clean. I changed nothing.
>
> | Finding | Status | What I checked |
> |---|---|---|
> | B1, test wrongly labelled LEGACY | Resolved | Only schema `0010` is now cited as legacy. The line 1616 race is kept as a target requirement. |
> | B2, WorkOS factor deletion | Resolved | The cell, headline 2 and Q-A3 now say applicability needs confirmation. The new claim that the MFA guide points to the delete API is true: it says to delete a user's TOTP factor "with the Delete Factor API" or a Dashboard reset. |
> | B3, Firestore emulator | Resolved | It is in Q-A1 permissions, scope, stage row and lane notes. Existing suites are limited to L1 and L2; L3 and L4 get a separate harness with possible BLOCKED cases. |
> | N1, `MV-RECOVERY-001` | Resolved | Listed as referenced, not located. |
> | N2, Keycloak wording | Resolved | Realm-wide and per-user statements are now distinguished, with the offline effect unproven. |
> | N3, pending-allocation tests | Resolved | Listed as "to classify". Lines 1180, 1226 and 1559 point to the right tests. |
> | N4, Cloud Run "upper bound" | Resolved | Now "illustrative at 100 ms". |
> | N5, stray bullet | Resolved | Removed. |
> | N7, pointer heading | Resolved | All three files now say "R05 closed; Q-A0 candidate". |
> | N6, PR #322 body | Open | Update it with this SHA, the new report link and the review result. |
>
> The three pointer paragraphs still say the preflight "is a candidate awaiting independent review". That is accurate for this commit. If you leave it, the review result is recorded on PR #322, as the report header says. Changing it would create a new SHA that I have not reviewed.
>
> The limits on what I verified are the same as in my first report: a few vendor pages were not re-read, and no tests, CI or deployed state were checked.

## 3. CI on the reviewed head

[Run 52931848093](https://github.com/Fkenogo/11THONUS/actions/runs/52931848093) (`CI`, pull_request, attempt 1) on `8c4fd5ca3e608f710764672a8c4ae09ab1d2fad3`: **success**. Job "Build, Lint, Test, Emulator Validation" completed in 11m23s. It was not rerun. `main` has no branch protection or ruleset, so GitHub enforces no required check; this workflow is treated as required by programme practice. The run's annotations warn that several actions target the deprecated Node.js 20 and that `actions/setup-java@v4` is deprecated. CI on the closure commit is to be reported on PR #322.

## 4. Outstanding qualification requirements (carried forward, none resolved by closure)

**Identity** (report sections 0, 2.1, 2.4)

1. R5: no candidate has a confirmed revoke-all-sessions operation by user ID that also ends issued access tokens as seen by offline verification.
2. R7: WorkOS exact factor deletion for AuthKit users needs confirmation; factor-ID immutability and race behaviour are unstated or unproven for candidates.
3. R3/R9: WorkOS AuthKit tokens carry no MFA claim.
4. Phone primary sign-in not found for hosted AuthKit, while current code accepts `phone_otp`. Subject migration and residency are open.
5. Whether a self-operated provider satisfies "managed" must be disposed of before any self-hosted **selection**.

**Recovery** (report section 3.1)

6. RPO and RTO per data class, retention, restore-drill frequency, independent backup location, key custody, recovery owner, identity-data and factor recovery, and a consistent Firestore/PostgreSQL recovery point. DEC-TECH-010 and DEC-PROV-006 stay open.
7. `MV-RECOVERY-001` is referenced by MPI-004 and was not located. To be raised with the Miledge recovery owner. No RPO or RTO is assumed.

**Pricing** (report section 2)

8. No supported regional cost comparison: `europe-west1` prices are unknown or unconfirmed, and several add-on and feature pages were not rechecked (section 7). Re-read any figure before it drives a decision.

**Operating and target system** (report sections 4, 6)

9. Workload mix, payload, duration and data volume; no SLO. The 20/100/500 client and 10/50/200 request-per-second profiles are planning assumptions.
10. Deployed runtime and data state not inspected. Node 20 is past Google's decommission date.
11. Target rules not implemented on `main` (item-specific streams, independent earning, fixed three-unit trial) and the other engineering prerequisites in section 6.3.

**Design, commercial and legal blockers** (report sections 2.5 and 5; all carried forward, no policy proposed)

12. Overflow and whole-record hold: admission order and pending-allocation mechanics.
13. Representative and distributor revocation: no model or code; in-flight semantics undefined.
14. Channel and organisation attribution: winner and conflict rules.
15. Distributor settlement and exit liability (DEC-SUB-013).
16. DEC-ID-004 and DEC-LEGAL-002: existing owners, fail closed.
17. Whether DEC-LEGAL-006 extends to new processors or regions. Tenant isolation is application-enforced, so no host or identity change supplies it.
