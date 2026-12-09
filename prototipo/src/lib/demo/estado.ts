/**
 * Estado de la demo en el navegador (solo cliente).
 *
 * Sustituye a un backend: guarda en localStorage lo que hacen la especialista y el alumno, y avisa
 * a la página (y a otras pestañas abiertas) cuando cambia. Así se puede enseñar la continuidad
 * con dos pestañas: en una la especialista asigna y en la otra le aparece a Lola.
 *
 * Todo pasa por aquí: las vistas no tocan localStorage. Cuando haya backend, se reescribe este
 * módulo con la misma interfaz.
 */
import type { CatalogoDemo, EstadoDemo, Lugar, Recurso } from './tipos';

const CLAVE = 'proyecto-x:demo';
const CLAVE_LUGAR = 'proyecto-x:lugar';
const EVENTO = 'demo:cambio';

interface Guardado {
  firma: string;
  estado: EstadoDemo;
}

let catalogoActual: CatalogoDemo | undefined;
let estadoActual: EstadoDemo | undefined;

export function catalogo(): CatalogoDemo {
  if (!catalogoActual) {
    const nodo = document.getElementById('catalogo-demo');
    if (!nodo?.textContent) throw new Error('Falta #catalogo-demo en la página');
    catalogoActual = JSON.parse(nodo.textContent) as CatalogoDemo;
  }
  return catalogoActual;
}

function cargar(): EstadoDemo {
  const { semilla, firma } = catalogo();
  try {
    const crudo = localStorage.getItem(CLAVE);
    if (crudo) {
      const guardado = JSON.parse(crudo) as Guardado;
      if (guardado.firma === firma) return guardado.estado;
    }
  } catch {
    // Datos corruptos o localStorage bloqueado: se vuelve a la semilla.
  }
  return structuredClone(semilla);
}

export function leer(): EstadoDemo {
  estadoActual ??= cargar();
  return estadoActual;
}

/** Aplica un cambio, lo guarda y avisa. El cambio recibe una copia que puede modificar. */
export function cambiar(receta: (borrador: EstadoDemo) => void): void {
  const borrador = structuredClone(leer());
  receta(borrador);
  estadoActual = borrador;
  try {
    const guardado: Guardado = { firma: catalogo().firma, estado: borrador };
    localStorage.setItem(CLAVE, JSON.stringify(guardado));
  } catch {
    // Sin almacenamiento (modo privado estricto): la demo funciona igual mientras no se recargue.
  }
  document.dispatchEvent(new CustomEvent(EVENTO));
}

export function reiniciar(): void {
  localStorage.removeItem(CLAVE);
  estadoActual = structuredClone(catalogo().semilla);
  document.dispatchEvent(new CustomEvent(EVENTO));
}

/** Llama a `oyente` cada vez que cambia el estado, aquí o en otra pestaña. Devuelve cómo dejar de oír. */
export function alCambiar(oyente: (estado: EstadoDemo) => void): () => void {
  const local = () => oyente(leer());
  const otraPestana = (e: StorageEvent) => {
    if (e.key !== CLAVE) return;
    estadoActual = cargar();
    oyente(estadoActual);
  };
  document.addEventListener(EVENTO, local);
  window.addEventListener('storage', otraPestana);
  return () => {
    document.removeEventListener(EVENTO, local);
    window.removeEventListener('storage', otraPestana);
  };
}

/** Busca un recurso del catálogo o de los creados por la especialista. */
export function buscarRecurso(id: string): Recurso | undefined {
  return catalogo().recursos[id] ?? leer().creados.find((r) => r.id === id);
}

export function todosLosRecursos(): Recurso[] {
  return [...Object.values(catalogo().recursos), ...leer().creados];
}

/** Dónde se simula que está el alumno (lo cambia la barra del prototipo). */
export function lugar(): Lugar {
  return sessionStorage.getItem(CLAVE_LUGAR) === 'casa' ? 'casa' : 'cole';
}

export function fijarLugar(nuevo: Lugar): void {
  sessionStorage.setItem(CLAVE_LUGAR, nuevo);
  document.dispatchEvent(new CustomEvent(EVENTO));
}

export function nuevoId(prefijo: string): string {
  return `${prefijo}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}
