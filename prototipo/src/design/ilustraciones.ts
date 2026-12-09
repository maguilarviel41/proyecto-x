/**
 * Ilustraciones propias (asignaturas, botones de inicio del alumno y marca), en el estilo de los
 * bocetos: formas redondas, colores planos y contorno de tinta. Son decorativas: el texto del botón
 * ya dice lo que es, así que van con aria-hidden.
 */
import { crudo, type Html } from '@/lib/html';

const T = '#1e2b3a';
const s = `stroke="${T}" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round"`;

const DIBUJOS = {
  // Matemáticas: ábaco
  mat: `<rect x="16" y="20" width="88" height="80" rx="14" fill="#fff" ${s}/><g ${s} fill="none"><path d="M26 42h68M26 60h68M26 78h68"/></g><g ${s} stroke-width="3"><g fill="#e5574f"><circle cx="36" cy="42" r="7"/><circle cx="50" cy="42" r="7"/><circle cx="64" cy="42" r="7"/></g><g fill="#ffbd3e"><circle cx="36" cy="60" r="7"/><circle cx="84" cy="60" r="7"/></g><g fill="#2c66a8"><circle cx="36" cy="78" r="7"/><circle cx="50" cy="78" r="7"/><circle cx="70" cy="78" r="7"/><circle cx="84" cy="78" r="7"/></g></g>`,
  // Castellano: libro abierto
  cas: `<path fill="#d4676b" ${s} d="M12 36v62c18-6 34-4 48 4 14-8 30-10 48-4V36"/><path fill="#fff" ${s} d="M60 34c-12-9-28-11-44-6v62c16-5 32-3 44 6Z"/><path fill="#fff" ${s} d="M60 34c12-9 28-11 44-6v62c-16-5-32-3-44 6Z"/><path fill="none" stroke="${T}" stroke-width="3.5" stroke-linecap="round" d="M26 46c8-2 16-2 24 2M26 58c8-2 16-2 24 2M26 70c8-2 16-2 24 2M70 48c8-4 16-4 24-2M70 60c8-4 16-4 24-2M70 72c8-4 16-4 24-2"/>`,
  // Conocimiento del medio: brote en maceta
  med: `<path fill="#62b562" ${s} d="M60 52C44 52 32 42 32 26c16 0 28 10 28 26Z"/><path fill="#8fd17f" ${s} d="M60 46c0-16 12-28 30-28 0 16-12 28-30 28Z"/><path fill="none" ${s} d="M60 52v18"/><path fill="#d98b3d" ${s} d="M36 80h48l-6 28H42Z"/><rect x="30" y="68" width="60" height="14" rx="5" fill="#ffca94" ${s}/>`,
  // Valencià: bocadillo
  val: `<path fill="#fff" ${s} d="M16 30a14 14 0 0 1 14-14h60a14 14 0 0 1 14 14v38a14 14 0 0 1-14 14H54L34 100V82h-4a14 14 0 0 1-14-14Z"/><text x="60" y="57" fill="${T}" font-family="Nunito Variable, Nunito, sans-serif" font-weight="900" font-size="19" text-anchor="middle">Bon dia!</text>`,
  // English: bocadillo
  ing: `<path fill="#fff" ${s} d="M104 30a14 14 0 0 0-14-14H30a14 14 0 0 0-14 14v38a14 14 0 0 0 14 14h36l20 18V82h4a14 14 0 0 0 14-14Z"/><text x="60" y="57" fill="${T}" font-family="Nunito Variable, Nunito, sans-serif" font-weight="900" font-size="21" text-anchor="middle">Hello!</text>`,
  // Plástica: paleta
  pla: `<path fill="#fff4dc" ${s} d="M60 14C32 14 12 34 12 60s20 46 44 46c10 0 12-8 9-14-3-7 1-13 10-13h14c16 0 23-9 23-22 0-24-22-43-52-43Z"/><g ${s} stroke-width="3"><circle cx="36" cy="46" r="8" fill="#e5574f"/><circle cx="58" cy="32" r="8" fill="#ffbd3e"/><circle cx="82" cy="38" r="8" fill="#2c66a8"/><circle cx="36" cy="72" r="8" fill="#62b562"/></g><circle cx="74" cy="68" r="7" fill="#fff" ${s} stroke-width="3"/>`,
  // Educación física: pelota
  ef: `<circle cx="60" cy="60" r="44" fill="#fff" ${s}/><path fill="#43a596" ${s} d="M60 16c-14 12-20 28-18 44 18 2 36-4 50-16-6-16-18-26-32-28Z"/><path fill="none" ${s} d="M42 60c-6 14-2 28 8 38M42 60c-10-2-18-6-22-14M92 44c7 12 8 26 2 40"/>`,
  // Valores: corazón
  vor: `<path fill="#e5578a" ${s} d="M60 100C30 80 14 64 14 44c0-14 10-25 24-25 9 0 17 5 22 13 5-8 13-13 22-13 14 0 24 11 24 25 0 20-16 36-46 56Z"/><ellipse cx="36" cy="40" rx="8" ry="5" fill="#fff" opacity=".55" transform="rotate(-40 36 40)"/>`,
  // Inicio del alumno: horario (despertador)
  horario: `<g fill="#ffbd3e" ${s}><circle cx="30" cy="30" r="13"/><circle cx="90" cy="30" r="13"/></g><path fill="none" ${s} d="M38 98 30 108M82 98l8 10"/><circle cx="60" cy="64" r="38" fill="#fff" ${s}/><path fill="none" ${s} d="M60 64V42M60 64l14 10"/><circle cx="60" cy="64" r="4" fill="${T}"/>`,
  // Inicio del alumno: agenda (libreta con lápiz)
  agenda: `<rect x="22" y="14" width="70" height="92" rx="12" fill="#f8ead6" ${s}/><path fill="#8fc0cf" ${s} d="M34 14h-0a12 12 0 0 0-12 12v68a12 12 0 0 0 12 12h6V14Z"/><g fill="#e98aa0" ${s} stroke-width="3"><rect x="16" y="32" width="22" height="9" rx="4.5"/><rect x="16" y="56" width="22" height="9" rx="4.5"/><rect x="16" y="80" width="22" height="9" rx="4.5"/></g><path fill="#8fc0cf" ${s} d="m88 36 12 6-26 50-12 6 1-13Z"/><path fill="#e98aa0" ${s} d="m88 36 3-6c2-4 6-5 10-3s5 6 3 10l-3 6Z"/>`,
  // Inicio del alumno: asignaturas (mochila)
  asignaturas: `<path fill="none" ${s} d="M46 30v-8a14 14 0 0 1 28 0v8"/><rect x="22" y="28" width="76" height="80" rx="20" fill="#e5574f" ${s}/><path fill="#f6948d" ${s} d="M36 70h48v20a8 8 0 0 1-8 8H44a8 8 0 0 1-8-8Z"/><path fill="none" ${s} d="M36 80h48M22 54h76"/><circle cx="60" cy="54" r="5" fill="#ffbd3e" ${s} stroke-width="3"/>`,
  // Marca provisional: una X de dos piezas que se encuentran (especialista y alumno)
  marca: `<rect x="6" y="46" width="108" height="28" rx="14" fill="#add6f8" ${s} transform="rotate(45 60 60)"/><rect x="6" y="46" width="108" height="28" rx="14" fill="#ffbd3e" ${s} transform="rotate(-45 60 60)"/><circle cx="60" cy="60" r="7" fill="#fff" ${s} stroke-width="3.5"/>`,
} as const;

export type NombreIlustracion = keyof typeof DIBUJOS;

export function ilustracion(nombre: NombreIlustracion, clase?: string): Html {
  const cls = clase ? ` class="${clase}"` : '';
  return crudo(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"${cls} aria-hidden="true" focusable="false">${DIBUJOS[nombre]}</svg>`,
  );
}
