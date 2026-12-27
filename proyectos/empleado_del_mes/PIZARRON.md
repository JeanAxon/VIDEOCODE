# PIZARRON — empleado_del_mes

> **Estado vivo automático (0 tokens).** Punto único de entrada para retomar el proyecto con cualquier modelo. No edites este archivo a mano (`npm run pizarron -- --proyecto=empleado_del_mes`).

- **Título:** El empleado del mes
- **De prueba:** fuera del plan del canal y no se publica. Si al dueño le gusta: `npm run prueba -- --proyecto=empleado_del_mes --oficial --confirmado-en-chat`
- **Modo:** pesado
- **Quién hace y quién revisa:** guion: lo hace un agente, lo revisa el dueño · imagenes: lo hace un agente, lo revisa el dueño · voz: lo hace un agente, lo revisa el dueño · publicacion: lo hace un agente, lo revisa el dueño
- **Estado:** **EN CURSO · coordinador (cierre)** · 23 beats (171.2 s) · **Estilo:** Comedia de oficina 2D · **Skill visual:** `vc-laboratorio2d`

## Estaciones
| Estación | Estado | Detalle |
|---|---|---|
| 1. Guion | ✅ | `guion.json` (23 beats, 0 SFX) · `investigacion.md` ✓ |
| 1b. Estilo | ✅ | «Comedia de oficina 2D» (`laboratorio_2d` + `laboratorio_con_personajes`) |
| 2. Dirección | ✅ | `storyboard.md` ✓ · `direccion.md` (enfoque ✓, alt 6/3, crítica 0/3) |
| 3. Audio | ✅ | 171.2 s · QA audio: aprobado |
| 4. Escenas | ✅ | 23/23 beats (escenas.json (escenas/2)) |
| 5. Cierre | ⬜ | Aún no se ha corrido `npm run cerrar` |
| 6. Publicación | ⬜ | Pendiente (`publicacion.md`) |

## Bloqueos y fallos activos
- Ningún fallo registrado en las compuertas corridas hasta ahora.

## Últimas decisiones del dueño (extracto de AVANCE.md)
- **Decisiones del dueño (2026-12-26):** Guion y voz aprobados.

## Siguiente paso (contexto mínimo obligatorio)
- **Estación:** `coordinador (cierre)` · **Modelo recomendado:** `Sonnet / Flash (sin subagente)`
- **Skill única a cargar:** `ninguna (`npm run cerrar`)`
- **Acción exacta:** Lanzar `npm run cerrar -- --proyecto=empleado_del_mes` en segundo plano: sin controles de calidad, el dueño aprueba los fotogramas y el video en el chat
- **Lee SOLO:** `proyectos/empleado_del_mes/PIZARRON.md`
- **PROHIBIDO leer (ahorro de contexto):** `AVANCE.md` completo, `qa_resultados.json` completo, `utileria/anclasPalabras.js`, `libreria/*.js` enteros, respaldos (`.snapshots/`, `piezas_previas/`), beats ya aprobados que no vayas a tocar ni skills de otras estaciones.
