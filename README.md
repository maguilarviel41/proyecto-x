# Proyecto X (nombre provisional)

App para especialistas de educación especial (PT, AL, tutoras) y su alumnado con NEE,
con una web informativa que la presenta. Socias: Blanca, Silvia y Marc.

**Estado (2026-12-09):** fase de definición. Hay un prototipo navegable en `prototipo/` (Astro 7,
datos ficticios) para enseñar el producto y decidir sobre algo concreto.

## Estructura

| Carpeta | Qué hay |
|---|---|
| `docs/01_vision.md` | Qué queremos hacer: perfiles, app, web, comunidad de fichas, fases |
| `docs/02_preguntas_abiertas.md` | Las preguntas de las socias con respuesta, y lo que queda por decidir |
| `docs/03_riesgos.md` | Protección de datos de menores, licencia de ARASAAC y otros puntos delicados |
| `docs/04_pantallas.md` | Las pantallas de los bocetos, de la especialista y del alumno |
| `referencias/` | Material original sin tocar: docx, audio y transcripción, Canva. **Solo en local**: no se sube al repo público |
| `prototipo/` | Prototipo navegable de la app (especialista, alumno, familia). Ver su README |
| `scripts/with-node` | Ejecuta cualquier orden con el Node de `.nvmrc`, instalado dentro del repo |

Cuando se cierre el producto se añadirán `app/` y `web/`, que podrán reutilizar el sistema de
diseño de `prototipo/src/design/`.

## Ver el prototipo

Publicado en **https://maguilarviel41.github.io/proyecto-x/** (se actualiza solo con cada push a `main`).

En local:

```sh
cd prototipo
../scripts/with-node npm ci
../scripts/with-node npm run dev     # http://localhost:4321
```

## Fuentes

- `referencias/PROYECTO X.docx`: lluvia de ideas de Blanca y Silvia.
- `referencias/audios/2026-12-03_*`: audio explicativo (03/12/2026) y su transcripción.
- `referencias/canva/*.pptx`: bocetos de pantallas exportados de Canva (especialista y alumno con discapacidad motriz).
