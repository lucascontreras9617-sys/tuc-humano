# Operación del sitio

Guía para el día a día: cómo publicar cambios del catálogo y qué hacer cuando algo
falla. El sitio es estático: lee el catálogo de Supabase **en el build**, así que un
cambio en el panel no se ve hasta que se vuelve a publicar.

## Publicar después de editar el panel

1. Editar el producto en Supabase → Table Editor → `products`
   (ver [`supabase/README.md`](../supabase/README.md)). Si el dato es inválido
   (precio 0, stock negativo, slug repetido…), el panel no deja guardarlo.
2. Publicar:
   - **Botón de GitHub:** Actions → **Publicar catálogo** → Run workflow (rama `main`).
     Anda también desde la app de GitHub en el celular.
   - **Terminal:** `npm run publicar` (necesita `VERCEL_DEPLOY_HOOK_URL` en `.env`).
3. Seguir el deploy en Vercel → Deployments. En unos minutos el cambio está en
   https://tuc-humano.com.ar.

Ambos llaman al deploy hook de Vercel, que hace un deploy de producción de `main`.
Esos deploys se ven en Vercel → Deployments (o `vercel ls tuc-humano --environment
production`), no en la lista de deployments de GitHub.

**Varios cambios seguidos:** conviene hacer todas las ediciones y publicar una sola
vez. El botón espera 30 segundos antes de llamar al hook: si se aprieta dos veces
dentro de ese lapso, se cancela la primera ejecución y sale un solo build. Si hay
más de 30 segundos entre clics, salen dos builds (no rompe nada, pero se gastan
minutos de build).

## Si falla el build

Producción **no se cae**: Vercel mantiene el último deploy que funcionó. Vercel
manda un email de "Deployment Failed".

1. Vercel → Deployments → el deploy fallido → Build Logs.
2. Buscar el bloque `❌ Catálogo:`. Dice el producto, el campo y el motivo, por ejemplo:

   ```
   ❌ Catálogo: 1 problema(s) en productos activos. Corregilos en el panel de Supabase y volvé a publicar:
   - prod-4: image_url = /images/foto-nueva.webp (no existe en src/assets/)
   ```

3. Corregir el dato en el panel (o, si es una foto nueva, agregarla primero al repo
   con un PR) y volver a publicar.

| Mensaje | Qué pasó | Qué hacer |
|---|---|---|
| `no existe en src/assets/` o `public/` | La foto no está en el repo | Agregarla con un PR, o corregir la ruta en el panel |
| `Supabase no respondió` | Base pausada o caída | Ver "Supabase pausado" |
| `no hay productos activos` | Todos los productos con `active = false` | Activar al menos uno |
| `slug … repetido` | Dos productos con el mismo slug | Cambiar uno (el panel ya lo impide desde la Fase 2) |
| `[EnvInvalidVariables]` | Faltan las variables en Vercel | Cargar `SUPABASE_URL` y `SUPABASE_PUBLISHABLE_KEY` |

## Supabase pausado

El plan gratis de Supabase pausa el proyecto después de unos días sin actividad.
Para evitarlo, el workflow **Supabase activo** lee el catálogo los lunes y jueves.
Si la lectura falla, GitHub manda un email: es la alarma de que la base no responde.

**Un email de falla de "Supabase activo" no se ignora.** Si falla varias veces
seguidas, nada está leyendo la base y Supabase la va a pausar. Pasó en diciembre de
2026: el secreto `SUPABASE_URL` se había pegado con un carácter de más
(`curl: (3) URL rejected: Malformed input`), fallaron cinco corridas seguidas en 20
días y el proyecto se pausó. Desde entonces el workflow limpia espacios y saltos de
línea de los secretos. Señales en el log:

| Error | Qué significa |
|---|---|
| `curl: (3) … Malformed input` | El secreto `SUPABASE_URL` está mal cargado |
| `curl: (6) Could not resolve host` | El proyecto está **pausado** |
| `curl: (22) … 401` | La clave publishable no es válida (¿se rotó?) |

Si el proyecto se pausó:

1. Supabase → proyecto `tuc-humano` → **Restore project** (tarda unos minutos).
2. Correr a mano Actions → **Supabase activo** → Run workflow, y verificar que pase.
3. Si había cambios sin publicar, publicar.

Mientras está pausado, el sitio sigue en línea (es estático); lo único que no anda
es publicar.

## Workflow programado desactivado

En repos públicos, GitHub desactiva los workflows programados después de 60 días sin
actividad en el repo (avisa por email antes). Para reactivarlo: Actions →
**Supabase activo** → **Enable workflow**.

## Secretos que usan los workflows

Se cargan en GitHub → Settings → Secrets and variables → Actions. Nunca se imprimen
en los logs (GitHub además los enmascara).

| Secreto | Lo usa | Notas |
|---|---|---|
| `VERCEL_DEPLOY_HOOK_URL` | Publicar catálogo | La URL **es** la credencial: quien la tenga puede lanzar deploys. Si se filtra, borrar el hook en Vercel y crear otro |
| `SUPABASE_URL` | Supabase activo | |
| `SUPABASE_PUBLISHABLE_KEY` | Supabase activo | Clave publishable: solo lee productos activos (RLS) |

Los workflows no usan el `GITHUB_TOKEN` (`permissions: {}`) ni actions de terceros.
