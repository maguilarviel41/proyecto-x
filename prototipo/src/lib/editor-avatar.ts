/** Editor "¿Cómo eres?": cada opción se ve como una miniatura del propio avatar con ese cambio. */
import { avatarSvg, OPCIONES_AVATAR, type ConfigAvatar } from '@/design/avatar';
import { html, type Html } from '@/lib/html';

export const CATEGORIAS = [
  { id: 'pelo', texto: 'Pelo', campos: ['pelo', 'colorPelo'] },
  { id: 'piel', texto: 'Piel', campos: ['piel'] },
  { id: 'ojos', texto: 'Ojos', campos: ['ojos'] },
  { id: 'ropa', texto: 'Ropa', campos: ['ropa', 'colorRopa'] },
  { id: 'complemento', texto: 'Complementos', campos: ['complemento'] },
] as const;
export type Categoria = (typeof CATEGORIAS)[number]['id'];

const TITULO_CAMPO: Record<keyof ConfigAvatar, string> = {
  pelo: 'Elige tu pelo',
  colorPelo: 'El color de tu pelo',
  piel: 'Elige tu color de piel',
  ojos: 'El color de tus ojos',
  ropa: 'Elige tu ropa',
  colorRopa: 'El color de tu ropa',
  complemento: 'Elige complementos',
};

function opcionesDe(campo: keyof ConfigAvatar): { valor: string; etiqueta: string }[] {
  return OPCIONES_AVATAR[campo].map((o) => ('id' in o ? { valor: o.id, etiqueta: o.etiqueta } : o));
}

export function editorAvatar(config: ConfigAvatar, categoria: Categoria): Html {
  const cat = CATEGORIAS.find((c) => c.id === categoria) ?? CATEGORIAS[0];
  return html`<div class="editor">
    <div class="editor__vista">
      <span class="editor__grande">${avatarSvg(config, { etiqueta: 'Tu avatar' })}</span>
    </div>
    <div class="editor__controles">
      <div class="editor__categorias" role="group" aria-label="Qué quieres cambiar">
        ${CATEGORIAS.map(
          (c) =>
            html`<button
              type="button"
              class="pegatina editor__cat"
              data-categoria="${c.id}"
              aria-pressed="${c.id === cat.id ? 'true' : 'false'}"
            >
              ${c.texto}
            </button>`,
        )}
      </div>
      ${cat.campos.map((campo) => {
        const esColor =
          campo.toLowerCase().includes('color') || campo === 'piel' || campo === 'ojos';
        return html`<fieldset class="editor__grupo">
          <legend>${TITULO_CAMPO[campo]}</legend>
          <div class="editor__opciones${esColor ? ' editor__opciones--color' : ''}">
            ${opcionesDe(campo).map((o) => {
              const elegido = config[campo] === o.valor;
              const muestra =
                esColor && campo !== 'piel'
                  ? html`<span class="editor__muestra" style="--m: ${o.valor}"></span>`
                  : html`<span class="editor__mini"
                      >${avatarSvg({ ...config, [campo]: o.valor })}</span
                    >`;
              return html`<button
                type="button"
                class="editor__opcion"
                data-campo="${campo}"
                data-valor="${o.valor}"
                aria-pressed="${elegido ? 'true' : 'false'}"
              >
                ${muestra}<span class="editor__texto">${o.etiqueta}</span>
              </button>`;
            })}
          </div>
        </fieldset>`;
      })}
    </div>
  </div>`;
}
