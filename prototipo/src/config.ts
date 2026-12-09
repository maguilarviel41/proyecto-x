/** Lo que cambia de una sola vez en todo el prototipo. */

export const MARCA = {
  /** Nombre provisional: cuando haya nombre, se cambia aquí y en ningún sitio más. */
  nombre: 'Proyecto X',
  lema: 'El trabajo de la especialista y del alumno, en el mismo sitio.',
} as const;

/** La especialista con la que se entra en la demo. */
export const ESPECIALISTA = {
  nombre: 'Blanca',
  rol: 'PT',
  rolLargo: 'Pedagogía Terapéutica',
  centro: 'CEIP de ejemplo',
} as const;

/** Franjas del horario de clase (5 al día, como en src/content/alumnado.json). */
export const FRANJAS = [
  { inicio: '09:00', fin: '10:00' },
  { inicio: '10:00', fin: '11:00' },
  { inicio: '11:30', fin: '12:30' },
  { inicio: '12:30', fin: '13:15' },
  { inicio: '13:15', fin: '14:00' },
] as const;

export const PATIO = { inicio: '11:00', fin: '11:30' } as const;

export const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'] as const;

export const NOMBRE_PERFIL = { motriz: 'Motriz', tea: 'TEA' } as const;

export const NOMBRE_ACCESO = {
  toque: 'Con el dedo',
  pulsador: 'Con pulsador (barrido)',
  raton: 'Con ratón adaptado',
  mirada: 'Con la mirada',
} as const;

export const NOMBRE_TIPO_RECURSO = {
  juego: 'Juego interactivo',
  video: 'Vídeo',
  experiencia: 'Experiencia',
  'historia-social': 'Historia social',
  secuencia: 'Secuencia',
  ficha: 'Ficha',
} as const;

/** Guías de uso por perfil (contenido en src/content/guias/<perfil>/). */
export const PERFILES_GUIA = [
  { perfil: 'motriz', texto: 'con discapacidad motriz', color: 'var(--cielo)' },
  { perfil: 'tea', texto: 'con TEA', color: 'var(--lila)' },
] as const;
