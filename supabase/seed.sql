-- supabase/seed.sql — SOLO para la base LOCAL (`npx supabase db reset`).
--
-- ⚠️ NUNCA correrlo contra producción (no usar `db push --include-seed` ni pegarlo
-- en el SQL Editor del proyecto real): pisaría los precios y el stock que se
-- editan desde el panel. Ver supabase/README.md.
--
-- El catálogo real ya lo carga la migración 20261203160300_datos_iniciales_catalogo.sql.
-- Acá van solo datos de prueba para verificar las políticas de acceso (RLS):

-- Un producto INACTIVO: la clave publishable no tiene que poder verlo.
insert into public.products (id, name, slug, price, description, image_url, stock_unico, has_sizes, active)
values ('prueba-inactivo', 'Producto de prueba (inactivo)', 'producto-de-prueba-inactivo', 1000,
        'Solo existe en la base local para probar RLS.', '/images/pin_argentina_humana.webp', 1, false, false)
on conflict (id) do nothing;

-- Un pedido ficticio: ni anon ni authenticated tienen que poder leerlo.
insert into public.orders (total, status, items, buyer_name, buyer_email)
values (1000, 'pending', '[]'::jsonb, 'Pedido de prueba', 'prueba@example.com');
