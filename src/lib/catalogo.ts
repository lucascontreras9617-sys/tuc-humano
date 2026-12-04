// src/lib/catalogo.ts
// Catálogo de productos: se lee de Supabase EN EL BUILD (el sitio es estático).
// Supabase es la única fuente de verdad (ver supabase/README.md).
//
// Si algo no está bien, el build FALLA con un error claro y Vercel mantiene el
// deploy anterior: nunca se publica una tienda vacía ni con datos inválidos.
//   - Supabase no responde o devuelve un error.
//   - No hay productos activos.
//   - Un producto activo no pasa la validación (catalogo.schema.ts).
//   - Dos productos tienen el mismo slug.
//   - Una imagen apunta a un archivo que no existe en el proyecto.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { createClient } from '@supabase/supabase-js';
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from 'astro:env/server';
import type { Database } from './database.types';
import { COLUMNAS_CATALOGO, filaProductoSchema, type Product } from './catalogo.schema';

export type { Product } from './catalogo.schema';

export class CatalogoError extends Error {
  constructor(mensaje: string) {
    super(`\n\n❌ Catálogo: ${mensaje}\n`);
    this.name = 'CatalogoError';
  }
}

// Dónde tiene que estar cada imagen, según cómo la usa el sitio:
//  - image_url / image_back_url pasan por el optimizador de Astro → src/assets/.
//  - gallery_images y las imágenes de color_variants se usan con <img> directo
//    (galería y cambio de color en la ficha y la tarjeta) → public/.
//  - Con galería, la ficha también usa image_url con <img> directo → public/.
const RAIZ = process.cwd();
const enAssets = (ruta: string) => existsSync(join(RAIZ, 'src/assets', ruta));
const enPublic = (ruta: string) => existsSync(join(RAIZ, 'public', ruta));

function imagenesFaltantes(p: Product): string[] {
  const faltan: string[] = [];
  const pedir = (campo: string, ruta: string | null | undefined, existe: (r: string) => boolean, donde: string) => {
    if (ruta && !existe(ruta)) faltan.push(`- ${p.id}: ${campo} = ${ruta} (no existe en ${donde})`);
  };
  pedir('image_url', p.image_url, enAssets, 'src/assets/');
  pedir('image_back_url', p.image_back_url, enAssets, 'src/assets/');
  p.gallery_images?.forEach((ruta, i) => pedir(`gallery_images[${i}]`, ruta, enPublic, 'public/'));
  if (p.gallery_images?.length) pedir('image_url (usada en la galería)', p.image_url, enPublic, 'public/');
  p.color_variants?.forEach((c) => {
    pedir(`color_variants[${c.name}].image_url`, c.image_url, enPublic, 'public/');
    pedir(`color_variants[${c.name}].image_back_url`, c.image_back_url, enPublic, 'public/');
  });
  return faltan;
}

async function cargarCatalogo(): Promise<Product[]> {
  const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    auth: { persistSession: false },
  });

  const { data, error } = await supabase
    .from('products')
    .select(COLUMNAS_CATALOGO)
    .eq('active', true)
    .order('id');

  if (error) {
    throw new CatalogoError(`Supabase no respondió al leer el catálogo (${new URL(SUPABASE_URL).host}): ${error.message}`);
  }
  if (!data || data.length === 0) {
    throw new CatalogoError('no hay productos activos en Supabase. No se publica una tienda vacía.');
  }

  const errores: string[] = [];
  const productos: Product[] = [];

  for (const fila of data as unknown as Record<string, unknown>[]) {
    const resultado = filaProductoSchema.safeParse(fila);
    if (!resultado.success) {
      const detalle = resultado.error.issues.map((i) => `${i.path.join('.') || 'fila'}: ${i.message}`).join('; ');
      errores.push(`- ${String(fila.id ?? '(sin id)')}: ${detalle}`);
      continue;
    }
    productos.push(resultado.data);
  }

  const porSlug = new Map<string, string>();
  for (const p of productos) {
    const otro = porSlug.get(p.slug);
    if (otro) errores.push(`- ${p.id}: slug "${p.slug}" repetido (también lo usa ${otro})`);
    porSlug.set(p.slug, p.id);
    errores.push(...imagenesFaltantes(p));
  }

  if (errores.length) {
    throw new CatalogoError(
      `${errores.length} problema(s) en productos activos. Corregilos en el panel de Supabase y volvé a publicar:\n${errores.join('\n')}`,
    );
  }
  return productos;
}

// En el build, el catálogo se pide una sola vez (lo usan las páginas y CartDrawer,
// que está en todas). En desarrollo no se guarda, para ver los cambios del panel.
let catalogoDelBuild: Promise<Product[]> | null = null;

export function getProducts(): Promise<Product[]> {
  if (!import.meta.env.PROD) return cargarCatalogo();
  return (catalogoDelBuild ??= cargarCatalogo());
}
