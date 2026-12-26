# PIZARRON — tres_cocos

> **Estado vivo automático (0 tokens).** Punto único de entrada para retomar el proyecto con cualquier modelo. No edites este archivo a mano (`npm run pizarron -- --proyecto=tres_cocos`).

- **Título:** Tres cocos y tres recetas: aceite, leche y galletas
- **Modo:** pesado
- **Quién hace y quién revisa:** guion: lo hace un agente, lo revisa el dueño · imagenes: lo hace un agente, lo revisa el dueño · voz: lo hace un agente, lo revisa el dueño · publicacion: lo hace un agente, lo revisa un control automático
- **Estado:** **EN CURSO · audio** · 11 beats · **Estilo:** Laboratorio 2D · **Skill visual:** `vc-laboratorio2d`

## Estaciones
| Estación | Estado | Detalle |
|---|---|---|
| 1. Guion | ✅ | `guion.json` (11 beats, 51 SFX) · `investigacion.md` ✓ |
| 1b. Estilo | ✅ | «Laboratorio 2D» (`laboratorio_2d`) |
| 2. Dirección | ✅ | `storyboard.md` ✓ · `direccion.md` (enfoque ✓, alt 5/3, crítica 0/3) |
| 3. Audio | ⏳ | Falta sintetizar voz (`audio_tiempos.json`) |
| 4. Escenas | ✅ | 11/11 beats (escenas.json (escenas/2)) · `FICHA_ESCENAS.md` ✓ |
| 5. Cierre | ⬜ | Aún no se ha corrido `npm run cerrar` |
| 6. Publicación | ✅ | `publicacion.md` ✓ · faltan exportes MP4 |

## Bloqueos y fallos activos
- Ningún fallo registrado en las compuertas corridas hasta ahora.

## Siguiente paso (contexto mínimo obligatorio)
- **Estación:** `audio` · **Modelo recomendado:** `Sonnet / Flash (mecánico)`
- **Skill única a cargar:** `vc-audio`
- **Acción exacta:** Sintetizar voz en Colab, generar anclas y aprobar `qa_guion_audio.json`
- **Lee SOLO:** `proyectos/tres_cocos/PIZARRON.md`, `proyectos/tres_cocos/guion.json`
- **PROHIBIDO leer (ahorro de contexto):** `AVANCE.md` completo, `qa_resultados.json` completo, `utileria/anclasPalabras.js`, `libreria/*.js` enteros, respaldos (`.snapshots/`, `piezas_previas/`), beats ya aprobados que no vayas a tocar ni skills de otras estaciones.
