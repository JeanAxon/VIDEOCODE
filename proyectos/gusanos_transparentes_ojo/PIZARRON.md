# PIZARRON — gusanos_transparentes_ojo

> **Estado vivo automático (0 tokens).** Punto único de entrada para retomar el proyecto con cualquier modelo. No edites este archivo a mano (`npm run pizarron -- --proyecto=gusanos_transparentes_ojo`).

- **Título:** Por qué ves gusanos transparentes al mirar el cielo
- **De prueba:** fuera del plan del canal y no se publica. Si al dueño le gusta: `npm run prueba -- --proyecto=gusanos_transparentes_ojo --oficial --confirmado-en-chat`
- **Modo:** pesado
- **Quién hace y quién revisa:** imagenes: lo hace un agente, lo revisa el dueño · voz: lo hace un agente, lo revisa un control automático
- **Estado:** **EN CURSO · coordinador (cierre)** · 12 beats (92.0 s) · **Estilo:** Estudio 3D + POV · **Skill visual:** `vc-estudio3d`

## Estaciones
| Estación | Estado | Detalle |
|---|---|---|
| 1. Guion | ✅ | `guion.json` (12 beats, 24 SFX) · `investigacion.md` ✓ |
| 1b. Estilo | ✅ | «Estudio 3D + POV» (`estudio_3d` + `3d_con_rotulos_2d`) |
| 2. Dirección | ✅ | `storyboard.md` ✓ · `direccion.md` (enfoque ✓, alt 5/3, crítica 5/3) |
| 3. Audio | ✅ | 92.0 s · QA audio: aprobado · `sonidos.json` ✓ |
| 4. Escenas | ✅ | 12/12 beats (beats/*.js) · `FICHA_ESCENAS.md` ✓ |
| 5. Cierre | ⏳ | Fase `revision` · OK (3): pre_vuelo, ver_beats, mezcla |
| 6. Publicación | ⬜ | Pendiente (`publicacion.md`) |

## Bloqueos y fallos activos
- Ningún fallo registrado en las compuertas corridas hasta ahora.

## Siguiente paso (contexto mínimo obligatorio)
- **Estación:** `coordinador (cierre)` · **Modelo recomendado:** `Sonnet / Flash (sin subagente)`
- **Skill única a cargar:** `ninguna (`npm run cerrar`)`
- **Acción exacta:** Lanzar `npm run cerrar -- --proyecto=gusanos_transparentes_ojo` en segundo plano: sin controles de calidad, el dueño aprueba los fotogramas y el video en el chat
- **Lee SOLO:** `proyectos/gusanos_transparentes_ojo/PIZARRON.md`
- **PROHIBIDO leer (ahorro de contexto):** `AVANCE.md` completo, `qa_resultados.json` completo, `utileria/anclasPalabras.js`, `libreria/*.js` enteros, respaldos (`.snapshots/`, `piezas_previas/`), beats ya aprobados que no vayas a tocar ni skills de otras estaciones.
