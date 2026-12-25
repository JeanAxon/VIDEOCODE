# PIZARRON — cajero_familiar_fallecido

> **Estado vivo automático (0 tokens).** Punto único de entrada para retomar el proyecto con cualquier modelo. No edites este archivo a mano (`npm run pizarron -- --proyecto=cajero_familiar_fallecido`).

- **Título:** Qué pasa si sacas dinero del cajero con la tarjeta de tu familiar fallecido
- **Estado:** **EN CURSO · audio** · 21 beats · **Estilo:** 3D / Imperativo · **Skill visual:** `video-3d-procedural-remotion`

## Estaciones
| Estación | Estado | Detalle |
|---|---|---|
| 1. Guion | ✅ | `guion.json` (21 beats, 104 SFX) |
| 1b. Estilo | ✅ | Sin estilo elegido por el dueño |
| 2. Dirección | ⬜ | Faltan `storyboard.md` y `direccion.md` |
| 3. Audio | ⏳ | Falta sintetizar voz (`audio_tiempos.json`) |
| 4. Escenas | ✅ | 21/21 beats (beats/*.js) |
| 5. Cierre | ⬜ | Aún no se ha corrido `npm run cerrar` |
| 6. Publicación | ⬜ | Pendiente (`publicacion.md`) |

## Bloqueos y fallos activos
- Ningún fallo registrado en las compuertas corridas hasta ahora.

## Siguiente paso (contexto mínimo obligatorio)
- **Estación:** `audio` · **Modelo recomendado:** `Sonnet / Flash (mecánico)`
- **Skill única a cargar:** `vc-audio`
- **Acción exacta:** Sintetizar voz en Colab, generar anclas y aprobar `qa_guion_audio.json`
- **Lee SOLO:** `proyectos/cajero_familiar_fallecido/PIZARRON.md`, `proyectos/cajero_familiar_fallecido/guion.json`
- **PROHIBIDO leer (ahorro de contexto):** `AVANCE.md` completo, `qa_resultados.json` completo, `utileria/anclasPalabras.js`, `libreria/*.js` enteros, respaldos (`.snapshots/`, `piezas_previas/`), beats ya aprobados que no vayas a tocar ni skills de otras estaciones.
