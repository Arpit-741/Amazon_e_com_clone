-- Checkout for the college demo. The demo_card option simulates a successful
-- payment and does not collect card details or charge a real payment method.

alter table public.orders
    add column if not exists payment_method text not null default 'cash_on_delivery'
        check (payment_method in ('cash_on_delivery', 'demo_card'));
alter table public.orders
    add column if not exists payment_status text not null default 'pending'
        check (payment_status in ('pending', 'paid', 'failed'));

create index if not exists orders_buyer_created_idx
    on public.orders (buyer_id, created_at desc);

create or replace function public.checkout_cart(
    p_shipping_address jsonb,
    p_payment_method text default 'cash_on_delivery'
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_buyer_id uuid := auth.uid();
    v_order_id uuid;
    v_subtotal numeric(12, 2);
    v_item_count integer;
    v_updated_count integer;
begin
    if v_buyer_id is null then
        raise exception 'Authentication required' using errcode = '42501';
    end if;
    if p_payment_method is null or p_payment_method not in ('cash_on_delivery', 'demo_card') then
        raise exception 'Unsupported demo payment method' using errcode = '22023';
    end if;
    if coalesce(pg_catalog.jsonb_typeof(p_shipping_address), '') <> 'object'
       or nullif(pg_catalog.btrim(p_shipping_address ->> 'full_name'), '') is null
       or nullif(pg_catalog.btrim(p_shipping_address ->> 'address_line'), '') is null
       or nullif(pg_catalog.btrim(p_shipping_address ->> 'city'), '') is null
       or nullif(pg_catalog.btrim(p_shipping_address ->> 'state'), '') is null
       or nullif(pg_catalog.btrim(p_shipping_address ->> 'postal_code'), '') is null
       or nullif(pg_catalog.btrim(p_shipping_address ->> 'phone'), '') is null then
        raise exception 'Complete all shipping address fields' using errcode = '22023';
    end if;

    -- Lock the buyer's cart and corresponding products to prevent two checkouts
    -- from selling the same remaining stock at once.
    perform 1
      from public.cart_items ci
      join public.products p on p.id = ci.product_id
     where ci.user_id = v_buyer_id
     order by p.id
     for update of ci, p;

    if not found then
        raise exception 'Your cart is empty' using errcode = 'P0001';
    end if;
    if exists (
        select 1
          from public.cart_items ci
          join public.products p on p.id = ci.product_id
         where ci.user_id = v_buyer_id
           and (p.status <> 'active' or p.stock < ci.quantity)
    ) then
        raise exception 'A product is unavailable or has insufficient stock' using errcode = 'P0001';
    end if;

    select pg_catalog.sum(p.price * ci.quantity), pg_catalog.count(*)::integer
      into v_subtotal, v_item_count
      from public.cart_items ci
      join public.products p on p.id = ci.product_id
     where ci.user_id = v_buyer_id;

    insert into public.orders (
        buyer_id, status, subtotal, currency, shipping_address,
        payment_method, payment_status
    ) values (
        v_buyer_id,
        case when p_payment_method = 'demo_card' then 'paid' else 'pending' end,
        v_subtotal,
        'INR',
        p_shipping_address,
        p_payment_method,
        case when p_payment_method = 'demo_card' then 'paid' else 'pending' end
    ) returning id into v_order_id;

    insert into public.order_items (
        order_id, buyer_id, seller_id, product_id, product_title,
        unit_price, quantity, currency
    )
    select v_order_id, ci.user_id, p.seller_id, p.id, p.title,
           p.price, ci.quantity, p.currency
      from public.cart_items ci
      join public.products p on p.id = ci.product_id
     where ci.user_id = v_buyer_id;

    update public.products p
       set stock = p.stock - ci.quantity
      from public.cart_items ci
     where ci.user_id = v_buyer_id
       and ci.product_id = p.id
       and p.status = 'active'
       and p.stock >= ci.quantity;
    get diagnostics v_updated_count = row_count;
    if v_updated_count <> v_item_count then
        raise exception 'Inventory changed during checkout; please try again' using errcode = 'P0001';
    end if;

    delete from public.cart_items where user_id = v_buyer_id;

    return pg_catalog.jsonb_build_object(
        'id', v_order_id,
        'status', case when p_payment_method = 'demo_card' then 'paid' else 'pending' end,
        'payment_method', p_payment_method,
        'payment_status', case when p_payment_method = 'demo_card' then 'paid' else 'pending' end,
        'subtotal', v_subtotal,
        'currency', 'INR',
        'item_count', v_item_count
    );
end;
$$;

revoke all on function public.checkout_cart(jsonb, text) from public;
grant execute on function public.checkout_cart(jsonb, text) to authenticated;
