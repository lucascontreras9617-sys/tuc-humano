-- Fase 2 — Reglas de datos de products también en la base.
--
-- Son las mismas reglas que valida el build con Zod (src/lib/catalogo.schema.ts).
-- Así, el panel de Supabase rechaza un dato inválido al guardarlo, en vez de que
-- el error aparezca recién al publicar el sitio.
--
-- Verificado antes de aplicar: los 6 productos actuales cumplen todas las reglas.
-- Los CHECK incluyen "is not null" porque un CHECK con NULL da "desconocido" y
-- Postgres lo deja pasar.

alter table public.products
  -- Precio: obligatorio y mayor que cero.
  add constraint products_price_positivo
    check (price is not null and price > 0),

  -- Precio tachado: opcional, y si está, mayor que el precio.
  add constraint products_old_price_mayor_que_price
    check (old_price is null or old_price > price),

  -- Stock: obligatorio y no negativo, en todos los talles y en el único.
  add constraint products_stock_no_negativo
    check (
      stock_s is not null and stock_s >= 0
      and stock_m is not null and stock_m >= 0
      and stock_l is not null and stock_l >= 0
      and stock_xl is not null and stock_xl >= 0
      and stock_unico is not null and stock_unico >= 0
    ),

  -- Slug: obligatorio, en kebab-case (minúsculas, números y guiones simples).
  -- Es la URL de la ficha: /producto/<slug>.
  add constraint products_slug_kebab_case
    check (slug is not null and slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$');

comment on constraint products_price_positivo on public.products is 'price > 0 (y no nulo).';
comment on constraint products_old_price_mayor_que_price on public.products is 'old_price nulo o mayor que price.';
comment on constraint products_stock_no_negativo on public.products is 'stock_s/m/l/xl/unico no nulos y >= 0.';
comment on constraint products_slug_kebab_case on public.products is 'slug no nulo, en kebab-case: ^[a-z0-9]+(-[a-z0-9]+)*$.';
