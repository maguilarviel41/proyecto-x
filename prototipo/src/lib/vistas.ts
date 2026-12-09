/**
 * Vistas que dependen del estado de la demo. Se usan en los dos lados (ver src/lib/html.ts):
 * Astro las pinta con la semilla y el navegador las repinta cuando cambia el estado.
 * Sus estilos están en src/design/vistas.css (globales, porque el HTML se genera fuera de Astro).
 */
import { avatarSvg } from '@/design/avatar';
import { icono } from '@/design/icono';
import type { NombreIcono } from '@/design/iconos';
import { ilustracion, type NombreIlustracion } from '@/design/ilustraciones';
import { haceCuanto } from '@/lib/fechas';
import { html, type Html } from '@/lib/html';
import { url } from '@/lib/rutas';
import type {
  Asignacion,
  Asignatura,
  CatalogoDemo,
  EstadoDemo,
  Recurso,
  Registro,
  TipoRecurso,
} from '@/lib/demo/tipos';
import { NOMBRE_TIPO_RECURSO } from '@/config';

export const ICONO_TIPO: Record<TipoRecurso, NombreIcono> = {
  juego: 'game-controller',
  video: 'video',
  experiencia: 'cube',
  'historia-social': 'chat-circle-text',
  secuencia: 'list-checks',
  ficha: 'file-text',
};

const colorDe = (a: Asignatura | undefined) =>
  a ? `--c: var(--${a.color}); --cs: var(--${a.color}-sombra);` : '';

export function estrellas(valor: number, votos?: number): Html {
  const llenas = Math.round(valor);
  return html`<span class="estrellas"
    ><span class="oculto-visual">Valoración ${valor.toFixed(1)} de 5</span>${Array.from(
      { length: 5 },
      (_, i) => icono('star-fill', { clase: i < llenas ? '' : 'vacia' }),
    )}<span aria-hidden="true">${valor.toFixed(1)}</span>${
      votos ? html`<span class="silencio">(${votos})</span>` : ''
    }</span
  >`;
}

// ── Especialista ─────────────────────────────────────────────────

interface OpcionesTarjeta {
  /** Muestra "Quitar de la carpeta" en vez de "Guardar". */
  carpeta?: string;
}

export function tarjetaRecurso(
  r: Recurso,
  a: Asignatura | undefined,
  { carpeta }: OpcionesTarjeta = {},
): Html {
  const texto = `${r.titulo} ${r.descripcion} ${r.categoria} ${a?.nombre ?? ''}`.toLowerCase();
  return html`<article
    class="recurso"
    style="${colorDe(a)}"
    data-texto="${texto}"
    data-categoria="${r.categoria}"
    data-asignatura="${r.asignatura}"
    data-tipo="${r.tipo}"
  >
    <a
      class="recurso__portada"
      href="${url(`/especialista/recursos/vista/?recurso=${r.id}`)}"
      tabindex="-1"
      aria-hidden="true"
    >
      ${icono(ICONO_TIPO[r.tipo])}
      ${r.actividad ? html`<span class="recurso__jugable">${icono('play-fill')}</span>` : ''}
    </a>
    <div class="recurso__cuerpo">
      <div class="fila">
        <span class="chip">${a?.nombre ?? r.asignatura}</span>
        <span class="chip chip--lila">${NOMBRE_TIPO_RECURSO[r.tipo]}</span>
        ${r.origen === 'propio' ? html`<span class="chip chip--sol">Tuyo</span>` : ''}
      </div>
      <h3 class="recurso__titulo">
        <a href="${url(`/especialista/recursos/vista/?recurso=${r.id}`)}">${r.titulo}</a>
      </h3>
      <p class="recurso__desc">${r.descripcion}</p>
      ${
        r.autora || r.valoracion
          ? html`<p class="recurso__autora">
              ${r.autora ? html`<span>${r.autora}</span>` : ''}
              ${r.valoracion ? estrellas(r.valoracion, r.votos) : ''}
            </p>`
          : ''
      }
      <div class="recurso__acciones">
        <button type="button" class="btn btn--primario btn--s" data-asignar="${r.id}">
          ${icono('plus-bold')} Asignar
        </button>
        ${
          carpeta
            ? html`<button
                type="button"
                class="btn btn--s btn--fantasma"
                data-quitar-de="${carpeta}"
                data-recurso="${r.id}"
              >
                ${icono('x')} Quitar
              </button>`
            : html`<button type="button" class="btn btn--s" data-guardar="${r.id}">
                ${icono('heart')} Guardar
              </button>`
        }
      </div>
    </div>
  </article>`;
}

export function filaRegistro(reg: Registro, r: Recurso | undefined, nombreAlumno?: string): Html {
  const pct = Math.round((reg.aciertos / reg.total) * 100);
  return html`<li class="registro">
    <span class="registro__icono">${icono(r ? ICONO_TIPO[r.tipo] : 'check-circle')}</span>
    <span class="registro__texto">
      <strong>${nombreAlumno ? html`${nombreAlumno} · ` : ''}${r?.titulo ?? 'Actividad'}</strong>
      <span class="silencio">${haceCuanto(reg.fecha)}</span>
    </span>
    <span class="registro__nota" title="${reg.aciertos} de ${reg.total}">
      <span class="medidor" style="--pct: ${pct}%"><span></span></span>
      ${reg.aciertos}/${reg.total}
    </span>
    <span class="chip ${reg.lugar === 'casa' ? 'chip--sol' : 'chip--cielo'}">
      ${icono(reg.lugar === 'casa' ? 'house-line' : 'chalkboard-teacher')}
      ${reg.lugar === 'casa' ? 'En casa' : 'En el cole'}
    </span>
  </li>`;
}

export function listaRegistros(
  registros: Registro[],
  buscar: (id: string) => Recurso | undefined,
  nombres?: Record<string, string>,
  vacio = 'Todavía no hay actividad. Cuando el alumno termine una tarea, aparecerá aquí.',
): Html {
  if (!registros.length) {
    return html`<div class="vacio">
      ${icono('clock')}
      <p>${vacio}</p>
    </div>`;
  }
  const ordenados = [...registros].sort((a, b) => b.fecha.localeCompare(a.fecha));
  return html`<ul class="registros" role="list">
    ${ordenados.map((reg) => filaRegistro(reg, buscar(reg.recurso), nombres?.[reg.alumno]))}
  </ul>`;
}

/** Pestaña "Materias" de la ficha: lo asignado, agrupado por asignatura. */
export function materiasAlumno(
  alumno: string,
  estado: EstadoDemo,
  catalogo: Pick<CatalogoDemo, 'asignaturas'>,
  buscar: (id: string) => Recurso | undefined,
): Html {
  const asignaciones = estado.asignaciones.filter((a) => a.alumno === alumno);
  return html`<div class="materias">
    ${Object.values(catalogo.asignaturas).map((asig) => {
      const suyas = asignaciones.filter((a) => a.asignatura === asig.id);
      return html`<section class="materia" style="${colorDe(asig)}" aria-labelledby="m-${asig.id}">
        <header class="materia__cabecera">
          <span class="materia__dibujo">${ilustracion(asig.id as NombreIlustracion)}</span>
          <h3 id="m-${asig.id}">${asig.nombre}</h3>
          <span class="chip"
            >${suyas.length || 'Nada'}
            ${suyas.length === 1 ? 'tarea' : suyas.length ? 'tareas' : ''}</span
          >
        </header>
        ${
          suyas.length
            ? html`<ul class="materia__lista" role="list">
                ${suyas.map((s) => filaAsignacion(s, buscar(s.recurso)))}
              </ul>`
            : ''
        }
        <button
          type="button"
          class="btn btn--s btn--suave materia__anadir"
          data-asignar=""
          data-alumno="${alumno}"
          data-asignatura="${asig.id}"
        >
          ${icono('plus-bold')} Añadir a ${asig.nombre}
        </button>
      </section>`;
    })}
  </div>`;
}

function filaAsignacion(s: Asignacion, r: Recurso | undefined): Html {
  return html`<li class="asignada">
    <span class="asignada__icono">${icono(r ? ICONO_TIPO[r.tipo] : 'file-text')}</span>
    <span class="asignada__texto">
      <a href="${url(`/especialista/recursos/vista/?recurso=${s.recurso}`)}"
        >${r?.titulo ?? s.recurso}</a
      >
      <span class="fila">
        <span class="chip">${s.apartado}</span>
        ${s.enCasa ? html`<span class="chip chip--sol">${icono('house-line')} También en casa</span>` : ''}
      </span>
    </span>
    <button
      type="button"
      class="btn btn--icono btn--fantasma"
      data-quitar-asignacion="${s.id}"
      aria-label="Quitar ${r?.titulo ?? 'tarea'}"
    >
      ${icono('trash')}
    </button>
  </li>`;
}

// ── Alumno ───────────────────────────────────────────────────────

export function actividadesAlumno(
  alumno: string,
  asignatura: Asignatura,
  estado: EstadoDemo,
  buscar: (id: string) => Recurso | undefined,
): Html {
  const suyas = estado.asignaciones.filter(
    (a) => a.alumno === alumno && a.asignatura === asignatura.id,
  );
  if (!suyas.length) {
    return html`<div class="hoy-vacio">
      ${ilustracion(asignatura.id as NombreIlustracion)}
      <p>
        ${
          asignatura.idioma === 'ca'
            ? 'Hui no hi ha res ací.'
            : asignatura.idioma === 'en'
              ? 'Nothing here today.'
              : 'Hoy no hay nada aquí.'
        }
      </p>
    </div>`;
  }
  return html`<ul class="hoy" role="list">
    ${suyas.map((s) => {
      const r = buscar(s.recurso);
      const hecha = estado.registros.some(
        (reg) => reg.alumno === alumno && reg.recurso === s.recurso && reg.fecha >= s.fecha,
      );
      return html`<li>
        <a
          class="pegatina tarea"
          href="${url(`/alumno/${alumno}/actividad/?recurso=${s.recurso}&desde=${asignatura.id}`)}"
        >
          <span class="tarea__icono">${icono(r ? ICONO_TIPO[r.tipo] : 'play-fill')}</span>
          <span class="tarea__titulo">${r?.titulo ?? 'Actividad'}</span>
          <span class="tarea__apartado">${s.apartado}</span>
          ${
            hecha
              ? html`<span class="tarea__hecha"
                  >${icono('check-bold')}<span class="oculto-visual">Hecha</span></span
                >`
              : ''
          }
        </a>
      </li>`;
    })}
  </ul>`;
}

/** Avatar con su marco redondo, para cualquier sitio. */
export function avatarEnMarco(config: Parameters<typeof avatarSvg>[0], etiqueta?: string): Html {
  return html`<span class="marco-avatar">${avatarSvg(config, etiqueta ? { etiqueta } : {})}</span>`;
}

// ── Favoritos ────────────────────────────────────────────────────

/** "Mis favoritos" como un escritorio: carpetas arriba y el contenido de la abierta debajo. */
export function escritorio(
  estado: EstadoDemo,
  asignaturas: Record<string, Asignatura>,
  buscar: (id: string) => Recurso | undefined,
  abierta: string | undefined,
): Html {
  const carpeta = estado.carpetas.find((c) => c.id === abierta) ?? estado.carpetas[0];
  return html`<ul class="carpetas" role="list">
      ${estado.carpetas.map(
        (c) =>
          html`<li>
            <button
              type="button"
              class="carpeta"
              data-abrir-carpeta="${c.id}"
              aria-pressed="${c.id === carpeta?.id ? 'true' : 'false'}"
            >
              ${icono(c.id === carpeta?.id ? 'folder-open' : 'folder-simple')}
              <span class="carpeta__nombre">${c.nombre}</span>
              <span class="carpeta__n">${c.recursos.length}</span>
            </button>
          </li>`,
      )}
      <li>
        <button type="button" class="carpeta carpeta--nueva" data-nueva-carpeta>
          ${icono('folder-simple-plus')}
          <span class="carpeta__nombre">Nueva carpeta</span>
        </button>
      </li>
    </ul>
    ${
      carpeta
        ? html`<section class="abierta" aria-labelledby="carpeta-titulo">
            <div class="abierta__cabecera">
              <h2 id="carpeta-titulo">${carpeta.nombre}</h2>
              <button type="button" class="btn btn--s btn--fantasma" data-renombrar="${carpeta.id}">
                ${icono('pencil-simple')} Renombrar
              </button>
              <button
                type="button"
                class="btn btn--s btn--fantasma"
                data-borrar-carpeta="${carpeta.id}"
              >
                ${icono('trash')} Borrar carpeta
              </button>
            </div>
            ${
              carpeta.recursos.length
                ? html`<div class="recursos-rejilla">
                    ${carpeta.recursos.map((id) => {
                      const r = buscar(id);
                      return r
                        ? tarjetaRecurso(r, asignaturas[r.asignatura], { carpeta: carpeta.id })
                        : '';
                    })}
                  </div>`
                : html`<div class="vacio">
                    ${icono('heart')}
                    <p>Carpeta vacía. Pulsa «Guardar» en cualquier recurso para traerlo aquí.</p>
                  </div>`
            }
          </section>`
        : ''
    }`;
}

// ── Familia ──────────────────────────────────────────────────────

/** Lo que la especialista ha marcado "también en casa" para un alumno. */
export function paraCasa(
  alumno: string,
  estado: EstadoDemo,
  asignaturas: Record<string, Asignatura>,
  buscar: (id: string) => Recurso | undefined,
): Html {
  const lista = estado.asignaciones.filter((s) => s.alumno === alumno && s.enCasa);
  if (!lista.length) {
    return html`<div class="vacio">
      ${icono('house-line')}
      <p>Esta semana no hay nada para casa.</p>
    </div>`;
  }
  return html`<ul role="list" class="casa">
    ${lista.map((s) => {
      const r = buscar(s.recurso);
      return html`<li>
        ${icono(r ? ICONO_TIPO[r.tipo] : 'file-text')}
        <span
          ><strong>${r?.titulo ?? s.recurso}</strong
          ><span class="silencio">${asignaturas[s.asignatura]?.nombre} · ${s.apartado}</span></span
        >
      </li>`;
    })}
  </ul>`;
}
