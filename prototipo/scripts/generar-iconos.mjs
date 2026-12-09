// Genera src/design/iconos.ts con los iconos de Phosphor que usa el prototipo.
// Así el paquete completo (miles de iconos) no llega nunca al navegador.
// Para añadir uno: escríbelo en ICONOS y ejecuta `npm run iconos`. Catálogo: https://phosphoricons.com
import { readFile, writeFile } from 'node:fs/promises';

const ICONOS = [
  // Navegación y estructura
  'house',
  'house-fill',
  'users-three',
  'calendar-blank',
  'calendar-dots',
  'clock',
  'books',
  'book-open-text',
  'compass',
  'sign-out',
  'list',
  'caret-down',
  'caret-left',
  'caret-right',
  'arrow-left',
  'arrow-right',
  'arrow-left-bold',
  'arrow-right-bold',
  'x',
  'x-bold',
  // Acciones
  'plus',
  'plus-bold',
  'check',
  'check-bold',
  'check-circle',
  'magnifying-glass',
  'pencil-simple',
  'trash',
  'upload-simple',
  'download-simple',
  'folder-simple',
  'folder-simple-plus',
  'folder-open',
  'star',
  'star-fill',
  'heart',
  'heart-fill',
  'eye',
  'link',
  'arrow-counter-clockwise',
  'arrow-clockwise',
  'speaker-high',
  'play-fill',
  'funnel-simple',
  'info',
  'warning',
  'lock-simple',
  'shield-check',
  'paint-brush',
  'eraser',
  'note-pencil',
  'file-text',
  'chat-dots',
  // Tipos de recurso
  'game-controller',
  'video',
  'chat-circle-text',
  'cube',
  'list-checks',
  'puzzle-piece',
  'cards',
  'paint-brush-broad',
  'person-simple-run',
  // Formas de acceso a la tablet
  'hand-tap',
  'mouse-simple',
  'radio-button',
  'eye-closed',
  // Perfiles
  'chalkboard-teacher',
  'student',
  'users',
  'house-line',
  // Pictogramas de la contraseña de imágenes
  'sun-fill',
  'cat-fill',
  'car-fill',
  'flower-fill',
  'soccer-ball-fill',
  'fish-fill',
  'moon-fill',
  'tree-fill',
  'ice-cream-fill',
  // Ilustran preguntas y pasos de las actividades
  'dog-fill',
  'bird-fill',
  'rabbit-fill',
  'wind',
  'hand-waving',
  'hand-fill',
  'arrows-vertical',
  'arrow-fat-up',
  'smiley',
  'music-notes',
  'hands-clapping',
  'fork-knife',
  'headphones',
  'drop',
  'chair',
  'flag-checkered',
  'ear',
  'eye-fill',
  'hand-pointing',
  'ice-cream',
  'basket',
];

const set = JSON.parse(
  await readFile(new URL('../node_modules/@iconify-json/ph/icons.json', import.meta.url), 'utf8'),
);
const faltan = ICONOS.filter((n) => !set.icons[n]);
if (faltan.length) {
  console.error(`No existen en Phosphor: ${faltan.join(', ')}`);
  process.exit(1);
}

const tam = set.width ?? 256;
const lineas = ICONOS.map((n) => `  '${n}': ${JSON.stringify(set.icons[n].body)},`);
const salida = `// Generado por scripts/generar-iconos.mjs a partir de @iconify-json/ph (Phosphor, licencia MIT).
// No editar a mano: añade el nombre en el script y ejecuta \`npm run iconos\`.

export const TAM_ICONO = ${tam};

export const ICONOS = {
${lineas.join('\n')}
} as const;

export type NombreIcono = keyof typeof ICONOS;
`;
await writeFile(new URL('../src/design/iconos.ts', import.meta.url), salida);
console.log(`src/design/iconos.ts: ${ICONOS.length} iconos`);
