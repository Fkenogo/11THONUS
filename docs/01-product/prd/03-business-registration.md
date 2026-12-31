> **Title:** PRD Section 3 — Business Registration, Subscription and Onboarding  
> **Version:** 1.0 · **Status:** Draft for review (pre-freeze) · **Classification:** Authoritative Product  
> **Governing document:** 11thONUS Platform Constitution  
> **Source-of-truth path:** `docs/01-product/prd/03-business-registration.md`  
> **Last controlled update:** 2026-12-30 (R02-D04 / DEC-SUB-015 — distributor commercial arrangements and fixed three-unit trial; documentation only). Prior: 2026-12-30 (R02-D02 / DEC-ID-008 — Founder-approved business identity and distributor participation; documentation only). Prior: 2026-12-30 (11THONUS-REALIGN-001 / R02 candidate; documentation only). Prior: 2026-07-16 (Phase 2 — relocated and renamed; metadata block added)

> **R02-D02 — 2026-12-30. Approved (DEC-ID-008):** one permanent business identity independent of distributors, direct or authorised distributor-led adoption and multi-channel participation, business-owned Reward Programs and continuity of loyalty records on distributor change. No separate 11thONUS login solely for integrated adoption. DEC-BUS-ACT-001 canonical Platform Administrator activation, owner Terms acceptance, permissions, qualification and DEC-SUB-014 commercial admission remain. Distributor onboarding/enablement/request is not canonical activation. R03 must resolve business identity matching, authorisation, revocation and exit details. DEC-SUB-015 approves direct and distributor-managed commercial relationships, fixed three-unit trial and business-level consumption authority; specific partner agreements and funding/settlement mechanics remain open. Documentation only; no engineering authority.


# 11thONUS

# Product Requirements Document

# Stage 2 - Functional Requirements

## Section 3: Business Registration, Subscription and Onboarding

**Version:** 1.0

# 1\. Purpose

This section defines how businesses join the 11thONUS ecosystem, become verified participating businesses, configure their loyalty program and prepare their staff before serving customers.

The onboarding experience must be extremely simple.

A small café, salon or car wash owner should be able to complete onboarding and begin recording purchases within approximately 15 minutes.

The objective is not simply to register a business.

The objective is to get the business successfully operating its first loyalty program.

# 2\. Design Objectives

Business onboarding should:

- minimise friction;
- require only essential information initially;
- progressively collect additional information later;
- clearly explain the value of customer-verified loyalty;
- guide businesses to a successful first transaction;
- avoid overwhelming users with configuration options;
- work comfortably on a smartphone.

# 3\. Business Registration Philosophy

A business does not simply subscribe to software.

A business joins the 11thONUS network directly or via an authorised distributor. Its permanent business identity, programme ownership and loyalty records do not depend on a particular distributor. The same programme may be enabled across multiple authorised channels without duplication.

By joining, the business commits to:

- recognising loyal customers;
- honouring eligible rewards;
- recording purchases honestly;
- respecting customer verification;
- maintaining accurate Reward Programs.

# 4\. Business Lifecycle

Every business shall exist in one lifecycle state.

## Draft

Registration started.

Business profile incomplete.

## Pending Verification

Required registration completed.

Awaiting platform verification where applicable.

## Trial

Business may begin operating under the standard exactly-three-commercial-unit trial and existing admission rules (DEC-SUB-015).

## Active

Business fully operational subject to separate commercial standing and capacity; lifecycle status is not commercial standing.

## Suspended

Business access restricted.

## Expired

Business lifecycle expired under existing governed transitions; commercial restriction is separately governed and earned rewards remain protected.

## Closed

Business permanently closed.

Commercial history retained.

## Archived

Historical records retained.

No operational activity.

# 5\. Business Registration Flow

The steps below describe the direct experience. For distributor-led adoption, a participating business may use its authorised host experience without an additional separate login; the distributor requests or enables authorised services, and the existing business identity is reused when reliably recognised. Owner responsibility and Terms acceptance must be established; matching, permission and handoff mechanisms are R03 design items.

## Step 1

Establish the authorised owner context (direct sign-in or authorised host experience).

## Step 2

Create or recognise the permanent business identity without duplication.

Business Name

Business Category

Country

City

## Step 3

Business contact information.

## Step 4

Establish the direct or authorised distributor-managed commercial relationship and governed commercial standing; no subscription tier selection.

## Step 5

Accept Business Terms.

## Step 6

Create first Reward Program.

## Step 7

Invite staff (optional).

## Step 8

Complete onboarding checklist.

## Step 9

Business becomes operational only under the governed activation and commercial admission conditions. DEC-BUS-ACT-001 reserves canonical pending_verification → trial activation to an authorised Platform Administrator; the distributor may request activation but cannot perform that privileged transition merely by being a distributor.

# 6\. Required Business Information

Mandatory

Business Name

Business Category

Country

City

Business Phone

Owner

Commercial Relationship and Standing

Business Address

Terms Acceptance

Optional

Website

Social Media

Logo

Business Description

Operating Hours

Email

Tax Number

Registration Number

These optional fields may become mandatory for selected business categories in future.

# 7\. Business Categories

The platform shall support configurable business categories.

Examples

Salon

Barber

Coffee Shop

Restaurant

Pizza

Burger

Bakery

Car Wash

Laundry

Spa

Gym

Vehicle Service

Juice Bar

Retail

Other

Categories are primarily used for reporting and discovery.

They shall not restrict Reward Programs.

# 8\. Commercial Philosophy

11thONUS is consumption-based and commercially independent (DEC-SUB-014 / DEC-SUB-015). Each completed ten-verified-unit earning circle consumes one commercial unit at USD 2 equivalent; redemption itself does not charge another unit. Business-level commercial records remain authoritative in 11thONUS.

# 9\. Commercial Relationships

Direct business payment or authorised distributor-managed collection, funding and settlement may support participation. Distributor-specific commercial terms, funding attribution, reconciliation and exit mechanics require separately approved arrangements and R03 design. No wholesale, commission, pooled credit, discount, credit limit or pricing decision is introduced. Existing subscription tiers are deferred.

# 10\. Commercial Capacity

Usable commercial capacity, net of admitted commitments, governs new earning-circle admission. Existing active circles may finish under the grace rule. Preserve qualifying purchases held pending admission under existing policy; commercial restriction cannot cancel earned rewards, bar legitimate redemption or erase loyalty history. Integrated channels must not duplicate consumption or commercial capacity.

# 11\. Standard Trial Allowance

An eligible business receives exactly **3 free commercial units** under the standard trial (DEC-SUB-015), corresponding to three completed earning circles, not three purchases, three redemptions, 30 days or a discretionary 3–5 range. Existing canonical activation and auditable administration remain; no automatic repeat grant, additional standard unit, new lifetime cap or separately governed complimentary allowance is inferred. Historical grants and ledger records are not retrospectively rewritten.

# 12\. Onboarding Checklist

Every business should complete:

✓ Business Profile

✓ Commercial relationship and standing

✓ First Reward Program

✓ Staff Invitation

✓ Business Logo (optional)

✓ First Purchase Recorded

✓ First Customer Verification

The final milestone should be

Congratulations.

Your first customer has verified a purchase.

This reinforces the product's trust philosophy.

# 13\. Business Dashboard

The dashboard should answer:

Who are we?

What needs attention?

How are customers progressing?

How is the business performing?

Initial widgets

Pending Customer Verifications

Pending Disputes

Customers Near Reward

Today's Purchases

Today's Verifications

Today's Rewards

Staff Activity

Commercial Standing

# 14\. Reward Program Creation

Every business must create at least one active Reward Program before recording purchases.

A Reward Program contains

Product Name

Description

Category

Normal Price

Reward Rule

Reward Value

Status

Multiple Quantity Allowed

Shared Loyalty Number Allowed

Verification Required (always Yes in MVP)

Fraud Threshold

# 15\. Product Categories

The platform shall not prescribe products.

Instead businesses define

their own.

Examples

Premium Haircut

Children Haircut

SUV Wash

Large Cappuccino

Lunch Buffet

Regular Burger

Medium Pizza

Businesses remain responsible for ensuring reward equivalence.

# 16\. Product Value Philosophy

The platform records qualifying units.

The business defines

what qualifies.

For example

Medium Pizza

may include

Chicken

Vegetarian

Pepperoni

provided the business treats them as equivalent.

The platform should never attempt to determine commercial equivalence.

# 17\. Staff Invitation

Businesses may invite staff during onboarding or later.

Invitation methods may include

Phone Number

Email

QR Invitation

Future support for invitation links.

# 18\. Owner Responsibilities

Business owners remain responsible for

reward fulfilment

staff management

subscription

customer trust

accurate product setup

dispute handling

platform compliance

# 19\. Customer Education

During onboarding every business should understand

Customer verification

Pending purchases

Reward eligibility

Redemption process

Shared loyalty number

Fraud prevention

This education is critical.

# 20\. Business Education

The onboarding should clearly explain

A purchase is not yet loyalty.

It becomes loyalty

only after customer verification.

This message should appear repeatedly.

# 21\. First Customer Journey

The onboarding should encourage businesses to complete

their first successful loyalty cycle.

Recommended sequence

Register Business

↓

Create Product

↓

Invite Staff

↓

Record Purchase

↓

Customer Verifies

↓

Business Sees Verified Progress

This creates confidence.

# 22\. Commercial service and settlement

Businesses may fund and settle commercial consumption directly or via an authorised distributor under approved arrangements. The existing auditable commercial administration, standing, admission and reward-protection rules apply. Subscription upgrades/downgrades are deferred; no tiers govern this commercial model.

# 23\. Business Verification

Future versions may require

Business Registration

Tax Information

Identity Verification

Business Licence

Location Verification

These are not mandatory for MVP.

# 24\. Business Suspension

Reasons may include

Non-payment

Fraud

Platform abuse

Legal request

Business request

Suspension should preserve

history

reports

customers

audit records

# 25\. Business Closure

Closing a business shall

prevent new purchases

prevent new rewards

retain

commercial history

audit history

customer history

Customers continue owning

their loyalty identity.

# 26\. Functional Requirements

## FR-BO-001

The system shall allow direct or authorised distributor-led registration and recognise one permanent business identity across authorised channels without requiring a separate 11thONUS login solely for integrated adoption.

## FR-BO-002

Every business shall have one primary owner; distributor relationships do not transfer ownership or replace owner authority.

## FR-BO-003

Businesses shall establish a direct or authorised distributor-managed commercial relationship with exactly 3 standard trial units where eligible.

## FR-BO-004

Businesses shall create at least one active Reward Program before recording purchases.

## FR-BO-005

Businesses shall invite staff.

## FR-BO-006

Businesses shall complete governed onboarding directly or through an authorised distributor, preserving owner Terms acceptance and canonical Platform Administrator activation authority.

## FR-BO-007

Businesses shall view onboarding progress.

## FR-BO-008

Usable commercial capacity shall govern new earning-circle admission, preserving active-circle grace and earned rewards.

## FR-BO-009

Businesses shall own and manage Reward Programs directly or via authorised distributor functions, preserving programme and loyalty history when channel relationships change.

## FR-BO-010

Businesses shall configure product-level settings.

## FR-BO-011

Businesses shall understand customer verification before going live.

## FR-BO-012

The platform shall prevent purchase recording without an active Reward Program.

## FR-BO-013

Businesses shall view pending customer verifications.

## FR-BO-014

Businesses shall view customer verification history.

## FR-BO-015

Businesses shall be able to fund and settle commercial consumption under their authorised commercial relationship without subscription-tier selection.

## FR-BO-016

**Scoped distributor participation** (DEC-ID-008; DEC-BUS-ACT-001; DEC-SUB-015). Distributor participation shall be limited to authorised business/channel functions and separately authorised commercial arrangements. It shall not grant business owner, staff or platform administrator privileges, access to unrelated data, or canonical business activation authority. Absent or revoked authorisation shall deny new actions outside valid scope.

**Candidate acceptance (not executed; Q-03/Q-05):** Cross-business attempt, revoked relationship and attempted canonical activation by distributor are denied; owner Terms and Platform Administrator activation retained.

**Deferred design:** Exact scope evidence, revocation and in-flight handling pending R03; commercial terms and settlement mechanics separately governed.

## FR-BO-017

**Continuity after distributor change** (DEC-ID-008; DEC-SUB-015). Changing, revoking or ending a distributor relationship shall preserve the business's permanent identity, business-owned Reward Programs, loyalty and commercial history and earned reward obligations. It shall not automatically transfer ownership or create a duplicate programme or identity.

**Candidate acceptance (not executed; Q-03/Q-05/Q-08):** Distributor exit/change maintains IDs, existing programme ownership, historical records and earned rewards; no automatic ownership transfer.

**Deferred design:** Exit obligations, outstanding funding/settlement and in-flight mechanics remain separately governed; no new liability policy.

# 27\. Business Rules

BR-027

Every business requires one active owner; a distributor relationship alone confers no ownership.

BR-028

Businesses are commercial customers under the consumption-first model, directly or through an authorised distributor; participants do not pay for basic participation.

BR-029

At least one Reward Program must exist before purchases can be recorded.

BR-030

Usable business-level commercial capacity limits new earning-circle admission, not earned reward redemption or already-active-circle grace.

BR-031

Businesses own and define eligible Reward Programs, which may operate across authorised channels without duplicating programme identity or loyalty progress.

BR-032

Businesses determine product equivalence.

BR-033

Customer verification is mandatory for every recorded purchase.

BR-034

Closing a business never deletes customer identity.

BR-035

Business history remains auditable after closure.

BR-036

Owners remain responsible for honouring rewards.

# 28\. Open Design Questions

These will influence later commercial and technical design.

### 1\. Multiple Businesses

How should an owner or authorised distributor view and reconcile commercial relationships for several distinct businesses?

Recommendation (unapproved — open decision, see TRD23/Decision Register):

One owner may manage multiple businesses.

Each business retains its own authoritative commercial consumption and capacity records (DEC-SUB-015), independent of settlement presentation.

This simplifies reporting and future franchising.

### 2\. Franchise Groups

Future support

A franchise owner could manage

20 restaurants

while each restaurant remains an independent loyalty business.

### 3\. Promotional Products

Should inactive products remain visible in reports?

Recommendation

Yes.

Historical products remain reportable.

### 4\. Business Discovery

Will customers eventually browse nearby participating businesses?

Recommendation

Not MVP.

Architecture should allow it later.

# 29\. Acceptance Criteria

Approved when

- Direct, distributor-led and multi-channel business onboarding preserve one business identity, programme ownership and loyalty records across authorised channels and distributor changes.
- Distributor access is scoped to its authorised relationship; it cannot assume business ownership or bypass existing Platform Administrator activation and owner Terms acceptance. Exact lifecycle and revocation evidence follow R03.
- Direct or distributor-managed commercial relationship is defined, with distinct business-level capacity and no duplicate charging across channels.
- Standard trial is exactly three commercial units; eligibility, admission and existing-circle grace are preserved. Detailed funding and settlement flows require R03 design.
- Product creation is understood.
- Staff invitation process is complete.
- Dashboard objectives are defined.
- Standard trial allowance and commercial admission boundaries are explicit.
- Business lifecycle is complete.
- Commercial responsibilities are documented.
- Functional requirements are approved.

# 30\. Recommendation for the Next Section

The next section should become one of the most important parts of the entire platform:

## Reward Programs and the Loyalty Engine

Rather than simply defining products, it should specify:

- Reward Program lifecycle;
- product configuration;
- reward rules;
- quantity handling;
- shared loyalty-number behaviour;
- verification rules;
- progress calculations;
- reward unlocking;
- reward redemption;
- cycle reset;
- state diagrams;
- edge cases.

This section will effectively define the mathematical heart of 11thONUS and will become the foundation for the future Technical Requirements Document.