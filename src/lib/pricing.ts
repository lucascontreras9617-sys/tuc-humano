// src/lib/pricing.ts
// Precios de una línea del carrito. Única fuente de la cuenta: la usan el
// subtotal (cart.ts), el carrito y el mensaje de WhatsApp (CartDrawer.astro).

/**
 * Precio por paquete de un producto (p. ej. los aritos: el par cuesta menos que
 * dos unidades sueltas). Sale del catálogo de Supabase (columnas pack_* de
 * products, ver src/lib/catalogo.schema.ts). Nunca se escribe a mano en el carrito.
 */
export interface Pack {
  /** Unidades que forman un paquete (2 = par). */
  unidades: number;
  /** Precio del paquete completo, en pesos argentinos. */
  precio: number;
  /** Nombre del paquete en singular y plural, en minúsculas ("par" / "pares"). */
  nombre: string;
  nombrePlural: string;
  /** Nombre de cada unidad en singular y plural ("arito" / "aritos"). */
  unidad: string;
  unidadPlural: string;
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

/**
 * Describe la cantidad de una línea con pack para el pedido:
 * 3 aritos → "1 par + 1 unidad (3 aritos)". Sin pack, devuelve null.
 */
export function describirCantidad(linea: LineaConPrecio): string | null {
  const { pack, quantity } = linea;
  if (!pack) return null;
  const { paquetes, sueltas } = desglose(linea);
  const partes: string[] = [];
  if (paquetes > 0) partes.push(`${paquetes} ${paquetes === 1 ? pack.nombre : pack.nombrePlural}`);
  if (sueltas > 0) partes.push(`${sueltas} ${sueltas === 1 ? 'unidad' : 'unidades'}`);
  return `${partes.join(' + ')} (${quantity} ${quantity === 1 ? pack.unidad : pack.unidadPlural})`;
}

/** Total de una línea: paquetes completos a precio de paquete + sueltas a precio unitario. */
export function totalLinea(linea: LineaConPrecio): number {
  const { paquetes, sueltas } = desglose(linea);
  return paquetes * (linea.pack?.precio ?? 0) + sueltas * linea.price;
}
