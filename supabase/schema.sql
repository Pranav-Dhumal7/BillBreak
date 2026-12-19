-- Billbreak Supabase schema (Day 19). Run once in the Supabase SQL Editor.

create extension if not exists pgcrypto;

-- Public shared reports. Stores ONLY the workload: no email, company or role.
create table if not exists public.reports (
  slug text primary key check (slug ~ '^[a-z0-9]{6,32}$'),
  workload jsonb not null,
  created_at timestamptz not null default now()
);

-- Lead capture. Private. Read only by the server with the service role key.
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  company text,
  role text,
  spend_band text check (
    spend_band is null
    or spend_band in ('under_500', '500_2k', '2k_10k', '10k_50k', 'over_50k', 'not_sure')
  ),
  interest text not null default 'report'
    check (interest in ('report', 'price_drop_alert')),
  report_slug text references public.reports (slug) on delete set null,
  created_at timestamptz not null default now()
);

-- Daily LLM spend ledger for the AI intake cap.
create table if not exists public.llm_usage (
  id bigint generated always as identity primary key,
  day date not null,
  cost_usd numeric(12, 6) not null check (cost_usd >= 0),
  created_at timestamptz not null default now()
);

create index if not exists leads_report_slug_idx on public.leads (report_slug);
create index if not exists leads_created_at_idx on public.leads (created_at);
create index if not exists llm_usage_day_idx on public.llm_usage (day);

-- Row Level Security: on, with no policies for anon or authenticated roles.
-- Only the service role (server-side API routes) can read or write these
-- tables. If you later create a storage bucket, do not add anon policies.
alter table public.reports enable row level security;
alter table public.leads enable row level security;
alter table public.llm_usage enable row level security;

revoke all on public.reports from anon, authenticated;
revoke all on public.leads from anon, authenticated;
revoke all on public.llm_usage from anon, authenticated;

grant all on public.reports to service_role;
grant all on public.leads to service_role;
grant all on public.llm_usage to service_role;
