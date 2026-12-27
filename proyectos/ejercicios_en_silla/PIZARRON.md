# PIZARRON — ejercicios_en_silla

> **Estado vivo automático (0 tokens).** Punto único de entrada para retomar el proyecto con cualquier modelo. No edites este archivo a mano (`npm run pizarron -- --proyecto=ejercicios_en_silla`).

- **Título:** 4 ejercicios en silla
- **Modo:** pesado
- **Quién hace y quién revisa:** guion: lo hace un agente, lo revisa el dueño · imagenes: lo hace un agente, lo revisa el dueño · voz: lo hace un agente, lo revisa el dueño · publicacion: lo hace un agente, lo revisa el dueño
- **Estado:** **EN CURSO · coordinador (cierre)** · 6 beats (36.6 s) · **Estilo:** 3D procedural · **Skill visual:** `video-3d-procedural-remotion`

## Estaciones
| Estación | Estado | Detalle |
|---|---|---|
| 1. Guion | ✅ | `guion.json` (6 beats, 0 SFX) · `investigacion.md` ✓ |
| 1b. Estilo | ✅ | «3D procedural» (`3d_procedural`) |
| 2. Dirección | ✅ | `storyboard.md` ✓ · `direccion.md` (enfoque ✓, alt 4/3, crítica 0/3) |
| 3. Audio | ✅ | 36.6 s · QA audio: aprobado |
| 4. Escenas | ✅ | 6/6 beats (beats/*.js) · `FICHA_ESCENAS.md` ✓ |
| 5. Cierre | ⏳ | Fase `revision` · OK (3): pre_vuelo, mezcla, ver_beats |
| 6. Publicación | ⬜ | Pendiente (`publicacion.md`) |

## Bloqueos y fallos activos
- Ningún fallo registrado en las compuertas corridas hasta ahora.

## Siguiente paso (contexto mínimo obligatorio)
- **Estación:** `coordinador (cierre)` · **Modelo recomendado:** `Sonnet / Flash (sin subagente)`
- **Skill única a cargar:** `ninguna (`npm run cerrar`)`
- **Acción exacta:** Lanzar `npm run cerrar -- --proyecto=ejercicios_en_silla` en segundo plano: sin controles de calidad, el dueño aprueba los fotogramas y el video en el chat
- **Lee SOLO:** `proyectos/ejercicios_en_silla/PIZARRON.md`
- **PROHIBIDO leer (ahorro de contexto):** `AVANCE.md` completo, `qa_resultados.json` completo, `utileria/anclasPalabras.js`, `libreria/*.js` enteros, respaldos (`.snapshots/`, `piezas_previas/`), beats ya aprobados que no vayas a tocar ni skills de otras estaciones.
