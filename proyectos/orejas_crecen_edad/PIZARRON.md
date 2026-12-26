# PIZARRON — orejas_crecen_edad

> **Estado vivo automático (0 tokens).** Punto único de entrada para retomar el proyecto con cualquier modelo. No edites este archivo a mano (`npm run pizarron -- --proyecto=orejas_crecen_edad`).

- **Título:** Tu oreja ya no mide lo mismo que a tus veinte
- **Estado:** **EN CURSO · audio** · 20 beats · **Estilo:** La oreja de cerca en 3D · **Skill visual:** `video-3d-procedural-remotion`

## Estaciones
| Estación | Estado | Detalle |
|---|---|---|
| 1. Guion | ✅ | `guion.json` (20 beats, 0 SFX) · `investigacion.md` ✓ |
| 1b. Estilo | ✅ | «La oreja de cerca en 3D» (`3d_procedural` + `3d_con_rotulos_2d`) |
| 2. Dirección | ✅ | `storyboard.md` ✓ · `direccion.md` (enfoque ✓, alt 6/3, crítica 0/3) |
| 3. Audio | ⏳ | Falta sintetizar voz (`audio_tiempos.json`) |
| 4. Escenas | ⬜ | 0/20 beats (sin escenas) · `FICHA_ESCENAS.md` ✓ · faltan: beat_01, beat_02, beat_03, beat_04, beat_05… |
| 5. Cierre | ⬜ | Aún no se ha corrido `npm run cerrar` |
| 6. Publicación | ⬜ | Pendiente (`publicacion.md`) |

## Bloqueos y fallos activos
- Ningún fallo registrado en las compuertas corridas hasta ahora.

## Últimas decisiones del dueño (extracto de AVANCE.md)
- **Decisiones:** 2026-12-24 · Guion APROBADO por el dueño con tres cambios: «Apruebo con cambios. Aplico los cambios en las partes 1, 9 y 19 y preparo las muestras de estilo». El resto del texto queda…
- **Encargo del dueño (2026-12-24, sus palabras):** creo que esto es buen material para hacer un video que pegue. Hay que armarlo tomando en cuenta los datos recogidos de mi cuenta con los anteriores v…

## Siguiente paso (contexto mínimo obligatorio)
- **Estación:** `audio` · **Modelo recomendado:** `ninguno: es una pregunta al dueño`
- **Skill única a cargar:** `ninguna`
- **Acción exacta:** Preguntar al dueño con `AskUserQuestion`, en una sola ventana, quién lo hace y quién lo revisa: «Paso · orejas_crecen_edad · voz: ¿quién pone la voz?» (Manual: pones tu grabación en una carpeta) y «Revisión · orejas_crecen_edad · voz: ¿quién revisa la voz?» (Manual: la escuchas y la apruebas, o dices qué parte repetir). Opciones exactas `Manual` y `Automático`
- **Lee SOLO:** `proyectos/orejas_crecen_edad/PIZARRON.md`
- **PROHIBIDO leer (ahorro de contexto):** `AVANCE.md` completo, `qa_resultados.json` completo, `utileria/anclasPalabras.js`, `libreria/*.js` enteros, respaldos (`.snapshots/`, `piezas_previas/`), beats ya aprobados que no vayas a tocar ni skills de otras estaciones.
