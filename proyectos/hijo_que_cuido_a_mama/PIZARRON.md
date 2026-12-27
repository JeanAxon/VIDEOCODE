# PIZARRON — hijo_que_cuido_a_mama

> **Estado vivo automático (0 tokens).** Punto único de entrada para retomar el proyecto con cualquier modelo. No edites este archivo a mano (`npm run pizarron -- --proyecto=hijo_que_cuido_a_mama`).

- **Título:** Un hijo cuidó a su mamá diez años y la casa se repartió entre cuatro
- **Modo:** rápido (solo piezas que ya existen)
- **Quién hace y quién revisa:** guion: lo hace un agente, lo revisa el dueño · imagenes: lo hace un agente, lo revisa el dueño · voz: lo hace un agente, lo revisa el dueño
- **Estado:** **EN CURSO · coordinador (cierre)** · 21 beats (150.9 s) · **Estilo:** Personajes 2D · **Skill visual:** `vc-laboratorio2d`

## Estaciones
| Estación | Estado | Detalle |
|---|---|---|
| 1. Guion | ✅ | `guion.json` (21 beats, 0 SFX) · `investigacion.md` ✓ |
| 1b. Estilo | ✅ | «Personajes 2D» (`laboratorio_2d` + `laboratorio_con_personajes`) |
| 2. Dirección | ✅ | Faltan `storyboard.md` y `direccion.md` |
| 3. Audio | ✅ | 150.9 s · QA audio: aprobado |
| 4. Escenas | ✅ | 21/21 beats (escenas.json (escenas/2)) · `FICHA_ESCENAS.md` ✓ |
| 5. Cierre | ⬜ | Aún no se ha corrido `npm run cerrar` |
| 6. Publicación | ⬜ | Pendiente (`publicacion.md`) |

## Bloqueos y fallos activos
- [reparto] borrador_guion.md: lo hizo el coordinador o un agente de otra estación, sin permiso (estación «guion»).

## Últimas decisiones del dueño (extracto de AVANCE.md)
- **Decisiones del dueño (2026-12-26):** Guion aprobado tal como está: 21 partes, una sola pregunta hablada (parte 11). Las reglas del canal no cambian.

## Siguiente paso (contexto mínimo obligatorio)
- **Estación:** `coordinador (cierre)` · **Modelo recomendado:** `Sonnet / Flash (sin subagente)`
- **Skill única a cargar:** `vc-rapido (+ ninguna (`npm run cerrar`))`
- **Acción exacta:** Lanzar `npm run cerrar -- --proyecto=hijo_que_cuido_a_mama` en segundo plano: sin controles de calidad, el dueño aprueba los fotogramas y el video en el chat
- **Lee SOLO:** `proyectos/hijo_que_cuido_a_mama/PIZARRON.md`
- **PROHIBIDO leer (ahorro de contexto):** `AVANCE.md` completo, `qa_resultados.json` completo, `utileria/anclasPalabras.js`, `libreria/*.js` enteros, respaldos (`.snapshots/`, `piezas_previas/`), beats ya aprobados que no vayas a tocar ni skills de otras estaciones.
