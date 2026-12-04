import { defineConfig, envField } from 'astro/config';

import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://tuc-humano.com.ar',
  // Variables del catálogo (Supabase). Contexto server: solo se usan en el build,
  // nunca llegan al navegador. Acceso secret: no se incrustan en ningún archivo
  // generado; se leen del entorno al construir. validateSecrets: el build falla
  // al arrancar si faltan o no tienen el formato esperado.
  env: {
    schema: {
      SUPABASE_URL: envField.string({ context: 'server', access: 'secret', url: true }),
      SUPABASE_PUBLISHABLE_KEY: envField.string({ context: 'server', access: 'secret', startsWith: 'sb_publishable_' }),
    },
    validateSecrets: true,
  },
  integrations: [sitemap()],
  image: {
    service: { entrypoint: 'astro/assets/services/sharp' },
    remotePatterns: [{ protocol: 'https' }],
  },
  build: {
    inlineStylesheets: 'auto',
  },
  compressHTML: true,
  vite: {
    build: {
      cssCodeSplit: true,
    },
  },
  server: {
    port: 4321,
  },
});