/** Caras de emociones y reloj analógico para las actividades. SVG propio, estilo pegatina. */
import { crudo, escapar, type Html } from '@/lib/html';

export const EMOCIONES = [
  'alegre',
  'triste',
  'enfadado',
  'sorprendido',
  'asustado',
  'tranquilo',
] as const;
export type Emocion = (typeof EMOCIONES)[number];

export const NOMBRE_EMOCION: Record<Emocion, string> = {
  alegre: 'Alegre',
  triste: 'Triste',
  enfadado: 'Enfadado',
  sorprendido: 'Sorprendido',
  asustado: 'Asustado',
  tranquilo: 'Tranquilo',
};

const TINTA = '#1e2b3a';
const trazo = `fill="none" stroke="${TINTA}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"`;

const PARTES: Record<Emocion, { fondo: string; cara: string }> = {
  alegre: {
    fondo: '#ffd66b',
    cara: `<circle cx="44" cy="52" r="6" fill="${TINTA}"/><circle cx="76" cy="52" r="6" fill="${TINTA}"/><path ${trazo} d="M38 72q22 24 44 0"/>`,
  },
  triste: {
    fondo: '#a9cdf2',
    cara: `<path ${trazo} d="M34 42l14-6M86 42l-14-6"/><circle cx="44" cy="54" r="6" fill="${TINTA}"/><circle cx="76" cy="54" r="6" fill="${TINTA}"/><path ${trazo} d="M42 86q18-16 36 0"/><path fill="#5fa8e8" stroke="${TINTA}" stroke-width="3" d="M80 62q6 10 0 14-6-4 0-14Z"/>`,
  },
  enfadado: {
    fondo: '#f7a29d',
    cara: `<path ${trazo} d="M32 38l18 10M88 38 70 48"/><circle cx="44" cy="56" r="6" fill="${TINTA}"/><circle cx="76" cy="56" r="6" fill="${TINTA}"/><path ${trazo} d="M42 84q18-12 36 0"/>`,
  },
  sorprendido: {
    fondo: '#ffe08a',
    cara: `<path ${trazo} d="M34 34q10-8 20 0M66 34q10-8 20 0"/><circle cx="44" cy="52" r="8" fill="#fff" stroke="${TINTA}" stroke-width="4"/><circle cx="76" cy="52" r="8" fill="#fff" stroke="${TINTA}" stroke-width="4"/><circle cx="44" cy="52" r="3.5" fill="${TINTA}"/><circle cx="76" cy="52" r="3.5" fill="${TINTA}"/><ellipse cx="60" cy="82" rx="9" ry="11" fill="${TINTA}"/>`,
  },
  asustado: {
    fondo: '#cdbff0',
    cara: `<path ${trazo} d="M34 40q8-8 18-4M86 40q-8-8-18-4"/><circle cx="44" cy="54" r="8" fill="#fff" stroke="${TINTA}" stroke-width="4"/><circle cx="76" cy="54" r="8" fill="#fff" stroke="${TINTA}" stroke-width="4"/><circle cx="44" cy="55" r="3" fill="${TINTA}"/><circle cx="76" cy="55" r="3" fill="${TINTA}"/><path ${trazo} d="M40 84l7-6 6 6 7-6 6 6 7-6 6 6"/>`,
  },
  tranquilo: {
    fondo: '#b8e3b0',
    cara: `<path ${trazo} d="M36 54q8 6 16 0M68 54q8 6 16 0"/><path ${trazo} d="M46 76q14 10 28 0"/>`,
  },
};

export function caraSvg(
  emocion: Emocion,
  { etiqueta }: { etiqueta?: string | undefined } = {},
): Html {
  const { fondo, cara } = PARTES[emocion];
  const accesible = etiqueta
    ? `role="img" aria-label="${escapar(etiqueta)}"`
    : 'aria-hidden="true" focusable="false"';
  return crudo(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" ${accesible}>` +
      `<circle cx="60" cy="60" r="52" fill="${fondo}" stroke="${TINTA}" stroke-width="5"/>` +
      `<g fill="#fff" opacity=".35"><ellipse cx="38" cy="30" rx="12" ry="7" transform="rotate(-30 38 30)"/></g>` +
      cara +
      `</svg>`,
  );
}

/** Reloj analógico (para "¿Qué hora es?"). */
export function relojSvg(
  h: number,
  m: number,
  { etiqueta }: { etiqueta?: string | undefined } = {},
): Html {
  const accesible = etiqueta
    ? `role="img" aria-label="${escapar(etiqueta)}"`
    : 'aria-hidden="true"';
  const anguloHora = ((h % 12) + m / 60) * 30;
  const anguloMinuto = m * 6;
  const marcas = Array.from({ length: 12 }, (_, i) => {
    const largo = i % 3 === 0 ? 10 : 5;
    return `<line x1="60" y1="14" x2="60" y2="${14 + largo}" transform="rotate(${i * 30} 60 60)"/>`;
  }).join('');
  return crudo(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" ${accesible}>` +
      `<circle cx="60" cy="60" r="52" fill="#fff" stroke="${TINTA}" stroke-width="5"/>` +
      `<g stroke="${TINTA}" stroke-width="3.5" stroke-linecap="round">${marcas}</g>` +
      `<line x1="60" y1="60" x2="60" y2="34" stroke="${TINTA}" stroke-width="7" stroke-linecap="round" transform="rotate(${anguloHora} 60 60)"/>` +
      `<line x1="60" y1="60" x2="60" y2="22" stroke="#2c66a8" stroke-width="4.5" stroke-linecap="round" transform="rotate(${anguloMinuto} 60 60)"/>` +
      `<circle cx="60" cy="60" r="5" fill="${TINTA}"/>` +
      `</svg>`,
  );
}
