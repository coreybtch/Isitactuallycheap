-- IsItActuallyCheap initial PostgreSQL schema (Supabase)
create extension if not exists pgcrypto;

create table if not exists public.retailers (
 id uuid primary key default gen_random_uuid(),
 name text not null,
 website text,
 feed_type text not null default 'manual',
 approved boolean not null default false,
 affiliate_network text,
 created_at timestamptz not null default now()
);

create table if not exists public.products (
 id uuid primary key default gen_random_uuid(),
 name text not null,
 brand text,
 model text,
 gtin text,
 mpn text,
 category text not null,
 slug text unique not null,
 image_url text,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 unique(gtin, model)
);
create index if not exists products_gtin_idx on public.products(gtin);
create index if not exists products_category_idx on public.products(category);

create table if not exists public.offers (
 id uuid primary key default gen_random_uuid(),
 product_id uuid not null references public.products(id) on delete cascade,
 retailer_id uuid not null references public.retailers(id),
 retailer_product_id text,
 product_url text not null,
 affiliate_url text,
 price_pence integer not null check(price_pence > 0),
 delivery_pence integer check(delivery_pence is null or delivery_pence >= 0),
 currency char(3) not null default 'GBP',
 availability text,
 condition text not null default 'new',
 seller_name text,
 last_seen_at timestamptz not null default now(),
 active boolean not null default true,
 unique(retailer_id, retailer_product_id)
);
create index if not exists offers_product_idx on public.offers(product_id, active);

create table if not exists public.price_observations (
 id bigserial primary key,
 offer_id uuid not null references public.offers(id) on delete cascade,
 product_id uuid not null references public.products(id) on delete cascade,
 price_pence integer not null check(price_pence > 0),
 delivery_pence integer,
 currency char(3) not null default 'GBP',
 availability text,
 observed_at timestamptz not null default now(),
 source_reference text,
 unique(offer_id, observed_at)
);
create index if not exists observations_product_date_idx on public.price_observations(product_id, observed_at desc);

create table if not exists public.price_alerts (
 id uuid primary key default gen_random_uuid(),
 email text not null,
 product_id uuid not null references public.products(id) on delete cascade,
 target_price_pence integer not null check(target_price_pence > 0),
 verified_at timestamptz,
 active boolean not null default true,
 created_at timestamptz not null default now()
);

create table if not exists public.affiliate_clicks (
 id bigserial primary key,
 offer_id uuid references public.offers(id),
 product_id uuid references public.products(id),
 retailer_id uuid references public.retailers(id),
 click_id text not null unique,
 created_at timestamptz not null default now()
);

create table if not exists public.ingestion_runs (
 id bigserial primary key,
 retailer_id uuid references public.retailers(id),
 started_at timestamptz not null default now(),
 finished_at timestamptz,
 status text not null default 'running',
 records_seen integer not null default 0,
 records_accepted integer not null default 0,
 error_summary text
);

-- Public read access is intentionally not enabled here. Add narrowly scoped
-- RLS policies only after the public API shape and abuse controls are reviewed.
alter table public.retailers enable row level security;
alter table public.products enable row level security;
alter table public.offers enable row level security;
alter table public.price_observations enable row level security;
alter table public.price_alerts enable row level security;
alter table public.affiliate_clicks enable row level security;
alter table public.ingestion_runs enable row level security;
