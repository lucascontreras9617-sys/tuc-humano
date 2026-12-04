#!/usr/bin/env node
// Republica el sitio en producción llamando al deploy hook de Vercel.
// Lo mismo que el botón "Publicar catálogo" de GitHub Actions
// (.github/workflows/publicar-catalogo.yml), pero desde la terminal.
//
// Necesita VERCEL_DEPLOY_HOOK_URL en .env (opcional: si no está, explica cómo
// publicar con el botón de GitHub). La URL del hook es un secreto: este script
// NUNCA la imprime, ni siquiera cuando falla.
//
// Uso: npm run publicar
import 'dotenv/config';

const hook = process.env.VERCEL_DEPLOY_HOOK_URL?.trim();
const PREFIJO = 'https://api.vercel.com/v1/integrations/deploy/';

if (!hook) {
  console.error(`❌ Falta VERCEL_DEPLOY_HOOK_URL en .env.

Para publicar sin configurar nada: GitHub → Actions → "Publicar catálogo" → Run workflow.
Para usar este comando: copiá la URL del deploy hook (Vercel → Settings → Git →
Deploy Hooks) en .env como VERCEL_DEPLOY_HOOK_URL=… (ver .env.example).`);
  process.exit(1);
}

if (!hook.startsWith(PREFIJO)) {
  console.error(`❌ VERCEL_DEPLOY_HOOK_URL no tiene el formato esperado (${PREFIJO}…). Revisala en .env.`);
  process.exit(1);
}

let respuesta;
try {
  respuesta = await fetch(hook, { method: 'POST', signal: AbortSignal.timeout(30_000) });
} catch (error) {
  // El mensaje de fetch no incluye la URL; igual se muestra solo el tipo de error.
  console.error(`❌ No se pudo llamar al deploy hook (${error?.name ?? 'error de red'}).`);
  process.exit(1);
}

if (!respuesta.ok) {
  console.error(`❌ Vercel respondió HTTP ${respuesta.status}. Si es 404, el hook se borró o cambió: revisá .env.`);
  process.exit(1);
}

const { job } = await respuesta.json().catch(() => ({}));
console.log(`✅ Deploy de producción pedido a Vercel${job?.state ? ` (estado: ${job.state})` : ''}.`);
console.log('   Seguilo en Vercel → Deployments. Si el build falla, producción sigue con el deploy anterior.');
