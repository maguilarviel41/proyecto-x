/**
 * Construye, al compilar, el catálogo que se incrusta en las páginas (solo servidor).
 * Traduce las colecciones validadas de Astro a los tipos planos de ./tipos.ts.
 */
import { getCollection, type CollectionEntry } from 'astro:content';

import type { ConfigAvatar } from '@/design/avatar';
import type {
  Alumno,
  Asignacion,
  Asignatura,
  CatalogoDemo,
  EstadoDemo,
  Recurso,
  Registro,
} from './tipos';

const DIA_MS = 24 * 60 * 60 * 1000;

function aRecurso({ id, data }: CollectionEntry<'recursos'>): Recurso {
  return { id, ...data, asignatura: data.asignatura.id };
}

function aAsignatura({ id, data }: CollectionEntry<'asignaturas'>): Asignatura {
  const { orden: _orden, ...resto } = data;
  return { id, ...resto };
}

function aAlumno({ id, data }: CollectionEntry<'alumnado'>): Alumno {
  return {
    id,
    nombre: data.nombre,
    edad: data.edad,
    curso: data.curso,
    grupo: data.grupo,
    perfil: data.perfil,
    contrasena: data.contrasena,
  };
}

function semilla(
  alumnado: CollectionEntry<'alumnado'>[],
  recursos: Map<string, Recurso>,
  ahora: Date,
): EstadoDemo {
  const asignaciones: Asignacion[] = [];
  const registros: Registro[] = [];
  const avatares: Record<string, ConfigAvatar> = {};
  const accesos: EstadoDemo['accesos'] = {};
  const observaciones: Record<string, string> = {};

  for (const { id: alumno, data } of alumnado) {
    avatares[alumno] = data.avatar;
    accesos[alumno] = data.acceso;
    observaciones[alumno] = data.observaciones;
    observaciones[`itaca:${alumno}`] = data.itaca.notas;
    data.asignaciones.forEach((a, i) => {
      const recurso = recursos.get(a.recurso.id);
      if (!recurso) return;
      asignaciones.push({
        id: `s-${alumno}-${i}`,
        alumno,
        recurso: recurso.id,
        asignatura: recurso.asignatura,
        apartado: a.apartado,
        enCasa: a.enCasa,
        fecha: new Date(ahora.getTime() - (i + 1) * DIA_MS).toISOString(),
      });
    });
    data.historial.forEach((h, i) => {
      registros.push({
        id: `h-${alumno}-${i}`,
        alumno,
        recurso: h.recurso.id,
        fecha: new Date(ahora.getTime() - h.haceDias * DIA_MS - (i + 1) * 3_600_000).toISOString(),
        aciertos: h.aciertos,
        total: h.total,
        lugar: h.lugar,
      });
    });
  }

  return {
    asignaciones,
    registros,
    avatares,
    accesos,
    carpetas: [
      { id: 'c-lola', nombre: 'Para Lola', recursos: ['que-hora-es', 'calentamiento-adaptado'] },
      { id: 'c-emociones', nombre: 'Emociones', recursos: ['como-se-siente', 'bingo-emociones'] },
      { id: 'c-navidad', nombre: 'Navidad', recursos: [] },
    ],
    creados: [],
    valoraciones: {},
    observaciones,
  };
}

/** Huella corta y estable (FNV-1a) para saber si la semilla ha cambiado. */
function huella(texto: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < texto.length; i++) {
    h ^= texto.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(36);
}

let enCache: Promise<CatalogoDemo> | undefined;

export function obtenerCatalogo(): Promise<CatalogoDemo> {
  // En desarrollo no se guarda: así un cambio en src/content se ve al recargar.
  if (import.meta.env.DEV) enCache = undefined;
  enCache ??= (async () => {
    const [asignaturas, recursos, alumnado] = await Promise.all([
      getCollection('asignaturas'),
      getCollection('recursos'),
      getCollection('alumnado'),
    ]);
    const mapaRecursos = new Map(recursos.map((r) => [r.id, aRecurso(r)]));
    const ahora = new Date();
    const base = semilla(alumnado, mapaRecursos, ahora);
    // La firma ignora las fechas (cambian en cada compilación) para no reiniciar la demo sin motivo.
    const firma = huella(
      JSON.stringify({
        ...base,
        asignaciones: base.asignaciones.map(({ fecha: _f, ...a }) => a),
        registros: base.registros.map(({ fecha: _f, ...r }) => r),
      }),
    );
    return {
      asignaturas: Object.fromEntries(
        asignaturas.sort((a, b) => a.data.orden - b.data.orden).map((a) => [a.id, aAsignatura(a)]),
      ),
      recursos: Object.fromEntries(mapaRecursos),
      alumnado: Object.fromEntries(alumnado.map((a) => [a.id, aAlumno(a)])),
      semilla: base,
      firma,
    };
  })();
  return enCache;
}
