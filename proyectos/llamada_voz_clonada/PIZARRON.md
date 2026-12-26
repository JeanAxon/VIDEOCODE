# PIZARRON — llamada_voz_clonada

> **Estado vivo automático (0 tokens).** Punto único de entrada para retomar el proyecto con cualquier modelo. No edites este archivo a mano (`npm run pizarron -- --proyecto=llamada_voz_clonada`).

- **Título:** Tu hijo llora al teléfono, pero acaba de entrar por la puerta
- **Estado:** **EN CURSO · audio** · 22 beats · **Estilo:** La puerta en 3D · **Skill visual:** `vc-estudio3d`

## Estaciones
| Estación | Estado | Detalle |
|---|---|---|
| 1. Guion | ✅ | `guion.json` (22 beats, 60 SFX) · `investigacion.md` ✓ |
| 1b. Estilo | ✅ | «La puerta en 3D» (`estudio_3d` + `3d_con_rotulos_2d`) |
| 2. Dirección | ✅ | `storyboard.md` ✓ · `direccion.md` (enfoque ✓, alt 7/3, crítica 6/3) |
| 3. Audio | ⏳ | Falta sintetizar voz (`audio_tiempos.json`) |
| 4. Escenas | ✅ | 22/22 beats (beats/*.js) · `FICHA_ESCENAS.md` ✓ |
| 5. Cierre | ⬜ | Aún no se ha corrido `npm run cerrar` |
| 6. Publicación | ✅ | `publicacion.md` ✓ · faltan exportes MP4 |

## Bloqueos y fallos activos
- Ningún fallo registrado en las compuertas corridas hasta ahora.

## Últimas decisiones del dueño (extracto de AVANCE.md)
- **Decisiones del dueño:** 2026-12-24 · Guion APROBADO: «Apruebo con el cambio». El cambio es solo en el beat 15, cuya primera frase queda: «Si sigues en la llamada hazle una pregunta que solo él pued…
- **Encargo del dueño (2026-12-24, sus palabras):** haz un nuevo video viral con videocode

## Siguiente paso (contexto mínimo obligatorio)
- **Estación:** `audio` · **Modelo recomendado:** `ninguno: es una pregunta al dueño`
- **Skill única a cargar:** `ninguna`
- **Acción exacta:** Preguntar al dueño con `AskUserQuestion`, en una sola ventana, quién lo hace y quién lo revisa: «Paso · llamada_voz_clonada · voz: ¿quién pone la voz?» (Manual: pones tu grabación en una carpeta) y «Revisión · llamada_voz_clonada · voz: ¿quién revisa la voz?» (Manual: la escuchas y la apruebas, o dices qué parte repetir). Opciones exactas `Manual` y `Automático`
- **Lee SOLO:** `proyectos/llamada_voz_clonada/PIZARRON.md`
- **PROHIBIDO leer (ahorro de contexto):** `AVANCE.md` completo, `qa_resultados.json` completo, `utileria/anclasPalabras.js`, `libreria/*.js` enteros, respaldos (`.snapshots/`, `piezas_previas/`), beats ya aprobados que no vayas a tocar ni skills de otras estaciones.
