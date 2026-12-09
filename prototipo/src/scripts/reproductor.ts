/**
 * <px-reproductor>: juega una actividad (elige, pasos o dibujo) a pantalla completa.
 *
 * Atributos: data-alumno (quién juega; sin él no se registra nada), data-recurso (si no, se lee
 * ?recurso= de la URL), data-volver (adónde vuelve), data-vista-previa (la especialista probando).
 *
 * Reglas de accesibilidad que no se negocian: sin tiempo límite, sin castigo al fallar (solo cuenta
 * el acierto a la primera), botones enormes, enunciado que se puede escuchar, y el idioma de la
 * asignatura también en los botones.
 */
import { avatarSvg } from '@/design/avatar';
import { caraSvg, relojSvg } from '@/design/caras';
import { icono } from '@/design/icono';
import { buscarRecurso, cambiar, catalogo, leer, lugar, nuevoId } from '@/lib/demo/estado';
import type { Actividad, Idioma, Pregunta, Recurso } from '@/lib/demo/tipos';
import { html, type Html } from '@/lib/html';
import { url } from '@/lib/rutas';

const TEXTOS = {
  es: {
    escuchar: 'Escuchar',
    siguiente: '¡Siguiente!',
    hecho: '¡Hecho!',
    atras: 'Atrás',
    bien: '¡Muy bien!',
    casi: 'Casi. ¡Prueba otra vez!',
    terminado: '¡Terminado!',
    volver: 'Volver',
    paso: (n: number, t: number) => `Paso ${n} de ${t}`,
    pregunta: (n: number, t: number) => `Pregunta ${n} de ${t}`,
    final: (nombre: string) => (nombre ? `¡Muy bien, ${nombre}!` : '¡Muy bien!'),
    aciertos: (a: number, t: number) => `Has acertado ${a} de ${t} a la primera.`,
    borrar: 'Borrar',
    colores: 'Colores',
    trazo: 'Grosor',
  },
  ca: {
    escuchar: 'Escoltar',
    siguiente: 'Següent!',
    hecho: 'Fet!',
    atras: 'Arrere',
    bien: 'Molt bé!',
    casi: 'Quasi. Torna-ho a provar!',
    terminado: 'Acabat!',
    volver: 'Tornar',
    paso: (n: number, t: number) => `Pas ${n} de ${t}`,
    pregunta: (n: number, t: number) => `Pregunta ${n} de ${t}`,
    final: (nombre: string) => (nombre ? `Molt bé, ${nombre}!` : 'Molt bé!'),
    aciertos: (a: number, t: number) => `Has encertat ${a} de ${t} a la primera.`,
    borrar: 'Esborrar',
    colores: 'Colors',
    trazo: 'Gruix',
  },
  en: {
    escuchar: 'Listen',
    siguiente: 'Next!',
    hecho: 'Done!',
    atras: 'Back',
    bien: 'Well done!',
    casi: 'Almost. Try again!',
    terminado: 'Finished!',
    volver: 'Back',
    paso: (n: number, t: number) => `Step ${n} of ${t}`,
    pregunta: (n: number, t: number) => `Question ${n} of ${t}`,
    final: (nombre: string) => (nombre ? `Well done, ${nombre}!` : 'Well done!'),
    aciertos: (a: number, t: number) => `You got ${a} of ${t} right first time.`,
    borrar: 'Clear',
    colores: 'Colours',
    trazo: 'Size',
  },
} satisfies Record<Idioma, unknown>;

const VOZ: Record<Idioma, string> = { es: 'es-ES', ca: 'ca-ES', en: 'en-GB' };
const COLORES = ['#1e2b3a', '#e5574f', '#2c66a8', '#62b562', '#ffbd3e', '#9b7fd1'];

function hablar(texto: string, idioma: Idioma) {
  if (!('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const frase = new SpeechSynthesisUtterance(texto);
  frase.lang = VOZ[idioma];
  frase.rate = 0.9;
  speechSynthesis.speak(frase);
}

function figura(p: Pregunta, idioma: Idioma): Html {
  if (p.cara) return html`<div class="rep__figura">${caraSvg(p.cara)}</div>`;
  if (p.reloj) {
    const etiqueta = idioma === 'en' ? 'Clock' : idioma === 'ca' ? 'Rellotge' : 'Reloj';
    return html`<div class="rep__figura">${relojSvg(p.reloj.h, p.reloj.m, { etiqueta })}</div>`;
  }
  if (p.picto) return html`<div class="rep__figura rep__figura--picto">${icono(p.picto)}</div>`;
  return html``;
}

class PxReproductor extends HTMLElement {
  #recurso: Recurso | undefined;
  #paso = 0;
  #aciertos = 0;
  #falloEnEsta = false;
  #lienzo?: { ctx: CanvasRenderingContext2D; color: string; grosor: number };

  get #t() {
    return TEXTOS[this.#recurso?.idioma ?? 'es'];
  }
  get #alumno(): string {
    return this.dataset['alumno'] ?? '';
  }
  get #vistaPrevia(): boolean {
    return this.dataset['vistaPrevia'] !== undefined;
  }

  connectedCallback() {
    const parametros = new URLSearchParams(location.search);
    const id = this.dataset['recurso'] || parametros.get('recurso') || '';
    // ?desde=mat: al terminar, vuelve a esa asignatura y no a la lista.
    const desde = parametros.get('desde');
    if (desde && /^[a-z]+$/.test(desde) && this.dataset['volver']?.endsWith('/asignaturas/')) {
      this.dataset['volver'] += `${desde}/`;
    }
    this.#recurso = buscarRecurso(id);
    this.addEventListener('click', (e) => this.#alPulsar(e));
    this.#pintar();
  }

  #pintar() {
    const r = this.#recurso;
    if (!r) {
      this.innerHTML = html`<div class="rep__aviso">
        <p>No encuentro esta actividad.</p>
        ${this.#botonVolver()}
      </div>`.valor;
      return;
    }
    const act = r.actividad;
    const total =
      act?.tipo === 'elige' ? act.preguntas.length : act?.tipo === 'pasos' ? act.pasos.length : 1;
    const terminado = this.#paso >= total;
    this.setAttribute('lang', r.idioma === 'ca' ? 'ca' : r.idioma);
    this.innerHTML = html`<div class="rep">
      <header class="rep__barra">
        ${this.#botonVolver(true)}
        <h1 class="rep__titulo">${r.titulo}</h1>
        ${act && total > 1 && !terminado ? this.#progreso(total) : html`<span></span>`}
      </header>
      <div class="rep__escena">
        ${
          !act
            ? this.#sinActividad(r)
            : terminado
              ? this.#final(act)
              : act.tipo === 'elige'
                ? this.#pregunta(act.preguntas[this.#paso]!, total)
                : act.tipo === 'pasos'
                  ? this.#pasoVista(act.pasos[this.#paso]!, total)
                  : this.#dibujo()
        }
      </div>
    </div>`.valor;
    if (act?.tipo === 'dibujo' && !terminado) this.#prepararLienzo();
    this.querySelector<HTMLElement>('[data-foco]')?.focus();
  }

  #botonVolver(compacto = false): Html {
    const href = this.dataset['volver'] ?? url('/');
    return compacto
      ? html`<a class="rep__volver" href="${href}" aria-label="${this.#t.volver}"
          >${icono('arrow-left-bold')}</a
        >`
      : html`<a class="pegatina rep__boton" href="${href}" style="--c: var(--cielo)"
          >${icono('arrow-left-bold')} ${this.#t.volver}</a
        >`;
  }

  #progreso(total: number): Html {
    return html`<ol
      class="rep__progreso"
      role="list"
      aria-label="${this.#t.pregunta(this.#paso + 1, total)}"
    >
      ${Array.from({ length: total }, (_, i) => html`<li class="${i < this.#paso ? 'hecho' : i === this.#paso ? 'ahora' : ''}"></li>`)}
    </ol>`;
  }

  #pregunta(p: Pregunta, total: number): Html {
    const idioma = this.#recurso?.idioma ?? 'es';
    const conImagen = p.opciones.some((o) => o.cara || o.picto);
    return html`<div class="rep__pregunta">
      <p class="oculto-visual">${this.#t.pregunta(this.#paso + 1, total)}</p>
      <div class="rep__enunciado">
        <p data-foco tabindex="-1">${p.enunciado}</p>
        <button type="button" class="rep__oir" data-oir aria-label="${this.#t.escuchar}">
          ${icono('speaker-high')}
        </button>
      </div>
      ${figura(p, idioma)}
      <div
        class="rep__opciones${conImagen ? ' rep__opciones--imagen' : ''}"
        role="group"
        aria-label="${p.enunciado}"
      >
        ${p.opciones.map(
          (o, i) =>
            html`<button type="button" class="pegatina opcion" data-opcion="${i}">
              ${o.cara ? html`<span class="opcion__imagen">${caraSvg(o.cara)}</span>` : ''}
              ${o.picto ? html`<span class="opcion__imagen opcion__imagen--picto">${icono(o.picto)}</span>` : ''}
              <span>${o.texto}</span>
            </button>`,
        )}
      </div>
      <p class="rep__respuesta" aria-live="assertive" data-respuesta></p>
      <button
        type="button"
        class="pegatina rep__boton rep__siguiente"
        data-siguiente
        hidden
        style="--c: #7fd69a"
      >
        ${this.#t.siguiente} ${icono('arrow-right-bold')}
      </button>
    </div>`;
  }

  #pasoVista(paso: { texto: string; icono?: string | undefined }, total: number): Html {
    return html`<div class="rep__paso">
      <p class="rep__numero">${this.#t.paso(this.#paso + 1, total)}</p>
      ${paso.icono ? html`<span class="rep__paso-icono">${icono(paso.icono as Parameters<typeof icono>[0])}</span>` : ''}
      <div class="rep__enunciado">
        <p data-foco tabindex="-1">${paso.texto}</p>
        <button type="button" class="rep__oir" data-oir aria-label="${this.#t.escuchar}">
          ${icono('speaker-high')}
        </button>
      </div>
      <div class="rep__acciones">
        ${
          this.#paso > 0
            ? html`<button
                type="button"
                class="pegatina rep__boton"
                data-atras
                style="--c: var(--blanco)"
              >
                ${icono('arrow-left-bold')} ${this.#t.atras}
              </button>`
            : ''
        }
        <button type="button" class="pegatina rep__boton" data-hecho style="--c: #7fd69a">
          ${icono('check-bold')} ${this.#t.hecho}
        </button>
      </div>
    </div>`;
  }

  #dibujo(): Html {
    return html`<div class="rep__dibujo">
      <canvas class="rep__lienzo" aria-label="Lienzo para dibujar" role="img"></canvas>
      <div class="rep__herramientas">
        <div class="rep__colores" role="radiogroup" aria-label="${this.#t.colores}">
          ${COLORES.map(
            (c, i) =>
              html`<button
                type="button"
                class="rep__color"
                role="radio"
                aria-checked="${i === 0 ? 'true' : 'false'}"
                aria-label="${c}"
                data-color="${c}"
                style="--c: ${c}"
              ></button>`,
          )}
        </div>
        <div class="rep__colores" role="radiogroup" aria-label="${this.#t.trazo}">
          ${[8, 22].map(
            (g, i) =>
              html`<button
                type="button"
                class="rep__grosor"
                role="radio"
                aria-checked="${i === 0 ? 'true' : 'false'}"
                aria-label="${g}"
                data-grosor="${g}"
              >
                <span style="--g: ${g / 2}px"></span>
              </button>`,
          )}
        </div>
        <button type="button" class="pegatina rep__boton" data-borrar style="--c: var(--blanco)">
          ${icono('eraser')} ${this.#t.borrar}
        </button>
        <button type="button" class="pegatina rep__boton" data-hecho style="--c: #7fd69a">
          ${icono('check-bold')} ${this.#t.terminado}
        </button>
      </div>
    </div>`;
  }

  #final(act: Actividad): Html {
    const total = act.tipo === 'elige' ? act.preguntas.length : 1;
    const nombre = catalogo().alumnado[this.#alumno]?.nombre ?? '';
    const avatar = leer().avatares[this.#alumno];
    const estrellas =
      act.tipo === 'elige' ? Math.max(1, Math.round((this.#aciertos / total) * 3)) : 3;
    return html`<div class="rep__final">
      ${avatar ? html`<span class="rep__final-avatar">${avatarSvg(avatar)}</span>` : ''}
      <h2 data-foco tabindex="-1">${this.#t.final(nombre)}</h2>
      <p class="rep__estrellas" aria-hidden="true">
        ${Array.from({ length: 3 }, (_, i) => icono('star-fill', { clase: i < estrellas ? 'llena' : '' }))}
      </p>
      ${act.tipo === 'elige' ? html`<p class="rep__resumen">${this.#t.aciertos(this.#aciertos, total)}</p>` : ''}
      ${
        this.#vistaPrevia
          ? html`<p class="aviso">
              ${icono('info')}<span
                >Vista previa: en la tablet del alumno, este resultado le llega a la especialista en
                «Seguimiento».</span
              >
            </p>`
          : ''
      }
      ${this.#botonVolver()}
    </div>`;
  }

  #sinActividad(r: Recurso): Html {
    return html`<div class="rep__aviso">
      <span class="rep__paso-icono"
        >${icono(r.tipo === 'video' ? 'video' : r.tipo === 'ficha' ? 'file-text' : 'cube')}</span
      >
      <p><strong>Este recurso aún no se puede probar en el prototipo.</strong></p>
      <p>${r.descripcion}</p>
      ${this.#botonVolver()}
    </div>`;
  }

  #alPulsar(e: Event) {
    const boton = (e.target as Element).closest<HTMLElement>('button');
    const act = this.#recurso?.actividad;
    if (!boton || !act) return;
    const d = boton.dataset;

    if (d['oir'] !== undefined) {
      const texto = this.querySelector('[data-foco]')?.textContent ?? '';
      hablar(texto, this.#recurso?.idioma ?? 'es');
    } else if (d['opcion'] !== undefined && act.tipo === 'elige') {
      this.#responder(boton, act.preguntas[this.#paso]!, Number(d['opcion']));
    } else if (d['siguiente'] !== undefined || d['hecho'] !== undefined) {
      this.#paso++;
      const total =
        act.tipo === 'elige' ? act.preguntas.length : act.tipo === 'pasos' ? act.pasos.length : 1;
      if (this.#paso >= total) {
        if (act.tipo === 'dibujo') this.#paso = 1;
        this.#registrar(act);
      }
      this.#pintar();
    } else if (d['atras'] !== undefined) {
      this.#paso = Math.max(0, this.#paso - 1);
      this.#pintar();
    } else if (d['color'] && this.#lienzo) {
      this.#lienzo.color = d['color'];
      this.#marcar(boton);
    } else if (d['grosor'] && this.#lienzo) {
      this.#lienzo.grosor = Number(d['grosor']);
      this.#marcar(boton);
    } else if (d['borrar'] !== undefined && this.#lienzo) {
      const { ctx } = this.#lienzo;
      ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    }
  }

  #responder(boton: HTMLElement, p: Pregunta, i: number) {
    const respuesta = this.querySelector<HTMLElement>('[data-respuesta]');
    if (p.opciones[i]?.correcta) {
      if (!this.#falloEnEsta) this.#aciertos++;
      this.#falloEnEsta = false;
      boton.classList.add('opcion--bien');
      this.querySelectorAll<HTMLButtonElement>('[data-opcion]').forEach((b) => (b.disabled = true));
      if (respuesta) respuesta.textContent = this.#t.bien;
      const siguiente = this.querySelector<HTMLButtonElement>('[data-siguiente]');
      if (siguiente) {
        siguiente.hidden = false;
        siguiente.focus();
      }
    } else {
      this.#falloEnEsta = true;
      boton.classList.add('opcion--mal');
      (boton as HTMLButtonElement).disabled = true;
      if (respuesta) respuesta.textContent = this.#t.casi;
    }
  }

  #marcar(boton: HTMLElement) {
    boton.parentElement
      ?.querySelectorAll('[role="radio"]')
      .forEach((b) => b.setAttribute('aria-checked', 'false'));
    boton.setAttribute('aria-checked', 'true');
  }

  #registrar(act: Actividad) {
    if (this.#vistaPrevia || !this.#alumno || !this.#recurso) return;
    const total =
      act.tipo === 'elige' ? act.preguntas.length : act.tipo === 'pasos' ? act.pasos.length : 1;
    const aciertos = act.tipo === 'elige' ? this.#aciertos : total;
    const recurso = this.#recurso.id;
    cambiar((e) => {
      e.registros.push({
        id: nuevoId('r'),
        alumno: this.#alumno,
        recurso,
        fecha: new Date().toISOString(),
        aciertos,
        total,
        lugar: lugar(),
      });
    });
  }

  #prepararLienzo() {
    const canvas = this.querySelector<HTMLCanvasElement>('canvas');
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const escala = window.devicePixelRatio || 1;
    const caja = canvas.getBoundingClientRect();
    canvas.width = caja.width * escala;
    canvas.height = caja.height * escala;
    ctx.scale(escala, escala);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    this.#lienzo = { ctx, color: COLORES[0]!, grosor: 8 };
    let dibujando = false;
    const punto = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top] as const;
    };
    canvas.addEventListener('pointerdown', (e) => {
      if (!this.#lienzo) return;
      dibujando = true;
      canvas.setPointerCapture(e.pointerId);
      const [x, y] = punto(e);
      ctx.strokeStyle = this.#lienzo.color;
      ctx.lineWidth = this.#lienzo.grosor;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 0.1, y + 0.1);
      ctx.stroke();
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!dibujando) return;
      const [x, y] = punto(e);
      ctx.lineTo(x, y);
      ctx.stroke();
    });
    const parar = () => (dibujando = false);
    canvas.addEventListener('pointerup', parar);
    canvas.addEventListener('pointercancel', parar);
  }
}

if (!customElements.get('px-reproductor')) customElements.define('px-reproductor', PxReproductor);
