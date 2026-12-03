-- VendorFlow production blueprint
-- Run in a fresh Supabase project. Demo mode does not require this migration.

create extension if not exists "pgcrypto";

create type public.supplier_status as enum ('onboarding','active','review','at_risk','inactive');
create type public.risk_level as enum ('low','medium','high');
create type public.rfq_status as enum ('draft','open','evaluation','awarded','cancelled');

create table public.organization (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now()
);

create table public.organization_member (
  organization_id uuid not null references public.organization(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('admin','buyer','reviewer','finance','viewer')),
  created_at timestamptz not null default now(),
  primary key (organization_id, user_id)
);

create table public.supplier (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organization(id) on delete cascade,
  code text not null,
  name text not null,
  category text not null,
  location text,
  relationship_owner uuid references auth.users(id),
  status public.supplier_status not null default 'onboarding',
  risk public.risk_level not null default 'medium',
  score smallint not null default 70 check (score between 0 and 100),
  annual_spend numeric(18,2) not null default 0 check (annual_spend >= 0),
  on_time_delivery smallint check (on_time_delivery between 0 and 100),
  quality_score smallint check (quality_score between 0 and 100),
  compliance_score smallint check (compliance_score between 0 and 100),
  tax_code text,
  contact_email text,
  contact_phone text,
  contract_end date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, code),
  unique (organization_id, tax_code)
);

create table public.supplier_review (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organization(id) on delete cascade,
  supplier_id uuid not null references public.supplier(id) on delete cascade,
  reviewer_id uuid references auth.users(id),
  review_type text not null,
  outcome text not null check (outcome in ('pending','approved','conditional','rejected')),
  note text,
  due_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.rfq (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organization(id) on delete cascade,
  reference text not null,
  title text not null,
  category text not null,
  status public.rfq_status not null default 'draft',
  budget numeric(18,2) check (budget >= 0),
  due_at timestamptz,
  owner_id uuid references auth.users(id),
  awarded_supplier_id uuid references public.supplier(id),
  created_at timestamptz not null default now(),
  unique (organization_id, reference)
);

create table public.rfq_bid (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organization(id) on delete cascade,
  rfq_id uuid not null references public.rfq(id) on delete cascade,
  supplier_id uuid not null references public.supplier(id) on delete cascade,
  amount numeric(18,2) check (amount >= 0),
  status text not null default 'invited' check (status in ('invited','submitted','shortlisted','rejected','awarded')),
  submitted_at timestamptz,
  unique (rfq_id, supplier_id)
);

create table public.activity_event (
  id bigint generated always as identity primary key,
  organization_id uuid not null references public.organization(id) on delete cascade,
  actor_id uuid references auth.users(id),
  entity_type text not null,
  entity_id uuid not null,
  action text not null,
  context jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index supplier_org_status_idx on public.supplier(organization_id, status);
create index supplier_org_risk_idx on public.supplier(organization_id, risk);
create index review_supplier_idx on public.supplier_review(supplier_id, created_at desc);
create index rfq_org_status_idx on public.rfq(organization_id, status);
create index activity_entity_idx on public.activity_event(entity_type, entity_id, created_at desc);

create or replace function public.is_org_member(target_org uuid)
returns boolean language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.organization_member
    where organization_id = target_org and user_id = auth.uid()
  );
$$;

alter table public.organization enable row level security;
alter table public.organization_member enable row level security;
alter table public.supplier enable row level security;
alter table public.supplier_review enable row level security;
alter table public.rfq enable row level security;
alter table public.rfq_bid enable row level security;
alter table public.activity_event enable row level security;

create policy "members read organizations" on public.organization
for select using (public.is_org_member(id));
create policy "members read memberships" on public.organization_member
for select using (public.is_org_member(organization_id));
create policy "members manage suppliers" on public.supplier
for all using (public.is_org_member(organization_id)) with check (public.is_org_member(organization_id));
create policy "members manage reviews" on public.supplier_review
for all using (public.is_org_member(organization_id)) with check (public.is_org_member(organization_id));
create policy "members manage rfqs" on public.rfq
for all using (public.is_org_member(organization_id)) with check (public.is_org_member(organization_id));
create policy "members manage bids" on public.rfq_bid
for all using (public.is_org_member(organization_id)) with check (public.is_org_member(organization_id));
create policy "members read activity" on public.activity_event
for select using (public.is_org_member(organization_id));
create policy "members append activity" on public.activity_event
for insert with check (public.is_org_member(organization_id));
