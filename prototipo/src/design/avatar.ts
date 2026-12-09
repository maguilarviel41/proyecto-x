/**
 * Avatar del alumnado, dibujado por capas en SVG (estilo plano de los bocetos: cara grande,
 * mofletes y ojos de punto). Cada alumno lo crea en "Crea tu avatar"; aquí están las piezas.
 * Funciona igual en el servidor y en el navegador.
 */
import { crudo, escapar, type Html } from '@/lib/html';

export interface ConfigAvatar {
  pelo: string;
  colorPelo: string;
  piel: string;
  ojos: string;
  ropa: string;
  colorRopa: string;
  complemento: string;
}

interface Opcion {
  id: string;
  etiqueta: string;
}
interface OpcionColor {
  valor: string;
  etiqueta: string;
}

export const OPCIONES_AVATAR = {
  pelo: [
    { id: 'corto', etiqueta: 'Corto' },
    { id: 'melena', etiqueta: 'Melena' },
    { id: 'coletas', etiqueta: 'Coletas' },
    { id: 'rizos', etiqueta: 'Rizos' },
    { id: 'rapado', etiqueta: 'Muy corto' },
  ],
  colorPelo: [
    { valor: '#4a2511', etiqueta: 'Castaño' },
    { valor: '#1f1a17', etiqueta: 'Negro' },
    { valor: '#8b5a2b', etiqueta: 'Castaño claro' },
    { valor: '#e2b04a', etiqueta: 'Rubio' },
    { valor: '#c3561f', etiqueta: 'Pelirrojo' },
  ],
  piel: [
    { valor: '#fde0c5', etiqueta: 'Muy clara' },
    { valor: '#f6c9a0', etiqueta: 'Clara' },
    { valor: '#e2a676', etiqueta: 'Media' },
    { valor: '#b97c53', etiqueta: 'Morena' },
    { valor: '#7f4f33', etiqueta: 'Oscura' },
  ],
  ojos: [
    { valor: '#4a2a14', etiqueta: 'Marrones' },
    { valor: '#1f1a17', etiqueta: 'Negros' },
    { valor: '#2f6fb5', etiqueta: 'Azules' },
    { valor: '#3f8a4a', etiqueta: 'Verdes' },
  ],
  ropa: [
    { id: 'camiseta', etiqueta: 'Camiseta' },
    { id: 'cuello', etiqueta: 'Con cuello' },
    { id: 'sudadera', etiqueta: 'Sudadera' },
  ],
  colorRopa: [
    { valor: '#9b7fd1', etiqueta: 'Lila' },
    { valor: '#f28fb0', etiqueta: 'Rosa' },
    { valor: '#5fa8e8', etiqueta: 'Azul' },
    { valor: '#62b562', etiqueta: 'Verde' },
    { valor: '#ffbd3e', etiqueta: 'Amarillo' },
    { valor: '#e5574f', etiqueta: 'Rojo' },
  ],
  complemento: [
    { id: 'ninguno', etiqueta: 'Nada' },
    { id: 'gafas', etiqueta: 'Gafas' },
    { id: 'lazo', etiqueta: 'Lazo' },
    { id: 'gorra', etiqueta: 'Gorra' },
    { id: 'auriculares', etiqueta: 'Cascos' },
  ],
} satisfies Record<keyof ConfigAvatar, Opcion[] | OpcionColor[]>;

/** Oscurece un color #rrggbb (para sombras y pliegues). */
export function oscurecer(hex: string, factor = 0.18): string {
  const n = Number.parseInt(hex.replace('#', ''), 16);
  const canal = (desplazamiento: number) =>
    Math.round(((n >> desplazamiento) & 255) * (1 - factor))
      .toString(16)
      .padStart(2, '0');
  return `#${canal(16)}${canal(8)}${canal(0)}`;
}

function peloDetras(c: ConfigAvatar): string {
  const f = c.colorPelo;
  switch (c.pelo) {
    case 'melena':
      return `<path fill="${f}" d="M44 92C40 50 66 30 100 30s60 22 56 66c2 24 4 44 12 52-18 10-38 2-40-8H72c-2 10-22 18-40 8 8-8 12-28 12-56Z"/>`;
    case 'coletas':
      return `<g fill="${f}"><circle cx="40" cy="118" r="17"/><circle cx="33" cy="146" r="13"/><circle cx="160" cy="118" r="17"/><circle cx="167" cy="146" r="13"/></g><g fill="#f4a7a3"><circle cx="44" cy="133" r="5"/><circle cx="156" cy="133" r="5"/></g>`;
    case 'rizos':
      return `<g fill="${f}"><circle cx="50" cy="104" r="15"/><circle cx="150" cy="104" r="15"/><circle cx="46" cy="80" r="16"/><circle cx="154" cy="80" r="16"/></g>`;
    default:
      return '';
  }
}

function peloDelante(c: ConfigAvatar): string {
  const f = c.colorPelo;
  switch (c.pelo) {
    case 'corto':
      return `<path fill="${f}" d="M50 88c-3-36 20-54 50-54 32 0 53 18 50 54-6-12-16-20-28-24 2 6 0 10-4 12-10-12-36-14-52-8-8 4-12 10-16 20Z"/>`;
    case 'melena':
      return `<path fill="${f}" d="M50 90c0-36 24-52 50-52 28 0 50 16 50 52-4-8-10-16-18-18v6c-14-8-50-10-64-2v-4c-8 4-14 10-18 18Z"/>`;
    case 'coletas':
      return `<path fill="${f}" d="M48 94c-4-42 24-60 56-60 30 0 52 22 48 58-6-18-24-34-40-36-12 14-36 26-64 38Z"/>`;
    case 'rizos': {
      const puntos = [
        [56, 66],
        [66, 50],
        [82, 40],
        [100, 36],
        [118, 40],
        [134, 50],
        [144, 66],
        [76, 56],
        [100, 50],
        [124, 56],
      ];
      return `<g fill="${f}">${puntos.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="15"/>`).join('')}</g>`;
    }
    case 'rapado':
      return `<path fill="${f}" d="M52 80c2-30 24-42 48-42s46 12 48 42c-16-12-80-12-96 0Z"/>`;
    default:
      return '';
  }
}

function ropa(c: ConfigAvatar): string {
  const base = `<path fill="${c.colorRopa}" d="M30 200c0-34 26-56 70-56s70 22 70 56Z"/>`;
  const pliegue = `<path fill="none" stroke="${oscurecer(c.colorRopa, 0.25)}" stroke-width="2.5" stroke-linecap="round" d="M68 178l-3 22M132 178l3 22"/>`;
  switch (c.ropa) {
    case 'cuello':
      return `${base}${pliegue}<g fill="#fff"><ellipse cx="90" cy="152" rx="13" ry="8" transform="rotate(18 90 152)"/><ellipse cx="110" cy="152" rx="13" ry="8" transform="rotate(-18 110 152)"/></g><g fill="#fff"><circle cx="100" cy="170" r="3"/><circle cx="100" cy="182" r="3"/></g>`;
    case 'sudadera':
      return `${base}<path fill="none" stroke="${oscurecer(c.colorRopa, 0.22)}" stroke-width="12" stroke-linecap="round" d="M72 150c16 16 40 16 56 0"/><path fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" d="M92 160l-2 20M108 160l2 20"/>`;
    default:
      return `${base}${pliegue}`;
  }
}

function complemento(c: ConfigAvatar): string {
  switch (c.complemento) {
    case 'gafas':
      return `<g fill="rgb(255 255 255 / .2)" stroke="#1e2b3a" stroke-width="3.5"><circle cx="81" cy="96" r="13"/><circle cx="119" cy="96" r="13"/></g><path fill="none" stroke="#1e2b3a" stroke-width="3.5" stroke-linecap="round" d="M94 95q6-5 12 0M68 93l-16-3M132 93l16-3"/>`;
    case 'lazo':
      return `<g fill="#e5578a"><path d="M138 50 118 36l2 26Z"/><path d="m138 50 20-14-2 26Z"/></g><circle cx="138" cy="50" r="6" fill="#c23c6d"/>`;
    case 'gorra':
      return `<path fill="#2c66a8" d="M50 74c2-30 24-44 50-44s48 14 50 44Z"/><path fill="#1d4a7e" d="M98 72c22-8 52-8 74 4-20 8-50 8-74 2Z"/><circle cx="100" cy="32" r="5" fill="#1d4a7e"/>`;
    case 'auriculares':
      return `<path fill="none" stroke="#394c60" stroke-width="9" stroke-linecap="round" d="M46 94C44 30 156 30 154 94"/><g fill="#ffbd3e" stroke="#1e2b3a" stroke-width="3"><rect x="34" y="80" width="20" height="34" rx="9"/><rect x="146" y="80" width="20" height="34" rx="9"/></g>`;
    default:
      return '';
  }
}

interface OpcionesDibujo {
  /** Texto alternativo. Sin él, el avatar es decorativo (aria-hidden). */
  etiqueta?: string | undefined;
  clase?: string | undefined;
}

export function avatarSvg(c: ConfigAvatar, { etiqueta, clase }: OpcionesDibujo = {}): Html {
  const piel = c.piel;
  const accesible = etiqueta
    ? `role="img" aria-label="${escapar(etiqueta)}"`
    : 'aria-hidden="true" focusable="false"';
  const cls = clase ? ` class="${escapar(clase)}"` : '';
  return crudo(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"${cls} ${accesible}>` +
      peloDetras(c) +
      ropa(c) +
      `<path fill="${piel}" d="M86 118h28v30q-14 14-28 0Z"/>` +
      `<path fill="${oscurecer(piel, 0.12)}" d="M86 130q14 8 28 0v-8H86Z"/>` +
      `<g fill="${piel}"><circle cx="52" cy="98" r="11"/><circle cx="148" cy="98" r="11"/></g>` +
      `<ellipse cx="100" cy="90" rx="50" ry="48" fill="${piel}"/>` +
      `<g fill="#f4a7a3" opacity=".6"><circle cx="72" cy="110" r="9"/><circle cx="128" cy="110" r="9"/></g>` +
      `<g fill="${c.ojos}"><circle cx="81" cy="96" r="6.5"/><circle cx="119" cy="96" r="6.5"/></g>` +
      `<g fill="#fff"><circle cx="83.5" cy="93.5" r="2"/><circle cx="121.5" cy="93.5" r="2"/></g>` +
      `<path fill="none" stroke="#5a2a1a" stroke-width="3.5" stroke-linecap="round" d="M88 112q12 12 24 0"/>` +
      peloDelante(c) +
      complemento(c) +
      `</svg>`,
  );
}
