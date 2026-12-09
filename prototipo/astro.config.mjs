// @ts-check
import { defineConfig } from 'astro/config';

// Prototipo estático: cada pantalla es un HTML; lo dinámico (asignaciones, avatar, progreso)
// vive en el navegador (src/lib/demo). Cuando haya backend, se cambia esa capa, no las pantallas.
// En GitHub Pages el sitio vive en https://<usuario>.github.io/proyecto-x/: el workflow de
// despliegue define SITE_URL y BASE_PATH. En local no hacen falta.
const site = process.env.SITE_URL;
const base = process.env.BASE_PATH || '/';

export default defineConfig({
  ...(site ? { site } : {}),
  base,
  trailingSlash: 'always',
  build: { format: 'directory' },
  // Castellano ahora. Para añadir valencià: locales: ['es', { path: 'va', codes: ['ca-valencia', 'ca'] }]
  // y traducir src/i18n. Las rutas en castellano no cambian (prefixDefaultLocale: false).
  i18n: {
    defaultLocale: 'es',
    locales: ['es'],
    routing: { prefixDefaultLocale: false },
  },
  devToolbar: { enabled: false },
  server: { host: true },
});
