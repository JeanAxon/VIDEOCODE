# PIZARRON — codigo_seis_numeros

> **Estado vivo automático (0 tokens).** Punto único de entrada para retomar el proyecto con cualquier modelo. No edites este archivo a mano (`npm run pizarron -- --proyecto=codigo_seis_numeros`).

- **Título:** El código de seis números
- **Modo:** rápido (solo piezas que ya existen)
- **Quién hace y quién revisa:** guion: lo hace un agente, lo revisa el dueño · imagenes: lo hace un agente, lo revisa el dueño · voz: lo hace un agente, lo revisa el dueño
- **Estado:** **EN CURSO · audio** · 8 beats · **Estilo:** Personajes 2D · **Skill visual:** `vc-laboratorio2d`

## Estaciones
| Estación | Estado | Detalle |
|---|---|---|
| 1. Guion | ✅ | `guion.json` (8 beats, 6 SFX) · `investigacion.md` ✓ |
| 1b. Estilo | ✅ | «Personajes 2D» (`laboratorio_2d` + `laboratorio_con_personajes`) |
| 2. Dirección | ✅ | Faltan `storyboard.md` y `direccion.md` |
| 3. Audio | ⏳ | Falta sintetizar voz (`audio_tiempos.json`) |
| 4. Escenas | ✅ | 8/8 beats (escenas.json (escenas/2)) |
| 5. Cierre | ⬜ | Aún no se ha corrido `npm run cerrar` |
| 6. Publicación | ⬜ | Pendiente (`publicacion.md`) |

## Bloqueos y fallos activos
- Ningún fallo registrado en las compuertas corridas hasta ahora.

## Siguiente paso (contexto mínimo obligatorio)
- **Estación:** `audio` · **Modelo recomendado:** `Sonnet / Flash (mecánico)`
- **Skill única a cargar:** `vc-rapido (+ vc-audio)`
- **Acción exacta:** Sintetizar voz en Colab, generar anclas y aprobar `qa_guion_audio.json`
- **Lee SOLO:** `proyectos/codigo_seis_numeros/PIZARRON.md`, `proyectos/codigo_seis_numeros/guion.json`
- **PROHIBIDO leer (ahorro de contexto):** `AVANCE.md` completo, `qa_resultados.json` completo, `utileria/anclasPalabras.js`, `libreria/*.js` enteros, respaldos (`.snapshots/`, `piezas_previas/`), beats ya aprobados que no vayas a tocar ni skills de otras estaciones.
