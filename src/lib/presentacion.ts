// src/lib/presentacion.ts
// Cómo se muestran los datos en pantalla. No cambia los datos: el catálogo, el
// carrito guardado y el pedido de WhatsApp siguen usando los valores originales.

/** Precio en pesos argentinos: 30000 → "$ 30.000". */
export const formatPrecio = (precio: number) =>
  new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', minimumFractionDigits: 0 }).format(precio);

// Nombre corto por id de producto. Solo para mostrar.
const NOMBRES_CORTOS: Record<string, string> = {
  'prod-1': 'Remera Resistencia',
  'prod-2': 'Los siete pecados argentinos',
  'prod-3': 'Argentina Humana (libro)',
  'prod-4': 'Pin Argentina Humana',
  'prod-5': 'Aritos Pañuelo de la Memoria',
  'prod-6': 'Remera Argentina Humana',
};

/**
 * Nombre para mostrar. Un producto nuevo, sin nombre corto, se muestra con el del
 * catálogo sin lo que sigue a "|" ("Remera X | Tuc-Humano" → "Remera X").
 */
export const nombreCorto = (id: string, nombre: string) =>
  NOMBRES_CORTOS[id] ?? nombre.split('|')[0].trim();

interface FotosProducto {
  image_url: string;
  image_back_url?: string | null;
  color_variants?: unknown[] | null;
}

/**
 * Fotos de la tarjeta: primero la espalda, que es donde está la estampa, y el
 * frente en hover. En los productos con colores no se usa image_back_url: es la
 * foto de otro color, y la principal ya muestra la espalda.
 */
export function fotosTarjeta(p: FotosProducto): { principal: string; hover: string | null } {
  if (p.image_back_url && !p.color_variants?.length) return { principal: p.image_back_url, hover: p.image_url };
  return { principal: p.image_url, hover: null };
}

interface FotosFicha extends FotosProducto {
  gallery_images?: string[] | null;
  color_variants?: { name: string; image_url: string; image_back_url?: string }[] | null;
}

/**
 * Fotos de la galería de la ficha, en orden y sin repetir. Con colores, cada foto
 * lleva el suyo; sin colores, primero la espalda y después el resto.
 */
export function fotosFicha(p: FotosFicha): { ruta: string; color: string | null }[] {
  if (p.color_variants?.length) {
    return p.color_variants.flatMap((c) =>
      [c.image_url, c.image_back_url].filter((r): r is string => !!r).map((ruta) => ({ ruta, color: c.name })));
  }
  const rutas = [p.image_back_url, p.image_url, ...(p.gallery_images ?? [])].filter((r): r is string => !!r);
  return [...new Set(rutas)].map((ruta) => ({ ruta, color: null }));
}
