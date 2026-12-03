# CLAUDE.md — tuc-humano

Tienda online de Tuc-Humano (https://tuc-humano.com.ar): remeras oversize, libros,
aritos y pines. Astro 4 (`output: 'hybrid'`) + Tailwind, desplegado en Vercel.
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
| 0 | `chore/fase-0-base-repo` | Orden del repo, scripts, data/, gitleaks, Node 26 | ✅ Terminada, PR #1 abierto (revisión manual del diseño pendiente) |
| 0.5 | — | Astro 4 → 7 y `@astrojs/vercel` 7 → 12 en un PR propio, siguiendo las guías de migración oficiales **versión por versión** (4→5→6→7). Borrar el parche `scripts/fix-vercel-runtime.mjs`. `npm audit` sin vulnerabilidades altas ni críticas. Decidir con un ADR: cotizador de envío en el navegador y sitio 100 % estático (opción B) o mantener la función | Pendiente — empieza después de mergear el PR #1 y antes de la Fase 1 |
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
  el adapter está desactualizado. **Se borra en la Fase 0.5.**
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

- 🔴 **Prioridad Fase 4:** una variante generada de `libro_argentina_humana` pasa de
  413 kB a **7,3 MB** (PNG de fallback). Revisar formatos/anchos en `<Picture>`.
  Además, sin caché el build regenera 207 variantes y tarda ~17 min.
- npm 11.21 (Node 26) bloquea por defecto los install scripts de `esbuild` y
  `sharp` (`allowScripts`); funcionan igual por binarios precompilados, pero el
  aviso aparece. Evaluar en Fase 0.5/4.
- `/api/shipping-calculator` asume `item.name` en cada ítem: un body mal formado
  da 500 en vez de 400 (revisar en Fase 2).
- `NUEVA REMERA/` se sacó del repo (`git rm --cached`); si se usan las fotos, van
  optimizadas en un PR propio.
- `schema.sql`, `update-database.sql`, `supabase_products.csv`: se reemplazan en
  la Fase 1 por migraciones y `seed.sql`.
- La base y el código difieren en textos (p. ej. nombre de los aritos). Para el
  seed se toman los valores que hoy se ven en producción (el código).
- `npm audit`: 20 vulnerabilidades previas (2 críticas, 13 altas) en
  dependencias; Astro 4 está desactualizado. Evaluar en Fase 4.
- El build avisa un chunk > 500 kB: `localidadesArgentina.ts` (1,1 MB) se envía
  entero al navegador con el carrito.
- (Resuelto en Fase 0 con parche temporal; solución real en Fase 0.5) runtime de Vercel en Node 18.
- La portada muestra "Mercado Pago Protegido" aunque no se usa Mercado Pago.
- `src/lib/supabase.ts`: `getProductBySlug`, `getProductStock` y `Order` sin uso.
- Mencionado en los objetivos pero inexistente en el código actual:
  `src/pages/api/update-stock` (se eliminó junto con la integración de MP).
