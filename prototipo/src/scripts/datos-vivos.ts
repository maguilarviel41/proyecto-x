/**
 * <px-dato data-tipo="…" data-alumno="…">: un dato suelto que sigue al estado de la demo
 * (cuántas tareas tiene un alumno, cómo accede a la tablet…). El servidor pinta el valor inicial.
 */
import { NOMBRE_ACCESO } from '@/config';
import { alCambiar, leer } from '@/lib/demo/estado';
import type { EstadoDemo } from '@/lib/demo/tipos';

const CALCULOS: Record<string, (e: EstadoDemo, alumno: string) => string> = {
  tareas: (e, alumno) => {
    const n = e.asignaciones.filter((a) => a.alumno === alumno).length;
    return n === 1 ? '1 tarea asignada' : `${n} tareas asignadas`;
  },
  acceso: (e, alumno) => {
    const acceso = e.accesos[alumno];
    return acceso ? NOMBRE_ACCESO[acceso] : '';
  },
};

class PxDato extends HTMLElement {
  #soltar?: () => void;
  connectedCallback() {
    this.pintar();
    this.#soltar = alCambiar(() => this.pintar());
  }
  disconnectedCallback() {
    this.#soltar?.();
  }
  pintar() {
    const calculo = CALCULOS[this.dataset['tipo'] ?? ''];
    if (calculo) this.textContent = calculo(leer(), this.dataset['alumno'] ?? '');
  }
}

if (!customElements.get('px-dato')) customElements.define('px-dato', PxDato);
