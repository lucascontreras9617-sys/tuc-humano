# supabase/ — base de datos como código

Proyecto de Supabase: **tuc-humano** (`jenbskrxpktziiajrbpt`, Postgres 17).
Supabase es la **única fuente de verdad del catálogo**: el sitio lee `products` en
el build (`src/lib/catalogo.ts`). Los pedidos **no** se guardan en la base (se envían
por WhatsApp).

## Qué hay acá

| Archivo | Qué es |
|---|---|
| `config.toml` | Configuración de la base local (`npx supabase start`). |
| `migrations/20261203160000_esquema_inicial_remoto.sql` | El esquema tal como estaba en el proyecto real antes de la Fase 1 (volcado de solo lectura). No se edita. |
| `migrations/20261203160100_catalogo_completo.sql` | Columnas `color_variants`, `gallery_images`, pack y `updated_at` (con trigger). |
| `migrations/20261203160200_permisos_y_rls.sql` | Políticas de acceso y permisos (ver tabla abajo). |
| `migrations/20261203160300_datos_iniciales_catalogo.sql` | **Migración de datos**: los 6 productos tal como se veían en producción. Se aplica una sola vez. |
| `migrations/20261203170000_restricciones_products.sql` | `CHECK` de datos (precio, precio tachado, un CHECK de stock por talle, slug kebab-case) y `UNIQUE (slug)`: el panel rechaza un dato inválido al guardarlo y dice qué columna está mal. |
| `migrations/20261224120000_datos_opcionales_prenda.sql` | Columnas opcionales de medidas, tela y modelo (ver [`PENDIENTES.md`](../PENDIENTES.md)). |
| `seed.sql` | Datos de prueba **solo para la base local**. |

## ⚠️ `seed.sql` nunca se corre contra producción

`seed.sql` solo se usa en la base local (`npx supabase db reset`). **No** usar
`db push --include-seed` ni pegarlo en el SQL Editor del proyecto real: los precios y
el stock se editan desde el panel de Supabase, y el seed los pisaría.

El catálogo real se cargó una única vez con la migración de datos
`20261203160300_datos_iniciales_catalogo.sql`. Desde entonces, **el panel manda**.

## Tabla `products`

| Columna | Tipo | Notas |
|---|---|---|
| `id` | text, PK | `prod-1` … `prod-6`. |
| `name`, `slug`, `description` | text | El `slug` es la URL de la ficha (`/producto/<slug>`): único y en kebab-case. No cambiarlo, rompe links compartidos. |
| `price`, `old_price` | numeric | En ARS. `old_price` es el precio tachado (opcional). |
| `image_url`, `image_back_url` | text | Rutas de imágenes del sitio (`/images/…`). |
| `stock_s`, `stock_m`, `stock_l`, `stock_xl` | bigint | Productos con talles (`has_sizes = true`). |
| `stock_unico` | bigint | Productos sin talles. |
| `has_sizes`, `active` | boolean | `active = false` oculta el producto del sitio. |
| `color_variants` | jsonb | Lista `[{ name, image_url, image_back_url? }]` o NULL. |
| `gallery_images` | jsonb | Lista de rutas de imágenes o NULL. |
| `pack_unidades`, `pack_precio`, `pack_nombre`, `pack_nombre_plural`, `pack_unidad`, `pack_unidad_plural` | int, numeric, text… | Precio por paquete (p. ej. aritos: 2 unidades = par a $23.000). **Todas o ninguna** (CHECK `products_pack_completo`). |
| `tabla_talles` | jsonb | Medidas en cm: `[{ talle, ancho_cm, largo_cm, manga_cm? }]`. NULL = tabla oculta. |
| `tela_gramaje`, `tela_composicion`, `tecnica_estampado` | int, text, text | Opcionales. NULL = no se muestran. |
| `modelo_altura_cm`, `modelo_talle` | int, text | Persona de la foto. Opcionales. NULL = no se muestran. |
| `updated_at` | timestamptz | Se actualiza solo en cada edición (trigger `products_set_updated_at`). |

La tabla `orders` existe pero no se usa (quedó de la integración con Mercado Pago).

## Acceso (RLS + permisos de tabla)

| Rol (clave) | `products` | `orders` |
|---|---|---|
| `anon` (clave **publishable**, la del sitio) | **Leer solo activos** (`active = true`). Sin INSERT/UPDATE/DELETE. | Sin acceso. |
| `authenticated` (no se usa: el sitio no tiene login) | Igual que `anon`. | Sin acceso. |
| `service_role` (clave **secret**, solo servidor/scripts) | Todo (ignora RLS). | Todo (ignora RLS). |
| Panel de Supabase | Todo. | Todo. |

Hay dos capas: RLS (la única política es la de lectura de activos) y, además, los
permisos de tabla (`REVOKE` de escrituras para `anon` y `authenticated`). Así, una
política de escritura agregada por error no alcanzaría para escribir con la clave
pública.

Verificarlo: `npm run db:check-rls` (base real) o `npm run db:check-rls -- --local`.

## Cómo lee el sitio el catálogo

En el build, con la clave **publishable** (`SUPABASE_URL` y `SUPABASE_PUBLISHABLE_KEY`,
declaradas en `astro.config.mjs` con `astro:env`, contexto server: nunca llegan al
navegador). Cada producto activo se valida con Zod (`src/lib/catalogo.schema.ts`).

**El build falla** (y Vercel mantiene el deploy anterior) si:
- faltan las variables o no tienen el formato esperado;
- Supabase no responde;
- no hay productos activos;
- un producto activo no cumple las reglas (mismas que los `CHECK`, más la forma de
  `color_variants`/`gallery_images` y el pack completo) o comparte slug con otro;
- una imagen no existe en el proyecto: `image_url`/`image_back_url` en
  `src/assets/`; `gallery_images`, las fotos de `color_variants` e `image_url` (si
  hay galería) en `public/`.

El mensaje dice el `id`, el campo y el motivo. Se corrige en el panel y se vuelve a
publicar. Un producto **inactivo** no se valida ni se publica.

## Cambiar precios, stock o productos

Desde el **panel de Supabase** → Table Editor → `products`. No hace falta un PR.
Las fotos nuevas tienen que estar antes en el repo (`src/assets/images/` y, si se usan
en galería o colores, también `public/images/`): si no, el build falla.
`updated_at` registra la edición. El sitio es estático: después de editar hay que
**publicar** (botón "Publicar catálogo" en GitHub Actions o `npm run publicar`). Ver
[`docs/operacion.md`](../docs/operacion.md), que también explica qué hacer si el build
falla o si Supabase se pausa.

## Cambiar el esquema (columnas, políticas)

Siempre con una migración nueva en el repo, nunca editando la base a mano:

```bash
npx supabase start                         # base local (Docker)
npx supabase migration new <nombre>        # crea supabase/migrations/<fecha>_<nombre>.sql
# … escribir el SQL …
npx supabase db reset                      # aplica todas las migraciones + seed.sql en local
npm run db:check-rls -- --local            # verificar accesos
npm run db:types                           # regenerar src/lib/database.types.ts
```

Para aplicar en la base real (con revisión del SQL antes):

```bash
npx supabase db push --remote --dry-run    # muestra qué se aplicaría
npx supabase db push --remote              # SIN --include-seed
npx supabase db diff --remote              # tiene que quedar vacío
npm run db:check-rls
```

`npx supabase link --project-ref jenbskrxpktziiajrbpt` necesita `SUPABASE_DB_PASSWORD`
en el entorno (está en `.env`, que no se commitea).

## Respaldos

Antes de cada cambio en la base real: `npx supabase db dump --linked --data-only
--schema public -f <archivo>` fuera del repo.
