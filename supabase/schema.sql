-- ============================================================
-- Arroba — Esquema de base de datos (Fase 2: Pedidos + Comandas)
-- Pegá TODO este archivo en el SQL Editor de Supabase y ejecutalo.
-- (Dashboard → SQL Editor → New query → pegar → Run)
-- Es idempotente: se puede correr más de una vez sin romper nada.
-- ============================================================

-- ---------- Tipos ----------
do $$ begin
  create type order_status as enum ('recibido','en_preparacion','listo','entregado','cancelado');
exception when duplicate_object then null; end $$;

do $$ begin
  create type order_kind as enum ('pickup','delivery');
exception when duplicate_object then null; end $$;

do $$ begin
  create type payment_method as enum ('cash','transfer','mercadopago');
exception when duplicate_object then null; end $$;

do $$ begin
  create type payment_status as enum ('pendiente','pagado');
exception when duplicate_object then null; end $$;

-- ---------- Tablas ----------
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number bigint generated always as identity (start with 1001),
  channel text not null default 'web',
  customer_name text not null,
  customer_phone text not null,
  status order_status not null default 'recibido',
  order_type order_kind not null,
  zone_name text,
  address_street text,
  address_reference text,
  schedule_text text,
  payment_method payment_method not null default 'cash',
  payment_status payment_status not null default 'pendiente',
  subtotal numeric(12,2) not null default 0,
  shipping numeric(12,2) not null default 0,
  total numeric(12,2) not null default 0,
  cash_with numeric(12,2),
  change_amount numeric(12,2),
  notes text,
  created_at timestamptz not null default now(),
  received_at timestamptz not null default now(),
  started_at timestamptz,
  ready_at timestamptz,
  delivered_at timestamptz,
  cancelled_at timestamptz
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id text not null,
  name text not null,
  quantity int not null,
  unit_price numeric(12,2) not null,
  line_total numeric(12,2) not null,
  modifiers jsonb not null default '[]'::jsonb
);

create index if not exists idx_order_items_order on public.order_items(order_id);
create index if not exists idx_orders_created on public.orders(created_at desc);
create index if not exists idx_orders_status on public.orders(status);

-- ---------- Trigger: timestamps por cambio de estado ----------
create or replace function public.stamp_order_status()
returns trigger language plpgsql as $$
begin
  if new.status is distinct from old.status then
    if new.status = 'en_preparacion' and new.started_at is null then new.started_at := now(); end if;
    if new.status = 'listo' and new.ready_at is null then new.ready_at := now(); end if;
    if new.status = 'entregado' and new.delivered_at is null then new.delivered_at := now(); end if;
    if new.status = 'cancelado' and new.cancelled_at is null then new.cancelled_at := now(); end if;
  end if;
  return new;
end; $$;

drop trigger if exists trg_stamp_order_status on public.orders;
create trigger trg_stamp_order_status
  before update on public.orders
  for each row execute function public.stamp_order_status();

-- ---------- RLS ----------
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- El dueño (logueado) puede ver y modificar todo.
drop policy if exists "owner read orders" on public.orders;
create policy "owner read orders" on public.orders
  for select to authenticated using (true);

drop policy if exists "owner update orders" on public.orders;
create policy "owner update orders" on public.orders
  for update to authenticated using (true) with check (true);

drop policy if exists "owner read items" on public.order_items;
create policy "owner read items" on public.order_items
  for select to authenticated using (true);

-- NOTA: no hay política de INSERT pública. Los pedidos del público entran
-- únicamente por la función place_order() (SECURITY DEFINER), que es segura.

-- ---------- RPC: crear pedido (público / anon) ----------
create or replace function public.place_order(payload jsonb)
returns table (id uuid, order_number bigint)
language plpgsql
security definer
set search_path = public
as $$
declare
  new_order public.orders;
  item jsonb;
begin
  insert into public.orders (
    channel, customer_name, customer_phone, order_type, zone_name,
    address_street, address_reference, schedule_text, payment_method,
    subtotal, shipping, total, cash_with, change_amount, notes
  ) values (
    coalesce(nullif(payload->>'channel',''), 'web'),
    coalesce(payload->>'customer_name', 'Sin nombre'),
    coalesce(payload->>'customer_phone', ''),
    (payload->>'order_type')::order_kind,
    nullif(payload->>'zone_name',''),
    nullif(payload->>'address_street',''),
    nullif(payload->>'address_reference',''),
    nullif(payload->>'schedule_text',''),
    coalesce((nullif(payload->>'payment_method',''))::payment_method, 'cash'),
    coalesce((payload->>'subtotal')::numeric, 0),
    coalesce((payload->>'shipping')::numeric, 0),
    coalesce((payload->>'total')::numeric, 0),
    nullif(payload->>'cash_with','')::numeric,
    nullif(payload->>'change_amount','')::numeric,
    nullif(payload->>'notes','')
  ) returning * into new_order;

  for item in select * from jsonb_array_elements(coalesce(payload->'items','[]'::jsonb))
  loop
    insert into public.order_items (order_id, product_id, name, quantity, unit_price, line_total, modifiers)
    values (
      new_order.id,
      coalesce(item->>'product_id',''),
      coalesce(item->>'name',''),
      coalesce((item->>'quantity')::int, 1),
      coalesce((item->>'unit_price')::numeric, 0),
      coalesce((item->>'line_total')::numeric, 0),
      coalesce(item->'modifiers', '[]'::jsonb)
    );
  end loop;

  return query select new_order.id, new_order.order_number;
end; $$;

grant execute on function public.place_order(jsonb) to anon, authenticated;

-- ---------- Realtime ----------
-- Habilita que las comandas se actualicen en vivo.
do $$ begin
  alter publication supabase_realtime add table public.orders;
exception when duplicate_object then null; end $$;
