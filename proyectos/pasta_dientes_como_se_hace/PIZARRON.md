# PIZARRON — pasta_dientes_como_se_hace

> **Estado vivo automático (0 tokens).** Punto único de entrada para retomar el proyecto con cualquier modelo. No edites este archivo a mano (`npm run pizarron -- --proyecto=pasta_dientes_como_se_hace`).

- **Título:** pasta_dientes_como_se_hace
- **Modo:** pesado
- **Quién hace y quién revisa:** guion: lo hace un agente, lo revisa el dueño · imagenes: lo hace un agente, lo revisa el dueño · voz: lo hace un agente, lo revisa el dueño · publicacion: lo hace un agente, lo revisa el dueño
- **Estado:** **EN CURSO · coordinador (cierre)** · 15 beats (107.2 s) · **Estilo:** 3D con tinta, de día · **Skill visual:** `vc-estudio3d`

## Estaciones
| Estación | Estado | Detalle |
|---|---|---|
| 1. Guion | ✅ | `guion.json` (15 beats, 77 SFX) · `investigacion.md` ✓ |
| 1b. Estilo | ✅ | «3D con tinta, de día» (`estudio_3d` + `acabado_prestado`) |
| 2. Dirección | ✅ | `storyboard.md` ✓ · `direccion.md` (enfoque ✓, alt 6/3, crítica 0/3) |
| 3. Audio | ✅ | 107.2 s · QA audio: aprobado · `sonidos.json` ✓ |
| 4. Escenas | ✅ | 15/15 beats (beats/*.js) · `FICHA_ESCENAS.md` ✓ |
| 5. Cierre | ⬜ | Aún no se ha corrido `npm run cerrar` |
| 6. Publicación | ⬜ | Pendiente (`publicacion.md`) |

## Bloqueos y fallos activos
- Ningún fallo registrado en las compuertas corridas hasta ahora.

## Últimas decisiones del dueño (extracto de AVANCE.md)
- **Fotogramas iniciales de los beats 1 a 4 APROBADOS por el dueño (2026-12-26):** Con sus palabras: «Los apruebo», viendo `salida/pasta_dientes_como_se_hace/fotos/t7/` con el pelo y la barba nuevos. N…
- **Storyboard APROBADO con recorte por el dueño (2026-12-26):** Se quitan los vecinos que hacen gárgaras (beat 7) y la paloma (beat 8). Con sus palabras: «lo demás queda igual».
- **Voz APROBADA y estilo ELEGIDO por el dueño (2026-12-26):** Voz aprobada: no cambiar el texto ni el audio.

## Siguiente paso (contexto mínimo obligatorio)
- **Estación:** `coordinador (cierre)` · **Modelo recomendado:** `Sonnet / Flash (sin subagente)`
- **Skill única a cargar:** `ninguna (`npm run cerrar`)`
- **Acción exacta:** Lanzar `npm run cerrar -- --proyecto=pasta_dientes_como_se_hace` en segundo plano: sin controles de calidad, el dueño aprueba los fotogramas y el video en el chat
- **Lee SOLO:** `proyectos/pasta_dientes_como_se_hace/PIZARRON.md`
- **PROHIBIDO leer (ahorro de contexto):** `AVANCE.md` completo, `qa_resultados.json` completo, `utileria/anclasPalabras.js`, `libreria/*.js` enteros, respaldos (`.snapshots/`, `piezas_previas/`), beats ya aprobados que no vayas a tocar ni skills de otras estaciones.
