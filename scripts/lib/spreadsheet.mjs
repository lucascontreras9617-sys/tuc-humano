// Utilidades compartidas por los generadores de scripts/generate-*.mjs.
import { readFile, writeFile } from 'node:fs/promises';
import { readSheet } from 'read-excel-file/node';

// Las planillas escriben las provincias sin tildes ("Tucuman") o con otro
// nombre ("Capital Federal"). El sitio usa los nombres oficiales, que son
// los valores del <select> de provincia en CartDrawer.astro.
const PROVINCIAS = {
  'Capital Federal': 'Ciudad Autónoma de Buenos Aires',
  'Cordoba': 'Córdoba',
  'Entre Rios': 'Entre Ríos',
  'Neuquen': 'Neuquén',
  'Rio Negro': 'Río Negro',
  'Santiago Del Estero': 'Santiago del Estero',
  'Tierra Del Fuego': 'Tierra del Fuego',
  'Tucuman': 'Tucumán',
};

export function normalizarProvincia(nombre) {
  const limpio = String(nombre).trim();
  return PROVINCIAS[limpio] ?? limpio;
}

/** Lee la primera hoja de una planilla .xlsx (acepta extensión .xls si el contenido es xlsx). */
export async function leerPrimeraHoja(ruta) {
  // Se pasa un Buffer para no depender de la extensión del archivo:
  // data/codigos-postales-argentina.xls es, en realidad, un .xlsx.
  return readSheet(await readFile(ruta));
}

export async function escribirArchivo(ruta, contenido) {
  await writeFile(ruta, contenido, 'utf8');
  console.log(`✅ Generado ${ruta}`);
}
