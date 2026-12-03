-- Fase 1 — Catálogo completo en la base.
-- Agrega a public.products las columnas que el sitio ya usa y la base no tenía
-- (hasta ahora salían del catálogo escrito en src/lib/supabase.ts), el precio
-- por paquete (pack) y updated_at para saber cuándo se editó cada producto
-- desde el panel.

-- Colores (remera Argentina Humana) y galería de fotos (remera de resistencia).
alter table public.products
  add column if not exists color_variants jsonb,
  add column if not exists gallery_images jsonb;

alter table public.products
  add constraint products_color_variants_es_lista
    check (color_variants is null or jsonb_typeof(color_variants) = 'array'),
  add constraint products_gallery_images_es_lista
    check (gallery_images is null or jsonb_typeof(gallery_images) = 'array');

comment on column public.products.color_variants is
  'Variantes de color: [{ "name", "image_url", "image_back_url"? }]. NULL si el producto no tiene colores.';
comment on column public.products.gallery_images is
  'Fotos de la galería de la ficha (rutas de imágenes del sitio). NULL si no tiene galería.';

-- Precio por paquete (p. ej. aritos: el par cuesta menos que dos unidades).
-- Corresponde al tipo Pack de src/lib/pricing.ts.
alter table public.products
  add column if not exists pack_unidades integer,
  add column if not exists pack_precio numeric,
  add column if not exists pack_nombre text,
  add column if not exists pack_nombre_plural text,
  add column if not exists pack_unidad text,
  add column if not exists pack_unidad_plural text;

-- Todo o nada: o están las seis columnas del pack o no está ninguna.
alter table public.products
  add constraint products_pack_completo check (
    (
      pack_unidades is null and pack_precio is null and pack_nombre is null
      and pack_nombre_plural is null and pack_unidad is null and pack_unidad_plural is null
    ) or (
      pack_unidades >= 2 and pack_precio > 0
      and nullif(btrim(pack_nombre), '') is not null
      and nullif(btrim(pack_nombre_plural), '') is not null
      and nullif(btrim(pack_unidad), '') is not null
      and nullif(btrim(pack_unidad_plural), '') is not null
    )
  );

comment on column public.products.pack_unidades is 'Unidades por paquete (2 = par). Con las demás pack_*: todas o ninguna.';
comment on column public.products.pack_precio is 'Precio del paquete completo, en ARS.';
comment on column public.products.pack_nombre is 'Nombre del paquete en singular ("par").';
comment on column public.products.pack_nombre_plural is 'Nombre del paquete en plural ("pares").';
comment on column public.products.pack_unidad is 'Nombre de cada unidad en singular ("arito").';
comment on column public.products.pack_unidad_plural is 'Nombre de cada unidad en plural ("aritos").';

-- Última edición del producto (se actualiza sola con el trigger).
alter table public.products
  add column if not exists updated_at timestamptz not null default now();

comment on column public.products.updated_at is 'Fecha de la última modificación (trigger products_set_updated_at).';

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

comment on function public.set_updated_at() is 'Trigger: pone updated_at = now() en cada UPDATE.';

-- Es una función de trigger: nadie necesita ejecutarla directamente.
revoke execute on function public.set_updated_at() from public, anon, authenticated;

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();
