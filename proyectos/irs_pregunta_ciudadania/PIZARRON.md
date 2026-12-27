# PIZARRON — irs_pregunta_ciudadania

> **Estado vivo automático (0 tokens).** Punto único de entrada para retomar el proyecto con cualquier modelo. No edites este archivo a mano (`npm run pizarron -- --proyecto=irs_pregunta_ciudadania`).

- **Título:** El formulario 1040 trae una pregunta sobre ciudadanía y autorización de trabajo
- **Modo:** rápido (solo piezas que ya existen)
- **Quién hace y quién revisa:** guion: lo hace un agente, lo revisa el dueño · imagenes: lo hace un agente, lo revisa el dueño · voz: lo hace un agente, lo revisa el dueño · publicacion: lo hace el dueño, lo revisa el dueño
- **Estado:** **EN CURSO · dueño (revisión)** · 8 beats · **Estilo:** Personajes 2D · **Skill visual:** `vc-laboratorio2d`

## Estaciones
| Estación | Estado | Detalle |
|---|---|---|
| 1. Guion | ✅ | `guion.json` (8 beats, 0 SFX) · `investigacion.md` ✓ |
| 1b. Estilo | ✅ | «Personajes 2D» (`laboratorio_2d` + `laboratorio_con_personajes`) |
| 2. Dirección | ✅ | `storyboard.md` ✓ · `direccion.md` (enfoque ✗, alt 0/3, crítica 0/3) |
| 3. Audio | ⬜ | Falta sintetizar voz (`audio_tiempos.json`) |
| 4. Escenas | ⬜ | 0/8 beats (sin escenas) · faltan: beat_01, beat_02, beat_03, beat_04, beat_05… |
| 5. Cierre | ⬜ | Aún no se ha corrido `npm run cerrar` |
| 6. Publicación | ⬜ | Pendiente (`publicacion.md`) |

## Bloqueos y fallos activos
- Ningún fallo registrado en las compuertas corridas hasta ahora.

## Siguiente paso (contexto mínimo obligatorio)
- **Estación:** `dueño (revisión)` · **Modelo recomendado:** `ninguno: no se lanzan agentes`
- **Skill única a cargar:** `ninguna`
- **Acción exacta:** El dueño revisa «guion» (lees el texto, lo corriges ahí mismo si quieres y lo apruebas): `npm run revisar -- --proyecto=irs_pregunta_ciudadania --paso=guion`
- **Lee SOLO:** `proyectos/irs_pregunta_ciudadania/PIZARRON.md`
- **PROHIBIDO leer (ahorro de contexto):** `AVANCE.md` completo, `qa_resultados.json` completo, `utileria/anclasPalabras.js`, `libreria/*.js` enteros, respaldos (`.snapshots/`, `piezas_previas/`), beats ya aprobados que no vayas a tocar ni skills de otras estaciones.
