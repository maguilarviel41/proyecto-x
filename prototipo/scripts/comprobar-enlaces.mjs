// Comprueba que ningún enlace interno de dist/ se salta la base del sitio (BASE_PATH).
// Un href="/especialista/" funciona en local pero da 404 en GitHub Pages (/proyecto-x/...).
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

const base = process.env.BASE_PATH || '/';
if (base === '/') {
  console.log('BASE_PATH no definido: nada que comprobar.');
  process.exit(0);
}

async function* html(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const ruta = join(dir, e.name);
    if (e.isDirectory()) yield* html(ruta);
    else if (e.name.endsWith('.html')) yield ruta;
  }
}

const malos = [];
for await (const archivo of html('dist')) {
  const texto = await readFile(archivo, 'utf8');
  for (const [, valor] of texto.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
    if (!valor.startsWith(base) && !valor.startsWith('//')) malos.push(`${archivo}: ${valor}`);
  }
}
if (malos.length) {
  console.error(`Enlaces sin la base ${base}:\n${malos.join('\n')}`);
  process.exit(1);
}
console.log(`Todos los enlaces internos empiezan por ${base}`);
