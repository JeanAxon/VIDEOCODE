---
name: vc-producir-video
description: Modo Pesado de VIDEOCODE, calidad primero. Orquestador de videos completos en 5 estaciones independientes (guion → audio → estilo visual → render/QA → publicación) más una 6ª de aprendizaje post-publicación. Úsala cuando el dueño elija Pesado, cuando el modo Automático lo elija, o para seguir un video sin otro modo. Si pide un video sin decir el modo, decide primero con «Modos de producción» de AGENTS.md.
---

# Orquestador de Producción — VIDEOCODE

> **Primero, quién hace y quién revisa cada paso** (skill `vc-manual`), salvo lo que ya haya dicho en el chat: eso se anota sin preguntar. Pregunta juntos `Paso · <id> · guion: ...`, `Revisión · <id> · guion: ...` y lo mismo con `imagenes`, opciones `Manual` y `Automático`; los demás pasos, al llegar a ellos. Lo que elija en manual no se reparte a ningún agente; lo que revise él espera su visto bueno (`npm run revisar`).
>
> **Esto es el modo Pesado:** anótalo con `npm run modo:elegir -- --proyecto=<id> --modo=pesado`. Lo nuevo que dibujes debe quedar reutilizable: al terminar, súmalo a la biblioteca con `npm run directo -- --proyecto=<id> --paso=guardar` si es 3D.

VIDEOCODE es una fábrica determinista (`motor/`, `libreria/`, `scripts/`) operada por **5 estaciones independientes**. Nunca mezcles reglas de distintas estaciones en la misma tarea: activa **solo la skill de la estación actual** y pasa el artefacto de salida a la siguiente.

## Línea de ensamblaje (5 estaciones)

| # | Estación | Skill a cargar | Entrada | Salida (compuerta) |
|---|---|---|---|---|
| 0 | **Investigación** *(recomendada si hay leyes, finanzas, ciencia o cifras)* | `vc-investigar` | Tema o premisa | `proyectos/<id>/investigacion.md` (hechos verificados + alcance + URLs) |
| 1 | **Guion** | `vc-guion` (+ `voz-canal`) | Tema + `investigacion.md` (si existe) | `proyectos/<id>/guion.json` con `pre:vuelo` en verde |
| 1b | **Estilo** | `vc-estilo` | `guion.json` | El dueño elige entre muestras de su propio gancho |
| 2 | **Audio** | `vc-audio` | `guion.json` | `salida/<id>/audio_tiempos.json` + `qa_guion_audio.json` en verde (`estado_general === "aprobado"`) |
| 3 | **Visual** *(primero `vc-direccion`, luego la del estilo elegido)* | `vc-laboratorio2d` · `vc-estudio3d` · `video-3d-procedural-remotion`: solo la que eligió el dueño, nunca una por defecto | `guion.json` + `audio_tiempos.json` | **Styleframes aprobados por el usuario** → escenas/beats terminados |
| 4 | **Render y QA** | `vc-render-qa` | Proyecto visual completo | `qa_resultados.json` sin fallos (alertas permitidas, siempre indicadas) + `mezcla_pro.wav` (escucha humana) + `salida/<id>/<id>.mp4` |
| 5 | **Publicación** | `distribucion-multired` + `ffmpeg-postrender` | `<id>.mp4` + `proyecto.json` | `proyectos/<id>/publicacion.md` + `salida/<id>/exportes/` |
| 6 | **Aprendizaje** *(cierre de bucle, no bloquea la siguiente producción)* | `vc-aprender` | Capturas en `proyectos/<id>/rendimiento/` (y CSV si hay) | `RENDIMIENTO.md`, una sola pasada para todos los videos → realimenta la Estación 1 |

## Una sesión limpia por estación (obligatorio en un video completo)

Cada paso de un chat vuelve a leer todo lo anterior. En `cajero_no_entrego_dinero` una sola conversación llegó a unos 300.000 tokens de contexto, y más de la mitad de la relectura ocurrió **después** de aprobar los styleframes. Por eso el agente principal solo **coordina** y cada estación la hace un subagente nuevo.

**Es una obligación, no un consejo.** `scripts/guardian_reparto.mjs` bloquea al coordinador si escribe el archivo de una estación y a un agente si hace dos estaciones; `npm run cerrar` no renderiza sin el reparto cumplido ni sin estilo elegido.

**Si no se puede repartir**, no busques otra vía: detente y pide permiso al dueño **antes** de hacer el trabajo, por estación. En Claude Code, con `AskUserQuestion`, opciones `Permitir` y `No, repártelo`, y la pregunta con esta forma:

> Reparto · mi_video · guion: qué lo impide, qué intentaste y qué costaría en tokens o calidad

- Estaciones: `guion`, `estilo`, `direccion`, `audio`, `escenas`, `publicacion`. Una pregunta por estación.
- Vale: la herramienta de agentes no existe o falló dos veces (di el error), o la estación depende de algo que solo está en esta conversación.
- No vale: "es más rápido", "es poca cosa" o "ya tengo el contexto".
- Si dice que no, reparte. Si dice que sí, el permiso vale solo para esa estación.
- En OpenCode, Antigravity u otro programa: explícale lo mismo en el chat y espera su respuesta. Solo si acepta, anótalo con `npm run reparto:permitir -- --proyecto=<id> --estacion=<estación> --motivo="..."`.

Estado del reparto: `npm run reparto -- --proyecto=<id>`.

**Con qué herramienta** (usa la que exista en tu programa; el dueño ya autorizó estos subagentes):

| Programa | Herramienta |
|---|---|
| Claude Code | `Agent` con `subagent_type: "general-purpose"` (nunca `"fork"`: copia toda la conversación) |
| Antigravity | `invoke_subagent` con `TypeName: "self"` |
| OpenCode | `subagent` con `agent: "general"` (trabaja en segundo plano; su resultado llega solo) |
| Otro, o sin subagentes | Termina la estación, dile al dueño que abra un chat nuevo y dale el encargo ya escrito |

**Reparto y modelo por estación:**

| Subagente | Modelo sugerido | Skill | Lee SOLO | Entrega | Después |
|---|---|---|---|---|---|
| A. Investigación y guion | **Opus / Pro** *(creativo)* | `vc-investigar`, `vc-guion`, `voz-canal` | `PIZARRON.md`, `APRENDIZAJES.md`, tema | `investigacion.md`, `guion.json` | el dueño aprueba el guion |
| B0. Estilo | **Opus / Pro** *(visual)* | `vc-estilo` | `PIZARRON.md`, `guion.json` (beat 1), `reglas/CATALOGO_ESTILOS.md` | `estilo.json`, `salida/<id>/muestras/comparacion.png` | el dueño elige mirando las muestras |
| B. Dirección | **Opus / Pro** *(creativo)* | `vc-direccion` | `PIZARRON.md`, `guion.json`, `investigacion.md`, estilo elegido | `direccion.md`, `storyboard.md` | el dueño aprueba el storyboard |
| C. Audio *(en paralelo a B0/B)* | **Sonnet / Flash** *(mecánico)* | `vc-audio` | `PIZARRON.md`, `guion.json` | `audio_tiempos.json`, `qa_guion_audio.json` | — |
| D. Escenas y crítica *(tandas ≤ 4–5 beats)* | **Opus / Pro** *(visual)* | solo la del estilo elegido | `PIZARRON.md`, `FICHA_ESCENAS.md`, tramo de `storyboard.md` y `direccion.md`, último `ver_beats.png` | `escenas.json` o `beats/` de su tanda, `FICHA_ESCENAS.md`, `ver_beats.png` | el dueño aprueba styleframes |
| D-sfx. Diseño de sonido | **Opus / Pro** *(creativo)* | `vc-musica` y luego `vc-sonidos` | `PIZARRON.md`, `sonidos.json`, `guion.json`, notas de `borrador_guion.md` | `musica.json` primero; luego `sonidos.json` + `sfx` en `guion.json` (`efectos:cubrir`) | — |
| — Cierre | **Coordinador** *(0 subagentes)* | ninguna | `PIZARRON.md` | `npm run cerrar` (render incremental en Colab) | en segundo plano |
| E. Publicación | **Sonnet / Flash** *(mecánico)* | `distribucion-multired` + `ffmpeg-postrender` | `PIZARRON.md`, `guion.json`, `proyecto.json` | `publicacion.md` + `salida/<id>/exportes/` | — |

## Pizarrón automático para continuar proyectos inconclusos (0 tokens)

Todo proyecto activo mantiene `proyectos/<id>/PIZARRON.md` actualizado automáticamente por los guardianes y `npm run cerrar` (o manualmente con `npm run pizarron -- --proyecto=<id>` y `npm run pizarron -- --inconclusos`).

- **Al abrir o retomar un proyecto en cualquier modelo**, lee **únicamente `proyectos/<id>/PIZARRON.md`** (~45 líneas): muestra qué estaciones están en verde, los fallos exactos pendientes, las últimas 3 decisiones del dueño y la receta **`Lee SOLO`** del siguiente paso.
- **Cero archivos basura:** ningún agente ni subagente lee `AVANCE.md` entero, `qa_resultados.json` entero, respaldos (`.snapshots/`, `piezas_previas/`, `_ver_beats_tmp/`), ni beats ya aprobados que no va a editar.

**Acceso:** un guardián solo deja abrir a cada subagente lo de su estación y lo que tú le nombres. Escribe siempre la ruta completa de lo que necesite de otro video o de la librería. Si te pide un archivo con un buen motivo, contéstale con su ruta y podrá abrirlo; si no hace falta, dale tú el dato. Un encargo para arreglar scripts o librería empieza por «Tarea de sistema:» o «Tarea de librería:», y nunca se usa para saltarse esto en un video.

**Encargo de cada subagente** (corto; todo lo demás está en disco):

> Proyecto `<id>`. Haz solo la estación `<nombre>` con la skill `<skill>`. Lee únicamente: `<rutas>`. Entrega: `<rutas>`. Decisiones del dueño: `<las que apliquen, con sus palabras>`. Devuelve máximo 10 líneas: qué decidiste y por qué, rutas creadas, compuertas y dudas. Para mirar tu trabajo usa solo `npm run fotos` (AGENTS.md, regla 7), con todos los momentos en una orden; no escribas scripts de capturas. No esperes controles largos: di cuáles faltan. No pegues archivos ni logs.

**Si hay una referencia** (el dueño mandó un enlace o dijo «como este»), el encargo de B0, B y D incluye siempre su ruta en "Lee únicamente" y esta línea: *"Abre tú mismo de 6 a 10 fotogramas de `referencias/<nombre>/video.mp4` a tamaño completo antes de empezar; no te fíes de mi descripción"*. Describirla con palabras no vale.

**Juez de piezas** (videos 3D o con referencia, antes de enseñar cada tanda): un agente **nuevo**, distinto de D, con este encargo y nada más: *"Haz lo que dice `salida/<id>/piezas/encargo_juez.md`"*. No le cuentes de qué trata el video. Lo que rechace lo corrige D.

**Reglas del coordinador:**

1. No lee scripts, logs, skills de estación ni `escenas.json`. Si necesita un dato, lo pide en el informe del subagente.
2. Solo él habla con el dueño. Las decisiones del dueño se escriben en `proyectos/<id>/AVANCE.md`, para que la estación siguiente las tenga.
3. **Las escenas (D) van en tandas de 4 a 5 beats, un subagente nuevo por tanda.** Un agente que hace todo el video relee su propio historial cientos de veces. La primera tanda crea la utilería común; cada una termina actualizando `proyectos/<id>/FICHA_ESCENAS.md` (máximo 60 líneas: utilería disponible y cómo se llama, reglas de luz y cámara, continuidad, qué probó y no funcionó). La siguiente lee la ficha, sus filas del storyboard y la dirección, y **mira la última imagen `ver_beats`** para conservar el estilo; no lee los beats ajenos salvo el inmediato anterior. La última tanda revisa la continuidad del conjunto.
4. **Ningún subagente espera controles largos** (`ritmo`, `cerrar`, render; `fotos` no lo es): entrega y termina. Tú corres `npm run cerrar -- --proyecto=<id> --solo-previo` en segundo plano y, si algo falla, abres un agente nuevo solo con la lista de fallos y las rutas afectadas.
5. **No se relee lo que no cambió.** El guardián de lecturas avisa una vez; si el agente perdió ese contexto o lo necesita, repite la orden y pasa. Nunca se trabaja de memoria por ahorrar: ante la duda, se lee.
6. Si el dueño pide cambios creativos, continúa el mismo subagente de esa estación si sigue disponible; si no, abre uno nuevo con el cambio y las rutas.
7. **Chat mínimo.** Cada paso del coordinador vuelve a leer todo el chat (en `tres_cocos` costó 9 de 29 USD). Por eso:
   - Al dueño solo le llega lo que tiene que ver y aprobar: el archivo o el texto, como mucho 3 líneas (qué es, el peor defecto, qué falta) y la pregunta. Los detalles, solo si los pide o si algo falló.
   - Nada de mensajes de «sigue en marcha» ni resúmenes de lo que hizo cada agente. Los avisos automáticos se contestan en una línea.
   - Se le enseña una vez cada cosa: texto, voz, muestra, `ver_beats.png` y MP4. Las hojas de cada tanda no se le mandan ni las abre el coordinador; las juzga quien dibuja, y el coordinador mira solo `ver_beats.png` y el MP4.
   - Las preguntas de quién hace, quién revisa, modo y estilo van al principio, lo más juntas que permita el guardián. Con una sola opción no se pregunta.
   - Un video, un chat. Para una corrección grande o el video siguiente, chat nuevo que empieza por el pizarrón del proyecto.
8. Lo creativo/visual (A, B0, B, D y Juez de piezas) usa el modelo más capaz (`Opus / Pro`) con razonamiento **medio o bajo**: la calidad sale de reutilizar piezas y de mirar los pares, no de pensar más. Las tareas mecánicas (C Audio/TTS, conexión de efectos `efectos:cubrir` y E Publicación) usan un modelo ágil (`Sonnet / Flash`, `model: "sonnet"` en Claude Code). El ahorro sale de **leer solo lo justo (`PIZARRON.md` → `Lee SOLO`), cortar subagentes antes de ~45 llamadas** y no releer, **no** de pensar menos el storyboard.
9. **Al enseñar un avance** pon primero el peor defecto que ves, y con referencia enseña los pares `salida/<id>/piezas/par_*.png`. "Riqueza 100" o "todo en verde" no describe cómo se ve.
10. **Si el dueño pide cambiar de enfoque a mitad** (plano secuencia, otro estilo, otra cámara), antes de aceptar dile qué se pierde y qué hay que rehacer. Después, 3 fotogramas de prueba con el enfoque nuevo; solo si los aprueba se rehace el resto. Nunca respondas "100 % compatible" sin haberlos dibujado.
11. **Ajustes:** mientras el video está en producción los hace el agente de su estación. Con el video ya cerrado (`cierre.json` en `terminado`), un ajuste pequeño se resuelve directo.
12. **Pre-calentamiento de Colab (Estación 1):** mientras el dueño revisa o aprueba el guion, el coordinador puede lanzar `npm run colab:calentar` (`scripts/calentar_colab.mjs`) en segundo plano para dejar listos Node, Chromium, controladores y Whisper fuera de la ruta crítica (ahorra 2–3 min de arranque en frío).
13. **Tandas de escenas en paralelo (D2, D3, D4):** en proyectos con archivos `beats/beat_XX.js` separados (Estudio 3D / 3D procedural / híbrido), tras cerrar la Tanda 1 (utilería común + `FICHA_ESCENAS.md` + styleframes aprobados por el dueño), el coordinador puede lanzar las tandas siguientes (`D2`, `D3`, `D4`) **en paralelo** con subagentes limpios: cada subagente edita **únicamente** sus `beats/beat_XX.js` y utilería privada por beat (`utileria/prop_bXX.js`), sin tocar `proyecto.js`, `FICHA_ESCENAS.md` ni utilería compartida; al terminar, una pasada breve integra los imports en `proyecto.js` y revisa continuidad (`scripts/guardian_reparto.mjs` ya soporta escrituras concurrentes con candado). En `escenas/2` (un único `escenas.json`), las tandas siguen secuenciales para evitar colisiones.

## Cierre mecánico: `npm run cerrar`

```bash
npm run cerrar -- --proyecto=<id> --solo-previo   # antes de mostrar styleframes
npm run cerrar -- --proyecto=<id>                 # con los styleframes aprobados: render, revisión y mezcla
```

- Al terminar muestra el **gasto real por estación** (`salida/<id>/gasto_real.json`, o `npm run gasto -- --proyecto=<id>`). Es solo un informe: no hay tope y no se recorta calidad por él.
- Lánzalo **en segundo plano** y no consultes cómo va: avisa al terminar. Consultar cuesta releer toda la conversación.
- Imprime una línea por paso. Si se detiene, lee solo lo que imprimió; el log de `salida/<id>/cierre/` se abre únicamente si no basta.
- No decide nada creativo: no toca escenas, efectos, guion ni umbrales. Si falla algo visual, lo corrige el subagente D.
- Al repetirlo salta lo que no cambió. Reintenta solo los cortes de red y la falta de GPU.

## Reglas de compuerta entre estaciones

> Qué exige cada compuerta visual: `reglas/COMPUERTAS.md`. Ponla en `Lee únicamente` de quien dibuja y de quien revisa.

1. **Compuerta 1 (antes de animar, 0 tokens visuales):** no abras la Estación 3 hasta que la Estación 2 tenga `salida/<id>/qa_guion_audio.json` con `resumen.estado_general === "aprobado"`.
2. **Compuerta de Styleframes (obligatoria con el usuario):** al iniciar la Estación 3, genera y muestra primero los **frames iniciales** de las escenas para aprobación estética/anatómica antes de animar fases o renderizar.
3. **Un estilo base por proyecto, elegido por el dueño** (`npm run reparto` lo muestra): en la Estación 3 carga únicamente su skill. Las combinaciones posibles están en `reglas/CATALOGO_ESTILOS.md`.
4. **Trabajo por tandas:** en Estación 3/4, valida y aprueba la tanda exacta que diga `estado_plan` (5 o 6 beats, `ver:beats`), nunca reescribas el proyecto entero.
5. **Cierre con datos:** `npm run cerrar` ya mide el gasto real y ejecuta `aprendizajes`. Tras publicar, la Estación 6 (`vc-aprender`, Día 2 y Día 7) convierte el rendimiento real en el Paso 0 del siguiente `vc-guion`; sin ella cada vídeo vuelve a adivinar el gancho.
6. **5 estaciones producen, la 6ª aprende:** no abras un proyecto nuevo sin leer `RENDIMIENTO.md` y registrar su predicción (`npm run lazo -- --predecir`), y no cambies `limites_duros.json` por un solo resultado (patrón con n ≥ 3 y decisión registrada en `APRENDIZAJES.md`).

## Atajos según lo que pida el usuario

- Solo editar 1 beat existente → ir directo a la skill visual del proyecto + `node scripts/contexto_beat.mjs <id> <beat>`.
- Solo ajustar voz/ritmo/mezcla → ir directo a `vc-audio`.
- Solo preparar copys, portada o exportes por red → ir directo a `distribucion-multired` y `ffmpeg-postrender`.
