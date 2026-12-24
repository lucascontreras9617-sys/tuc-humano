// src/lib/presentacion.ts
// Cómo se muestran los datos en pantalla. No cambia los datos: el catálogo, el
// carrito guardado y el pedido de WhatsApp siguen usando los valores originales.

/** Precio en pesos argentinos: 30000 → "$ 30.000". */
export const formatPrecio = (precio: number) =>
  new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', minimumFractionDigits: 0 }).format(precio);
