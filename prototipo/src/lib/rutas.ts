/**
 * Rutas internas con la base del sitio. En local el sitio vive en "/", y en GitHub Pages en
 * "/proyecto-x/" (ver BASE_PATH en astro.config.mjs). Todo enlace interno pasa por url().
 * Vale igual en el servidor y en el navegador: Vite sustituye BASE_URL al compilar.
 */
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

/** "/especialista/" → "/proyecto-x/especialista/" (o sin cambios en local). */
export function url(ruta: string): string {
  return `${BASE}${ruta}`;
}

/** La inversa: la ruta lógica a partir de location.pathname o Astro.url.pathname. */
export function sinBase(pathname: string): string {
  return BASE && pathname.startsWith(BASE) ? pathname.slice(BASE.length) || '/' : pathname;
}
