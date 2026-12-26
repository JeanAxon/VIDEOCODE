# PIZARRON — luna_se_va

> **Estado vivo automático (0 tokens).** Punto único de entrada para retomar el proyecto con cualquier modelo. No edites este archivo a mano (`npm run pizarron -- --proyecto=luna_se_va`).

- **Título:** La Luna está dejando a la Tierra
- **Modo:** pesado
- **Quién hace y quién revisa:** imagenes: lo hace un agente, lo revisa el dueño · voz: lo hace un agente, lo revisa el dueño
- **Estado:** **EN CURSO · coordinador (cierre)** · 14 beats (96.8 s) · **Estilo:** Planetas 3D · **Skill visual:** `vc-estudio3d`

## Estaciones
| Estación | Estado | Detalle |
|---|---|---|
| 1. Guion | ✅ | `guion.json` (14 beats, 54 SFX) · `investigacion.md` ✓ |
| 1b. Estilo | ✅ | «Planetas 3D» (`estudio_3d` + `3d_con_rotulos_2d`) |
| 2. Dirección | ✅ | `storyboard.md` ✓ · `direccion.md` (enfoque ✓, alt 5/3, crítica 0/3) |
| 3. Audio | ✅ | 96.8 s · QA audio: aprobado · `sonidos.json` ✓ |
| 4. Escenas | ✅ | 14/14 beats (beats/*.js) · `FICHA_ESCENAS.md` ✓ |
| 5. Cierre | ⬜ | Aún no se ha corrido `npm run cerrar` |
| 6. Publicación | ⬜ | Pendiente (`publicacion.md`) |

## Bloqueos y fallos activos
- Ningún fallo registrado en las compuertas corridas hasta ahora.

## Últimas decisiones del dueño (extracto de AVANCE.md)
- **Decisiones del dueño (2026-12-25):** Estilo «Planetas 3D», modo pesado.
- **Decisiones del dueño (2026-12-24):** Pedido original, con sus palabras: «CREA UN VIDEO AL ESTILO DE SOLARBOALS» (SolarBalls, canal de YouTube de planetas con cara).

## Siguiente paso (contexto mínimo obligatorio)
- **Estación:** `coordinador (cierre)` · **Modelo recomendado:** `Sonnet / Flash (sin subagente)`
- **Skill única a cargar:** `ninguna (`npm run cerrar`)`
- **Acción exacta:** Lanzar `npm run cerrar -- --proyecto=luna_se_va` en segundo plano: sin controles de calidad, el dueño aprueba los fotogramas y el video en su pantalla
- **Lee SOLO:** `proyectos/luna_se_va/PIZARRON.md`
- **PROHIBIDO leer (ahorro de contexto):** `AVANCE.md` completo, `qa_resultados.json` completo, `utileria/anclasPalabras.js`, `libreria/*.js` enteros, respaldos (`.snapshots/`, `piezas_previas/`), beats ya aprobados que no vayas a tocar ni skills de otras estaciones.
