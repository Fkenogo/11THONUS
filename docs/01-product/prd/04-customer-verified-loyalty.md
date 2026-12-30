> **Title:** PRD Section 4 — Customer-Verified Loyalty Engine (CVLE)  
> **Version:** 1.0 · **Status:** Draft for review (pre-freeze) · **Classification:** Authoritative Product  
> **Governing document:** 11thONUS Platform Constitution  
> **Source-of-truth path:** `docs/01-product/prd/04-customer-verified-loyalty.md`  
> **Last controlled update:** 2026-12-30 (R02-D03 / DEC-LOY-020 — Founder-approved individual and organisational referral participation; documentation only). Prior: 2026-12-30 (11THONUS-REALIGN-001 / R02 candidate; documentation only). Prior: 2026-07-16 (Phase 4 — §19 gained IDs FR-CVLE-001..013 per DEC-GOV-006; no wording changed)

> **R05 authority reconciliation (2026-12-30):** DEC-LOY-019 is the Founder-approved October item-specific Circle decision from PR #311 (merged to the open Staff Counter branch, not main); DEC-LOY-021 is the December independent earning/redemption amendment originally mislabelled DEC-LOY-019 on PR #320. Each stream is business + permanent beneficiary + programme + qualifying item. No pooling across distinct items; one active earning Circle per item stream, independently outstanding rewards; different item streams may earn concurrently. Existing business-level capacity and item-specific reservation/grace apply. No engineering authority.


> **R02 realignment candidate — 2026-12-30.** **Approved:** fixed 10+1, independent earning and reward lifecycles; capacity admission and earned-reward protection are unchanged. Preserve one active earning circle per beneficiary/programme/qualifying item, multiple available rewards, authoritative verification and immutable history. Exact overflow mechanics remain unresolved. This is documentation only, under DEC-GOV-012 / DEC-LOY-021 and the [strategic record](../../00-governance/11THONUS-STRATEGY-001.md). No engineering authority. Where historical text conflicts with these approved directions, the decisions govern.


# 11thONUS

# Product Requirements Document

# Stage 2 - Functional Requirements

## Section 4: Customer-Verified Loyalty Engine (CVLE)

**Version:** 1.0

# 1\. Purpose

The Customer-Verified Loyalty Engine (CVLE) is the core operating engine of 11thONUS.

Every reward, every customer journey, every dashboard, every report and every fraud control ultimately depends on this engine.

The engine governs:

- Reward Programs
- Verified Units
- Loyalty Cycles
- Customer Verification
- Reward Eligibility
- On Us Moments
- Reward Redemption
- Loyalty History

No loyalty calculation shall exist outside this engine.

# 2\. Design Philosophy

Traditional loyalty systems ask one question:

Did the merchant record the transaction?

11thONUS asks a different question:

Has the customer verified the qualifying units?

Only after verification does loyalty progress exist.

This principle shall remain unchanged across every future version of the platform.

# 3\. Core Vocabulary

The following terms become official platform terminology.

## Reward Program

A business-defined grouping of one or more qualifying-item loyalty offers. Distinct items never pool into a Circle (DEC-LOY-019).

Examples:

Premium Haircut

Medium Pizza

SUV Wash

Regular Coffee

## Verified Unit

Verified quantity of one specific qualifying item, verified by the entitled beneficiary under governed verification/admission.

One verified coffee

\=

One Verified Unit.

Five verified coffees

\=

Five Verified Units.

The engine counts Verified Units.

Not transactions.

Not visits.

Not receipts.

## Loyalty Cycle

An earning circle for exactly one qualifying item within one Reward Program, completed at ten admitted verified units of that item. The On Us reward corresponds to the qualifying item. Reward entitlement and redemption are separate lifecycles. Cycle 1 reaches ten and earns one reward and one commercial consumption; Cycle 2 can earn on the next admitted qualifying purchase while Cycle 1's reward remains available.

## Reward Available

The state where sufficient Verified Units have been accumulated.

## On Us Moment

The moment when an earned reward is redeemed.

This is the emotional experience presented to customers.

# 4\. Engine Principles

### CVLE-001

Every Reward Program operates independently.

Progress never mixes between Reward Programs.

### CVLE-002

Every beneficiary maintains independent Loyalty Cycles for each qualifying item in each Reward Program.

### CVLE-003

Only Verified Units contribute to Loyalty Cycles.

### CVLE-004

Pending Units never contribute.

### CVLE-005

Rejected Units never contribute.

### CVLE-006

Disputed Units never contribute until resolved.

### CVLE-007

Reaching ten Verified Units completes earning; the next earning circle progresses independently of redemption, subject to commercial admission.

### CVLE-008

Historical Loyalty Cycles never change.

# 5\. Reward Program Structure

Every Reward Program shall contain:

## Identity

Reward Program ID

Business ID

Program Name

Description

Status

## Qualification Rules

Qualifying Products

Required Verified Units

Multiple Units Allowed

Shared Loyalty Number Allowed

Verification Rules

## Reward Rules

Reward Item

Reward Quantity

Reward Description

Redemption Rules

## Fraud Rules

Bulk Threshold

Review Threshold

Quantity Rules

Customer Verification

## Lifecycle

Draft

↓

Active

↓

Paused

↓

Retired

↓

Archived

# 6\. Loyalty Cycle Structure

Each beneficiary has an independent Loyalty Circle track for each qualifying item in each Reward Program.

Example

Customer

Mary

Reward Program

Premium Haircut

Current Cycle

Cycle 4

Verified Units

7

Reward Status

Not Yet Available

History

Cycle 1 Completed

Cycle 2 Completed

Cycle 3 Completed

# 7\. Unit Lifecycle

Every qualifying unit follows the same lifecycle.

Recorded

↓

Pending Verification

↓

Verified

↓

Applied to Loyalty Cycle

↓

Reward Eligibility Updated

↓

Historical Record

Rejected

↓

Historical Record

Disputed

↓

Resolution

↓

Verified

or

Rejected

# 8\. Quantity Rules

The engine shall support multiple qualifying units within one recorded purchase.

Example

Coffee ×5

↓

Customer verifies

↓

Five Verified Units

This applies equally to:

- burgers
- pizzas
- coffees
- haircuts
- vehicle washes
- laundry items
- any qualifying unit defined by the business.

# 9\. Shared and Referral Loyalty Number Rules

Under DEC-LOY-020 and DEC-LOY-007, personal, shared or referred qualifying sales may be attributed to an individual or organisational code holder where the applicable Reward Program permits. The selling business or authorised channel records the qualifying purchase; its beneficiary verifies it (organisation through an authorised accountable representative, authority mechanism pending R03). Only verified and commercially admitted units contribute. The purchaser does not gain the beneficiary's account access or loyalty progress from quoting the code. Referral alone is not a qualifying sale and no automatic double attribution is allowed. Exact attribution, eligible event and correction rules remain R03 reconciliation.

# 10\. Reward Calculation

Reward calculation is intentionally simple.

Verified Units

↓

Current Loyalty Cycle

↓

Reward Threshold Reached

↓

Reward Available

No hidden calculations.

No percentage weighting.

No point conversion.

Customers should always understand how progress is determined.

# 11\. Multiple Reward Programs

Example

Mary

Bella Salon

Premium Haircut

Cycle 3

6 Verified Units

Children's Haircut

Cycle 2

2 Verified Units

Joe's Coffee

Regular Coffee

Cycle 7

9 Verified Units

Each program progresses independently.

# 12\. Reward Availability

Once the required Verified Units are reached:

Reward Status

becomes

Reward Available.

The reward remains available until redeemed.

Businesses may define future expiry policies.

The MVP should not automatically expire earned rewards.

# 13\. Redemption

When a customer redeems:

The reward is consumed.

The Loyalty Cycle closes.

A new Loyalty Cycle begins.

Historical information remains unchanged.

# 14\. On Us Moments

The customer experience should celebrate redemption.

Examples

"Today's coffee is on us."

"Enjoy your On Us Moment."

"Thanks for coming back."

The dashboard should present:

Your On Us Moments

rather than

Reward History.

# 15\. Reward Program Status

Each Reward Program exists in one state.

Draft

Being configured.

Active

Available to customers.

Paused

Temporarily unavailable.

Progress remains.

Retired

No new activity.

Historical reporting remains.

Archived

Historical only.

No operational use.

# 16\. Reward Program Versioning

Businesses may improve a Reward Program.

Examples

Name change

Description change

Fraud threshold changes

Notification wording

Such changes should create a new version while preserving historical Loyalty Cycles.

Customers should always understand which version governed a completed cycle.

# 17\. Cycle Completion

Earning is complete when ten admitted Verified Units are reached; one reward becomes available and one commercial consumption unit is recorded. The earned reward remains independently available until an authorised state transition under existing policy. Redemption neither opens nor gates the next earning circle. Preserve one active earning circle per beneficiary/programme/qualifying item, existing version binding and purchase provenance. Exact multi-quantity overflow allocation, ordering and capacity edge cases require R03 reconciliation; do not apply the superseded hold-until-redemption rule.

# 18\. Engine Integrity

The engine shall never:

Allow negative Verified Units.

Delete completed Loyalty Cycles.

Merge Reward Programs.

Move progress between businesses.

Mix Verified Units across Reward Programs.

Automatically verify customer activity.

# 19\. Functional Requirements

> **ID normalization (Phase 4, 16 July 2026 — DEC-GOV-006):** the 13 requirements below had no IDs at consolidation time (audit finding DOC-P3-008). IDs `FR-CVLE-001..013` were added below in original document order. No requirement wording changed.

The system shall:

### FR-CVLE-001

Generate Loyalty Cycles.

### FR-CVLE-002

Track Verified Units.

### FR-CVLE-003

Track Pending Units.

### FR-CVLE-004

Track Rejected Units.

### FR-CVLE-005

Track Disputed Units.

### FR-CVLE-006

Calculate Reward Availability.

### FR-CVLE-007

Support multiple Reward Programs.

### FR-CVLE-008

Support multiple quantities.

### FR-CVLE-009

Support customer verification.

### FR-CVLE-010

Support historical reporting.

### FR-CVLE-011

Support reward redemption.

### FR-CVLE-012

Support multiple completed cycles.

### FR-CVLE-013

Support future configurable reward rules.

# 20\. Business Rules

BR-037

Only Verified Units contribute to Loyalty Cycles.

BR-038

Pending Units never contribute.

BR-039

Rejected Units never contribute.

BR-040

Every Reward Program maintains independent Loyalty Cycles per beneficiary and qualifying item; no cross-item pooling.

BR-041

Verified Units never move between Reward Programs.

BR-042

The next earning circle can progress independently of redemption, subject to commercial admission.

BR-043

Completed Loyalty Cycles remain immutable.

BR-044

Reward Program history remains reportable after retirement.

BR-045

One purchase may generate multiple Verified Units.

BR-046

The engine shall remain transparent to customers.

# 21\. A New Concept: Trust Ledger

The Customer-Verified Loyalty Engine should maintain an immutable Trust Ledger.

Unlike a traditional accounting ledger that records money, the Trust Ledger records every event that contributes to customer trust.

Examples include:

- Purchase recorded
- Customer verified
- Customer rejected
- Purchase disputed
- Dispute resolved
- Reward unlocked
- Reward redeemed
- Loyalty Cycle completed
- Reward Program retired

Every event is written to the Trust Ledger and never deleted.

The Trust Ledger becomes the authoritative history of the relationship between the customer and the business.

> **Terminology note (Phase 1 consolidation):** "Trust Ledger" is the product-level concept. It is implemented as the append-only `trustEvents` collection defined in TRD Chapter 10 §10.13. "Ledger" is internal engineering vocabulary and must not appear in customer-facing copy (TRD Chapter 23 §23.9).

All dashboards, reports, fraud analysis and audits derive from this ledger rather than from editable balances.

This architecture ensures that the platform can always explain **why** a customer has a given number of Verified Units, why a reward became available and how every Loyalty Cycle was completed.

# 22\. Acceptance Criteria

This section is approved when:

- Reward Programs are fully defined.
- Verified Units replace transaction counting.
- Loyalty Cycles are defined.
- Reward availability rules are clear.
- On Us Moments become the standard customer experience.
- The Trust Ledger is accepted as the source of truth.
- Reward Program lifecycle is defined.
- Business Rules BR-037 to BR-046 are accepted.
- Functional Requirements FR-CVLE-001 to FR-CVLE-013 are accepted.
- Future extensibility is preserved without changing the engine.

# 23\. Next Section

The next section will define:

## Purchase Recording, Customer Verification and Dispute Resolution

This section will describe the operational workflow from the moment a business records qualifying units until those units become Verified Units or are rejected, including notifications, reminders, approval states, dispute handling, reversal rules and every possible state transition.