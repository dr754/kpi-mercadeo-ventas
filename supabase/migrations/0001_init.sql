-- Esquema de base de datos para el dashboard de KPIs de Mercadeo y Ventas
-- Ejecuta este script en el SQL Editor de Supabase (o con la CLI de Supabase).

-- =========================================================
-- Tablas
-- =========================================================

create table if not exists public.sales_records (
  id uuid primary key default gen_random_uuid(),
  record_date date not null,
  team text not null,
  channel text,
  revenue numeric(14, 2) not null default 0,
  deals_closed integer not null default 0,
  opportunities integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.marketing_records (
  id uuid primary key default gen_random_uuid(),
  record_date date not null,
  channel text not null,
  campaign text,
  leads integer not null default 0,
  spend numeric(14, 2) not null default 0,
  impressions integer not null default 0,
  clicks integer not null default 0,
  revenue numeric(14, 2) not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.goals (
  id uuid primary key default gen_random_uuid(),
  period text not null, -- formato YYYY-MM
  metric text not null check (
    metric in ('revenue', 'deals_closed', 'leads', 'conversion_rate')
  ),
  target numeric(14, 2) not null default 0,
  label text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_sales_records_date on public.sales_records (record_date);
create index if not exists idx_marketing_records_date on public.marketing_records (record_date);
create index if not exists idx_goals_period on public.goals (period);

-- =========================================================
-- Row Level Security
-- =========================================================
-- Se habilita RLS y se permite lectura pública (anon) para el dashboard.
-- Ajusta estas políticas según tus necesidades de seguridad.

alter table public.sales_records enable row level security;
alter table public.marketing_records enable row level security;
alter table public.goals enable row level security;

drop policy if exists "lectura publica sales" on public.sales_records;
create policy "lectura publica sales"
  on public.sales_records for select
  using (true);

drop policy if exists "lectura publica marketing" on public.marketing_records;
create policy "lectura publica marketing"
  on public.marketing_records for select
  using (true);

drop policy if exists "lectura publica goals" on public.goals;
create policy "lectura publica goals"
  on public.goals for select
  using (true);

-- Escritura solo para usuarios autenticados (opcional).
drop policy if exists "escritura autenticada sales" on public.sales_records;
create policy "escritura autenticada sales"
  on public.sales_records for all
  to authenticated
  using (true) with check (true);

drop policy if exists "escritura autenticada marketing" on public.marketing_records;
create policy "escritura autenticada marketing"
  on public.marketing_records for all
  to authenticated
  using (true) with check (true);

drop policy if exists "escritura autenticada goals" on public.goals;
create policy "escritura autenticada goals"
  on public.goals for all
  to authenticated
  using (true) with check (true);
