/**
 * Modelo de datos del prototipo.
 *
 * Todo el contenido (alumnado ficticio, asignaturas, recursos, agenda y guías) vive en
 * src/content y se valida aquí al compilar. Si Blanca o Silvia editan un JSON o un Markdown y
 * falta un campo o una referencia no existe, la compilación lo dice con el archivo y el campo.
 *
 * Lo que cambia mientras se usa la demo (asignaciones, avatar, progreso…) no está aquí: está en
 * el navegador, en src/lib/demo/estado.ts, y arranca con lo que se define en estos archivos.
 */
import { defineCollection, reference } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

import { ICONOS, type NombreIcono } from '@/design/iconos';
import { EMOCIONES } from '@/design/caras';
import { OPCIONES_AVATAR } from '@/design/avatar';

const nombresIcono = Object.keys(ICONOS) as [NombreIcono, ...NombreIcono[]];
const icono = z.enum(nombresIcono);
const hora = z.string().regex(/^\d{2}:\d{2}$/, 'Formato HH:MM');
const fecha = z.iso.date();

export const PERFILES = ['motriz', 'tea'] as const;
export const ACCESOS = ['toque', 'pulsador', 'raton', 'mirada'] as const;
export const IDIOMAS = ['es', 'ca', 'en'] as const;
export const CLAVES_COLOR = ['mat', 'cas', 'med', 'val', 'ing', 'pla', 'ef', 'vor'] as const;
export const TIPOS_RECURSO = [
  'juego',
  'video',
  'experiencia',
  'historia-social',
  'secuencia',
  'ficha',
] as const;

const avatar = z.object({
  pelo: z.enum(OPCIONES_AVATAR.pelo.map((o) => o.id) as [string, ...string[]]),
  colorPelo: z.string(),
  piel: z.string(),
  ojos: z.string(),
  ropa: z.enum(OPCIONES_AVATAR.ropa.map((o) => o.id) as [string, ...string[]]),
  colorRopa: z.string(),
  complemento: z.enum(OPCIONES_AVATAR.complemento.map((o) => o.id) as [string, ...string[]]),
});

// ── Actividades jugables ─────────────────────────────────────────
// Tres tipos de momento, a propósito (ver docs/03_riesgos.md: "empezar con 2 o 3 tipos").
const opcion = z.object({
  texto: z.string(),
  cara: z.enum(EMOCIONES).optional(),
  picto: icono.optional(),
  correcta: z.boolean().default(false),
});
const pregunta = z
  .object({
    enunciado: z.string(),
    cara: z.enum(EMOCIONES).optional(),
    picto: icono.optional(),
    reloj: z
      .object({ h: z.number().int().min(0).max(23), m: z.number().int().min(0).max(59) })
      .optional(),
    opciones: z.array(opcion).min(2).max(4),
  })
  .refine((p) => p.opciones.filter((o) => o.correcta).length === 1, {
    message: 'Cada pregunta necesita exactamente una opción correcta',
  });

export const esquemaActividad = z.discriminatedUnion('tipo', [
  z.object({ tipo: z.literal('elige'), preguntas: z.array(pregunta).min(1) }),
  z.object({
    tipo: z.literal('pasos'),
    pasos: z.array(z.object({ texto: z.string(), icono: icono.optional() })).min(2),
  }),
  z.object({ tipo: z.literal('dibujo') }),
]);

// ── Colecciones ──────────────────────────────────────────────────
const asignaturas = defineCollection({
  loader: file('src/content/asignaturas.json'),
  schema: z.object({
    nombre: z.string(),
    nombreLocal: z.string(),
    idioma: z.enum(IDIOMAS),
    pregunta: z.string(),
    color: z.enum(CLAVES_COLOR),
    apartados: z.array(z.string()).min(1),
    orden: z.number(),
  }),
});

const recursos = defineCollection({
  loader: file('src/content/recursos.json'),
  schema: z.object({
    titulo: z.string(),
    descripcion: z.string(),
    origen: z.enum(['nuestro', 'comunidad']),
    autora: z.string().optional(),
    tipo: z.enum(TIPOS_RECURSO),
    asignatura: reference('asignaturas'),
    categoria: z.string(),
    perfiles: z.array(z.enum(PERFILES)).min(1),
    idioma: z.enum(IDIOMAS).default('es'),
    valoracion: z.number().min(1).max(5).optional(),
    votos: z.number().int().optional(),
    actividad: esquemaActividad.optional(),
  }),
});

const alumnado = defineCollection({
  loader: file('src/content/alumnado.json'),
  schema: z.object({
    nombre: z.string(),
    edad: z.number().int(),
    curso: z.string(),
    grupo: z.string(),
    tutora: z.string(),
    perfil: z.enum(PERFILES),
    acceso: z.enum(ACCESOS),
    avatar,
    contrasena: z.tuple([icono, icono, icono]),
    observaciones: z.string(),
    documentos: z.array(
      z.object({ titulo: z.string(), fecha, tipo: z.enum(['informe', 'plan', 'pauta']) }),
    ),
    itaca: z.object({ notas: z.string() }),
    /** Horario de clase: 5 días (L–V) × 5 franjas, con el id de la asignatura. */
    horario: z.array(z.array(reference('asignaturas')).length(5)).length(5),
    asignaciones: z.array(
      z.object({
        recurso: reference('recursos'),
        apartado: z.string(),
        enCasa: z.boolean().default(false),
      }),
    ),
    historial: z.array(
      z.object({
        recurso: reference('recursos'),
        haceDias: z.number().int().min(0),
        aciertos: z.number().int().min(0),
        total: z.number().int().min(1),
        lugar: z.enum(['cole', 'casa']),
      }),
    ),
  }),
});

const sesiones = defineCollection({
  loader: file('src/content/sesiones.json'),
  schema: z.object({
    dia: z.number().int().min(1).max(5),
    inicio: hora,
    fin: hora,
    titulo: z.string(),
    tipo: z.enum(['sesion', 'grupo', 'coordinacion', 'familia', 'preparacion']),
    alumnado: z.array(reference('alumnado')).default([]),
    asignatura: reference('asignaturas').optional(),
    lugar: z.string(),
  }),
});

const eventos = defineCollection({
  loader: file('src/content/eventos.json'),
  schema: z.object({
    fecha,
    titulo: z.string(),
    tipo: z.enum(['familia', 'coordinacion', 'evaluacion', 'centro']),
  }),
});

const guias = defineCollection({
  loader: glob({ pattern: '**/*.md', base: 'src/content/guias' }),
  schema: z.object({
    perfil: z.enum(PERFILES),
    orden: z.number(),
    titulo: z.string(),
    borrador: z.boolean().default(true),
  }),
});

export const collections = { asignaturas, recursos, alumnado, sesiones, eventos, guias };
