/**
 * Filtra las tarjetas .recurso de un contenedor [data-filtrable] con los controles de
 * [data-filtros]: buscador (data-buscar), asignatura (select data-filtro="asignatura") y
 * categorías (botones data-categoria, uno o ninguno pulsado).
 */
export function activarFiltro(raiz: ParentNode = document): void {
  const filtros = raiz.querySelector<HTMLElement>('[data-filtros]');
  const zona = raiz.querySelector<HTMLElement>('[data-filtrable]');
  if (!filtros || !zona) return;
  const buscar = filtros.querySelector<HTMLInputElement>('[data-buscar]');
  const asignatura = filtros.querySelector<HTMLSelectElement>('[data-filtro="asignatura"]');
  const categorias = [...filtros.querySelectorAll<HTMLButtonElement>('[data-categoria]')];
  const contador = raiz.querySelector<HTMLElement>('[data-contador]');
  const vacio = raiz.querySelector<HTMLElement>('[data-sin-resultados]');

  const aplicar = () => {
    const texto = buscar?.value.trim().toLowerCase() ?? '';
    const asig = asignatura?.value ?? '';
    const cat =
      categorias.find((b) => b.getAttribute('aria-pressed') === 'true')?.dataset['categoria'] ?? '';
    let visibles = 0;
    zona.querySelectorAll<HTMLElement>('.recurso').forEach((tarjeta) => {
      const d = tarjeta.dataset;
      const ok =
        (!texto || (d['texto'] ?? '').includes(texto)) &&
        (!asig || d['asignatura'] === asig) &&
        (!cat || d['categoria'] === cat);
      tarjeta.hidden = !ok;
      if (ok) visibles++;
    });
    if (contador) contador.textContent = visibles === 1 ? '1 recurso' : `${visibles} recursos`;
    if (vacio) vacio.hidden = visibles > 0;
  };

  buscar?.addEventListener('input', aplicar);
  asignatura?.addEventListener('change', aplicar);
  categorias.forEach((b) =>
    b.addEventListener('click', () => {
      const pulsado = b.getAttribute('aria-pressed') === 'true';
      categorias.forEach((x) => x.setAttribute('aria-pressed', 'false'));
      b.setAttribute('aria-pressed', String(!pulsado));
      aplicar();
    }),
  );
  aplicar();
}
