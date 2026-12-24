// src/lib/catalogo.schema.ts
// Validación (Zod) de una fila de public.products y su conversión a Product.
//
// Son las mismas reglas que los CHECK de la base
// (supabase/migrations/20261203170000_restricciones_products.sql), más las que
// la base no puede expresar fácil: forma de los jsonb y el pack completo.
// Si un producto activo no las cumple, el build falla (ver catalogo.ts).
import { z } from 'astro/zod';

// Mensajes de error de Zod en español (se ven en el log del build si falla).
z.config(z.locales.es());

/** Slug de la ficha (/producto/<slug>): kebab-case, igual que el CHECK de la base. */
export const SLUG_KEBAB_CASE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Ruta de una imagen del sitio: empieza con /images/ y no está vacía. */
const rutaImagen = z.string().regex(/^\/images\/\S.*$/, 'tiene que ser una ruta /images/…');

const stock = z.number().int().min(0, 'no puede ser negativo');

const varianteColor = z.object({
  name: z.string().trim().min(1),
  image_url: rutaImagen,
  image_back_url: rutaImagen.optional(),
});

/** Texto opcional: nulo (no se muestra) o con contenido. */
const textoOpcional = z.string().trim().min(1).nullable();

/** Una fila de la tabla de medidas, en centímetros. */
const medidaTalle = z.object({
  talle: z.string().trim().min(1),
  ancho_cm: z.number().positive(),
  largo_cm: z.number().positive(),
  manga_cm: z.number().positive().optional(),
});

/** Columnas que lee el sitio (no se usa select('*') para no depender de columnas nuevas). */
export const COLUMNAS_CATALOGO = [
  'id', 'name', 'slug', 'price', 'old_price', 'description',
  'image_url', 'image_back_url',
  'stock_s', 'stock_m', 'stock_l', 'stock_xl', 'stock_unico',
  'has_sizes', 'active', 'color_variants', 'gallery_images',
  'pack_unidades', 'pack_precio', 'pack_nombre', 'pack_nombre_plural', 'pack_unidad', 'pack_unidad_plural',
  'tabla_talles', 'tela_gramaje', 'tela_composicion', 'tecnica_estampado',
  'modelo_altura_cm', 'modelo_talle',
].join(', ');

export const filaProductoSchema = z
  .object({
    id: z.string().trim().min(1),
    name: z.string().trim().min(1),
    slug: z.string().regex(SLUG_KEBAB_CASE, 'tiene que estar en kebab-case'),
    price: z.number().positive('tiene que ser mayor que cero'),
    old_price: z.number().nullable(),
    description: z.string().trim().min(1),
    image_url: rutaImagen,
    image_back_url: rutaImagen.nullable(),
    stock_s: stock,
    stock_m: stock,
    stock_l: stock,
    stock_xl: stock,
    stock_unico: stock,
    has_sizes: z.boolean(),
    active: z.boolean(),
    color_variants: z.array(varianteColor).nullable(),
    gallery_images: z.array(rutaImagen).nullable(),
    pack_unidades: z.number().int().nullable(),
    pack_precio: z.number().nullable(),
    pack_nombre: z.string().nullable(),
    pack_nombre_plural: z.string().nullable(),
    pack_unidad: z.string().nullable(),
    pack_unidad_plural: z.string().nullable(),
    // Opcionales: con null, el sitio no los muestra (ver PENDIENTES.md).
    tabla_talles: z.array(medidaTalle).nullable(),
    tela_gramaje: z.number().int().positive().nullable(),
    tela_composicion: textoOpcional,
    tecnica_estampado: textoOpcional,
    modelo_altura_cm: z.number().int().positive().nullable(),
    modelo_talle: textoOpcional,
  })
  .superRefine((f, ctx) => {
    if (f.old_price !== null && !(f.old_price > f.price)) {
      ctx.addIssue({ code: 'custom', path: ['old_price'], message: 'tiene que ser nulo o mayor que price' });
    }
    // Pack: todas las columnas o ninguna (igual que el CHECK products_pack_completo).
    const pack = [f.pack_unidades, f.pack_precio, f.pack_nombre, f.pack_nombre_plural, f.pack_unidad, f.pack_unidad_plural];
    const cargadas = pack.filter((v) => v !== null && v !== '').length;
    if (cargadas > 0 && cargadas < pack.length) {
      ctx.addIssue({ code: 'custom', path: ['pack'], message: 'incompleto: tienen que estar las seis columnas pack_* o ninguna' });
    }
    if (cargadas === pack.length) {
      if (!(f.pack_unidades! >= 2)) ctx.addIssue({ code: 'custom', path: ['pack_unidades'], message: 'tiene que ser 2 o más' });
      if (!(f.pack_precio! > 0)) ctx.addIssue({ code: 'custom', path: ['pack_precio'], message: 'tiene que ser mayor que cero' });
    }
  })
  .transform((f) => ({
    id: f.id,
    name: f.name,
    slug: f.slug,
    price: f.price,
    old_price: f.old_price,
    description: f.description,
    image_url: f.image_url,
    image_back_url: f.image_back_url,
    stock_s: f.stock_s,
    stock_m: f.stock_m,
    stock_l: f.stock_l,
    stock_xl: f.stock_xl,
    stock_unico: f.stock_unico,
    has_sizes: f.has_sizes,
    active: f.active,
    color_variants: f.color_variants,
    gallery_images: f.gallery_images,
    tabla_talles: f.tabla_talles,
    tela_gramaje: f.tela_gramaje,
    tela_composicion: f.tela_composicion,
    tecnica_estampado: f.tecnica_estampado,
    modelo_altura_cm: f.modelo_altura_cm,
    modelo_talle: f.modelo_talle,
    // Columnas pack_* → tipo Pack de src/lib/pricing.ts.
    pack:
      f.pack_unidades === null
        ? null
        : {
            unidades: f.pack_unidades,
            precio: f.pack_precio!,
            nombre: f.pack_nombre!,
            nombrePlural: f.pack_nombre_plural!,
            unidad: f.pack_unidad!,
            unidadPlural: f.pack_unidad_plural!,
          },
  }));

/** Fila de la tabla de medidas de una prenda. */
export type MedidaTalle = z.output<typeof medidaTalle>;

/** Producto del catálogo, ya validado. */
export type Product = z.output<typeof filaProductoSchema>;
