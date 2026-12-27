# PIZARRON — cuenta_congelada_v2

> **Estado vivo automático (0 tokens).** Punto único de entrada para retomar el proyecto con cualquier modelo. No edites este archivo a mano (`npm run pizarron -- --proyecto=cuenta_congelada_v2`).

- **Título:** Cuenta bancaria congelada tras la muerte: ¿quién recupera el dinero?
- **Estado:** **EN CURSO · audio** · 15 beats · **Estilo:** 3D / Imperativo · **Skill visual:** `video-3d-procedural-remotion`

## Estaciones
| Estación | Estado | Detalle |
|---|---|---|
| 1. Guion | ✅ | `guion.json` (15 beats, 82 SFX) |
| 1b. Estilo | ✅ | Sin estilo elegido por el dueño |
| 2. Dirección | ⬜ | Faltan `storyboard.md` y `direccion.md` |
| 3. Audio | ⏳ | Falta sintetizar voz (`audio_tiempos.json`) |
| 4. Escenas | ✅ | 15/15 beats (beats/*.js) |
| 5. Cierre | ⬜ | Aún no se ha corrido `npm run cerrar` |
| 6. Publicación | ⬜ | Pendiente (`publicacion.md`) |

## Bloqueos y fallos activos
- [qa_audio] `densidad_sfx_minuto`: Densidad de SFX por minuto fuera de rango (35 SFX/min; objetivo 36.8–66.4 SFX/min).

## Siguiente paso (contexto mínimo obligatorio)
- **Estación:** `audio` · **Modelo recomendado:** `ninguno: es una decisión del dueño en el chat`
- **Skill única a cargar:** `ninguna`
- **Acción exacta:** Si el dueño aún no lo indicó en el chat, pregúntale quién lo hace y quién lo revisa («Paso · cuenta_congelada_v2 · voz: ¿quién pone la voz?» (Manual: pones tu grabación en una carpeta) y «Revisión · cuenta_congelada_v2 · voz: ¿quién revisa la voz?» (Manual: la escuchas y la apruebas, o dices qué parte repetir)) y regístralo con `npm run paso:elegir -- --proyecto=cuenta_congelada_v2 --paso=voz --quien=<auto|manual> --revisa=<auto|manual>`. Si ya lo dijo en el chat, regístralo directo sin volver a preguntar
- **Lee SOLO:** `proyectos/cuenta_congelada_v2/PIZARRON.md`
- **PROHIBIDO leer (ahorro de contexto):** `AVANCE.md` completo, `qa_resultados.json` completo, `utileria/anclasPalabras.js`, `libreria/*.js` enteros, respaldos (`.snapshots/`, `piezas_previas/`), beats ya aprobados que no vayas a tocar ni skills de otras estaciones.
