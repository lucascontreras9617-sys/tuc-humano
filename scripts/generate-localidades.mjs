#!/usr/bin/env node
// Genera src/lib/localidadesArgentina.ts a partir de data/codigos-postales-argentina.xls.
//
// Planilla: una hoja con columnas CP | Provincia | Localidad (fila 1 = encabezado).
// Salida:   { [provincia]: [localidad, cp][] }, con provincias en orden de
//           aparición, filas ordenadas por localidad y luego CP, y CP con 4 dígitos.
//
// Uso: npm run generate:localidades
import { escribirArchivo, leerPrimeraHoja, normalizarProvincia } from './lib/spreadsheet.mjs';

const ENTRADA = 'data/codigos-postales-argentina.xls';
const SALIDA = 'src/lib/localidadesArgentina.ts';

const [encabezado, ...filas] = await leerPrimeraHoja(ENTRADA);
const esperado = ['CP', 'Provincia', 'Localidad'];
if (esperado.some((col, i) => encabezado[i] !== col)) {
  throw new Error(`Encabezado inesperado en ${ENTRADA}: ${JSON.stringify(encabezado.slice(0, 3))}`);
}

/** @type {Record<string, [string, string][]>} */
const porProvincia = {};
for (const [cp, provincia, localidad] of filas) {
  if (cp === null || cp === undefined) continue;
  const clave = normalizarProvincia(provincia);
  (porProvincia[clave] ??= []).push([String(localidad).trim(), String(Math.trunc(Number(cp))).padStart(4, '0')]);
}

// Orden por puntos de código (igual que el archivo original): localidad y luego CP.
const comparar = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
for (const lista of Object.values(porProvincia)) {
  lista.sort((a, b) => comparar(a[0], b[0]) || comparar(a[1], b[1]));
}

const contenido =
  '// src/lib/localidadesArgentina.ts\n' +
  '// Código autogenerado a partir de data/codigos-postales-argentina.xls (npm run generate:localidades).\n' +
  '// No editar a mano: actualizá la planilla y regenerá.\n' +
  '// Organizado por provincia con localidades y su CP de 4 dígitos correspondiente.\n' +
  '\n' +
  `export const LOCALIDADES_POR_PROVINCIA: Record<string, [string, string][]> = ${JSON.stringify(porProvincia, null, 2)};\n`;

await escribirArchivo(SALIDA, contenido);
