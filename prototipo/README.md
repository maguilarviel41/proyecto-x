# Prototipo de Proyecto X

Prototipo navegable de la app, hecho a partir de los bocetos de Canva y de `docs/`. Sirve para que
Blanca y Silvia vean y toquen el producto antes de decidir nada más. Usa datos ficticios y no tiene
servidor: lo que se hace se guarda en el navegador.

## Arrancarlo

Versión publicada: **https://maguilarviel41.github.io/proyecto-x/**. Cada push a `main` pasa
`npm run verificar` y, si todo está bien, se publica solo (`.github/workflows/prototipo.yml`).

Astro 7 pide Node 22.23.4 o posterior. Si tu terminal tiene otro Node, `../scripts/with-node`
instala el de `.nvmrc` dentro del repo (`.toolchain/`) sin tocar el del sistema.

```sh
cd prototipo
../scripts/with-node npm ci          # la primera vez
../scripts/with-node npm run dev     # http://localhost:4321
```

Para abrirlo en una tablet de la misma wifi, usa la dirección «Network» que imprime `npm run dev`.

| Orden               | Qué hace                                                                   |
| ------------------- | -------------------------------------------------------------------------- |
| `npm run dev`       | Servidor de desarrollo con recarga al guardar                              |
| `npm run build`     | Compila el sitio estático en `dist/`                                       |
| `npm run verificar` | Formato, lint, tipos, compilación y tests. Debe pasar antes de cada cambio |
| `npm run test`      | Solo los tests (Playwright, sobre `dist/`)                                 |
| `npm run iconos`    | Regenera `src/design/iconos.ts` (ver «Iconos»)                             |

## Guion para enseñarlo (10 minutos)

1. **Entrada** (`/`): cuatro perfiles. La tutora sale como «por definir» a propósito.
2. **Especialista → Inicio**: la agenda del día y lo último que ha hecho el alumnado.
3. **Alumnado → Lola**: la ficha con sus pestañas. En **Materias**, «Añadir a Matemáticas» y asignar
   «Sumas en la tienda», marcando _También en casa_.
4. Pulsar **Ver como Lola** → Asignaturas → Matemáticas: la actividad ya está ahí. Jugarla.
5. Volver a la ficha → **Seguimiento**: el resultado ha llegado.
6. **Acceso** → «Con pulsador» y volver a la pantalla de Lola: los botones se iluminan uno a uno y
   se elige con la barra espaciadora. Es la pregunta clave para discapacidad motriz.
7. **Familia → Lola**: lo que hay para casa y lo que ha hecho.
8. **Recursos**: banco propio, comunidad (con estrellas y recomendados), favoritos en carpetas y
   «Crea tus recursos» (hacer una actividad «Paso a paso» y probarla).

Con dos pestañas abiertas (especialista y alumno), los cambios aparecen en la otra al momento.
Desde el botón **Prototipo** (abajo a la derecha) se simula que el alumno está en casa y se reinicia la demo.

## Cómo está hecho

**Astro 7** con salida estática y **TypeScript estricto** (`strictest`). No hay framework de interfaz:
las partes interactivas son _custom elements_ (`<px-…>`) pequeños, y el estilo es un sistema de
diseño propio en CSS, sin Tailwind ni plantillas. Las dependencias de producción son tres: Astro y
dos fuentes.

```
src/
├── content/            Datos ficticios (JSON y Markdown), validados al compilar
├── content.config.ts   El modelo de datos: colecciones y esquemas (Zod)
├── config.ts           Nombre provisional, especialista, franjas horarias, textos fijos
├── design/             Sistema de diseño
│   ├── tokens.css        Colores (de los bocetos), tipografía, espacios, formas
│   ├── base.css          Reset, base y componentes comunes (botones, tarjetas, pestañas…)
│   ├── vistas.css        Estilos de las vistas que se pintan desde TypeScript
│   ├── avatar.ts         Avatar paramétrico por capas (SVG propio)
│   ├── caras.ts          Caras de emociones y reloj de las actividades
│   ├── ilustraciones.ts  Asignaturas, botones del alumno y marca (SVG propio)
│   └── iconos.ts         Iconos de Phosphor usados (generado)
├── lib/
│   ├── demo/           Lo que hará el backend: tipos, catálogo y estado en el navegador
│   ├── vistas.ts       Plantillas que cambian con el estado (servidor y navegador)
│   └── html.ts         Plantillas HTML con escapado por defecto
├── components/         Componentes Astro (ui, especialista, alumno)
├── layouts/            Base, Especialista (menú lateral) y Alumno (pantalla completa)
├── scripts/            Comportamiento en el navegador (pestañas, barrido, reproductor…)
└── pages/              Una ruta por pantalla
tests/                  Playwright + axe
```

### Decisiones

- **El contenido está separado del código.** Alumnado, asignaturas, recursos, agenda y guías están en
  `src/content` y se validan con esquemas. Si falta un campo o un recurso apunta a una asignatura que
  no existe, la compilación dice qué archivo y qué campo. Blanca y Silvia pueden editar textos sin
  tocar código.
- **Una sola capa sabe dónde se guardan las cosas.** `src/lib/demo/estado.ts` es el único sitio que
  usa `localStorage`. Las pantallas piden y cambian datos con `leer()`, `cambiar()` y `alCambiar()`.
  Cuando haya backend se reescribe ese módulo con la misma interfaz y las pantallas no cambian.
- **Cada vista se escribe una sola vez.** Lo que depende del estado (lo asignado, el seguimiento, los
  favoritos…) son funciones de `src/lib/vistas.ts`. Astro las usa al compilar con los datos iniciales y
  el navegador las vuelve a pintar cuando algo cambia. Todo lo que se interpola se escapa.
- **La accesibilidad es un requisito del producto, no un extra.** Hay reglas `jsx-a11y` estrictas en el
  lint, axe (WCAG 2.2 AA) en cada pantalla en los tests, objetivos táctiles de 56 a 72 px en la vista
  del alumno, barrido para pulsador, enunciados que se pueden escuchar, actividades sin tiempo límite
  y movimiento reducido con el perfil TEA y con `prefers-reduced-motion`.
- **Ilustraciones propias.** Las de Canva no se pueden sacar sueltas para una web; estas son SVG hechos
  a mano en el mismo estilo (contorno de tinta y colores planos de los bocetos).
- **Preparado para valencià.** El i18n de Astro está configurado con castellano por defecto y sin
  prefijo. Para añadir valencià basta con un locale más en `astro.config.mjs` y traducir los textos;
  las rutas actuales no cambian. Las asignaturas ya se muestran en su idioma (Valencià, English).

### Dónde se cambia cada cosa

| Si quieres cambiar…                          | Edita…                                        |
| -------------------------------------------- | --------------------------------------------- |
| El nombre del proyecto                       | `MARCA` en `src/config.ts`                    |
| Colores y tipografías                        | `src/design/tokens.css`                       |
| Alumnado, asignaturas, recursos, agenda      | `src/content/*.json`                          |
| Las guías de uso                             | `src/content/guias/<perfil>/*.md`             |
| Lo que tiene asignado cada alumno al empezar | `asignaciones` en `src/content/alumnado.json` |
| Las piezas del avatar                        | `src/design/avatar.ts`                        |

### Iconos

Los iconos son de [Phosphor](https://phosphoricons.com) (licencia MIT). Para no mandar al navegador los
miles que trae el paquete, `npm run iconos` extrae solo los que están en la lista de
`scripts/generar-iconos.mjs` y los guarda en `src/design/iconos.ts`. Para añadir uno, se escribe su nombre
en esa lista y se vuelve a generar. El esquema de datos rechaza un icono que no esté en la lista.

## Lo que no es

No tiene cuentas reales ni servidor, y no está pensado para datos de alumnos reales. Antes de un piloto
hay que resolver lo de `docs/03_riesgos.md`: protección de datos de menores, licencia de pictogramas y
moderación de la comunidad.
