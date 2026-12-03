#!/usr/bin/env node
// Genera src/lib/tarifasPaqar.ts a partir de data/tarifas-paqar.xlsx.
//
// Planilla (hoja "Tarifas PAQ.AR"):
//   fila "Provincia | Expreso | Clásico | Expreso | Clásico"
//   ↑ debajo de "A SUCURSAL" (columnas 2-3) y "A DOMICILIO" (columnas 4-5)
//   una fila por provincia y, al final, una fila "Fuente: …".
//
// Uso: npm run generate:tarifas
import { escribirArchivo, leerPrimeraHoja, normalizarProvincia } from './lib/spreadsheet.mjs';

const ENTRADA = 'data/tarifas-paqar.xlsx';
const SALIDA = 'src/lib/tarifasPaqar.ts';

const filas = await leerPrimeraHoja(ENTRADA);
const texto = (v) => String(v ?? '').trim();

const iEncabezado = filas.findIndex((f) => texto(f[0]) === 'Provincia');
if (iEncabezado < 1) throw new Error(`No se encontró la fila "Provincia" en ${ENTRADA}`);

// Validar que las columnas estén en el orden que asume el sitio.
const grupos = filas[iEncabezado - 1].map(texto);
const modalidades = filas[iEncabezado].map((v) => texto(v).split('\n')[0]);
if (grupos[1] !== 'A SUCURSAL' || grupos[3] !== 'A DOMICILIO' ||
    modalidades.slice(1, 5).join('|') !== 'Expreso|Clásico|Expreso|Clásico') {
  throw new Error(`Columnas inesperadas en ${ENTRADA}: ${JSON.stringify({ grupos, modalidades })}`);
}

const tarifas = [];
let fuente = '';
for (const fila of filas.slice(iEncabezado + 1)) {
  const primera = texto(fila[0]);
  if (primera.startsWith('Fuente:')) { fuente = primera; continue; }
  if (!primera) continue;
  const precios = fila.slice(1, 5).map(Number);
  if (precios.some((n) => !Number.isInteger(n) || n <= 0)) {
    throw new Error(`Precios inválidos para "${primera}": ${JSON.stringify(fila.slice(1, 5))}`);
  }
  tarifas.push([normalizarProvincia(primera), precios]);
}
if (tarifas.length !== 24) throw new Error(`Se esperaban 24 provincias y hay ${tarifas.length}`);

const campos = ['expresoSuc', 'clasicoSuc', 'expresoDom', 'clasicoDom'];
// Cada columna se alinea según su número más largo (más ", ").
const anchos = campos.map((_, i) => Math.max(...tarifas.map(([, p]) => String(p[i]).length)) + 2);
const lineas = tarifas.map(([provincia, precios]) => {
  const valores = precios
    .map((n, i) => `${campos[i]}: ${i < 3 ? `${n},`.padEnd(anchos[i]) : `${n} `}`)
    .join('');
  return `  ${`'${provincia}':`.padEnd(35)}{ ${valores}},`;
});

const contenido = `// src/lib/tarifasPaqar.ts
// Código autogenerado a partir de data/tarifas-paqar.xlsx (npm run generate:tarifas).
// No editar a mano: actualizá la planilla y regenerá.
// ${fuente || 'Fuente: sin especificar en la planilla'}

export interface TarifaProvincia {
  expresoSuc: number;
  clasicoSuc: number;
  expresoDom: number;
  clasicoDom: number;
}

export const TARIFAS_PAQAR: Record<string, TarifaProvincia> = {
${lineas.join('\n')}
};
`;

await escribirArchivo(SALIDA, contenido);
