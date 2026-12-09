import { crudo, escapar, type Html } from '@/lib/html';
import { ICONOS, TAM_ICONO, type NombreIcono } from './iconos';

interface OpcionesIcono {
  clase?: string | undefined;
  /** Si el icono transmite algo que no dice el texto de al lado, ponle etiqueta. */
  etiqueta?: string | undefined;
}

/** SVG de un icono de Phosphor como texto. En plantillas Astro usa <Icono />. */
export function icono(nombre: NombreIcono, { clase, etiqueta }: OpcionesIcono = {}): Html {
  const accesible = etiqueta
    ? `role="img" aria-label="${escapar(etiqueta)}"`
    : 'aria-hidden="true" focusable="false"';
  const cls = clase ? ` class="${escapar(clase)}"` : '';
  return crudo(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${TAM_ICONO} ${TAM_ICONO}" width="1em" height="1em" fill="currentColor"${cls} ${accesible}>${ICONOS[nombre]}</svg>`,
  );
}
