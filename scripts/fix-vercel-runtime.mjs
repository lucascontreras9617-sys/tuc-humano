#!/usr/bin/env node
// ⚠️ PARCHE TEMPORAL — se borra en la Fase 0.5 (actualización a Astro 7 + @astrojs/vercel 12).
//
// Por qué existe:
//   @astrojs/vercel 7.8.2 (el último compatible con Astro 4) solo conoce Node 18 y 20.
//   Con cualquier otra versión escribe `"runtime": "nodejs18.x"` en el .vc-config.json
//   de cada función. Vercel ya no ofrece Node 18 ni 20 (hoy: 22, 24 y 26), así que la
//   función /api/shipping-calculator quedaría con un runtime dado de baja.
//
// Qué problema tapa:
//   Que el proyecto usa un adapter viejo. Este script reescribe el runtime de cada
//   función con la versión de Node que corrió el build (fijada en package.json →
//   engines.node y .nvmrc). La solución real es actualizar Astro y el adapter.
//
// Garantías (nunca sigue en silencio):
//   - Falla si la versión de Node del build no es 22, 24 ni 26.
//   - Falla si no encuentra ningún .vc-config.json de Node para reescribir.
//
// Uso: se ejecuta solo dentro de `npm run build`, después de `astro build`.
// Opcional: node scripts/fix-vercel-runtime.mjs <carpeta-de-funciones>
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const NODE_SOPORTADOS = ['22', '24', '26'];
const CARPETA = process.argv[2] ?? '.vercel/output/functions';

function fallar(mensaje) {
  console.error(`\n❌ fix-vercel-runtime: ${mensaje}\n`);
  process.exit(1);
}

const major = process.versions.node.split('.')[0];
if (!NODE_SOPORTADOS.includes(major)) {
  fallar(
    `el build corrió con Node ${process.versions.node}, pero Vercel solo acepta ` +
      `${NODE_SOPORTADOS.join(', ')}. Usá la versión de .nvmrc (engines.node en package.json).`,
  );
}
const runtime = `nodejs${major}.x`;

let entradas;
try {
  entradas = await readdir(CARPETA, { recursive: true });
} catch (error) {
  fallar(`no se pudo leer "${CARPETA}" (${error.code ?? error.message}). ¿Corrió astro build con el adapter de Vercel?`);
}

const configs = entradas.filter((ruta) => ruta.endsWith('.vc-config.json'));
let reescritos = 0;

for (const relativa of configs) {
  const ruta = join(CARPETA, relativa);
  const config = JSON.parse(await readFile(ruta, 'utf8'));
  // Solo funciones de Node: las Edge Functions no tienen runtime "nodejsXX.x".
  if (typeof config.runtime !== 'string' || !config.runtime.startsWith('nodejs')) continue;

  const anterior = config.runtime;
  config.runtime = runtime;
  await writeFile(ruta, `${JSON.stringify(config, null, '\t')}\n`);
  reescritos++;
  console.log(`✅ ${ruta}: ${anterior} → ${runtime}`);
}

if (reescritos === 0) {
  fallar(`no se encontró ningún .vc-config.json de Node en "${CARPETA}" (${configs.length} configs revisados).`);
}

console.log(`fix-vercel-runtime: ${reescritos} función(es) con runtime ${runtime}.`);
