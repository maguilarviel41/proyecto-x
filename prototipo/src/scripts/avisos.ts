import { icono } from '@/design/icono';
import { escapar } from '@/lib/html';

/** Mensaje breve de confirmación ("Asignado a Lola"). Lo leen también los lectores de pantalla. */
export function notificar(texto: string): void {
  const zona = document.getElementById('avisos');
  if (!zona) return;
  const p = document.createElement('p');
  p.innerHTML = `${icono('check-circle').valor}<span>${escapar(texto)}</span>`;
  zona.append(p);
  setTimeout(() => p.remove(), 3200);
}
