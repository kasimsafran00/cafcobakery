-- CAFCO onboarding: tables, security rules and signup trigger for Supabase.
-- Paste the whole file into Supabase → SQL Editor → New query → Run.
-- Safe to run more than once.

-- ─────────────────────────────────────────────────────────────
-- 1. Profiles: one row per signed-up owner (linked to auth.users)
-- ─────────────────────────────────────────────────────────────
create table if not exists public.profiles (
  id            uuid primary key references auth.users (id) on delete cascade,
  full_name     text not null default '',
  contact       text,                       -- email or phone they signed up with
  team_status   text check (team_status in ('invited', 'saved', 'skipped')),
  completed_at  timestamptz,                -- set when onboarding is finished
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────
-- 2. Business: step "Your bakery" (one per owner)
-- ─────────────────────────────────────────────────────────────
create table if not exists public.businesses (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid not null unique references public.profiles (id) on delete cascade,
  name        text not null,
  kind        text not null check (kind in ('Wholesale', 'Retail + wholesale', 'Central kitchen', 'Distributor')),
  city        text not null,
  pin         text not null check (pin ~ '^[0-9]{6}$'),
  gstin       text check (gstin is null or gstin = '' or gstin ~ '^[0-9A-Z]{15}$'),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────
-- 3. Products: step "Products" (upload, typed in, or sample)
--    Prices are stored in paise, like the app does (₹12.50 = 1250).
-- ─────────────────────────────────────────────────────────────
create table if not exists public.products (
  id                   uuid primary key default gen_random_uuid(),
  business_id          uuid not null references public.businesses (id) on delete cascade,
  name                 text not null,
  category             text not null default '',
  unit                 text not null default '',
  wholesale_rate_paise integer not null check (wholesale_rate_paise >= 0),
  purchase_rate_paise  integer check (purchase_rate_paise >= 0),
  batch_no             text not null default '',
  quantity             numeric(12, 2) not null default 0,
  expiry_date          date,
  source               text check (source in ('file', 'manual', 'sample')),
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now()
);
create index if not exists products_business_id_idx on public.products (business_id);

-- ─────────────────────────────────────────────────────────────
-- 4. Team: step "Your crew"
-- ─────────────────────────────────────────────────────────────
create table if not exists public.team_members (
  id           uuid primary key default gen_random_uuid(),
  business_id  uuid not null references public.businesses (id) on delete cascade,
  name         text not null,
  contact      text not null,               -- email or phone
  role         text not null check (role in ('Manager', 'Sales', 'Billing', 'Stock', 'Driver')),
  invited_at   timestamptz,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index if not exists team_members_business_id_idx on public.team_members (business_id);

-- ─────────────────────────────────────────────────────────────
-- 5. Keep updated_at fresh
-- ─────────────────────────────────────────────────────────────
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

do $$
declare t text;
begin
  foreach t in array array['profiles', 'businesses', 'products', 'team_members'] loop
    execute format('drop trigger if exists set_updated_at on public.%I', t);
    execute format('create trigger set_updated_at before update on public.%I
                    for each row execute function public.set_updated_at()', t);
  end loop;
end $$;

-- ─────────────────────────────────────────────────────────────
-- 6. Create a profile automatically when someone signs up
--    (email/password, phone OTP or Google all land here)
-- ─────────────────────────────────────────────────────────────
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, contact)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', ''),
    coalesce(new.email, new.phone)
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ─────────────────────────────────────────────────────────────
-- 7. Row Level Security: each owner sees and edits only their own data
-- ─────────────────────────────────────────────────────────────
alter table public.profiles     enable row level security;
alter table public.businesses   enable row level security;
alter table public.products     enable row level security;
alter table public.team_members enable row level security;

-- profiles
drop policy if exists "Own profile: read"   on public.profiles;
drop policy if exists "Own profile: update" on public.profiles;
drop policy if exists "Own profile: insert" on public.profiles;
create policy "Own profile: insert" on public.profiles for insert to authenticated
  with check ((select auth.uid()) = id);
create policy "Own profile: read"   on public.profiles for select to authenticated using ((select auth.uid()) = id);
create policy "Own profile: update" on public.profiles for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

-- businesses
drop policy if exists "Own business: all" on public.businesses;
create policy "Own business: all" on public.businesses for all to authenticated
  using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);

-- products and team members belong to the owner's business
create or replace function public.owns_business(b uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.businesses where id = b and owner_id = auth.uid());
$$;

drop policy if exists "Own products: all" on public.products;
create policy "Own products: all" on public.products for all to authenticated
  using (public.owns_business(business_id)) with check (public.owns_business(business_id));

drop policy if exists "Own team: all" on public.team_members;
create policy "Own team: all" on public.team_members for all to authenticated
  using (public.owns_business(business_id)) with check (public.owns_business(business_id));

-- ─────────────────────────────────────────────────────────────
-- 8. Handy view for you (run in SQL Editor) to see who signed up and how far they got
-- ─────────────────────────────────────────────────────────────
create or replace view public.onboarding_progress
with (security_invoker = true) as
select
  p.full_name,
  p.contact,
  p.created_at                                   as signed_up_at,
  b.name                                         as bakery,
  b.city,
  (select count(*) from public.products  pr where pr.business_id = b.id) as products,
  (select count(*) from public.team_members t where t.business_id = b.id) as team,
  p.team_status,
  p.completed_at
from public.profiles p
left join public.businesses b on b.owner_id = p.id
order by p.created_at desc;

-- ─────────────────────────────────────────────────────────────
-- 9. API access: let signed-in users reach these tables
--    (newer Supabase projects no longer grant this automatically;
--     without it the app fails with "permission denied for table profiles").
--    Row Level Security above still limits each owner to their own rows.
-- ─────────────────────────────────────────────────────────────
grant usage on schema public to anon, authenticated;

grant select, insert, update         on public.profiles     to authenticated;
grant select, insert, update, delete on public.businesses   to authenticated;
grant select, insert, update, delete on public.products     to authenticated;
grant select, insert, update, delete on public.team_members to authenticated;
grant execute on function public.owns_business(uuid) to authenticated;

-- Signed-out visitors and the progress view stay off the API (view is for the SQL Editor).
revoke all on public.profiles, public.businesses, public.products, public.team_members from anon;
revoke all on public.onboarding_progress from anon, authenticated;
revoke execute on function public.handle_new_user() from anon, authenticated, public;

-- ─────────────────────────────────────────────────────────────
-- 10. Backfill: give a profile to anyone who signed up before this file was run
-- ─────────────────────────────────────────────────────────────
insert into public.profiles (id, full_name, contact)
select u.id,
       coalesce(u.raw_user_meta_data ->> 'full_name', u.raw_user_meta_data ->> 'name', ''),
       coalesce(u.email, u.phone)
from auth.users u
on conflict (id) do nothing;
