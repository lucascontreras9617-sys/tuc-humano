#!/usr/bin/env node
// Verifica la conexión con Supabase usando las dos claves del .env:
//   - PUBLIC_SUPABASE_ANON_KEY  (publishable): lectura pública del catálogo.
//   - SUPABASE_SERVICE_ROLE_KEY (secret):      acceso de servidor.
// Solo imprime conteos de filas: nunca valores de claves ni datos de clientes.
//
// Uso: npm run db:check
import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';

const url = process.env.PUBLIC_SUPABASE_URL;
const checks = [
  { label: 'publishable', key: process.env.PUBLIC_SUPABASE_ANON_KEY, prefix: 'sb_publishable_' },
  { label: 'secret', key: process.env.SUPABASE_SERVICE_ROLE_KEY, prefix: 'sb_secret_' },
];

if (!url) {
  console.error('❌ Falta PUBLIC_SUPABASE_URL en .env');
  process.exit(1);
}

let failed = false;

for (const { label, key, prefix } of checks) {
  if (!key) {
    console.error(`❌ [${label}] falta la clave en .env`);
    failed = true;
    continue;
  }
  if (!key.startsWith(prefix)) {
    console.error(`❌ [${label}] la clave no empieza con "${prefix}" (¿es una clave heredada?)`);
    failed = true;
    continue;
  }

  const supabase = createClient(url, key, { auth: { persistSession: false } });
  const { count, error } = await supabase
    .from('products')
    .select('id', { count: 'exact', head: true });

  if (error) {
    console.error(`❌ [${label}] products: ${error.message}`);
    failed = true;
  } else {
    console.log(`✅ [${label}] products: ${count} filas`);
  }
}

process.exit(failed ? 1 : 0);
