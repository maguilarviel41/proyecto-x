/**
 * Plantillas HTML como texto, con escapado por defecto.
 *
 * Las vistas que cambian en el navegador (lo asignado, el progreso…) se escriben una sola vez con
 * `html` y se usan en los dos lados: Astro las pinta al compilar con el estado inicial y el
 * navegador las vuelve a pintar cuando cambia el estado. Todo lo interpolado se escapa salvo lo
 * que ya es `Html` (otra plantilla o un SVG propio).
 */
export class Html {
  constructor(readonly valor: string) {}
  toString(): string {
    return this.valor;
  }
}

const ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export function escapar(valor: unknown): string {
  return String(valor).replace(/[&<>"']/g, (c) => ESCAPES[c] ?? c);
}

function interpolar(valor: unknown): string {
  if (valor === null || valor === undefined || valor === false) return '';
  if (valor instanceof Html) return valor.valor;
  if (Array.isArray(valor)) return valor.map(interpolar).join('');
  return escapar(valor);
}

export function html(partes: TemplateStringsArray, ...valores: unknown[]): Html {
  let salida = partes[0] ?? '';
  valores.forEach((v, i) => {
    salida += interpolar(v) + (partes[i + 1] ?? '');
  });
  return new Html(salida);
}

/** Marca como seguro un texto que ya es HTML (solo para SVG y plantillas propias). */
export const crudo = (valor: string): Html => new Html(valor);
