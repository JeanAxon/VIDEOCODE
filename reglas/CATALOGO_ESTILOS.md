# Catálogo de Estilos Visuales — VIDEOCODE

> **Documento autogenerado** desde `reglas/estilos.json` por `scripts/generar_catalogo_estilos.mjs` (`npm run mapa`). No editar a mano.

El estilo de un video nuevo **lo elige el dueño** mirando muestras de su propio gancho (skill `vc-estilo`).

## Estilos disponibles

| Estilo | Id | Mejor para | Evitar en | Costo | Riesgo | Skill |
|---|---|---|---|---|---|---|
| **Laboratorio 2D** | `laboratorio_2d` | dinero, trámites, datos, apps y papeles; explicar paso a paso en un plano continuo | historias que dependen de la actuación de personas | bajo: se describe en escenas.json | bajo: es el flujo con más revisiones automáticas | `vc-laboratorio2d` |
| **Estudio 3D** | `estudio_3d` | historias con personas, emociones, lugares y vehículos, con acabado de animación | videos hechos sobre todo de cifras, tablas o pantallas | alto: se programa cada escena | medio: hay que vigilar caras, apoyos y cámara | `vc-estudio3d` |
| **3D procedural** | `3d_procedural` | mecánica, reparaciones, cómo funciona un objeto por dentro, acciones físicas | ideas abstractas o trámites | alto: se programa cada escena y casi cada objeto | alto: anatomía, manos y contacto con objetos | `video-3d-procedural-remotion` |

## Combinaciones

| Combinación | Id | ¿Se puede? | Cómo |
|---|---|---|---|
| Escena 3D con textos y gráficos 2D encima | `3d_con_rotulos_2d` | **Sí** | crearCapa2D (@libreria/capas2d.js) y el HUD sobre la escena; el 3D lleva el objeto o la persona, el 2D lleva los datos |
| Un estilo con la paleta, letra, ritmo o encuadres de otro | `acabado_prestado` | **Sí** | se toma el acabado, no las piezas ni las reglas del otro estilo |
| Estudio 3D con un objeto mecánico detallado de 3D procedural | `estudio_con_mecanica` | **Por probar: decide la muestra** | comparten Three.js, pero no materiales ni luces: hay que igualarlos en la muestra |
| Unas escenas en Laboratorio 2D y otras en 3D | `laboratorio_con_escenas_3d` | **No, todavía** | Laboratorio 2D es un solo plano continuo declarado en escenas.json; falta construir la unión en el motor |
| Laboratorio 2D con los personajes articulados de vc-personajes | `laboratorio_con_personajes` | **Sí** | construirBeatsPersonajes (@libreria/personajes2d/escenas.js) con las tomas en utileria/planos.js; los personajes no se declaran en escenas.json. Leer libreria/personajes2d/GUIA.md |

Dos estilos encajan si comparten paleta, luz, letra y nivel de detalle, y si cada uno tiene un papel claro. Lo confirma un fotograma con los dos juntos, no esta tabla.

## Retirados (solo para mantener videos anteriores)

- **Papel 2D:** usa Laboratorio 2D.
- **Editorial 2D:** usa Laboratorio 2D.

## Con código, pero sin estación propia

No se ofrecen por defecto. Si el dueño pide uno, se trata como un estilo nuevo.

- **3D toon:** `reglas/ESTILO.md`.
- **Fintech Vidrio Líquido:** `motor/temas.js + libreria/estudioFintech.js`.
- **Pixel 3D:** `libreria/pixel3d/`.

## Estilo nuevo

1. El dueño da una referencia (video o imágenes) y dice qué le gusta: color, movimiento, personajes o ritmo.
2. Si solo cambia el aspecto, es una propuesta más sobre un estilo existente, con su muestra.
3. Si es otro lenguaje visual, se hace aparte: una demo corta en `proyectos/_pruebas/`, aprobada por el dueño, antes de usarlo en un video.
4. Al aprobarlo: piezas en `libreria/` con `npm run regresion:visual`, una skill propia y su entrada en `reglas/estilos.json`.
