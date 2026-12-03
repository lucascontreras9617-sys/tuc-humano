// Tailwind 3 vía PostCSS (reemplaza a @astrojs/tailwind, que no soporta Astro 6+).
// Mismos plugins que usaba la integración: tailwindcss + autoprefixer.
// La configuración de Tailwind sigue en tailwind.config.mjs y las directivas
// @tailwind están en src/styles/global.css.
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
