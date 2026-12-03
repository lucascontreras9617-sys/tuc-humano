-- Fase 1 — Permisos y RLS.
--
-- Objetivo (ver supabase/README.md):
--   * Clave publishable (rol anon): solo LEER productos activos.
--   * orders: sin acceso público.
--   * Escrituras: solo con la clave secret (rol service_role, que en Supabase
--     tiene BYPASSRLS) desde el servidor, y desde el panel de Supabase.
--
-- Antes de esta migración (ver 20261203160000_esquema_inicial_remoto.sql):
--   * products tenía la política "Public Access" FOR SELECT USING (true): la
--     clave pública leía también los productos inactivos.
--   * anon y authenticated tenían GRANT ALL en products y orders: lo único que
--     frenaba una escritura era que RLS no tuviera política para esa operación.

-- products: lectura pública solo de los activos.
drop policy if exists "Public Access" on public.products;
create policy "Lectura pública de productos activos"
  on public.products
  for select
  to anon, authenticated
  using (active = true);

-- Defensa en profundidad: aunque RLS no tiene políticas de escritura, se quitan
-- también los permisos de tabla. Si alguien agregara por error una política de
-- INSERT/UPDATE/DELETE, igual no podría escribir con la clave pública.
revoke insert, update, delete, truncate, references, trigger
  on table public.products
  from anon, authenticated;

-- orders: sin acceso para anon ni authenticated (ni lectura).
revoke all on table public.orders from anon, authenticated;

-- La política "Privacidad total de pedidos" (TO service_role USING (true)) era
-- redundante: service_role ignora RLS. Sin políticas, RLS niega todo a los demás.
drop policy if exists "Privacidad total de pedidos" on public.orders;
