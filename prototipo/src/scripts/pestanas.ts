/**
 * <px-pestanas>: pestañas accesibles (patrón ARIA "tabs" con activación automática).
 * Flechas izquierda/derecha, Inicio y Fin para moverse. La pestaña abierta se refleja en la URL
 * (#seguimiento), así se puede enlazar directamente a ella.
 */
class PxPestanas extends HTMLElement {
  connectedCallback() {
    const pestanas = [...this.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
    const abrir = (pestana: HTMLButtonElement, foco = false) => {
      for (const p of pestanas) {
        const activa = p === pestana;
        p.setAttribute('aria-selected', String(activa));
        p.tabIndex = activa ? 0 : -1;
        const panel = document.getElementById(p.getAttribute('aria-controls') ?? '');
        if (panel) panel.hidden = !activa;
      }
      if (foco) pestana.focus();
      const id = pestana.getAttribute('aria-controls');
      if (id) history.replaceState(null, '', `#${id.replace(/^panel-/, '')}`);
    };

    pestanas.forEach((p, i) => {
      p.addEventListener('click', () => abrir(p));
      p.addEventListener('keydown', (e) => {
        const destino = {
          ArrowRight: pestanas[(i + 1) % pestanas.length],
          ArrowLeft: pestanas[(i - 1 + pestanas.length) % pestanas.length],
          Home: pestanas[0],
          End: pestanas.at(-1),
        }[e.key];
        if (destino) {
          e.preventDefault();
          abrir(destino, true);
        }
      });
    });

    const inicial = pestanas.find(
      (p) => p.getAttribute('aria-controls') === `panel-${location.hash.slice(1)}`,
    );
    abrir(inicial ?? pestanas[0]!);
  }
}

if (!customElements.get('px-pestanas')) customElements.define('px-pestanas', PxPestanas);
