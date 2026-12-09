/** Fechas en castellano, sin librerías: Intl ya lo hace bien. */

const LOCALE = 'es-ES';

export function fechaLarga(fecha: Date): string {
  return new Intl.DateTimeFormat(LOCALE, { weekday: 'long', day: 'numeric', month: 'long' }).format(
    fecha,
  );
}

export function mesYAno(fecha: Date): string {
  return new Intl.DateTimeFormat(LOCALE, { month: 'long', year: 'numeric' }).format(fecha);
}

/** "hoy", "ayer", "hace 3 días", o la fecha corta si es de hace más de una semana. */
export function haceCuanto(iso: string, ahora = new Date()): string {
  const fecha = new Date(iso);
  const inicio = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const dias = Math.round((inicio(ahora) - inicio(fecha)) / 86_400_000);
  if (dias <= 0) return 'hoy';
  if (dias === 1) return 'ayer';
  if (dias < 7) return `hace ${dias} días`;
  return new Intl.DateTimeFormat(LOCALE, { day: 'numeric', month: 'short' }).format(fecha);
}

/**
 * Día lectivo de referencia: 1 (lunes) a 5 (viernes). En fin de semana se enseña el lunes,
 * que es lo que la especialista quiere preparar.
 */
export function diaLectivo(fecha = new Date()): { dia: number; esHoy: boolean } {
  const d = fecha.getDay(); // 0 domingo … 6 sábado
  if (d === 0 || d === 6) return { dia: 1, esHoy: false };
  return { dia: d, esHoy: true };
}

/** Minutos desde medianoche de una hora "HH:MM". */
export function minutos(hora: string): number {
  const [h = 0, m = 0] = hora.split(':').map(Number);
  return h * 60 + m;
}

export function isoDia(fecha: Date): string {
  const m = String(fecha.getMonth() + 1).padStart(2, '0');
  const d = String(fecha.getDate()).padStart(2, '0');
  return `${fecha.getFullYear()}-${m}-${d}`;
}
