# PIZARRON — devolver_dinero_directo

> **Estado vivo automático (0 tokens).** Punto único de entrada para retomar el proyecto con cualquier modelo. No edites este archivo a mano (`npm run pizarron -- --proyecto=devolver_dinero_directo`).

- **Título:** Te cae dinero por error y devolverlo puede meterte en un problema
- **Modo:** rápido (solo piezas que ya existen)
- **Quién hace y quién revisa:** guion: lo hace un agente, lo revisa un control automático · imagenes: lo hace un agente, lo revisa el dueño · voz: lo hace un agente, lo revisa un control automático · publicacion: lo hace un agente, lo revisa un control automático
- **Estado:** **EN CURSO · coordinador (cierre)** · 6 beats (28.6 s) · **Estilo:** Personajes 2D · **Skill visual:** `vc-laboratorio2d`

## Estaciones
| Estación | Estado | Detalle |
|---|---|---|
| 1. Guion | ✅ | `guion.json` (6 beats, 11 SFX) |
| 1b. Estilo | ✅ | «Personajes 2D» (`laboratorio_2d` + `laboratorio_con_personajes`) |
| 2. Dirección | ⬜ | Faltan `storyboard.md` y `direccion.md` |
| 3. Audio | ✅ | 28.6 s · QA audio: sin informe |
| 4. Escenas | ✅ | 6/6 beats (escenas.json (escenas/2)) |
| 5. Cierre | ⬜ | Aún no se ha corrido `npm run cerrar` |
| 6. Publicación | ✅ | `publicacion.md` ✓ · faltan exportes MP4 |

## Bloqueos y fallos activos
- Ningún fallo registrado en las compuertas corridas hasta ahora.

## Siguiente paso (contexto mínimo obligatorio)
- **Estación:** `coordinador (cierre)` · **Modelo recomendado:** `Sonnet / Flash (sin subagente)`
- **Skill única a cargar:** `vc-rapido (+ ninguna (`npm run cerrar`))`
- **Acción exacta:** Lanzar `npm run cerrar -- --proyecto=devolver_dinero_directo` en segundo plano: sin controles de calidad, el dueño aprueba los fotogramas y el video en el chat
- **Lee SOLO:** `proyectos/devolver_dinero_directo/PIZARRON.md`
- **PROHIBIDO leer (ahorro de contexto):** `AVANCE.md` completo, `qa_resultados.json` completo, `utileria/anclasPalabras.js`, `libreria/*.js` enteros, respaldos (`.snapshots/`, `piezas_previas/`), beats ya aprobados que no vayas a tocar ni skills de otras estaciones.
