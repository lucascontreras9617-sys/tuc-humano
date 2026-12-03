import type { APIRoute } from 'astro';
import { cotizarEnvio, getProvinciaPorCP } from '../../lib/shippingCalculator';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: 'Invalid body' }, 400);
  }

  const { cp_destino, provincia, items = [] } = body;

  // Mismo orden de validación que antes: CP → provincia → ítems → tarifa.
  if (!cp_destino || cp_destino.length < 4) {
    return jsonResponse({ error: 'Código postal inválido.' }, 400);
  }
  const provinciaFinal = provincia || getProvinciaPorCP(cp_destino);
  if (!provinciaFinal) {
    return jsonResponse({ error: `No se pudo determinar la provincia para el CP ${cp_destino}.` }, 400);
  }
  if (!items.length) {
    return jsonResponse({ error: 'No hay productos para calcular el envío' }, 400);
  }

  const cotizacion = cotizarEnvio({ cp: cp_destino, provincia: provinciaFinal });
  if (!cotizacion.ok) {
    return jsonResponse({ error: cotizacion.error }, 400);
  }

  return jsonResponse({ options: cotizacion.opciones });
};

function jsonResponse(data: object, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
    },
  });
}
