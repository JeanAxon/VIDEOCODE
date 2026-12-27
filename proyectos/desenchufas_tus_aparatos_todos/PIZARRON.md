# PIZARRON — desenchufas_tus_aparatos_todos

> **Estado vivo automático (0 tokens).** Punto único de entrada para retomar el proyecto con cualquier modelo. No edites este archivo a mano (`npm run pizarron -- --proyecto=desenchufas_tus_aparatos_todos`).

- **Título:** Si desenchufas tus aparatos todos los días, no estás ahorrando casi nada de luz
- **Modo:** pesado
- **Quién hace y quién revisa:** guion: lo hace un agente, lo revisa un control automático · imagenes: lo hace un agente, lo revisa un control automático · voz: lo hace un agente, lo revisa un control automático · publicacion: lo hace un agente, lo revisa un control automático
- **Estado:** **EN CURSO · escenas** · 13 beats (104.3 s) · **Estilo:** Estudio 3D · **Skill visual:** `vc-estudio3d`

## Estaciones
| Estación | Estado | Detalle |
|---|---|---|
| 1. Guion | ✅ | `guion.json` (13 beats, 0 SFX) · `investigacion.md` ✓ |
| 1b. Estilo | ✅ | «Estudio 3D» (`estudio_3d` + `3d_con_rotulos_2d`) |
| 2. Dirección | ✅ | `storyboard.md` ✓ · `direccion.md` (enfoque ✓, alt 5/3, crítica 0/3) |
| 3. Audio | ✅ | 104.3 s · QA audio: aprobado |
| 4. Escenas | ⏳ | 0/13 beats (sin escenas) · faltan: beat_01, beat_02, beat_03, beat_04, beat_05… |
| 5. Cierre | ⬜ | Aún no se ha corrido `npm run cerrar` |
| 6. Publicación | ⬜ | Pendiente (`publicacion.md`) |

## Bloqueos y fallos activos
- Ningún fallo registrado en las compuertas corridas hasta ahora.

## Últimas decisiones del dueño (extracto de AVANCE.md)
- **Decisiones del dueño (2026-12-27, en el chat):** Modo **Pesado**, con la **gráfica local** en vez de Colab.

## Siguiente paso (contexto mínimo obligatorio)
- **Estación:** `escenas` · **Modelo recomendado:** `Opus / Pro (creativo/visual)`
- **Skill única a cargar:** `vc-estudio3d`
- **Acción exacta:** Construir utilería/escenas iniciales (beat_01..beat_04), capturar styleframes y actualizar FICHA_ESCENAS.md
- **Lee SOLO:** `proyectos/desenchufas_tus_aparatos_todos/PIZARRON.md`, `proyectos/desenchufas_tus_aparatos_todos/direccion.md`, `proyectos/desenchufas_tus_aparatos_todos/storyboard.md`
- **PROHIBIDO leer (ahorro de contexto):** `AVANCE.md` completo, `qa_resultados.json` completo, `utileria/anclasPalabras.js`, `libreria/*.js` enteros, respaldos (`.snapshots/`, `piezas_previas/`), beats ya aprobados que no vayas a tocar ni skills de otras estaciones.
