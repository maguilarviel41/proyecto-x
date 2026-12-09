/**
 * Tipos de los datos que maneja la demo en el navegador.
 *
 * Son la frontera con un backend futuro: lo que hoy se guarda en localStorage mañana será una
 * tabla. Por eso son JSON plano, sin fechas como objetos ni referencias circulares.
 */
import type { ConfigAvatar } from '@/design/avatar';
import type { Emocion } from '@/design/caras';
import type { NombreIcono } from '@/design/iconos';
import type { ACCESOS, CLAVES_COLOR, IDIOMAS, PERFILES, TIPOS_RECURSO } from '@/content.config';

export type Perfil = (typeof PERFILES)[number];
export type Acceso = (typeof ACCESOS)[number];
export type Idioma = (typeof IDIOMAS)[number];
export type ClaveColor = (typeof CLAVES_COLOR)[number];
export type TipoRecurso = (typeof TIPOS_RECURSO)[number];
export type Lugar = 'cole' | 'casa';

export interface Opcion {
  texto: string;
  cara?: Emocion | undefined;
  picto?: NombreIcono | undefined;
  correcta: boolean;
}

export interface Pregunta {
  enunciado: string;
  cara?: Emocion | undefined;
  picto?: NombreIcono | undefined;
  reloj?: { h: number; m: number } | undefined;
  opciones: Opcion[];
}

export type Actividad =
  | { tipo: 'elige'; preguntas: Pregunta[] }
  | { tipo: 'pasos'; pasos: { texto: string; icono?: NombreIcono | undefined }[] }
  | { tipo: 'dibujo' };

export interface Asignatura {
  id: string;
  nombre: string;
  nombreLocal: string;
  idioma: Idioma;
  pregunta: string;
  color: ClaveColor;
  apartados: string[];
}

export interface Recurso {
  id: string;
  titulo: string;
  descripcion: string;
  /** "propio" = creado por la especialista en "Crea tus recursos" (vive solo en el navegador). */
  origen: 'nuestro' | 'comunidad' | 'propio';
  autora?: string | undefined;
  tipo: TipoRecurso;
  asignatura: string;
  categoria: string;
  perfiles: Perfil[];
  idioma: Idioma;
  valoracion?: number | undefined;
  votos?: number | undefined;
  actividad?: Actividad | undefined;
  /** Solo en los propios: si se ha subido a la comunidad. */
  compartido?: boolean | undefined;
}

export interface Alumno {
  id: string;
  nombre: string;
  edad: number;
  curso: string;
  grupo: string;
  perfil: Perfil;
  contrasena: [NombreIcono, NombreIcono, NombreIcono];
}

export interface Asignacion {
  id: string;
  alumno: string;
  recurso: string;
  asignatura: string;
  apartado: string;
  enCasa: boolean;
  /** ISO 8601 */
  fecha: string;
}

export interface Registro {
  id: string;
  alumno: string;
  recurso: string;
  fecha: string;
  aciertos: number;
  total: number;
  lugar: Lugar;
}

export interface Carpeta {
  id: string;
  nombre: string;
  recursos: string[];
}

export interface EstadoDemo {
  asignaciones: Asignacion[];
  registros: Registro[];
  avatares: Record<string, ConfigAvatar>;
  accesos: Record<string, Acceso>;
  carpetas: Carpeta[];
  creados: Recurso[];
  /** Valoraciones que ha dado la especialista a recursos de la comunidad (1–5). */
  valoraciones: Record<string, number>;
  observaciones: Record<string, string>;
}

/** Lo que se incrusta en cada página para que el navegador pueda pintar sin pedir nada. */
export interface CatalogoDemo {
  asignaturas: Record<string, Asignatura>;
  recursos: Record<string, Recurso>;
  alumnado: Record<string, Alumno>;
  semilla: EstadoDemo;
  /** Huella de la semilla: si cambia el contenido base, la demo arranca de cero. */
  firma: string;
}
