/** Mes de calendario (lunes primero) como HTML. Se usa en el servidor y al cambiar de mes. */
import { html, type Html } from '@/lib/html';
import { isoDia, mesYAno } from '@/lib/fechas';

export interface EventoCalendario {
  fecha: string;
  titulo: string;
  tipo: string;
}

const CABECERA = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
const CABECERA_LARGA = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];

export function mesCalendario(
  ano: number,
  mes: number,
  eventos: EventoCalendario[],
  hoy: string,
): Html {
  const primero = new Date(ano, mes, 1);
  const desfase = (primero.getDay() + 6) % 7; // lunes = 0
  const inicio = new Date(ano, mes, 1 - desfase);
  const celdas = Array.from(
    { length: 42 },
    (_, i) => new Date(inicio.getFullYear(), inicio.getMonth(), inicio.getDate() + i),
  );
  // Quita la última semana si es entera del mes siguiente.
  const visibles = celdas[35] && celdas[35].getMonth() !== mes ? celdas.slice(0, 35) : celdas;

  return html`<div class="cal">
    <p class="cal__mes" aria-live="polite">${mesYAno(primero)}</p>
    <ol class="cal__rejilla" role="list">
      ${CABECERA.map((d, i) => html`<li class="cal__dia-semana"><abbr title="${CABECERA_LARGA[i]}">${d}</abbr></li>`)}
      ${visibles.map((d) => {
        const iso = isoDia(d);
        const delDia = eventos.filter((e) => e.fecha === iso);
        const fuera = d.getMonth() !== mes;
        const finde = d.getDay() === 0 || d.getDay() === 6;
        return html`<li
          class="cal__celda${fuera ? ' cal__celda--fuera' : ''}${finde ? ' cal__celda--finde' : ''}${iso === hoy ? ' cal__celda--hoy' : ''}"
        >
          <span class="cal__numero"
            >${d.getDate()}${iso === hoy ? html`<span class="oculto-visual"> (hoy)</span>` : ''}</span
          >
          ${delDia.map((e) => html`<span class="cal__evento cal__evento--${e.tipo}">${e.titulo}</span>`)}
        </li>`;
      })}
    </ol>
  </div>`;
}
