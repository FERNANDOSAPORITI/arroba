-- ============================================================
-- Arroba — Esquema Fase 3 (Stock + Calculadora de precios + Gastos)
-- Pegá TODO este archivo en el SQL Editor de Supabase y ejecutalo (Run).
-- Es idempotente: se puede correr más de una vez sin romper nada.
-- Requiere haber corrido antes schema.sql (Fase 2).
-- ============================================================

-- ---------- Proveedores ----------
create table if not exists public.suppliers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  contact text,
  phone text,
  notes text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- ---------- Ingredientes (insumos) ----------
create table if not exists public.ingredients (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  unit text not null default 'g', -- g, kg, ml, l, unidad, docena
  current_stock numeric(12,2) not null default 0,
  min_stock numeric(12,2) not null default 0,
  cost numeric(12,2) not null default 0, -- costo por 'unit'
  supplier_id uuid references public.suppliers(id) on delete set null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists idx_ingredients_active on public.ingredients(is_active);

-- ---------- Movimientos de stock (Kardex) ----------
create table if not exists public.stock_movements (
  id uuid primary key default gen_random_uuid(),
  ingredient_id uuid not null references public.ingredients(id) on delete cascade,
  type text not null, -- compra | ajuste | merma | produccion | venta
  quantity numeric(12,2) not null, -- con signo (+ entra, - sale)
  reason text,
  created_at timestamptz not null default now()
);
create index if not exists idx_stock_mov_ing on public.stock_movements(ingredient_id);

-- ---------- Recetas (escandallo) ----------
create table if not exists public.recipes (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  product_id text, -- id del producto del catálogo (opcional)
  yield_qty numeric(12,2) not null default 12, -- cuántas unidades rinde
  yield_unit text not null default 'unidad',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.recipe_items (
  id uuid primary key default gen_random_uuid(),
  recipe_id uuid not null references public.recipes(id) on delete cascade,
  ingredient_id uuid not null references public.ingredients(id) on delete cascade,
  quantity numeric(12,2) not null default 0, -- en la unidad del ingrediente
  waste_pct numeric(5,2) not null default 0 -- merma %
);
create index if not exists idx_recipe_items_recipe on public.recipe_items(recipe_id);

-- ---------- Configuración de precios ----------
create table if not exists public.pricing_config (
  id int primary key default 1,
  target_food_cost_pct numeric(5,2) not null default 30,
  round_to numeric(12,2) not null default 50, -- redondeo del precio sugerido
  constraint pricing_config_singleton check (id = 1)
);
insert into public.pricing_config (id) values (1) on conflict (id) do nothing;

-- ---------- Gastos (para el Financiero) ----------
create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  category text not null default 'otros', -- insumos|alquiler|servicios|sueldos|packaging|marketing|otros
  amount numeric(12,2) not null,
  expense_date date not null default current_date,
  description text,
  payment_method text,
  created_at timestamptz not null default now()
);
create index if not exists idx_expenses_date on public.expenses(expense_date desc);

-- ============================================================
-- RLS: todo el módulo es PRIVADO (solo el dueño logueado).
-- ============================================================
alter table public.suppliers enable row level security;
alter table public.ingredients enable row level security;
alter table public.stock_movements enable row level security;
alter table public.recipes enable row level security;
alter table public.recipe_items enable row level security;
alter table public.pricing_config enable row level security;
alter table public.expenses enable row level security;

do $$
declare t text;
begin
  foreach t in array array[
    'suppliers','ingredients','stock_movements','recipes','recipe_items','pricing_config','expenses'
  ]
  loop
    execute format('drop policy if exists "admin all %1$s" on public.%1$s', t);
    execute format(
      'create policy "admin all %1$s" on public.%1$s for all to authenticated using (true) with check (true)',
      t
    );
  end loop;
end $$;
