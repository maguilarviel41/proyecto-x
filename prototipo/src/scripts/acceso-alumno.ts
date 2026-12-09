/**
 * Aplica a la pantalla del alumno la forma de acceso que eligió la especialista en su ficha
 * (dedo, pulsador, ratón, mirada). Cambia al momento si se cambia en otra pestaña.
 */
import { alCambiar, leer } from '@/lib/demo/estado';
import { iniciarBarrido, pararBarrido } from './barrido';

const alumno = document.body.dataset['alumno'] ?? '';

function aplicar() {
  const acceso = leer().accesos[alumno] ?? 'toque';
  document.body.dataset['acceso'] = acceso;
  if (acceso === 'pulsador') iniciarBarrido();
  else pararBarrido();
}

aplicar();
alCambiar(aplicar);
