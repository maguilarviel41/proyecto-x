/**
 * Barrido para alumnado que usa un pulsador. La pantalla ilumina los elementos uno a uno y el
 * alumno pulsa cuando llega al que quiere. Los pulsadores adaptados se conectan a la tablet como
 * una tecla; aquí se simula con la barra espaciadora o Intro.
 */
const PAUSA_MS = 1600;
const SELECTOR = '.alu a[href], .alu button:not([disabled]):not([hidden])';

let temporizador: ReturnType<typeof setInterval> | undefined;
let indice = -1;
let ayuda: HTMLElement | undefined;

function candidatos(): HTMLElement[] {
  return [...document.querySelectorAll<HTMLElement>(SELECTOR)].filter((el) => {
    if (el.closest('[hidden], dialog:not([open])')) return false;
    const caja = el.getBoundingClientRect();
    return caja.width > 0 && caja.height > 0;
  });
}

function mover() {
  const lista = candidatos();
  if (!lista.length) return;
  document.querySelector('[data-barrido-foco]')?.removeAttribute('data-barrido-foco');
  indice = (indice + 1) % lista.length;
  const el = lista[indice]!;
  el.setAttribute('data-barrido-foco', '');
  el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}

function elegir(e: KeyboardEvent) {
  if (e.key !== ' ' && e.key !== 'Enter') return;
  const actual = document.querySelector<HTMLElement>('[data-barrido-foco]');
  if (!actual) return;
  e.preventDefault();
  e.stopPropagation();
  indice = -1;
  actual.removeAttribute('data-barrido-foco');
  actual.click();
}

export function iniciarBarrido(): void {
  if (temporizador) return;
  indice = -1;
  temporizador = setInterval(mover, PAUSA_MS);
  window.addEventListener('keydown', elegir, true);
  ayuda = document.createElement('p');
  ayuda.className = 'barrido-ayuda';
  ayuda.textContent = 'Modo pulsador: pulsa la barra espaciadora cuando se ilumine lo que quieres.';
  document.body.append(ayuda);
}

export function pararBarrido(): void {
  clearInterval(temporizador);
  temporizador = undefined;
  window.removeEventListener('keydown', elegir, true);
  document.querySelector('[data-barrido-foco]')?.removeAttribute('data-barrido-foco');
  ayuda?.remove();
}
