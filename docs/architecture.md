# Architecture

## Runtime shape

```text
Browser
  ├─ React presentation components
  ├─ page-level product workflows
  ├─ typed domain model
  └─ demo repository (localStorage)
               │
               └─ replaceable boundary
                          │
                    Supabase repository
                          │
            Postgres + Auth + Row Level Security
```

The current portfolio build intentionally ends at the demo repository. This
keeps the public experience fast and deterministic while the domain model and
database migration make the production path concrete.

## Domain boundaries

- **Supplier master:** identity, category, owner, lifecycle and commercial data
- **Performance:** delivery, quality, compliance and explainable risk score
- **Sourcing:** RFQ lifecycle, invited suppliers, bids and award outcome
- **Assurance:** reviews, evidence state, findings and renewal milestones
- **Audit:** append-only activity events for material decisions

## Why not copy the upstream monolith?

The reference project combines a large amount of browser logic in one static
HTML file and relies on database objects that are not present in its published
migrations. VendorFlow starts with explicit typed boundaries, fictional data,
automated checks and a zero-configuration demo. It is easier to review today
and easier to move toward a production backend later.

## Security posture for the backend phase

- Authentication handled by Supabase Auth
- Every business table scoped by `organization_id`
- Membership-based Row Level Security on every tenant table
- No service-role credential in the browser
- Immutable activity events for sensitive workflow transitions
- Private storage buckets and signed URLs for compliance evidence
- Data retention and file malware scanning before production use

## Next milestones

1. Extract a repository interface and connect Supabase.
2. Add email-based authentication and organization invites.
3. Store evidence in a private bucket with expiring links.
4. Add Playwright end-to-end coverage for onboarding and RFQ award.
5. Introduce role-specific permissions for buyer, reviewer and finance users.
6. Add Vietnamese UI copy through an i18n layer.
