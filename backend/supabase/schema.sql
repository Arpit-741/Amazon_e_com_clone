-- Initial Amazon Clone schema for Supabase Postgres.
-- Apply only after creating the Supabase project and reviewing the policies.

create table if not exists public.profiles (
    id uuid primary key references auth.users (id) on delete cascade,
    email text unique,
    full_name text,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table if not exists public.seller_profiles (
    user_id uuid primary key references public.profiles (id) on delete cascade,
    store_name text not null unique check (char_length(trim(store_name)) between 2 and 120),
    business_email text not null,
    status text not null default 'active' check (status in ('pending', 'active', 'suspended')),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table if not exists public.categories (
    id uuid primary key default gen_random_uuid(),
    name text not null unique,
    slug text not null unique,
    is_active boolean not null default true,
    created_at timestamptz not null default now()
);

create table if not exists public.products (
    id uuid primary key default gen_random_uuid(),
    seller_id uuid not null references public.seller_profiles (user_id) on delete restrict,
    category_id uuid not null references public.categories (id) on delete restrict,
    title text not null check (char_length(trim(title)) between 2 and 200),
    slug text not null unique,
    description text not null default '',
    price numeric(12, 2) not null check (price >= 0),
    currency char(3) not null default 'INR',
    stock integer not null default 0 check (stock >= 0),
    image_url text,
    status text not null default 'draft' check (status in ('draft', 'active', 'archived')),
    search_document tsvector generated always as (
        to_tsvector('english', coalesce(title, '') || ' ' || coalesce(description, ''))
    ) stored,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table if not exists public.cart_items (
    user_id uuid not null references public.profiles (id) on delete cascade,
    product_id uuid not null references public.products (id) on delete cascade,
    quantity integer not null check (quantity between 1 and 50),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    primary key (user_id, product_id)
);

create table if not exists public.orders (
    id uuid primary key default gen_random_uuid(),
    buyer_id uuid not null references public.profiles (id) on delete restrict,
    status text not null default 'pending' check (status in ('pending', 'paid', 'processing', 'shipped', 'delivered', 'cancelled')),
    subtotal numeric(12, 2) not null check (subtotal >= 0),
    currency char(3) not null default 'INR',
    shipping_address jsonb not null default '{}'::jsonb,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table if not exists public.order_items (
    id uuid primary key default gen_random_uuid(),
    order_id uuid not null references public.orders (id) on delete cascade,
    buyer_id uuid not null references public.profiles (id) on delete restrict,
    seller_id uuid not null references public.seller_profiles (user_id) on delete restrict,
    product_id uuid references public.products (id) on delete set null,
    product_title text not null,
    unit_price numeric(12, 2) not null check (unit_price >= 0),
    quantity integer not null check (quantity between 1 and 50),
    line_total numeric(12, 2) generated always as (unit_price * quantity) stored,
    currency char(3) not null default 'INR',
    created_at timestamptz not null default now()
);

create index if not exists products_category_status_created_idx
    on public.products (category_id, status, created_at desc);
create index if not exists products_seller_status_idx
    on public.products (seller_id, status);
create index if not exists products_search_document_idx
    on public.products using gin (search_document);
create index if not exists cart_items_user_updated_idx
    on public.cart_items (user_id, updated_at desc);
create index if not exists orders_buyer_created_idx
    on public.orders (buyer_id, created_at desc);
create index if not exists order_items_seller_order_idx
    on public.order_items (seller_id, order_id);
create index if not exists order_items_buyer_order_idx
    on public.order_items (buyer_id, order_id);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
    new.updated_at := now();
    return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at before update on public.profiles
for each row execute function public.set_updated_at();
drop trigger if exists seller_profiles_set_updated_at on public.seller_profiles;
create trigger seller_profiles_set_updated_at before update on public.seller_profiles
for each row execute function public.set_updated_at();
drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at before update on public.products
for each row execute function public.set_updated_at();
drop trigger if exists cart_items_set_updated_at on public.cart_items;
create trigger cart_items_set_updated_at before update on public.cart_items
for each row execute function public.set_updated_at();
drop trigger if exists orders_set_updated_at on public.orders;
create trigger orders_set_updated_at before update on public.orders
for each row execute function public.set_updated_at();

-- Copy safe display fields from Auth into the app profile; never infer privileges from user metadata.
create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
    insert into public.profiles (id, email, full_name)
    values (new.id, new.email, nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''))
    on conflict (id) do nothing;
    return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_auth_user();

alter table public.profiles enable row level security;
alter table public.seller_profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.cart_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

drop policy if exists profiles_read_self on public.profiles;
create policy profiles_read_self on public.profiles for select to authenticated
using (id = (select auth.uid()));
drop policy if exists profiles_update_self on public.profiles;
create policy profiles_update_self on public.profiles for update to authenticated
using (id = (select auth.uid())) with check (id = (select auth.uid()));

drop policy if exists seller_profiles_read_self on public.seller_profiles;
create policy seller_profiles_read_self on public.seller_profiles for select to authenticated
using (user_id = (select auth.uid()));
drop policy if exists seller_profiles_create_self on public.seller_profiles;
create policy seller_profiles_create_self on public.seller_profiles for insert to authenticated
with check (user_id = (select auth.uid()));
drop policy if exists seller_profiles_update_self on public.seller_profiles;
create policy seller_profiles_update_self on public.seller_profiles for update to authenticated
using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

drop policy if exists categories_read_active on public.categories;
create policy categories_read_active on public.categories for select to anon, authenticated
using (is_active);

drop policy if exists products_read_active on public.products;
create policy products_read_active on public.products for select to anon, authenticated
using (status = 'active');
drop policy if exists products_seller_read_own on public.products;
create policy products_seller_read_own on public.products for select to authenticated
using (seller_id = (select auth.uid()));
drop policy if exists products_seller_create_own on public.products;
create policy products_seller_create_own on public.products for insert to authenticated
with check (
    seller_id = (select auth.uid())
    and exists (
        select 1 from public.seller_profiles sp
        where sp.user_id = (select auth.uid()) and sp.status = 'active'
    )
);
drop policy if exists products_seller_update_own on public.products;
create policy products_seller_update_own on public.products for update to authenticated
using (seller_id = (select auth.uid()))
with check (seller_id = (select auth.uid()));
drop policy if exists products_seller_delete_own on public.products;
create policy products_seller_delete_own on public.products for delete to authenticated
using (seller_id = (select auth.uid()));

drop policy if exists cart_items_read_self on public.cart_items;
create policy cart_items_read_self on public.cart_items for select to authenticated
using (user_id = (select auth.uid()));
drop policy if exists cart_items_create_self on public.cart_items;
create policy cart_items_create_self on public.cart_items for insert to authenticated
with check (user_id = (select auth.uid()));
drop policy if exists cart_items_update_self on public.cart_items;
create policy cart_items_update_self on public.cart_items for update to authenticated
using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists cart_items_delete_self on public.cart_items;
create policy cart_items_delete_self on public.cart_items for delete to authenticated
using (user_id = (select auth.uid()));

drop policy if exists orders_read_buyer_or_seller on public.orders;
create policy orders_read_buyer_or_seller on public.orders for select to authenticated
using (
    buyer_id = (select auth.uid())
    or exists (
        select 1 from public.order_items oi
        where oi.order_id = orders.id and oi.seller_id = (select auth.uid())
    )
);
drop policy if exists order_items_read_buyer_or_seller on public.order_items;
create policy order_items_read_buyer_or_seller on public.order_items for select to authenticated
using (buyer_id = (select auth.uid()) or seller_id = (select auth.uid()));

grant usage on schema public to anon, authenticated;
grant select on public.categories to anon, authenticated;
grant select on public.products to anon, authenticated;
grant select on public.profiles to authenticated;
grant update (full_name) on public.profiles to authenticated;
grant select, insert, update on public.seller_profiles to authenticated;
grant insert, update, delete on public.products to authenticated;
grant select, insert, update, delete on public.cart_items to authenticated;
grant select on public.orders, public.order_items to authenticated;

create or replace function public.search_products(
    p_search text default null,
    p_category_slug text default null,
    p_limit integer default 24,
    p_offset integer default 0
)
returns table (
    id uuid,
    seller_id uuid,
    category_id uuid,
    title text,
    slug text,
    description text,
    price numeric,
    currency char(3),
    stock integer,
    image_url text,
    category_name text,
    category_slug text,
    created_at timestamptz,
    total_count bigint
)
language sql
stable
security invoker
set search_path = ''
as $$
    with matching as (
        select
            p.id, p.seller_id, p.category_id, p.title, p.slug, p.description,
            p.price, p.currency, p.stock, p.image_url,
            c.name as category_name, c.slug as category_slug, p.created_at,
            case
                when nullif(trim(p_search), '') is null then 0::real
                else pg_catalog.ts_rank(
                    p.search_document,
                    pg_catalog.websearch_to_tsquery('english', trim(p_search))
                )
            end as relevance
        from public.products p
        join public.categories c on c.id = p.category_id
        where p.status = 'active'
          and c.is_active
          and (nullif(trim(p_category_slug), '') is null or c.slug = trim(p_category_slug))
          and (
              nullif(trim(p_search), '') is null
              or p.search_document @@ pg_catalog.websearch_to_tsquery('english', trim(p_search))
              or p.title ilike '%' || trim(p_search) || '%'
          )
    )
    select
        m.id, m.seller_id, m.category_id, m.title, m.slug, m.description,
        m.price, m.currency, m.stock, m.image_url, m.category_name,
        m.category_slug, m.created_at,
        pg_catalog.count(*) over () as total_count
    from matching m
    order by m.relevance desc, m.created_at desc
    limit least(greatest(coalesce(p_limit, 24), 1), 100)
    offset greatest(coalesce(p_offset, 0), 0);
$$;
revoke all on function public.search_products(text, text, integer, integer) from public;
grant execute on function public.search_products(text, text, integer, integer) to anon, authenticated;

create or replace function public.add_to_cart(p_product_id uuid, p_quantity integer default 1)
returns setof public.cart_items
language plpgsql
security invoker
set search_path = ''
as $$
begin
    if (select auth.uid()) is null then
        raise exception 'Authentication required' using errcode = '42501';
    end if;
    if p_quantity < 1 or p_quantity > 50 then
        raise exception 'Quantity must be between 1 and 50' using errcode = '22023';
    end if;

    return query
    insert into public.cart_items as current_item (user_id, product_id, quantity)
    select (select auth.uid()), p.id, p_quantity
    from public.products p
    where p.id = p_product_id and p.status = 'active' and p.stock >= p_quantity
    on conflict (user_id, product_id) do update
       set quantity = current_item.quantity + excluded.quantity,
           updated_at = pg_catalog.now()
     where exists (
        select 1 from public.products p
        where p.id = p_product_id
          and p.status = 'active'
          and p.stock >= current_item.quantity + excluded.quantity
     )
    returning current_item.*;

    if not found then
        raise exception 'Product is unavailable or requested quantity exceeds stock' using errcode = 'P0001';
    end if;
end;
$$;
revoke all on function public.add_to_cart(uuid, integer) from public;
grant execute on function public.add_to_cart(uuid, integer) to authenticated;

create or replace function public.set_cart_quantity(p_product_id uuid, p_quantity integer)
returns setof public.cart_items
language plpgsql
security invoker
set search_path = ''
as $$
begin
    if (select auth.uid()) is null then
        raise exception 'Authentication required' using errcode = '42501';
    end if;
    if p_quantity < 1 or p_quantity > 50 then
        raise exception 'Quantity must be between 1 and 50' using errcode = '22023';
    end if;

    return query
    update public.cart_items as current_item
       set quantity = p_quantity
     where current_item.user_id = (select auth.uid())
       and current_item.product_id = p_product_id
       and exists (
            select 1 from public.products p
            where p.id = p_product_id and p.status = 'active' and p.stock >= p_quantity
       )
    returning current_item.*;

    if not found then
        raise exception 'Cart item is unavailable or requested quantity exceeds stock' using errcode = 'P0001';
    end if;
end;
$$;
revoke all on function public.set_cart_quantity(uuid, integer) from public;
grant execute on function public.set_cart_quantity(uuid, integer) to authenticated;

insert into public.categories (name, slug) values
    ('Home & Kitchen', 'home-kitchen'),
    ('Beauty & Personal Care', 'beauty-personal-care'),
    ('Electronics', 'electronics'),
    ('Pet Supplies', 'pet-supplies'),
    ('Toys & Games', 'toys-games'),
    ('Apparel', 'apparel'),
    ('Computers', 'computers'),
    ('Fitness', 'fitness'),
    ('Books', 'books'),
    ('Grocery & Gourmet Foods', 'grocery-gourmet-foods')
on conflict (slug) do update set name = excluded.name;
