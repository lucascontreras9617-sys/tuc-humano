// src/lib/pricing.ts
// Precios de una línea del carrito. Única fuente de la cuenta: la usan el
// subtotal (cart.ts), el carrito y el mensaje de WhatsApp (CartDrawer.astro).

/**
 * Precio por paquete de un producto (p. ej. los aritos: el par cuesta menos que
 * dos unidades sueltas). Sale del modelo de producto (src/lib/supabase.ts) y,
 * desde la Fase 2, de Supabase. Nunca se escribe a mano en el carrito.
 */
export interface Pack {
  /** Unidades que forman un paquete (2 = par). */
  unidades: number;
  /** Precio del paquete completo, en pesos argentinos. */
  precio: number;
  /** Nombre del paquete en singular y plural, en minúsculas ("par" / "pares"). */
  nombre: string;
  nombrePlural: string;
}

export interface LineaConPrecio {
  /** Precio unitario. */
  price: number;
  quantity: number;
  pack?: Pack | null;
}

/** Cuántos paquetes completos y cuántas unidades sueltas tiene una línea. */
export function desglose({ quantity, pack }: LineaConPrecio): { paquetes: number; sueltas: number } {
  if (!pack || pack.unidades < 2) return { paquetes: 0, sueltas: quantity };
  return { paquetes: Math.floor(quantity / pack.unidades), sueltas: quantity % pack.unidades };
}

/** Total de una línea: paquetes completos a precio de paquete + sueltas a precio unitario. */
export function totalLinea(linea: LineaConPrecio): number {
  const { paquetes, sueltas } = desglose(linea);
  return paquetes * (linea.pack?.precio ?? 0) + sueltas * linea.price;
}
