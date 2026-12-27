# PIZARRON — empleado_del_mes

> **Estado vivo automático (0 tokens).** Punto único de entrada para retomar el proyecto con cualquier modelo. No edites este archivo a mano (`npm run pizarron -- --proyecto=empleado_del_mes`).

- **Título:** El empleado del mes
- **Modo:** pesado
- **Quién hace y quién revisa:** guion: lo hace un agente, lo revisa el dueño · imagenes: lo hace un agente, lo revisa el dueño · voz: lo hace un agente, lo revisa el dueño · publicacion: lo hace un agente, lo revisa el dueño
- **Estado:** **EN CURSO · estilo** · 23 beats · **Estilo:** Sin elegir · **Skill visual:** `vc-estilo`

## Estaciones
| Estación | Estado | Detalle |
|---|---|---|
| 1. Guion | ✅ | `guion.json` (23 beats, 0 SFX) · `investigacion.md` ✓ |
| 1b. Estilo | ⏳ | Sin estilo elegido por el dueño |
| 2. Dirección | ⬜ | Faltan `storyboard.md` y `direccion.md` |
| 3. Audio | ⬜ | Falta sintetizar voz (`audio_tiempos.json`) |
| 4. Escenas | ⬜ | 0/23 beats (sin escenas) · faltan: beat_01, beat_02, beat_03, beat_04, beat_05… |
| 5. Cierre | ⬜ | Aún no se ha corrido `npm run cerrar` |
| 6. Publicación | ⬜ | Pendiente (`publicacion.md`) |

## Bloqueos y fallos activos
- Ningún fallo registrado en las compuertas corridas hasta ahora.

## Siguiente paso (contexto mínimo obligatorio)
- **Estación:** `estilo` · **Modelo recomendado:** `Opus / Pro (visual)`
- **Skill única a cargar:** `vc-estilo`
- **Acción exacta:** El dueño no ha elegido el estilo: muestras con la skill vc-estilo.
- **Lee SOLO:** `proyectos/empleado_del_mes/PIZARRON.md`, `proyectos/empleado_del_mes/guion.json`, `reglas/CATALOGO_ESTILOS.md`
- **PROHIBIDO leer (ahorro de contexto):** `AVANCE.md` completo, `qa_resultados.json` completo, `utileria/anclasPalabras.js`, `libreria/*.js` enteros, respaldos (`.snapshots/`, `piezas_previas/`), beats ya aprobados que no vayas a tocar ni skills de otras estaciones.
