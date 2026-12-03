// src/lib/tarifasPaqar.ts
// Código autogenerado a partir de data/tarifas-paqar.xlsx (npm run generate:tarifas).
// No editar a mano: actualizá la planilla y regenerá.
// Fuente: consultas PAQ.AR — 18/05/2026  |  Origen: Tucumán

export interface TarifaProvincia {
  expresoSuc: number;
  clasicoSuc: number;
  expresoDom: number;
  clasicoDom: number;
}

export const TARIFAS_PAQAR: Record<string, TarifaProvincia> = {
  'Buenos Aires':                    { expresoSuc: 12876, clasicoSuc: 7025, expresoDom: 18770, clasicoDom: 10240 },
  'Ciudad Autónoma de Buenos Aires': { expresoSuc: 12876, clasicoSuc: 7025, expresoDom: 18770, clasicoDom: 10240 },
  'Catamarca':                       { expresoSuc: 8865,  clasicoSuc: 6447, expresoDom: 12886, clasicoDom: 9371 },
  'Chaco':                           { expresoSuc: 12876, clasicoSuc: 7025, expresoDom: 18770, clasicoDom: 10240 },
  'Chubut':                          { expresoSuc: 17360, clasicoSuc: 7574, expresoDom: 24809, clasicoDom: 10827 },
  'Córdoba':                         { expresoSuc: 8865,  clasicoSuc: 6447, expresoDom: 12886, clasicoDom: 9371 },
  'Corrientes':                      { expresoSuc: 12876, clasicoSuc: 7025, expresoDom: 18770, clasicoDom: 10240 },
  'Entre Ríos':                      { expresoSuc: 12876, clasicoSuc: 7025, expresoDom: 18770, clasicoDom: 10240 },
  'Formosa':                         { expresoSuc: 12876, clasicoSuc: 7025, expresoDom: 18770, clasicoDom: 10240 },
  'Jujuy':                           { expresoSuc: 8865,  clasicoSuc: 6447, expresoDom: 12886, clasicoDom: 9371 },
  'La Pampa':                        { expresoSuc: 12876, clasicoSuc: 7025, expresoDom: 18770, clasicoDom: 10240 },
  'La Rioja':                        { expresoSuc: 8865,  clasicoSuc: 6447, expresoDom: 12886, clasicoDom: 9371 },
  'Mendoza':                         { expresoSuc: 12876, clasicoSuc: 7025, expresoDom: 18770, clasicoDom: 10240 },
  'Misiones':                        { expresoSuc: 12876, clasicoSuc: 7025, expresoDom: 18770, clasicoDom: 10240 },
  'Neuquén':                         { expresoSuc: 17360, clasicoSuc: 7574, expresoDom: 24809, clasicoDom: 10827 },
  'Río Negro':                       { expresoSuc: 17360, clasicoSuc: 7574, expresoDom: 24809, clasicoDom: 10827 },
  'Salta':                           { expresoSuc: 8865,  clasicoSuc: 6447, expresoDom: 12886, clasicoDom: 9371 },
  'San Juan':                        { expresoSuc: 12876, clasicoSuc: 7025, expresoDom: 18770, clasicoDom: 10240 },
  'San Luis':                        { expresoSuc: 12876, clasicoSuc: 7025, expresoDom: 18770, clasicoDom: 10240 },
  'Santa Cruz':                      { expresoSuc: 17360, clasicoSuc: 7574, expresoDom: 24809, clasicoDom: 10827 },
  'Santa Fe':                        { expresoSuc: 12876, clasicoSuc: 7025, expresoDom: 18770, clasicoDom: 10240 },
  'Santiago del Estero':             { expresoSuc: 8865,  clasicoSuc: 6447, expresoDom: 12886, clasicoDom: 9371 },
  'Tierra del Fuego':                { expresoSuc: 17360, clasicoSuc: 7574, expresoDom: 24809, clasicoDom: 10827 },
  'Tucumán':                         { expresoSuc: 5205,  clasicoSuc: 4730, expresoDom: 9163,  clasicoDom: 8329 },
};
