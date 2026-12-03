# Five-minute portfolio walkthrough

## 1. Frame the problem — 30 seconds

“Supplier data often lives across spreadsheets, inboxes and ERP screens. That
makes it hard to answer simple questions such as who needs attention, what we
spend, and whether a partner is ready to renew. VendorFlow turns those signals
into one procurement workspace.”

## 2. Dashboard — 60 seconds

- Start with managed spend and the supplier health score.
- Point out the spend/savings relationship instead of presenting a vanity chart.
- Open NorthStar Logistics from Supplier pulse to show how the risk is explained.

## 3. Supplier workflow — 75 seconds

- Search or filter the supplier network.
- Open a supplier and walk through performance, company details and review task.
- Add a fictional supplier and show that it enters onboarding automatically.
- Mention localStorage as a deliberate zero-friction demo choice.

## 4. Sourcing and compliance — 75 seconds

- Show the RFQ response meter and decision stages.
- Move to Risk & compliance and explain the action queue.
- Explain the 35/30/35 delivery-quality-compliance score.

## 5. Engineering trade-offs — 60 seconds

- React + TypeScript for maintainable domain components.
- Supabase migration for an RLS-ready backend path.
- Fictional data and no credentials for a safe public portfolio.
- CI runs lint, tests and production build.
- Responsive behavior and dark mode are product requirements, not polish added
  at the end.

## Useful interview answers

**What would you build next?** Authentication, repository abstraction, private
evidence storage and browser-level tests for onboarding and RFQ award.

**What did you deliberately not build?** A fake production integration. The demo
is honest about local persistence, while the migration documents the backend
design without exposing fragile or sensitive infrastructure.

**How would this scale?** Tenant-scoped queries, cursor pagination, server-side
aggregations for analytics, async document processing and an append-only event
stream for audit and integration.
