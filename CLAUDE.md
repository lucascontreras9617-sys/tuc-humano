# CLAUDE.md — tuc-humano

Tienda online de Tuc-Humano (https://tuc-humano.com.ar): remeras oversize, libros,
aritos y pines. Astro 7 (output estático + una función: `/api/shipping-calculator`)
+ Tailwind 3 vía PostCSS, desplegado en Vercel con `@astrojs/vercel` 11.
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
- No reescribir el historial ni hacer force-push. Nunca pushear a `main`.
- No publicar en producción nada que dependa de variables que todavía no estén
  cargadas en Vercel. No mergear la Fase 2 hasta que el autor confirme que las cargó.
- No cambiar precios, productos, textos institucionales/políticos, contacto ni
  el número de WhatsApp sin preguntar. Mantener branding y voseo rioplatense.
- Ante decisiones ambiguas o del grupo, preguntar.

## Decisión de arquitectura

**Supabase (proyecto `tuc-humano`, ref `jenbskrxpktziiajrbpt`) es la ÚNICA fuente
de verdad del catálogo.** Hoy el catálogo está duplicado: producción muestra el
array `FALLBACK_PRODUCTS` de `src/lib/supabase.ts`, y la base tiene solo 5
productos (falta `prod-6`). Plan: el catálogo se lee de Supabase en el build
(generación estática), con cliente tipado y clave publishable; si la base no
responde, el build falla (nunca publicar una tienda vacía).

Fuera de alcance por ahora: guardar pedidos en la base (datos de clientes).

## Plan por fases

| Fase | Rama | Contenido | Estado |
|---|---|---|---|
| 0 | `chore/fase-0-base-repo` | Orden del repo, scripts, data/, gitleaks, Node 26 | ✅ Mergeada (PR #1, `03c158b`); producción verificada |
| 0.5 | `chore/fase-0.5-astro-7` | Astro 4 → 7 y `@astrojs/vercel` 7 → 12, siguiendo las guías de migración oficiales **versión por versión** (4→5→6→7). Tailwind 3 vía PostCSS (Tailwind 4: opcional, más adelante). Borrar el parche `scripts/fix-vercel-runtime.mjs`. `npm audit` sin vulnerabilidades altas ni críticas. **Sin arreglar hallazgos**: las diferencias en las capturas solo pueden venir de la migración | ✅ Terminada, PR #2 aprobado (preview verificado por el autor en escritorio y en celular a 390 px). Astro 5 (`87de9e3`), Tailwind vía PostCSS (`9ae9342`), Astro 6 (`e7b454b`), Astro 7.4.13 + adapter 11.0.22 (`b586502`), npm audit 20 → 1 (`a338814`). **Decisión del autor (opción B): se cierra con `@astrojs/vercel` ^11 y el parche**; la 12.0.0 (única que conoce Node 26) salió el 01/12/2026 y la Fase 0.6 elimina el adapter. `^11.0.22` no permite subir solo a 12 |
| ↳ | | **Línea de base visual de la Fase 0.5: `~/tuc-humano-baseline/`** (fuera del repo, no se commitea; ver su README). `bash ~/tuc-humano-baseline/tools/run-check.sh <astro5\|astro6\|astro7>` hace build con Node 26, 16 capturas, comparación píxel a píxel, texto/head, sitemap y los 6 casos del cotizador. Node 26.14.0 durable en `~/.local/share/node-v26.14.0-linux-x64` (el Node del sistema es 24). Al cerrar cada versión: resumen corto (build, capturas cambiadas /16 con diff, head/texto/sitemap, cotizador); si algo visual no se puede explicar, frenar y consultar | |
| 0.6 | — | PR aparte: ADR `docs/adr/0003-cotizador-de-envio.md` + implementación de la opción B (cotizador en el navegador, sitio 100 % estático, sin función ni adapter). **B aprobada en principio.** El ADR debe decir: si en el futuro se guardan pedidos del lado del servidor, el servidor recalcula el envío y no confía en el monto del navegador. **Tarea obligatoria: eliminar el adapter, el parche `scripts/fix-vercel-runtime.mjs` y la dependencia de `tar`.** Si el ADR decide mantener el cotizador como función, la alternativa es actualizar a `@astrojs/vercel` 12 (ahora, o cuando tenga ≥ 2 semanas); **nunca dejar el parche indefinidamente** | Pendiente |
| 0.7 | — | PR "fixes de checkout": hallazgos 1–4 y 7–11 de las revisiones manuales (ver abajo) | Pendiente |
| 1 | — | Base como código: `supabase link` + `db pull`, `seed.sql` (todos los productos, precios de producción), RLS documentada, tipos generados | Pendiente |
| 2 | — | Sitio lee de Supabase en el build, Zod, sin catálogo duplicado ni placeholder, secret key solo en servidor, revisión de endpoints, lista de variables para Vercel | Pendiente |
| 3 | — | Deploy hook de Vercel; mitigación de la pausa del plan free de Supabase | Pendiente |
| 4 | — | CI (lint, `astro check`, build, gitleaks), tests (Zod, precios, envío), Lighthouse ≥ 90 | Pendiente |
| 5 | — | README con Mermaid, ADR 0001 (Supabase como fuente de verdad), ADR 0002 (incidente de claves) | Pendiente |

## Estado del repo (después de la Fase 0)

- `scripts/`: `check-supabase.mjs` (`npm run db:check`), generadores
  `generate-localidades.mjs` y `generate-tarifas.mjs` (`npm run generate:data`).
- `data/`: planillas fuente (ver `data/README.md`). `localidadesArgentina.ts` y
  `tarifasPaqar.ts` se generan, no se editan a mano.
- `tests/e2e/checkout.spec.ts`: esqueleto de Playwright, todavía no se ejecuta (Fase 4).
- gitleaks 8.30.1 en `~/.local/bin`; hook en `.githooks/pre-commit`, activado por
  `npm install` (script `prepare`). Config en `.gitleaks.toml` con regla propia
  para `sb_secret_…`.
- Node 26: `engines.node: "26.x"` y `.nvmrc`. El panel de Vercel también quedó en
  26.x (antes 20.x, dado de baja: todos los deploys fallaban).
- ⚠️ **Parche temporal `scripts/fix-vercel-runtime.mjs`** (corre dentro de
  `npm run build`): `@astrojs/vercel` 7.8.2 solo conoce Node 18/20 y escribe
  `runtime: nodejs18.x` en la función; el script lo reescribe con la versión de
  Node del build y falla si no es 22/24/26 o si no encuentra funciones. Tapa que
  el adapter está desactualizado. **Se borra en la Fase 0.6** (con el adapter).
- `prepare` es `git config core.hooksPath .githooks || true` para no romper el
  install en Vercel/CI (sin carpeta .git).
- Variables en `.env`: `PUBLIC_SUPABASE_URL`, `PUBLIC_SUPABASE_ANON_KEY`
  (publishable, `sb_publishable_…`), `SUPABASE_SERVICE_ROLE_KEY` (secret,
  `sb_secret_…`), más `PUBLIC_SITE_URL`, `PUBLIC_WHATSAPP_NUMBER`,
  `PUBLIC_POSTAL_CODE_ORIGIN`. Vercel hoy no tiene ninguna variable.

## Incidente de claves (cerrado)

Claves heredadas JWT de Supabase (anon y service_role) y un token de Mercado Pago
quedaron en el historial público; también había un token de GitHub en
`.git/config`. Todo fue revocado/rotado por el autor; Push protection activa en
GitHub. El historial NO se reescribe (decisión del autor). `gitleaks git` sobre
todo el historial reporta 13 hallazgos, todos de claves ya revocadas: en CI hay
que escanear solo los commits del PR (o usar un baseline).

## Pendientes y hallazgos anotados para fases siguientes

### Revisión manual del diseño (PR #1)

1. **[Bug, alta → PR fixes de checkout]** Localidad: al escribir "San Miguel de
   Tucumán", `handleLocalidadInput` (CartDrawer.astro) hace match exacto con
   "San Miguel" a mitad de escritura, corta el texto y después rechaza el CP 4000.
   Resolver en `change`/`blur` o con selección explícita, y agregar un test e2e
   para este caso.
2. **[UX → PR fixes de checkout]** Ficha de producto: COMPRAR aparece antes del
   talle y la cantidad. Orden correcto: talle → cantidad → COMPRAR.
3. **[UX → PR fixes de checkout]** El resumen dice "Envío: Gratis" antes de elegir
   el envío. Cambiarlo por "A elegir".
4. **[Diseño → PR fixes de checkout]** La tarjeta del arito en /tienda tiene otra
   tipografía en el título y los botones desalineados.
5. **[Performance → Fase 4]** `localidadesArgentina.ts` (~1,1 MB) se manda entero
   al navegador. Cargarlo por provincia o de forma diferida.
6. **[Robustez → PR de la opción B o Fase 2]** `/api/shipping-calculator` responde
   500 con el body vacío cuando recibe items con un formato inesperado. Validar con
   Zod y responder 400 con un mensaje claro.

### Revisión manual del preview del PR #2 (ya pasaban en producción; no son de la migración)

7. **[Bug → Fase 0.7]** La ficha de los aritos muestra solo el precio por unidad
   ($15.000) y no deja comprar el par ($23.000), que sí está en la tarjeta de
   /tienda. Además, el nombre difiere entre la ficha y la tienda. Unificar el
   modelo de producto (variantes par/unidad). Hoy el precio del par está
   hardcodeado en `cart.ts` y `CartDrawer.astro` (`prod-5`: 23000/15000).
   **Criterio de aceptación:** el arreglo saca esos precios escritos a mano; el
   precio del par sale del modelo de producto (y desde la Fase 2, de Supabase).
   Una sola fuente de verdad: ningún precio fijo en el carrito ni en el checkout.
8. **[Bug → Fase 0.7]** Los emojis del mensaje de WhatsApp llegan como U+FFFD. En
   el JS publicado están bien (U+1F4DD). Sospecha: la redirección de `wa.me` a
   `api.whatsapp.com`. Verificarlo y corregirlo (usar `api.whatsapp.com/send`
   directo o sacar los emojis).
9. **[Accesibilidad → Fase 0.7]** El nombre accesible de los botones de talle en
   la ficha es "Stock: 20" en lugar del talle. Usar `aria-label` con el talle y
   dejar el stock como descripción (`aria-describedby`).
10. **[Menor → Fase 0.7]** En `/#valores` quedan activos INICIO y NOSOTROS a la
    vez en el menú (va en la 0.7 porque toca el mismo header).
11. **[Diseño → Fase 0.7]** `#cart-drawer` cerrado deja ver una franja negra de
    8 px en el borde derecho de todas las páginas
    (`shadow-[-8px_0_0_var(--ink)]` + `translate-x-full`, en CartDrawer.astro).
    Vino con el rediseño del PR #1 y ya está en producción. Aplicar la sombra
    solo con el drawer abierto o usar `translate-x-[calc(100%+8px)]`. Ojo: las
    capturas de la línea de base de la Fase 0.5 la incluyen, así que al
    arreglarlo van a cambiar las 16 a propósito.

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
- La base y el código difieren en textos (p. ej. nombre de los aritos). Para el
  seed se toman los valores que hoy se ven en producción (el código).
- `npm audit` (Fase 0.5): de 20 (2 críticas, 13 altas) a **1 alta**: `tar` 7.x,
  que llega por `@astrojs/vercel` → `@vercel/nft` → `@mapbox/node-pre-gyp`.
  Todo `tar` 7.x es vulnerable; el arreglo solo existe en `tar` 8.x (major,
  ESM-only, publicado el 28/11/2026) y node-pre-gyp fija la serie 7. Riesgo
  real bajo: es una dependencia de build, nft solo usa la búsqueda de binarios
  de node-pre-gyp y nunca extrae tarballs (la falla está en la extracción). El
  adapter 12 tiene el mismo árbol. Desaparece con la opción B (Fase 0.6), que
  elimina el adapter. `path-to-regexp` se resolvió con un `overrides` a 6.3.0.
- Diferencia visual conocida desde Astro 5: `home.desktop` difiere en 180 px
  (0,002 %) en la foto del arito por la recodificación AVIF de sharp
  0.33.5 → 0.34.5. Explicada, no es un cambio de diseño.
- El build avisa un chunk > 500 kB: `localidadesArgentina.ts` (1,1 MB) se envía
  entero al navegador con el carrito.
- (Resuelto en Fase 0 con parche temporal; solución real en Fase 0.6) runtime de Vercel en Node 18.
- La portada muestra "Mercado Pago Protegido" aunque no se usa Mercado Pago.
- `src/lib/supabase.ts`: `getProductBySlug`, `getProductStock` y `Order` sin uso.
- Mencionado en los objetivos pero inexistente en el código actual:
  `src/pages/api/update-stock` (se eliminó junto con la integración de MP).
