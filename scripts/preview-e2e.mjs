#!/usr/bin/env node
// Sirve dist/ con `astro preview` en un solo proceso, para los tests e2e.
// `astro preview` desde la CLI relanza el proceso: Playwright veía terminar al
// padre ("exited early") y el hijo quedaba sirviendo el puerto. Con la API
// programática el servidor vive en este proceso y se cierra con SIGTERM/SIGINT.
// Uso: node scripts/preview-e2e.mjs [puerto]   (lo llama playwright.config.ts)
import { preview } from 'astro';

const port = Number(process.argv[2] ?? 4322);
const server = await preview({ server: { host: '127.0.0.1', port }, logLevel: 'warn' });
console.log(`preview-e2e: http://127.0.0.1:${port}`);

async function cerrar() {
  await server.stop();
  process.exit(0);
}
process.on('SIGTERM', cerrar);
process.on('SIGINT', cerrar);
