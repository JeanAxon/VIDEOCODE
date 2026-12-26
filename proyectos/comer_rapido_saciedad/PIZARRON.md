# PIZARRON — comer_rapido_saciedad

> **Estado vivo automático (0 tokens).** Punto único de entrada para retomar el proyecto con cualquier modelo. No edites este archivo a mano (`npm run pizarron -- --proyecto=comer_rapido_saciedad`).

- **Título:** Comes en siete minutos y tu cerebro aún no sabe que ya comiste
- **Estado:** **EN CURSO · audio** · 16 beats · **Estilo:** 3D / Imperativo · **Skill visual:** `video-3d-procedural-remotion`

## Estaciones
| Estación | Estado | Detalle |
|---|---|---|
| 1. Guion | ✅ | `guion.json` (16 beats, 48 SFX) |
| 1b. Estilo | ✅ | Sin estilo elegido por el dueño |
| 2. Dirección | ⬜ | Faltan `storyboard.md` y `direccion.md` |
| 3. Audio | ⏳ | Falta sintetizar voz (`audio_tiempos.json`) |
| 4. Escenas | ✅ | 16/16 beats (beats/*.js) |
| 5. Cierre | ⬜ | Aún no se ha corrido `npm run cerrar` |
| 6. Publicación | ✅ | `publicacion.md` ✓ · faltan exportes MP4 |

## Bloqueos y fallos activos
- Ningún fallo registrado en las compuertas corridas hasta ahora.

## Siguiente paso (contexto mínimo obligatorio)
- **Estación:** `audio` · **Modelo recomendado:** `ninguno: es una pregunta al dueño`
- **Skill única a cargar:** `ninguna`
- **Acción exacta:** Preguntar al dueño con `AskUserQuestion`, en una sola ventana, quién lo hace y quién lo revisa: «Paso · comer_rapido_saciedad · voz: ¿quién pone la voz?» (Manual: pones tu grabación en una carpeta) y «Revisión · comer_rapido_saciedad · voz: ¿quién revisa la voz?» (Manual: la escuchas y la apruebas, o dices qué parte repetir). Opciones exactas `Manual` y `Automático`
- **Lee SOLO:** `proyectos/comer_rapido_saciedad/PIZARRON.md`
- **PROHIBIDO leer (ahorro de contexto):** `AVANCE.md` completo, `qa_resultados.json` completo, `utileria/anclasPalabras.js`, `libreria/*.js` enteros, respaldos (`.snapshots/`, `piezas_previas/`), beats ya aprobados que no vayas a tocar ni skills de otras estaciones.
