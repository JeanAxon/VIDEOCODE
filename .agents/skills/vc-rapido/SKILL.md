---
name: vc-rapido
description: Antiguo modo rápido de VIDEOCODE, solo para terminar videos ya empezados en él (el pizarrón dice «Modo: rápido»). En videos nuevos lo sustituye Flash (vc-directo en 3D, vc-auto en 2D).
---

# Modo rápido: piezas que ya existen

El estilo es libre. Lo que no se hace es **crear personajes, escenarios u objetos**: eso es el modo pesado (`vc-producir-video`). El esfuerzo va al gancho, al guion y a elegir bien cada pieza.

| | Rápido | Pesado |
|---|---|---|
| Estilo | el que elija el dueño, sin muestras | el que elija el dueño, con muestras |
| Personajes, escenarios, objetos | solo los que ya existen; se adaptan (color, texto, pose, tamaño) | también nuevos |
| Extensión | lo justo: 6 a 8 beats | libre |
| Aprobaciones del dueño | modo y estilo juntos · guion con storyboard · fotogramas | guion · estilo · storyboard · fotogramas |
| Correcciones visuales | una ronda; si no basta, se le explica al dueño | las necesarias |

## 1. Elegir (coordinador)

Crea `proyectos/<id>/`, pregunta quién hace y quién revisa `guion` e `imagenes` (skill `vc-manual`; lo manual no lleva agente) y, si las imágenes son automáticas, haz una sola pregunta doble con `AskUserQuestion`, aunque el dueño ya haya dicho «rápido» (su respuesta es la que anota el guardián):

- `Modo · <id>: ¿cómo lo producimos?` → opciones exactas `Rápido` y `Pesado`.
- `Estilo · <id>: ¿con qué estilo?` → 2 a 4 de estas opciones exactas: `Laboratorio 2D`, `Personajes 2D`, `Estudio 3D`, `3D procedural`. Recomienda uno mirando antes qué hay: `npm run piezas:inventario -- --estilo=2d` o `--estilo=3d`.

En OpenCode, Antigravity u otro programa: pregúntalo en el chat, si no lo ha dicho ya, y anota su respuesta con `npm run modo:elegir -- --proyecto=<id> --modo=<rapido|pesado> --estilo="<nombre>"`.

## 2. Repartir (coordinador)

Tres agentes limpios (`general-purpose`), con encargos de pocas líneas. El coordinador no lee escenas, scripts ni logs, y ningún agente espera controles largos.

| Agente | Estación en el encargo | Skills | Entrega |
|---|---|---|---|
| Historia (Opus) | `guion/direccion` | `vc-guion`, `voz-canal`; `vc-investigar` si hay cifras, leyes o salud | `guion.json` y `storyboard.md` a la vez |
| Voz (Sonnet) | `audio`; al final, `publicacion` | `vc-audio`; con las escenas hechas, `vc-musica` y `vc-sonidos`; al final `distribucion-multired` y `ffmpeg-postrender` | voz aprobada y efectos; después, copys y exportes |
| Escenas (Opus) | `escenas` | la del estilo elegido | todas las escenas en una tanda y fotogramas |

Orden: Historia → el dueño aprueba guion y storyboard juntos → Voz → Escenas → el dueño aprueba los fotogramas → `npm run cerrar` en segundo plano → publicación.

> Proyecto `<id>`, modo rápido. Haz la estación `<estación>` con `vc-rapido` y `<skill>`. Lee únicamente: `<rutas>`. Entrega: `<rutas>`. Solo piezas que ya existen. Devuelve máximo 10 líneas.

## 3. Historia: escribir para lo que hay

1. Mira el inventario **antes** de escribir: `npm run piezas:inventario -- --buscar=<palabra>` (usa su texto y exports; abre la imagen del video solo si el nombre/descripción no basta para decidir, nunca para copiar el estilo a ojo). Las fichas de la librería están en `libreria/piezas3d/GUIA.md`, `libreria/personajes2d/GUIA.md`, `libreria/escenarios2d/GUIA.md` y `reglas/API_LIBRERIA.md`.
2. Si una frase pide algo que no existe, **cambia la imagen o la frase**, no fabriques la pieza.
3. `storyboard.md` es una sola tabla, sin `direccion.md` ni alternativas: `| Beat | Frase | Qué se ve | Por qué explica | Piezas |`. En Laboratorio 2D, **Piezas** lleva los nombres de `escenas.json`; en lo demás, `<video>/<archivo>` o la ficha de la librería.
4. El gancho no se abarata: la pérdida o la sorpresa se ve antes de los 3 s. Los datos se verifican igual.
5. No repitas a la vez el protagonista, el lugar y el tipo de gancho del último video: reutilizar piezas no es repetir el video.

## 4. Escenas: traer, adaptar y componer

```bash
npm run piezas:reutilizar -- --proyecto=<id> --pieza=cuenta_congelada_definitivo/persona.js,cuenta_congelada_definitivo/lugares.js
```

- Copia cada pieza con todo lo que necesita a `utileria/_reuso/<video>/`. El video original no se toca. Se importan desde ahí.
- Se puede adaptar la copia, hasta un 35 % de sus líneas. En `utileria/` solo escribes composición: `planos*.js`, `montaje.js`, `animar.js`, `poses.js`, `marcas.js` y `rotulos*.js`. No escondas una pieza nueva en esos archivos ni en `beats/`.
- En 3D no mezcles personajes de videos distintos en el mismo plano: cambian la escala, los materiales y la luz. Trae persona, manos, luces y lugar del mismo video.
- Mira con `npm run fotos` todos los momentos en una orden. Una ronda de correcciones.

## 5. Controles

`npm run cerrar` revisa lo mismo que siempre (voz, ritmo, textos, contraste, estética y video final). Solo cambian tres cosas: no pide muestras ni `direccion.md`, no hay juez de piezas porque no hay piezas nuevas, y falla si encuentra una.

- Una pieza adaptada puede quedar mal en el lugar nuevo: ábrela a tamaño completo y di al dueño el peor defecto que veas.
- Si el video necesita de verdad una pieza nueva, no rodees el control: pregunta al dueño otra vez con `Modo · <id>: ...`. Al pasar a pesado se piden también las muestras y `direccion.md`.
- Al cerrar, `npm run gasto -- --proyecto=<id>` dice cuánto costó. Solo informa.
