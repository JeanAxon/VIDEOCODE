# PIZARRON — daltonicos_color_real

> **Estado vivo automático (0 tokens).** Punto único de entrada para retomar el proyecto con cualquier modelo. No edites este archivo a mano (`npm run pizarron -- --proyecto=daltonicos_color_real`).

- **Título:** ¿Los daltónicos ven el color real?
- **Estado:** **EN CURSO · audio** · 15 beats (109.4 s) · **Estilo:** Dos amigos en 2D · **Skill visual:** `vc-laboratorio2d`

## Estaciones
| Estación | Estado | Detalle |
|---|---|---|
| 1. Guion | ✅ | `guion.json` (15 beats, 0 SFX) · `investigacion.md` ✓ |
| 1b. Estilo | ✅ | «Dos amigos en 2D» (`laboratorio_2d` + `laboratorio_con_personajes`) |
| 2. Dirección | ⬜ | Faltan `storyboard.md` y `direccion.md` |
| 3. Audio | ⏳ | 109.4 s · QA audio: fallo |
| 4. Escenas | ⬜ | 0/15 beats (sin escenas) · faltan: beat_01, beat_02, beat_03, beat_04, beat_05… |
| 5. Cierre | ⬜ | Aún no se ha corrido `npm run cerrar` |
| 6. Publicación | ⬜ | Pendiente (`publicacion.md`) |

## Bloqueos y fallos activos
- [qa_audio] `formula_estructura_gancho`: El gancho de beat_01 suena frío o sin fricción directa (sin apelación al espectador ni contraste).

## Últimas decisiones del dueño (extracto de AVANCE.md)
- **Decisiones del dueño:** **2026-12-24 · Pedido:** «crea un video esplicando porque los tltonicos ven el color real» (se interpretó como «daltónicos»; se le avisó y no lo corrigió).

## Siguiente paso (contexto mínimo obligatorio)
- **Estación:** `audio` · **Modelo recomendado:** `Sonnet / Flash (mecánico)`
- **Skill única a cargar:** `vc-audio`
- **Acción exacta:** Corregir fallos de `qa_guion_audio.json` y regenerar tramos afectados
- **Lee SOLO:** `proyectos/daltonicos_color_real/PIZARRON.md`, `proyectos/daltonicos_color_real/guion.json`
- **PROHIBIDO leer (ahorro de contexto):** `AVANCE.md` completo, `qa_resultados.json` completo, `utileria/anclasPalabras.js`, `libreria/*.js` enteros, respaldos (`.snapshots/`, `piezas_previas/`), beats ya aprobados que no vayas a tocar ni skills de otras estaciones.
