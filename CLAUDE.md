# CLAUDE.md — tuc-humano

Tienda online de Tuc-Humano (https://tuc-humano.com.ar): remeras oversize, libros,
aritos y pines. Astro 7, **sitio 100 % estático** (sin funciones ni adapter: Vercel
sirve `dist/`) + Tailwind 3 vía PostCSS. El envío se cotiza en el navegador
(`cotizarEnvio`, ver `docs/adr/0003-cotizador-de-envio.md`).
El cobro es por **transferencia, coordinada por WhatsApp** (no hay Mercado Pago).
Tuc-Humano es un grupo autogestionado, no una empresa: no agregar CUIT, razón
social ni datos fiscales.

Objetivo actual: profesionalizar el repo para el portfolio full stack del autor.

## Reglas de trabajo (obligatorias)

- Trabajo por fases. **Cada fase en su propia rama y su propio PR contra `main`**.
  No empezar la fase siguiente sin OK explícito.
- Antes de cada fase: plan breve. Al terminarla: cómo se verificó.
- Commits chicos, en español, con Conventional Commits (`feat:`, `fix:`, `chore:`,
  `docs:`, `test:`, `refactor:`…).
- **Nunca** imprimir claves ni ponerlas en código, commits, logs o PRs. Para
  chequear una variable, mostrar como mucho sus primeros 10 caracteres.
  Las claves viven solo en `.env` (ignorado) y en las variables de Vercel, que
  carga el autor.
- No crear tokens, secretos, credenciales ni recursos en servicios externos
  (Vercel, Supabase, GitHub) sin pedir permiso antes. Ojo con comandos que los
  crean como efecto secundario (p. ej. `vercel curl` crea un "Protection Bypass
  for Automation" en el proyecto).
- Previews de Vercel: no crear bypass ni otros secretos para probarlos. Pasar el
  link y qué probar; el autor verifica en el navegador con su sesión.
- **Base real:** antes de cualquier escritura (`db push`, `migration repair`, SQL
  en producción) mostrar el SQL exacto y esperar el OK explícito del autor.
- No reescribir el historial ni hacer force-push. Nunca pushear a `main`.
- No publicar en producción nada que dependa de variables que todavía no estén
  cargadas en Vercel. No mergear la Fase 2 hasta que el autor confirme que las cargó.
- No cambiar precios, productos, textos institucionales/políticos, contacto ni
  el número de WhatsApp sin preguntar. Mantener branding y voseo rioplatense.
- Ante decisiones ambiguas o del grupo, preguntar.

## Decisión de arquitectura

**Supabase (proyecto `tuc-humano`, ref `jenbskrxpktziiajrbpt`) es la ÚNICA fuente
de verdad del catálogo** (desde la Fase 2): `src/lib/catalogo.ts` lee `products` en el
build con el cliente tipado y la clave publishable (`astro:env`, contexto server) y
valida con Zod (`catalogo.schema.ts`). Validación estricta: ante cualquier problema
(base caída, catálogo vacío, producto activo inválido, slug repetido, imagen
inexistente) el build falla y Vercel mantiene el deploy anterior. Ya no hay
catálogo en código ni `placeholder.supabase.co`.

Fuera de alcance por ahora: guardar pedidos en la base (datos de clientes).

## Plan por fases

| Fase | Rama | Contenido | Estado |
|---|---|---|---|
| 0 | `chore/fase-0-base-repo` | Orden del repo, scripts, data/, gitleaks, Node 26 | ✅ Mergeada (PR #1, `03c158b`); producción verificada |
| 0.5 | `chore/fase-0.5-astro-7` | Astro 4 → 7 y `@astrojs/vercel` 7 → 12, siguiendo las guías de migración oficiales **versión por versión** (4→5→6→7). Tailwind 3 vía PostCSS (Tailwind 4: opcional, más adelante). Borrar el parche `scripts/fix-vercel-runtime.mjs`. `npm audit` sin vulnerabilidades altas ni críticas. **Sin arreglar hallazgos**: las diferencias en las capturas solo pueden venir de la migración | ✅ Terminada, PR #2 aprobado (preview verificado por el autor en escritorio y en celular a 390 px). Astro 5 (`87de9e3`), Tailwind vía PostCSS (`9ae9342`), Astro 6 (`e7b454b`), Astro 7.4.13 + adapter 11.0.22 (`b586502`), npm audit 20 → 1 (`a338814`). **Decisión del autor (opción B): se cierra con `@astrojs/vercel` ^11 y el parche**; la 12.0.0 (única que conoce Node 26) salió el 01/12/2026 y la Fase 0.6 elimina el adapter. `^11.0.22` no permite subir solo a 12 |
| ↳ | | **Línea de base visual de la Fase 0.5: `~/tuc-humano-baseline/`** (fuera del repo, no se commitea; ver su README). `bash ~/tuc-humano-baseline/tools/run-check.sh <etiqueta>` hace build con Node 26, 16 capturas, comparación píxel a píxel, texto/head, sitemap y los 6 casos de la (ex) API. `tools/capture-quote.mjs` captura el cotizador en el carrito (Tucumán/4000 y CABA/1425); referencia de la Fase 0.6 en `runs/fase06-base/` (main @ `2b45e17`, Astro 7). Node 26.14.0 durable en `~/.local/share/node-v26.14.0-linux-x64` (el Node del sistema es 24). Al cerrar cada versión: resumen corto (build, capturas cambiadas /16 con diff, head/texto/sitemap, cotizador); si algo visual no se puede explicar, frenar y consultar | |
| 0.6 | `refactor/fase-0.6-sitio-estatico` | ADR `docs/adr/0003-cotizador-de-envio.md` + opción B: cotizador en el navegador, sitio 100 % estático. Eliminar el adapter, el parche `scripts/fix-vercel-runtime.mjs` y la dependencia de `tar`. Regla del ADR: si en el futuro se guardan pedidos o se cobra online, el servidor recalcula envío y precios y no confía en el navegador | ✅ Terminada, PR #3 aprobado (preview verificado por el autor: cotizador sin requests a /api, rutas con y sin barra, 404, sitemap); ADR 0003 aceptado. Mergear en horario de poco tráfico, por las pestañas viejas. ADR (`364de73`), `cotizarEnvio` (`40565e1`), carrito sin fetch (`00c3b19`), sin API (`9781e7e`), sin adapter ni parche (`7456bdf`). `npm audit`: **0** |
| 0.7 | `fix/fase-0.7-checkout` | PR "fixes de checkout": hallazgos 1–4 y 7–13 de las revisiones manuales (ver abajo) + tests e2e con Playwright + migración de carritos guardados | ✅ Terminada, PR #4 abierto. Un commit por hallazgo; `npm run test:e2e` 26/26 (los 11 tests fallan contra main @ `20408c5`). Decisiones del autor: nombre "Arito de Alpaca Pañuelo de la Memoria \| Tuc-Humano" (slug sin cambios; en Supabase ya estaba así, sin UPDATE); ninguna opción de envío preseleccionada; link directo a `api.whatsapp.com/send` |
| 1 | `feat/fase-1-db-como-codigo` | Base como código: migración inicial (volcado de solo lectura), columnas del catálogo + pack + `updated_at`, RLS y `REVOKE`, migración de **datos** con los 6 productos de producción (una vez), `seed.sql` **solo local**, tipos generados (`npm run db:types`), verificador `npm run db:check-rls`, `supabase/README.md` | ✅ Mergeada (PR #5, `a683f96`). **Aplicada en la base real el 2026-12-03** con OK del autor (repair de la inicial + `db push --remote`, sin seed): `db diff --remote` vacío, `db:check-rls` 10/10, datos = producción, build leyendo la base real = producción (0 diferencias). Respaldos y vuelta atrás en `~/tuc-humano-backups/` |
| 2 | `feat/fase-2-catalogo-desde-supabase` | Sitio lee de Supabase en el build (`astro:env`: `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, contexto server), Zod estricto (el build falla ante cualquier producto activo inválido o imagen inexistente), sin catálogo duplicado ni placeholder, CHECK en la base con las mismas reglas | ✅ Mergeada (PR #6, `7bf2076`); producción verificada por el autor (6 fichas con precios correctos, 404). Migración `20261203170000_restricciones_products.sql` (CHECK de precio, precio tachado, stock por talle, slug kebab-case y `UNIQUE (slug)`) aplicada en la base real el 2026-12-03 con OK del autor: `db diff --remote` vacío, `db:check-rls` 10/10, datos idénticos al respaldo. Respaldo y vuelta atrás en `~/tuc-humano-backups/fase2-antes-restricciones-*` |
| 3 | `feat/fase-3-publicacion` | Deploy hook de Vercel; mitigación de la pausa del plan free de Supabase. **Confirmar que Vercel avisa por email cuando falla un deploy de producción** (con validación estricta, un dato inválido en el panel hace fallar el build) | 🚧 PR #7 mergeado (`d433f49`). Verificado: publicar con el hook (deploy `o1ut00n3t` Ready); prueba de falla con la base real el 2026-12-04 (UPDATE 1 en `prod-4` → build fallido con el mensaje esperado y producción intacta → UPDATE 2 → build Ready; datos idénticos al respaldo salvo `updated_at`). **Incidente:** el secreto `SUPABASE_URL` de GitHub estaba mal pegado, el keepalive falló 5 veces y Supabase pausó el proyecto (detectado el 2026-12-24; secretos recargados desde `.env`). Falta: restaurar el proyecto, ver pasar "Supabase activo" y mergear `fix/fase-3-cierre` (limpia espacios de los secretos) |
| 4 | — | CI (lint, `astro check`, build, gitleaks), tests (Zod, precios, envío), Lighthouse ≥ 90 | Pendiente |
| 5 | — | README con Mermaid, ADR 0001 (Supabase como fuente de verdad), ADR 0002 (incidente de claves) | Pendiente |

## Estado del repo (después de la Fase 0.6)

- `scripts/`: `check-supabase.mjs` (`npm run db:check`), generadores
  `generate-localidades.mjs` y `generate-tarifas.mjs` (`npm run generate:data`).
- `data/`: planillas fuente (ver `data/README.md`). `localidadesArgentina.ts` y
  `tarifasPaqar.ts` se generan, no se editan a mano.
- Tests e2e (Fase 0.7): `npm run test:e2e` = `astro build` + Playwright (escritorio y
  celular) contra `scripts/preview-e2e.mjs` (preview en un solo proceso). Specs en
  `tests/e2e/`. El CI se agrega en la Fase 4.
- `src/lib/pricing.ts`: `Pack` y `totalLinea()`, única cuenta de precios del carrito
  y del mensaje. `src/lib/whatsapp.ts`: `linkWhatsApp()` (api.whatsapp.com/send).
- gitleaks 8.30.1 en `~/.local/bin`; hook en `.githooks/pre-commit`, activado por
  `npm install` (script `prepare`). Config en `.gitleaks.toml` con regla propia
  para `sb_secret_…`.
- Node 26: `engines.node: "26.x"` y `.nvmrc`. El panel de Vercel también quedó en
  26.x (antes 20.x, dado de baja: todos los deploys fallaban).
- Sin adapter ni funciones (Fase 0.6): `npm run build` = `astro build` → `dist/`.
  El parche `fix-vercel-runtime.mjs` de la Fase 0 ya no existe.
- `prepare` es `git config core.hooksPath .githooks || true` para no romper el
  install en Vercel/CI (sin carpeta .git).
- Base como código (Fase 1): `supabase/` (migraciones, `seed.sql` solo local,
  README), `npm run db:types`, `npm run db:check-rls [-- --local]`. CLI con
  `npx supabase` (3.2.0); en la 3.x el destino por defecto es la base local: para la
  real, `--remote` (y `--yes` solo con OK del autor).
- Publicación (Fase 3): `.github/workflows/publicar-catalogo.yml` (botón, llama al
  deploy hook; `concurrency` + espera de 30 s contra doble clic),
  `.github/workflows/supabase-activo.yml` (lunes y jueves, lee productos activos
  con la clave publishable; si falla, GitHub avisa por email) y `npm run publicar`
  (`VERCEL_DEPLOY_HOOK_URL` opcional en `.env`). Workflows con `permissions: {}`,
  sin actions de terceros (si se agregan: fijadas por SHA, tag en comentario),
  `curl -fsS` sin `-v`. Guía: `docs/operacion.md`.
- Variables (ver `.env.example`): `SUPABASE_URL` y `SUPABASE_PUBLISHABLE_KEY`
  (build; en Vercel en Production y Preview), `SUPABASE_SERVICE_ROLE_KEY` (secret,
  `sb_secret_…`, solo scripts locales, **nunca en Vercel**), `SUPABASE_DB_PASSWORD`
  (CLI), y opcionales con valor por defecto `PUBLIC_SITE_URL`,
  `PUBLIC_WHATSAPP_NUMBER`, `PUBLIC_POSTAL_CODE_ORIGIN`.

## Incidente de claves (cerrado)

Claves heredadas JWT de Supabase (anon y service_role) y un token de Mercado Pago
quedaron en el historial público; también había un token de GitHub en
`.git/config`. Todo fue revocado/rotado por el autor; Push protection activa en
GitHub. El historial NO se reescribe (decisión del autor). `gitleaks git` sobre
todo el historial reporta 13 hallazgos, todos de claves ya revocadas: en CI hay
que escanear solo los commits del PR (o usar un baseline).

## Pendientes y hallazgos anotados para fases siguientes

### Revisión manual del diseño (PR #1)

1. ✅ **Resuelto en 0.7 (`4a1b6a8`).** **[Bug, alta]** Localidad: al escribir "San Miguel de
   Tucumán", `handleLocalidadInput` (CartDrawer.astro) hace match exacto con
   "San Miguel" a mitad de escritura, corta el texto y después rechaza el CP 4000.
   Resolver en `change`/`blur` o con selección explícita, y agregar un test e2e
   para este caso.
2. ✅ **Resuelto en 0.7 (`4bb043c`).** **[UX]** Ficha de producto: COMPRAR aparece antes del
   talle y la cantidad. Orden correcto: talle → cantidad → COMPRAR.
3. ✅ **Resuelto en 0.7 (`042cb8a`).** **[UX]** El resumen dice "Envío: Gratis" antes de elegir
   el envío. Cambiarlo por "A elegir".
4. ✅ **Resuelto en 0.7 (`8a55854`).** **[Diseño]** La tarjeta del arito en /tienda tiene otra
   tipografía en el título y los botones desalineados.
5. **[Performance → Fase 4]** `localidadesArgentina.ts` (~1,1 MB) se manda entero
   al navegador. Cargarlo por provincia o de forma diferida.
6. ~~**[Robustez]** `/api/shipping-calculator` responde 500 con un body inválido.~~
   **Resuelto en la Fase 0.6:** la ruta se eliminó (el envío se cotiza en el navegador).

### Revisión manual del preview del PR #2 (ya pasaban en producción; no son de la migración)

7. ✅ **Resuelto en 0.7 (`6ae5b5a`, `8a55854`).** **[Bug]** La ficha de los aritos muestra solo el precio por unidad
   ($15.000) y no deja comprar el par ($23.000), que sí está en la tarjeta de
   /tienda. Además, el nombre difiere entre la ficha y la tienda. Unificar el
   modelo de producto (variantes par/unidad). Hoy el precio del par está
   hardcodeado en `cart.ts` y `CartDrawer.astro` (`prod-5`: 23000/15000).
   **Criterio de aceptación:** el arreglo saca esos precios escritos a mano; el
   precio del par sale del modelo de producto (y desde la Fase 2, de Supabase).
   Una sola fuente de verdad: ningún precio fijo en el carrito ni en el checkout.
8. ✅ **Resuelto en 0.7 (`65415f4`; causa confirmada: la redirección 302 de wa.me).** **[Bug]** Los emojis del mensaje de WhatsApp llegan como U+FFFD. En
   el JS publicado están bien (U+1F4DD). Sospecha: la redirección de `wa.me` a
   `api.whatsapp.com`. Verificarlo y corregirlo (usar `api.whatsapp.com/send`
   directo o sacar los emojis).
9. ✅ **Resuelto en 0.7 (`6096497`).** **[Accesibilidad]** El nombre accesible de los botones de talle en
   la ficha es "Stock: 20" en lugar del talle. Usar `aria-label` con el talle y
   dejar el stock como descripción (`aria-describedby`).
10. ✅ **Resuelto en 0.7 (`70f6b66`).** **[Menor]** En `/#valores` quedan activos INICIO y NOSOTROS a la
    vez en el menú (va en la 0.7 porque toca el mismo header).
11. ✅ **Resuelto en 0.7 (`00b62b4`).** **[Diseño]** `#cart-drawer` cerrado deja ver una franja negra de
    8 px en el borde derecho de todas las páginas
    (`shadow-[-8px_0_0_var(--ink)]` + `translate-x-full`, en CartDrawer.astro).
    Vino con el rediseño del PR #1 y ya está en producción. Aplicar la sombra
    solo con el drawer abierto o usar `translate-x-[calc(100%+8px)]`. Ojo: las
    capturas de la línea de base de la Fase 0.5 la incluyen, así que al
    arreglarlo van a cambiar las 16 a propósito.

### Revisión manual del preview del PR #3 (ya pasaba en producción)

12. ✅ **Resuelto en 0.7 (`042cb8a`).** **[Bug, alta]** Al cambiar la cantidad con el paso 2 abierto, el
    recálculo del envío pierde la opción elegida y selecciona "Clásico a
    Domicilio" sin avisar (con Sucursal elegido, el total pasó de $37.025 a
    $70.240 en vez de $67.025). Causa: `calculateShipping` →
    `injectShippingOptions` marca siempre la primera opción. Conservar la opción
    elegida si sigue disponible tras recalcular, y agregar un test e2e para este
    caso.

### Revisión manual del preview del PR #4

13. ✅ **Resuelto en 0.7 (`ac7e072`).** **[Bug]** El pedido de WhatsApp decía
    "3x Arito … (Talle: UNICO)". Ahora: "- Arito … — 1 par + 1 unidad (3 aritos)
    - $ 38.000", y sin talle en productos sin talles.

### Revisión de producción después del PR #6 (ya estaba en producción)

14. ✅ **Resuelto en `feat/diseno-grafica-militante`.** **[Menor]** En /tienda, la tarjeta de la remera Argentina Humana tiene
    un `<img class="card-color-overlay">` con `src=""` (opacity 0), en
    `ProductCard.astro`. No renderizar el `<img>` hasta que haya una URL.

### Otros

- 🔴 **Prioridad Fase 4:** una variante generada de `libro_argentina_humana` pasa de
  413 kB a **7,3 MB** (PNG de fallback). Revisar formatos/anchos en `<Picture>`.
  Además, sin caché el build regenera 207 variantes y tarda ~17 min.
- npm 11.21 (Node 26) bloquea por defecto los install scripts de `esbuild` y
  `sharp` (`allowScripts`); funcionan igual por binarios precompilados, pero el
  aviso aparece. Evaluar en Fase 0.5/4.
- `NUEVA REMERA/` se sacó del repo (`git rm --cached`); si se usan las fotos, van
  optimizadas en un PR propio.
- `schema.sql`, `update-database.sql`, `supabase_products.csv`: se reemplazan en
  la Fase 1 por migraciones y `seed.sql`.
- La base y el código difieren en algunos textos (descripciones). El nombre de los
  aritos ya coincide (verificado en la 0.7). Para el seed se toman los valores que
  hoy se ven en producción (el código).
- `npm audit`: **0 vulnerabilidades** desde la Fase 0.6 (venía de 20, con 2
  críticas, antes de la 0.5). La última alta (`tar`, vía el adapter) desapareció
  al eliminar `@astrojs/vercel`.
- Diferencia visual conocida desde Astro 5: `home.desktop` difiere en 180 px
  (0,002 %) en la foto del arito por la recodificación AVIF de sharp
  0.33.5 → 0.34.5. Explicada, no es un cambio de diseño.
- El build avisa un chunk > 500 kB: `localidadesArgentina.ts` (1,1 MB) se envía
  entero al navegador con el carrito.
- **Fase 4 — permisos por defecto de la base:** migración con
  `ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON TABLES / SEQUENCES /
  FUNCTIONS FROM anon, authenticated`, para que las tablas futuras nazcan cerradas
  (hoy Supabase les da GRANT ALL por defecto y solo las frena RLS).
- **Fase 4 — headers de seguridad en `vercel.json`:** `Content-Security-Policy`
  (incluida `frame-ancestors`), `X-Content-Type-Options: nosniff`,
  `Referrer-Policy` y `Permissions-Policy`. Con el sitio estático no hay ninguno
  por defecto.
- **Regla de la base:** `supabase/seed.sql` es solo para la base local; nunca
  `db push --include-seed` ni correrlo en producción. El catálogo de producción se
  edita desde el panel (decisión del autor, opción a).
- **Diseño (`feat/diseno-grafica-militante`):** tokens en `tailwind.config.mjs` y
  `global.css`; nombres cortos y orden de fotos en `src/lib/presentacion.ts` (el
  carrito y el pedido conservan el nombre completo). Todas las fotos de productos
  van solo en `src/assets/images/`; `public/images/` queda por los carritos
  guardados con rutas viejas. Datos faltantes: `PENDIENTES.md`. Necesita la
  migración `20261224120000` en la base real antes de publicarse.
- **Carrito en localStorage versionado** (`tuc-cart-version`, `CART_VERSION = 2`,
  `ba401a4`): `migrarCarrito()` completa el pack de los ítems guardados antes de la
  0.7 desde el mapa productId → pack que `CartDrawer` incrusta en cada página en el
  build. Si un cambio futuro altera el formato del carrito, subir la versión y
  agregar la migración correspondiente.
- Mencionado en los objetivos pero inexistente en el código actual:
  `src/pages/api/update-stock` (se eliminó junto con la integración de MP).
