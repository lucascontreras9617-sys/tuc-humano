// src/lib/shippingCalculator.ts
// Cotizador de envío: función pura, sin red ni estado, que se ejecuta en el
// navegador (ver docs/adr/0003-cotizador-de-envio.md).
// Tarifas PAQ.AR desde Tucumán (CP 4000). La tabla se genera desde
// data/tarifas-paqar.xlsx con `npm run generate:tarifas`.
import { TARIFAS_PAQAR } from './tarifasPaqar';

// Mapa exacto para validación de CP con la UI
export function getProvinciaPorCP(cpDestino: string): string | null {
  const cp = parseInt(cpDestino);
  if (isNaN(cp)) return null;

  if (cp >= 1000 && cp <= 1499) return 'Ciudad Autónoma de Buenos Aires';
  if ((cp >= 1700 && cp <= 1999) || (cp >= 6000 && cp <= 8199)) return 'Buenos Aires';
  if (cp >= 2000 && cp <= 3099) return 'Santa Fe';
  if (cp >= 3100 && cp <= 3299) return 'Entre Ríos';
  // Corrientes antes de Misiones para evitar solapamiento
  if (cp >= 3400 && cp <= 3499) return 'Corrientes';
  if (cp >= 3300 && cp <= 3399) return 'Misiones';
  if (cp >= 3500 && cp <= 3599) return 'Chaco';
  if (cp >= 3600 && cp <= 3799) return 'Formosa';
  if (cp >= 4000 && cp <= 4199) return 'Tucumán';
  if (cp >= 4200 && cp <= 4299) return 'Santiago del Estero';
  if (cp >= 4400 && cp <= 4599) return 'Salta';
  if (cp >= 4600 && cp <= 4699) return 'Jujuy';
  if (cp >= 4700 && cp <= 4799) return 'Catamarca';
  if (cp >= 5000 && cp <= 5299) return 'Córdoba';
  if (cp >= 5300 && cp <= 5399) return 'La Rioja';
  if (cp >= 5400 && cp <= 5499) return 'San Juan';
  if (cp >= 5500 && cp <= 5599) return 'Mendoza';
  if (cp >= 5700 && cp <= 5799) return 'San Luis';
  if (cp >= 6300 && cp <= 6399) return 'La Pampa';
  // Neuquén antes de Río Negro para evitar solapamiento
  if (cp >= 8300 && cp <= 8399) return 'Neuquén';
  if (cp >= 8400 && cp <= 8499) return 'Río Negro';
  if (cp >= 8500 && cp <= 8899) return 'Chubut';
  // Chubut 9000-9099 antes de Santa Cruz
  if (cp >= 9000 && cp <= 9099) return 'Chubut';
  if (cp >= 9100 && cp <= 9299) return 'Santa Cruz';
  if (cp >= 9400 && cp <= 9499) return 'Tierra del Fuego';

  return null;
}

export interface OpcionEnvio {
  nombre: string;
  /** Precio en pesos argentinos. */
  precio: number;
  dias: string;
}

export type ResultadoCotizacion =
  | { ok: true; provincia: string; opciones: OpcionEnvio[] }
  | { ok: false; error: string };

/**
 * Devuelve las opciones de envío de PAQ.AR para un destino.
 *
 * El precio depende solo de la provincia: no de la cantidad ni del tipo de
 * producto (comportamiento documentado en el ADR 0003). La provincia se toma
 * del formulario; si no viene, se deduce del código postal.
 *
 * El resultado es informativo: si algún día se guardan pedidos o se cobra
 * online, el servidor tiene que recalcularlo y no confiar en el navegador.
 */
export function cotizarEnvio({ cp, provincia }: { cp: string; provincia?: string }): ResultadoCotizacion {
  if (!cp || cp.length < 4) {
    return { ok: false, error: 'Código postal inválido.' };
  }

  const provinciaFinal = provincia || getProvinciaPorCP(cp);
  if (!provinciaFinal) {
    return { ok: false, error: `No se pudo determinar la provincia para el CP ${cp}.` };
  }

  const tarifa = TARIFAS_PAQAR[provinciaFinal];
  if (!tarifa) {
    return { ok: false, error: `No hay tarifas para ${provinciaFinal}` };
  }

  return {
    ok: true,
    provincia: provinciaFinal,
    opciones: [
      { nombre: 'Clásico a Domicilio (PAQ.AR · 2-5 días)', precio: tarifa.clasicoDom, dias: '2-5 días hábiles' },
      { nombre: 'Clásico a Sucursal (PAQ.AR · 2-5 días)', precio: tarifa.clasicoSuc, dias: '2-5 días hábiles' },
    ],
  };
}
