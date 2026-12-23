---
name: vc-producir-video
description: Orquestador ligero de producción de videos completos en VIDEOCODE en 5 estaciones independientes (guion → audio → estilo visual → render/QA → publicación) más una 6ª de aprendizaje post-publicación. Úsala cuando el usuario pida crear o producir un video completo de principio a fin.
---

# Orquestador de Producción — VIDEOCODE

VIDEOCODE es una fábrica determinista (`motor/`, `libreria/`, `scripts/`) operada por **5 estaciones independientes**. Nunca mezcles reglas de distintas estaciones en la misma tarea: activa **solo la skill de la estación actual** y pasa el artefacto de salida a la siguiente.

## Línea de ensamblaje (5 estaciones)

| # | Estación | Skill a cargar | Entrada | Salida (compuerta) |
|---|---|---|---|---|
| 0 | **Investigación** *(recomendada si hay leyes, finanzas, ciencia o cifras)* | `vc-investigar` | Tema o premisa | `proyectos/<id>/investigacion.md` (hechos verificados + alcance + URLs) |
| 1 | **Guion** | `vc-guion` (+ `voz-canal`) | Tema + `investigacion.md` (si existe) | `proyectos/<id>/guion.json` con `pre:vuelo` en verde |
| 2 | **Audio** | `vc-audio` | `guion.json` | `salida/<id>/audio_tiempos.json` + `qa_guion_audio.json` en verde (`estado_general === "aprobado"`) |
| 3 | **Visual** *(primero `vc-direccion`, luego elige 1 sola)* | `vc-laboratorio2d` (2D editorial oscuro, por defecto) · `vc-estudio3d` (Estudio 3D) · `video-3d-procedural-remotion` (3D PBR+IK) | `guion.json` + `audio_tiempos.json` | **Styleframes aprobados por el usuario** → escenas/beats terminados |
| 4 | **Render y QA** | `vc-render-qa` | Proyecto visual completo | `qa_resultados.json` sin fallos (alertas permitidas, siempre indicadas) + `mezcla_pro.wav` (escucha humana) + `salida/<id>/<id>.mp4` |
| 5 | **Publicación** | `distribucion-multired` + `ffmpeg-postrender` | `<id>.mp4` + `proyecto.json` | `proyectos/<id>/publicacion.md` + `salida/<id>/exportes/` |
| 6 | **Aprendizaje** *(cierre de bucle, no bloquea la siguiente producción)* | `vc-aprender` | CSV de rendimiento + `proyecto.json` | `proyectos/<id>/postmortem.md` (Día 2 / Día 7) → realimenta la Estación 1 |

## Delegación con subagentes por estación (por defecto)

Para evitar que el historial del chat crezca y desperdicie tokens entre fases, el agente principal actúa solo como **coordinador liviano** y delega cada estación a un subagente limpio (`invoke_subagent` con `TypeName: "self"`):

1. **Un subagente limpio por estación:** pasa en el `Prompt` únicamente el `id` del proyecto, la **única skill** a leer y las rutas exactas de los archivos de entrada (ej. `guion.json` o `audio_tiempos.json`). Pide de vuelta solo un resumen breve + rutas generadas + estado de compuertas.
2. **Compuertas humanas en el coordinador:** los subagentes nunca hablan directo con el usuario. El coordinador presenta al usuario (a) el guion compilado al cerrar Estación 1 y (b) los **Styleframes de Tanda 1** al iniciar Estación 3, y solo tras su aprobación lanza la siguiente estación.
3. **Paralelismo en Estación 3 (tandas restantes):** una vez aprobados los Styleframes de Tanda 1 (Beats 1–5) y definida `guion_visual.md` + `utileria/`, lanza **en paralelo** un subagente por cada tanda restante (ej. `Tanda 2: Beats 6–10` y `Tanda 3: Beats 11–15`). Cuando ambos terminen, el coordinador (o un subagente de integración/Estación 4) actualiza `proyecto.js`, inyecta los SFX y ejecuta `ver:beats`, `qa` y `render`.
4. **Excepción:** si el usuario pide un ajuste puntual pequeño (1 beat, 1 línea de guion o 1 comando), resuélvelo directo sin abrir subagente.

## Reglas de compuerta entre estaciones

1. **Compuerta 1 (antes de animar, 0 tokens visuales):** no abras la Estación 3 hasta que la Estación 2 tenga `salida/<id>/qa_guion_audio.json` con `resumen.estado_general === "aprobado"`.
2. **Compuerta de Styleframes (obligatoria con el usuario):** al iniciar la Estación 3, genera y muestra primero los **frames iniciales** de las escenas para aprobación estética/anatómica antes de animar fases o renderizar.
3. **Un solo estilo visual por proyecto:** al entrar en la Estación 3, carga únicamente la skill visual elegida (no mezcles reglas de Papel 2D y 3D).
4. **Trabajo por tandas:** en Estación 3/4, valida y aprueba en tandas de máximo 6 beats (`ver:beats`), nunca reescribas el proyecto entero.
5. **Cierre con datos:** al terminar la Estación 4, corre `npm run tokens:runs` y `npm run aprendizajes`. Tras publicar, la Estación 6 (`vc-aprender`, Día 2 y Día 7) convierte el rendimiento real en el Paso 0 del siguiente `vc-guion`; sin ella cada vídeo vuelve a adivinar el gancho.
6. **5 estaciones producen, la 6ª aprende:** no abras un proyecto nuevo sin leer el `postmortem.md` del último publicado si existe, y no cambies `limites_duros.json` por un solo resultado (patrón con n ≥ 3 y decisión registrada en `APRENDIZAJES.md`).

## Atajos según lo que pida el usuario

- Solo editar 1 beat existente → ir directo a la skill visual del proyecto + `node scripts/contexto_beat.mjs <id> <beat>`.
- Solo ajustar voz/ritmo/mezcla → ir directo a `vc-audio`.
- Solo preparar copys, portada o exportes por red → ir directo a `distribucion-multired` y `ffmpeg-postrender`.
