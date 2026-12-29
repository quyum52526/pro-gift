-- Occasions: /occasions, /occasions/<slug> and their gift packages.
--
-- Run once in the Supabase dashboard → SQL Editor. Additive only: it creates four new
-- tables and two functions, and changes no existing table, row or policy.
-- This Supabase project is shared, so if a table named occasions, packages, package_items
-- or product_occasions already exists the script stops and nothing is created.
--
-- Security model: same admin check as products (public.pro_gift_is_admin()). Unlike
-- products, visitors can only read PUBLISHED rows, so draft packages and prices can't be
-- read with the public anon key.
--
-- The six occasions are seeded as unpublished, without packages, dates or images.

begin;

-- ---------------------------------------------------------------- tables

create table public.occasions (
  id                 uuid primary key default gen_random_uuid(),
  -- No year in URLs.
  slug               text not null unique
                     check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and slug !~ '(19|20)[0-9]{2}'),
  -- Shown as the page's H1.
  name               text not null unique check (char_length(name) between 2 and 80),
  occasion_group     text not null check (occasion_group in ('seasonal', 'personal')),
  title              text not null unique check (char_length(title) between 2 and 120),
  meta_description   text not null unique check (char_length(meta_description) between 2 and 200),
  intro              text not null default '',
  -- { "src": "...", "alt": "...", "path": "storage/path" }
  hero_image         jsonb check (hero_image is null or jsonb_typeof(hero_image) = 'object'),
  accent_colour      text not null default '#1f6f8b' check (accent_colour ~ '^#[0-9a-f]{6}$'),
  -- Last day to order. Each one is optional and hides on the site once it has passed.
  personal_order_by  date,
  corporate_order_by date,
  sort_order         integer not null default 0,
  published          boolean not null default false,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

create table public.packages (
  id           uuid primary key default gen_random_uuid(),
  occasion_id  uuid not null references public.occasions (id) on delete cascade,
  code         text not null unique check (code ~ '^[A-Z0-9-]{3,32}$'),
  name         text not null check (char_length(name) between 2 and 120),
  audience     text not null check (audience in ('personal', 'corporate')),
  -- Personal packages: one price. Corporate packages: a range per box and a minimum quantity.
  fixed_price  integer check (fixed_price >= 0),
  price_min    integer check (price_min >= 0),
  price_max    integer,
  min_quantity integer not null default 1 check (min_quantity >= 1),
  image        jsonb check (image is null or jsonb_typeof(image) = 'object'),
  sort_order   integer not null default 0,
  published    boolean not null default false,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  constraint packages_price_matches_audience check (
    case audience
      when 'personal' then
        fixed_price is not null and price_min is null and price_max is null
      else
        fixed_price is null and price_min is not null and price_max is not null and price_max >= price_min
    end
  )
);

create index packages_occasion_id_idx on public.packages (occasion_id);

create table public.package_items (
  id          uuid primary key default gen_random_uuid(),
  package_id  uuid not null references public.packages (id) on delete cascade,
  -- Restrict: a product inside a package can't be deleted without changing the package first.
  product_id  uuid references public.products (id) on delete restrict,
  -- Free text for things outside the catalogue (dates, chocolates, a greeting card).
  custom_name text check (custom_name is null or char_length(btrim(custom_name)) between 1 and 120),
  quantity    integer not null default 1 check (quantity >= 1),
  position    integer not null default 0,
  constraint package_items_product_or_custom check (num_nonnulls(product_id, custom_name) = 1),
  unique (package_id, product_id)
);

create index package_items_product_id_idx on public.package_items (product_id);

create table public.product_occasions (
  product_id  uuid not null references public.products (id) on delete cascade,
  occasion_id uuid not null references public.occasions (id) on delete cascade,
  position    integer not null default 0,
  primary key (product_id, occasion_id)
);

create index product_occasions_occasion_id_idx on public.product_occasions (occasion_id);

create trigger occasions_set_updated_at
  before update on public.occasions
  for each row execute function public.pro_gift_set_updated_at();

create trigger packages_set_updated_at
  before update on public.packages
  for each row execute function public.pro_gift_set_updated_at();

-- ---------------------------------------------------------------- row level security

alter table public.occasions enable row level security;
alter table public.packages enable row level security;
alter table public.package_items enable row level security;
alter table public.product_occasions enable row level security;

grant select on public.occasions, public.packages, public.package_items, public.product_occasions
  to anon, authenticated;
grant insert, update, delete on public.occasions, public.packages, public.package_items, public.product_occasions
  to authenticated;

create policy "pro_gift published occasions readable by everyone"
  on public.occasions for select
  using (published);

create policy "pro_gift admins manage occasions"
  on public.occasions for all
  to authenticated
  using (public.pro_gift_is_admin())
  with check (public.pro_gift_is_admin());

create policy "pro_gift published packages readable by everyone"
  on public.packages for select
  using (
    published
    and exists (select 1 from public.occasions o where o.id = occasion_id and o.published)
  );

create policy "pro_gift admins manage packages"
  on public.packages for all
  to authenticated
  using (public.pro_gift_is_admin())
  with check (public.pro_gift_is_admin());

-- The subquery runs under the packages policy above, so a hidden package hides its items.
create policy "pro_gift published package items readable by everyone"
  on public.package_items for select
  using (exists (select 1 from public.packages p where p.id = package_id and p.published));

create policy "pro_gift admins manage package items"
  on public.package_items for all
  to authenticated
  using (public.pro_gift_is_admin())
  with check (public.pro_gift_is_admin());

create policy "pro_gift published product occasions readable by everyone"
  on public.product_occasions for select
  using (exists (select 1 from public.occasions o where o.id = occasion_id and o.published));

create policy "pro_gift admins manage product occasions"
  on public.product_occasions for all
  to authenticated
  using (public.pro_gift_is_admin())
  with check (public.pro_gift_is_admin());

-- ---------------------------------------------------------------- helpers

-- Both functions are security invoker: they run as the signed-in admin, so the policies
-- above apply. Each saves a row and its links in one transaction.

-- Creates (p_id null) or updates an occasion and replaces its ticked products.
-- The slug is only used when creating, so shared links keep working.
create function public.pro_gift_save_occasion(p_id uuid, p_occasion jsonb, p_product_ids uuid[])
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_id uuid;
begin
  if p_id is null then
    insert into public.occasions (
      slug, name, occasion_group, title, meta_description, intro, hero_image, accent_colour,
      personal_order_by, corporate_order_by, sort_order, published
    ) values (
      p_occasion ->> 'slug',
      p_occasion ->> 'name',
      p_occasion ->> 'occasion_group',
      p_occasion ->> 'title',
      p_occasion ->> 'meta_description',
      p_occasion ->> 'intro',
      nullif(p_occasion -> 'hero_image', 'null'::jsonb),
      p_occasion ->> 'accent_colour',
      (p_occasion ->> 'personal_order_by')::date,
      (p_occasion ->> 'corporate_order_by')::date,
      (p_occasion ->> 'sort_order')::integer,
      (p_occasion ->> 'published')::boolean
    )
    returning id into v_id;
  else
    update public.occasions set
      name               = p_occasion ->> 'name',
      occasion_group     = p_occasion ->> 'occasion_group',
      title              = p_occasion ->> 'title',
      meta_description   = p_occasion ->> 'meta_description',
      intro              = p_occasion ->> 'intro',
      hero_image         = nullif(p_occasion -> 'hero_image', 'null'::jsonb),
      accent_colour      = p_occasion ->> 'accent_colour',
      personal_order_by  = (p_occasion ->> 'personal_order_by')::date,
      corporate_order_by = (p_occasion ->> 'corporate_order_by')::date,
      sort_order         = (p_occasion ->> 'sort_order')::integer,
      published          = (p_occasion ->> 'published')::boolean
    where id = p_id
    returning id into v_id;
    if v_id is null then
      raise exception 'This occasion no longer exists.';
    end if;
  end if;

  delete from public.product_occasions where occasion_id = v_id;
  insert into public.product_occasions (product_id, occasion_id, position)
  select ids.product_id, v_id, (min(ids.ord) - 1)::integer
  from unnest(p_product_ids) with ordinality as ids (product_id, ord)
  group by ids.product_id;

  return v_id;
end;
$$;

-- Creates (p_id null) or updates a package and replaces its items.
-- p_items: [{ "product_id": "..." | null, "custom_name": "..." | null, "quantity": 1 }, ...]
create function public.pro_gift_save_package(p_id uuid, p_occasion_id uuid, p_package jsonb, p_items jsonb)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_id uuid;
begin
  if p_id is null then
    insert into public.packages (
      occasion_id, code, name, audience, fixed_price, price_min, price_max, min_quantity,
      image, sort_order, published
    ) values (
      p_occasion_id,
      p_package ->> 'code',
      p_package ->> 'name',
      p_package ->> 'audience',
      (p_package ->> 'fixed_price')::integer,
      (p_package ->> 'price_min')::integer,
      (p_package ->> 'price_max')::integer,
      (p_package ->> 'min_quantity')::integer,
      nullif(p_package -> 'image', 'null'::jsonb),
      (p_package ->> 'sort_order')::integer,
      (p_package ->> 'published')::boolean
    )
    returning id into v_id;
  else
    update public.packages set
      code         = p_package ->> 'code',
      name         = p_package ->> 'name',
      audience     = p_package ->> 'audience',
      fixed_price  = (p_package ->> 'fixed_price')::integer,
      price_min    = (p_package ->> 'price_min')::integer,
      price_max    = (p_package ->> 'price_max')::integer,
      min_quantity = (p_package ->> 'min_quantity')::integer,
      image        = nullif(p_package -> 'image', 'null'::jsonb),
      sort_order   = (p_package ->> 'sort_order')::integer,
      published    = (p_package ->> 'published')::boolean
    where id = p_id and occasion_id = p_occasion_id
    returning id into v_id;
    if v_id is null then
      raise exception 'This package no longer exists.';
    end if;
  end if;

  delete from public.package_items where package_id = v_id;
  insert into public.package_items (package_id, product_id, custom_name, quantity, position)
  select v_id,
         (item.value ->> 'product_id')::uuid,
         item.value ->> 'custom_name',
         (item.value ->> 'quantity')::integer,
         (item.ordinality - 1)::integer
  from jsonb_array_elements(p_items) with ordinality as item;

  return v_id;
end;
$$;

revoke all on function public.pro_gift_save_occasion(uuid, jsonb, uuid[]) from public, anon;
revoke all on function public.pro_gift_save_package(uuid, uuid, jsonb, jsonb) from public, anon;
grant execute on function public.pro_gift_save_occasion(uuid, jsonb, uuid[]) to authenticated;
grant execute on function public.pro_gift_save_package(uuid, uuid, jsonb, jsonb) to authenticated;

-- ---------------------------------------------------------------- seed data (all unpublished)

insert into public.occasions
  (slug, name, occasion_group, accent_colour, sort_order, title, meta_description, intro)
values
  ('ramadan-gifts', 'Ramadan Gifts', 'seasonal', '#2f6f4f', 1,
   'Ramadan Gifts & Gift Boxes in Bangladesh | Pro Gift',
   'Ramadan gifts and gift boxes for family, colleagues and clients in Bangladesh. Order one gift or boxes for your whole team on WhatsApp.',
   'Send a thoughtful gift this Ramadan, to someone at home or to everyone you work with. Order one gift for a person you care about, or boxes with your company logo for your team and clients.'),
  ('eid-gifts', 'Eid Gifts', 'seasonal', '#8a6a14', 2,
   'Eid Gifts & Gift Boxes in Bangladesh | Pro Gift',
   'Eid gifts in Bangladesh for loved ones, employees and business partners. Choose one gift or order in bulk with your company logo. Order on WhatsApp.',
   'Say Eid Mubarak with a gift people keep using after the holiday. Choose a single gift for family and friends, or order for your employees and business partners with your company logo.'),
  ('valentines-day-gifts', 'Valentine''s Day Gifts', 'seasonal', '#b8325a', 3,
   'Valentine''s Day Gifts in Bangladesh | Pro Gift',
   'Valentine''s Day gifts in Bangladesh for the person you love. Pick a gift, send us the code on WhatsApp and we deliver it across Bangladesh.',
   'Find a gift for the person you love. Pick something they will use every day, send us the code on WhatsApp and we will help you with the rest.'),
  ('pohela-boishakh-gifts', 'Pohela Boishakh Gifts', 'seasonal', '#c2371f', 4,
   'Pohela Boishakh Gifts in Bangladesh | Pro Gift',
   'Pohela Boishakh gifts to welcome the Bangla new year with family, staff and clients. Single gifts or bulk orders with your logo. Order on WhatsApp.',
   'Welcome the Bangla new year with a gift. Share one with family and friends, or greet your staff and clients with gifts that carry your company logo.'),
  ('birthday-gifts', 'Birthday Gifts', 'personal', '#6d4bb0', 5,
   'Birthday Gifts in Bangladesh | Pro Gift',
   'Birthday gifts in Bangladesh for friends, family and colleagues. Order from a single piece on WhatsApp, or plan employee birthday gifts with your logo.',
   'Make someone''s birthday feel noticed. Order a single gift for a friend or family member, or plan birthday gifts for your employees with your company logo.'),
  ('marriage-day-gifts', 'Marriage Day & Anniversary Gifts', 'personal', '#9a4a72', 6,
   'Marriage Day & Anniversary Gifts in Bangladesh | Pro Gift',
   'Marriage day, wedding and anniversary gifts in Bangladesh. Choose a gift, send us the code on WhatsApp and we deliver it across Bangladesh.',
   'Celebrate a wedding or an anniversary with a gift the couple can enjoy together. Choose a gift, send us the code on WhatsApp and we will take it from there.');

commit;

-- Make PostgREST see the new tables straight away (the site and /admin read through it).
notify pgrst, 'reload schema';
