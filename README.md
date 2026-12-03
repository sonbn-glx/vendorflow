# VendorFlow

**Supplier intelligence for growing procurement teams.** VendorFlow brings
supplier onboarding, sourcing, risk, compliance and spend analytics into one
responsive workspace.

This is a portfolio project built around a real operational problem: supplier
data is usually scattered across spreadsheets, inboxes and disconnected ERP
screens. VendorFlow demonstrates how that workflow can become clear,
measurable and pleasant to use.

> All companies, contacts, tax codes and commercial figures in the demo are
> fictional. No production credentials or third-party business data are used.

## What you can try

- Executive dashboard with spend, savings, performance and risk signals
- Searchable supplier master with status/risk filters and CSV export
- Detailed supplier profile with delivery, quality and compliance KPIs
- Supplier onboarding form persisted to browser storage
- RFQ pipeline from draft through award
- Risk action queue, evidence coverage and contract milestones
- Procurement analytics and decision-oriented insights
- Dark mode and responsive navigation for phone, tablet and desktop
- One-click demo reset in Settings

The public demo runs entirely in the browser. Supabase is an optional next-step
data layer, not a prerequisite for reviewing the product.

## Tech stack

| Layer | Choice | Why |
| --- | --- | --- |
| UI | React 19 + TypeScript | Typed, component-driven product UI |
| Build | Vite | Fast local feedback and optimized production build |
| Visualization | Recharts | Accessible, responsive procurement charts |
| Demo data | localStorage | Zero-setup reviewer experience |
| Tests | Vitest | Fast unit coverage for supplier risk rules |
| Backend blueprint | Supabase/Postgres | RLS-ready relational model and auditability |
| Delivery | Vercel + GitHub Actions | Preview deploys and repeatable verification |

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:4173](http://localhost:4173).

Quality checks:

```bash
npm run lint
npm test
npm run build
```

## Product decisions

1. **Zero-friction demo first.** A hiring manager can open the product and use
   it immediately without creating an account or provisioning a database.
2. **Decision signals over CRUD.** Every page answers a procurement question:
   where money goes, which partner needs attention, or what action comes next.
3. **Fictional data by design.** Real vendor, employee and company information
   never belongs in a public portfolio repository.
4. **Progressive backend path.** The UI is deliberately isolated from the
   persistence choice. The included Supabase schema supports a production
   evolution without making the demo fragile.
5. **Explainable risk.** The score uses visible delivery, quality and compliance
   weights rather than a black-box label.

Read [the architecture notes](docs/architecture.md) for boundaries and the
[portfolio walkthrough](docs/portfolio-walkthrough.md) for a 5-minute interview
demo script.

## Risk model

The supplier score is intentionally simple and explainable:

```text
score = on-time delivery × 35%
      + quality          × 30%
      + compliance       × 35%
```

- `80–100`: low risk
- `65–79`: medium risk
- `<65`: high risk

The implementation clamps invalid inputs and is covered by unit tests.

## Optional Supabase setup

The `supabase/migrations/0001_core.sql` file defines organizations, memberships,
suppliers, reviews, RFQs, bids and immutable activity events with row-level
security. To connect it later:

1. Create a Supabase project and run the migration.
2. Copy `.env.example` to `.env.local`.
3. Add the project URL and public anon key.
4. Replace the demo repository with a Supabase repository implementing the same
   `Supplier` interface.

Never commit a service-role key or a real supplier dataset.

## Deployment

Import the repository into Vercel. The included configuration runs the standard
Vite build and publishes `dist/`. Every push and pull request also runs lint,
tests and a production build through GitHub Actions.

## Provenance

The supplier-management problem space was explored after reviewing Hùng Đoàn's
public repository. Because that repository had no open-source license when
reviewed, VendorFlow is a new implementation and does not redistribute its
code, branding, data or history. See [NOTICE.md](NOTICE.md).

## License

VendorFlow's original source code is available under the [MIT License](LICENSE).
