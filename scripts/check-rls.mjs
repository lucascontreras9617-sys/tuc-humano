#!/usr/bin/env node
// Verifica las políticas de acceso (RLS + permisos de tabla) de la base.
//
//   npm run db:check-rls            → base real (claves de .env)
//   npm run db:check-rls -- --local → base local de `npx supabase start`
//                                     (claves de `npx supabase status`)
//
// Lo esperado (ver supabase/README.md):
//   publishable (anon): lee SOLO productos activos; no escribe products; no ve orders.
//   secret (service_role): lee y escribe todo.
//
// Seguro contra producción: las pruebas de escritura con la clave pública usan
// un id inexistente (UPDATE/DELETE no afectan filas aunque estuvieran permitidas)
// y, si un INSERT llegara a pasar, la fila se borra enseguida con la secret.
// La prueba del trigger updated_at (escribe con la secret) solo corre en local.
// Nunca imprime claves.
import 'dotenv/config';
import { execFileSync } from 'node:child_process';
import { createClient } from '@supabase/supabase-js';

const local = process.argv.includes('--local');
let url, publishable, secret;

if (local) {
  const env = Object.fromEntries(
    execFileSync('npx', ['supabase', 'status', '-o', 'env'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
      .split('\n').map((l) => l.match(/^([A-Z_]+)="?(.*?)"?$/)).filter(Boolean).map((m) => [m[1], m[2]]),
  );
  url = env.API_URL;
  publishable = env.PUBLISHABLE_KEY || env.ANON_KEY;
  secret = env.SECRET_KEY || env.SERVICE_ROLE_KEY;
} else {
  url = process.env.PUBLIC_SUPABASE_URL;
  publishable = process.env.PUBLIC_SUPABASE_ANON_KEY;
  secret = process.env.SUPABASE_SERVICE_ROLE_KEY;
}
if (!url || !publishable || !secret) {
  console.error('❌ Faltan la URL o las claves (.env, o `npx supabase start` para --local).');
  process.exit(1);
}

const opts = { auth: { persistSession: false } };
const anon = createClient(url, publishable, opts);
const admin = createClient(url, secret, opts);
const ID_INEXISTENTE = '__rls_check_no_existe__';
let fallas = 0;

function check(ok, descripcion, detalle = '') {
  console.log(`${ok ? '✅' : '❌'} ${descripcion}${detalle ? ` (${detalle})` : ''}`);
  if (!ok) fallas++;
}
const denegado = (error) => !!error && (error.code === '42501' || /permission denied|row-level security/i.test(error.message));

console.log(`Base: ${local ? 'LOCAL' : 'REAL'} (${new URL(url).host})\n`);

// --- products con la clave publishable ---
const { count: totalActivos } = await admin.from('products').select('id', { count: 'exact', head: true }).eq('active', true);
const { count: totalInactivos } = await admin.from('products').select('id', { count: 'exact', head: true }).eq('active', false);
const leidos = await anon.from('products').select('id, active');
check(!leidos.error && leidos.data.length === totalActivos, 'publishable lee los productos activos', `${leidos.data?.length ?? 0} de ${totalActivos}`);
check(!leidos.error && leidos.data.every((p) => p.active), 'publishable NO ve productos inactivos', `${totalInactivos} inactivos en la base`);

const ins = await anon.from('products').insert({ id: ID_INEXISTENTE, name: 'rls', slug: ID_INEXISTENTE, price: 1 }).select();
if (!ins.error) await admin.from('products').delete().eq('id', ID_INEXISTENTE);
check(denegado(ins.error), 'publishable NO puede insertar productos', ins.error?.code ?? 'insertó: fila borrada');

const upd = await anon.from('products').update({ price: 1 }).eq('id', ID_INEXISTENTE).select();
check(denegado(upd.error), 'publishable NO puede modificar productos', upd.error?.code ?? 'sin error');

const del = await anon.from('products').delete().eq('id', ID_INEXISTENTE).select();
check(denegado(del.error), 'publishable NO puede borrar productos', del.error?.code ?? 'sin error');

// --- orders con la clave publishable ---
const ord = await anon.from('orders').select('id').limit(1);
check(denegado(ord.error), 'publishable NO puede leer orders', ord.error?.code ?? `devolvió ${ord.data?.length} filas`);
const ordIns = await anon.from('orders').insert({ total: 1 }).select();
if (!ordIns.error && ordIns.data?.[0]) await admin.from('orders').delete().eq('id', ordIns.data[0].id);
check(denegado(ordIns.error), 'publishable NO puede crear orders', ordIns.error?.code ?? 'insertó: fila borrada');

// --- clave secret ---
const todos = await admin.from('products').select('id');
check(!todos.error && todos.data.length === totalActivos + totalInactivos, 'secret lee todos los productos', `${todos.data?.length ?? 0}`);
const ordAdmin = await admin.from('orders').select('id', { count: 'exact', head: true });
check(!ordAdmin.error, 'secret lee orders', `${ordAdmin.count ?? 0} filas`);

// --- columnas nuevas y trigger (escritura solo en local) ---
const cols = await anon.from('products').select('pack_unidades, color_variants, gallery_images, updated_at').limit(1);
check(!cols.error, 'existen las columnas del pack, colores, galería y updated_at', cols.error?.message ?? '');

if (local) {
  const antes = (await admin.from('products').select('updated_at').eq('id', 'prod-4').single()).data?.updated_at;
  await new Promise((r) => setTimeout(r, 50));
  await admin.from('products').update({ stock_unico: 50 }).eq('id', 'prod-4');
  const despues = (await admin.from('products').select('updated_at').eq('id', 'prod-4').single()).data?.updated_at;
  check(!!antes && !!despues && despues > antes, 'el trigger actualiza updated_at en cada UPDATE');

  const packIncompleto = await admin.from('products').update({ pack_unidades: 3 }).eq('id', 'prod-4').select();
  check(!!packIncompleto.error && /products_pack_completo/.test(packIncompleto.error.message), 'el CHECK rechaza un pack incompleto', packIncompleto.error?.code ?? 'lo aceptó');
}

console.log(fallas ? `\n❌ ${fallas} verificación(es) fallaron` : '\n✅ Todas las verificaciones pasaron');
process.exit(fallas ? 1 : 0);
