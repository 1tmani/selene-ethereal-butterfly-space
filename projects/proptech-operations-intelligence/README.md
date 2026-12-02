# PropTech Operations Intelligence

Status: discovery / technical validation. Not a production product. No live trading, account provisioning, risk enforcement, payouts, KYC or broker integrations are claimed.

## Buyer
Operations, risk or technology lead at an established prop firm or broker using multiple trading platforms, payment systems, CRM and challenge-management components.

## Market problem to validate
Operational information can be split across trading platform, CRM, challenge logic, payments and payout workflows. The seams can create delayed account provisioning, inconsistent account states, manual reconciliation, poor dispute evidence and delayed detection of failed integrations.

## Initial paid offer
A scoped integration and operations-readiness assessment, followed only if feasible by a paid pilot.

### Assessment deliverables
1. System map: platform, CRM, challenge engine, payments, payouts, identity checks, data exports and ownership.
2. Event map: purchase → account creation → login issued → first trade → rule event → breach/closure → payout request.
3. Reconciliation checks: payment/order/account IDs, timestamp mismatches, duplicate events, missing states and manual hand-offs.
4. Reliability and auditability findings, severity ranking and a scoped integration proposal.
5. Explicit API access requirements, security boundaries, data retention and acceptance tests.

## Product hypothesis
A neutral operations observability and reconciliation layer that reads supported APIs/webhooks and highlights missing or contradictory events across existing vendors. It must not replace the broker's risk engine or make trading decisions. Do not build before at least two operators confirm the same expensive pain and one pays for a pilot.

## Price hypotheses to test
- Fixed-scope readiness assessment: $500–$2,000.
- Integration pilot: $3,000–$10,000, priced only after API scope and effort are known.
- Recurring monitoring: $500–$2,500/month after reliability, security and support costs are proven.

These are discovery hypotheses, not quotes.

## Technical and commercial gates
- Written API documentation and sandbox access.
- Confirmed data ownership and permitted processing.
- Least-privilege credentials and encryption.
- Event replay, idempotency, audit log and failure recovery.
- Measurable service-level objectives.
- Security review and contract terms.
- No connection to live customer funds or live risk enforcement in the first pilot.

## Acquisition
Target operators with recent platform launches, new market entry, hiring in risk/operations, multi-platform support or public integration announcements. Use official business contact routes and partner introductions. Avoid pitching generic dashboards to technology vendors whose products already include the proposed feature.

## First 14-day test
1. Interview 5 prop-firm/broker operators or qualified technology partners.
2. Ask them to walk through a real purchase-to-account-to-breach/payout workflow.
3. Identify repeated manual reconciliation or delayed-event cost.
4. Produce a clickable or static architecture demo using synthetic data only.
5. Ask for one paid assessment or written design-partner commitment.
6. Build only the first verified integration.

## Scoreboard
Interviews, repeated pain points, access to sandbox/API docs, qualified paid-pilot requests, scope estimate, security blockers, proposal, signed pilot, paid invoice, delivery outcome and expansion.
