> **Title:** TRD Chapters 1–7 — Platform Architecture  
> **Version:** 1.0 · **Status:** Draft for approval (pre-freeze) · **Classification:** Authoritative Technical  
> **Governing document:** 11thONUS Platform Constitution; PRD  
> **Source-of-truth path:** `docs/02-technical/trd/01-07-platform-architecture.md`  
> **Last controlled update:** 2026-07-16 (Phase 2 — relocated and renamed; metadata block added)

> **R05-B authority clarification:** DEC-DATA-008 already approves PostgreSQL as authoritative durable transactional datastore, with Cloud SQL for PostgreSQL the previously approved preferred server-side managed host/access direction. The mixed Firebase/PostgreSQL implementation is a transition baseline, not approved dual authoritative target. Neon/Cloudflare evaluation candidates require a governed comparison and new disposition if selected; no automatic supersession, provisioning or migration. DEC-AUTH-002 already approves a separately controlled external managed IdP boundary (Firebase Auth is not the target) and DEC-SEC-004/005 TOTP-only internal Administrator recovery invariants remain binding, including R5 confirmed provider-session revocation before factor removal, R7 exact enrollment/stale replacement protection, no bypass, no self-approval. Project AUTH-ARCH-003 (PR #243) records Supabase Auth self-hosted qualification preference, Keycloak fallback/control, Auth0 incomplete/not selected; Miledge WorkOS preferred managed candidate is a proposed comparison, not automatic supersession. No provider chosen; MOA applicability and any change to prior project-specific policy require explicit reconciliation.

> **R05 reconciliation / 2026-12-30 (candidate):** Replace target domain assumptions with R03 logical boundaries; no separate service per capability; platform owns business, programme, item stream and commercial truth. See [R05 reconciliation register](../../05-implementation/11THONUS-REALIGN-001-R05-PROGRAMME-GOVERNANCE-RECONCILIATION.md); historical body retained where incompatible, not new engineering authority.


> **R03 realignment notice (2026-12-30):** DEC-GOV-012 expands the mandate to independent reusable loyalty infrastructure. [R03 candidate](../11THONUS-REALIGN-001-R03-CAPABILITY-ARCHITECTURE.md) proposes logical boundaries; prior standalone/Firebase-deployment assumptions are historical where incompatible. No new provider or technical freeze.


**11thONUS**

**Technical Requirements Document (TRD)**

**Version 1.0**

**Governed By**

- 11thONUS Platform Constitution
- Product Requirements Document
- Commerce Knowledge Standard
- Platform Standards

**PART I**

**Platform Architecture**

**Chapter 1**

**Technical Philosophy**

The purpose of the Technical Requirements Document is to define how the 11thONUS platform shall be implemented while remaining faithful to the Platform Constitution and Product Requirements Document.

This document defines architecture rather than features.

Features evolve.

Architecture should endure.

The platform shall therefore favour modularity, scalability, configurability and long-term maintainability over short-term implementation convenience.

**Chapter 2**

**Architecture Principles**

These principles govern every engineering decision.

**TAP-001**

Constitution First

Every implementation must comply with the Platform Constitution.

When implementation conflicts with platform principles, implementation shall change.

The Constitution shall not.

**TAP-002**

Domain Before Technology

Business domains shall determine architecture.

Technology shall implement architecture.

Never the reverse.

**TAP-003**

Services Before Screens

User interfaces consume platform services.

Platform services do not depend on screens.

A screen is a presentation layer.

It is never the owner of business logic.

**TAP-004**

Configuration Before Code

Business behaviour should be configurable wherever practical.

Engineering implements reusable capabilities.

Rules Studio governs behaviour.

**TAP-005**

One Source of Truth

Every business concept has one authoritative owner.

Duplicate business logic is prohibited.

**TAP-006**

Event-Driven Processing

Platform behaviour shall be driven through events.

Events shall trigger workflows.

Not manual updates.

**TAP-007**

Immutable Historical Records

Historical operational events shall never be overwritten.

Corrections create additional events.

Never replacements.

**TAP-008**

Progressive Complexity

The platform should appear simple while remaining technically extensible.

Complexity belongs within platform services.

Not within customer experiences.

**TAP-009**

International by Default

Countries

Currencies

Languages

Timezones

Addresses

Phone Numbers

Tax

must never be hardcoded.

**TAP-010**

Human Governance

AI may recommend.

Rules may automate.

People remain responsible.

**Chapter 3**

**Domain-Driven Architecture**

11thONUS shall implement a Domain-Driven Design architecture.

Each domain owns:

- its business rules;
- its data;
- its services;
- its events;
- its APIs.

Domains communicate through well-defined service interfaces.

No domain shall directly manipulate another domain's internal state.

**Chapter 4**

**Platform Domains**

> **Domain-model note (R05-C-CORR-001, 2026-12-30):** Fifteen logical domains are retained from the Phase 1 consolidation; DEC-SUB-014/015 supersede the former Subscription Domain with Commercial ownership. Current domain model: Identity, Commerce Knowledge, Rules, Reward Programs, Purchase, Loyalty, Reward, Trust, Notification, Reporting, Search, Commercial, Integration, Administration and Intelligence (future). Chapter 23 §23.7–23.8 and Canonical Reference reflect this amendment. Historical subscription terminology and physical path examples are not target or engineering authority.

11thONUS Platform

│

┌──────────────────────────────────────┐

│ Identity │

└──────────────────────────────────────┘

│

──────────────────────────────────────────────────────

Commerce Knowledge

Rules

Reward Programs

Purchase

Loyalty

Reward

Trust

Search

Notification

Reporting

Commercial

Integration

Administration

Intelligence

Each of these becomes an independent platform domain.

**Domain 1**

**Identity Domain**

Purpose

Manage identities.

Owns

Customers

Businesses

Staff

Authentication

Progressive KYC

Languages

Preferences

Consent

Communication

Future Wallet Identity

Identity owns identity.

Nobody else does.

**Domain 2**

**Commerce Knowledge Domain**

Purpose

Provide standard commercial knowledge.

Owns

Industries

Business Categories

Business Types

Reward Program Categories

Products

Services

Tags

Translations

Search Metadata

AI Metadata

Knowledge Studio governs this domain.

**Domain 3**

**Rules Domain**

Purpose

Govern business behaviour.

Owns

Reward Rules

Verification Rules

Country Rules

Commercial Rules (historical subscription rules superseded where conflicting)

Notification Rules

Operational Rules

Rules Studio governs this domain.

**Domain 4**

**Purchase Domain**

Purpose

Implement the Purchase Verification Lifecycle.

Owns

Purchase Records

Purchase Review

Verification Status

Disputes

Corrections

Purchase Timeline

Pending Verification

Purchase Events

**Domain 5**

**Loyalty Domain**

Purpose

Implement the Customer-Verified Loyalty Engine.

Owns

Verified Units

Loyalty Cycles

Progress

Reward Eligibility

Cycle Completion

Cycle History

**Domain 6**

**Reward Domain**

Purpose

Manage reward delivery.

Owns

Reward Availability

Redemption

On Us Moments

Reward History

Future Gifts

Future Wallet Credits

**Domain 7**

**Trust Domain**

Purpose

Maintain platform integrity.

Owns

Trust Ledger

Operational Integrity

Trust Events

Audit

Reviews

Operational Indicators

Future Fraud Intelligence

**Domain 8**

**Search Domain**

Purpose

Business discovery.

Owns

Business Search

Category Search

Tag Search

Nearby Search

Future Marketplace Search

Search Ranking

Search Suggestions

**Domain 9**

**Notification Domain**

Purpose

Customer communication.

Owns

Push

Email

SMS

Future WhatsApp

Notification Preferences

Reminder Scheduling

Templates

Delivery Tracking

**Domain 10**

**Reporting Domain**

Purpose

Business intelligence.

Owns

Reports

Dashboards

Exports

Operational Health

Executive Analytics

Benchmarking

Future AI Insights

**Domain 11**

**Administration Domain**

Purpose

Platform administration.

Owns

Business Approval Workflow

Support

Feature Flags

Knowledge Studio

Rules Studio

Platform Monitoring

Note: Administration provides operational interfaces only. Commercial owns business commercial records (Domain 14; TRD Chapter 23 §23.8), and Administration does not own the authoritative business identity record (owned by Identity).

**Domain 12**

**Intelligence Domain**

Purpose

Future intelligence.

Owns

AI Recommendations

Business Optimisation

Search Optimisation

Benchmarks

Behaviour Analysis

Future Predictive Services

**Domain 13**

**Reward Programs Domain**

*(Added during Phase 1 consolidation per TRD Chapter 23 §23.7–23.8 and TRD Consolidation Audit §5.2.)*

Purpose

Own business-specific Reward Program configuration.

Owns

Reward Program Identity

Reward Program Versions

Qualifying Product and Service Mappings

Business Display Names

Shared Loyalty-Number Policy

Activation, Pause and Retirement

Commercial Terms

Commerce Knowledge owns the standard classifications; Reward Programs owns the business-specific program configuration built on them. Loyalty owns the Verified Units and Loyalty Cycles that programs generate.

**Domain 14**

**Commercial Domain**

Current under DEC-SUB-014/015. Own business commercial accounts, capacity, reservations, consumption, price snapshots, settlement and audit. Consumption occurs once per eligible completed Circle; exactly three standard trial units; no redemption charge; preserve earned rewards and active-circle grace. Administration provides scoped operational interfaces; Integration owns external provider interfaces. See TRD17 §17.0. No subscription tier or payment provider approved for launch.

<details>
<summary>Historical Phase 1 Subscription Domain (superseded where conflicting)</summary>

**Subscription Domain**

*(Added during Phase 1 consolidation per TRD Chapter 23 §23.7–23.8 and TRD Consolidation Audit §5.4.)*

Purpose

Own commercial subscription records and rules.

Owns

Plan Identity and Versions

Plan Prices

Entitlements

Subscription Periods and Status

Invoices

Billing Obligations

Administration provides billing support interfaces; Integration owns payment-provider adapters and callbacks.

</details>

**Domain 15**

**Integration Domain**

*(Added during Phase 1 consolidation per TRD Chapter 23 §23.7–23.8; fully specified in TRD Chapter 9.)*

Purpose

Exclusive boundary for external providers.

Owns

Provider Adapters

Webhook Validation

Outbound External Requests

Provider References and Status Mapping

Dead-Letter Queues

Notification, Commercial and future Wallet services consume Integration interfaces; they do not own provider adapters.

**Chapter 5**

**Domain Communication Principles**

Domains communicate through published interfaces.

Never through direct database coupling.

Example

Purchase Domain

↓

publishes

Purchase Verified Event

↓

Loyalty Domain

consumes

↓

Verified Units Created

↓

Reward Domain

consumes

↓

Reward Available

↓

Notification Domain

consumes

↓

Customer Notification

↓

Trust Domain

records

Trust Event

This event-driven model ensures that domains remain independent while working together coherently.

**Chapter 6**

**Service Ownership Matrix**

| **Domain**         | **Owns**                        | **Consumes**                         |
| ------------------ | ------------------------------- | ------------------------------------ |
| Identity           | Users, Businesses, Staff        | Notifications                        |
| Commerce Knowledge | Categories, Products, Tags      | Search, Reporting                    |
| Rules              | Business Rules                  | All operational domains              |
| Reward Programs    | Reward Program identity, versions, commercial configuration | Commerce Knowledge, Rules |
| Purchase           | Purchase Records                | Identity, Rules, Reward Programs     |
| Loyalty            | Verified Units, Loyalty Cycles  | Purchase, Reward Programs            |
| Reward             | Reward Availability, Redemption | Loyalty                              |
| Trust              | Trust Events, Audit             | All domains                          |
| Search             | Discovery                       | Commerce Knowledge                   |
| Notification       | Messaging                       | Reward, Purchase, Integration        |
| Reporting          | Analytics                       | All domains                          |
| Commercial | Business accounts, capacity, reservations, consumption, price snapshots, commercial settlement and audit | Identity, Integration |
| Integration        | Provider adapters, webhooks, external requests | (consumed by Notification, Commercial) |
| Administration     | Platform Governance             | All domains                          |
| Intelligence       | Recommendations                 | Reporting, Trust, Commerce Knowledge |

This matrix becomes the reference for implementation boundaries.

**Chapter 7**

**Architectural Constraints**

To preserve platform integrity:

- Business logic must not reside in UI components.
- Firestore documents must not be updated directly from presentation layers.
- Cloud Functions shall enforce critical business rules.
- Customer-facing behaviour shall consume Rules Studio configuration where appropriate.
- Shared concepts shall be owned by one domain only.
- Cross-domain changes shall occur through events or well-defined service interfaces.
- Historical operational records shall remain immutable.

These constraints are mandatory and apply to every implementation.

**Next Chapter**

The next chapter will move from **logical architecture** to **physical architecture** by defining the Firebase implementation model, including:

- Firebase project structure
- Firestore domain boundaries
- Authentication architecture
- Cloud Functions architecture
- Cloud Storage
- Hosting
- Remote Config
- App Check
- Analytics
- Crash Reporting
- Performance Monitoring
- Environment strategy
- CI/CD foundation

**Architectural Commitment: Domain-Mirrored Codebase**

One further architectural commitment shapes the entire codebase:

**The codebase shall mirror the platform domains.**

Instead of organising the project by screens or Firebase services, organise it by business domains.

For example:

src/

domains/

identity/

commerce-knowledge/

rules/

reward-programs/

purchase/

loyalty/

reward/

trust/

notification/

reporting/

search/

commercial/ (logical target; historical `subscription/` path is not a migration or rename instruction)

integration/

administration/

intelligence/

Each domain shall contain its own models, services, hooks, Cloud Functions, validation, tests and documentation. This creates strong ownership boundaries, reduces coupling and makes the codebase easier for both human developers and AI coding agents to understand. Combined with the Constitution, PRD and Platform Standards, it gives 11thONUS an enterprise-grade foundation while remaining suited to a Firebase-first implementation.