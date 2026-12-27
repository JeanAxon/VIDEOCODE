# PIZARRON — pizza_18_vs_12

> **Estado vivo automático (0 tokens).** Punto único de entrada para retomar el proyecto con cualquier modelo. No edites este archivo a mano (`npm run pizarron -- --proyecto=pizza_18_vs_12`).

- **Título:** En la pizza el tamaño sí importa (Familiar vs 2 Medianas)
- **Estado:** **EN CURSO · estilo** · 7 beats (52.8 s) · **Estilo:** Sin elegir · **Skill visual:** `vc-estilo`

## Estaciones
| Estación | Estado | Detalle |
|---|---|---|
| 1. Guion | ✅ | `guion.json` (7 beats, 10 SFX) |
| 1b. Estilo | ⏳ | Sin estilo elegido por el dueño |
| 2. Dirección | ⬜ | Faltan `storyboard.md` y `direccion.md` |
| 3. Audio | ⬜ | 52.8 s · QA audio: fallo |
| 4. Escenas | ⬜ | 0/7 beats (sin escenas) · faltan: beat_01, beat_02, beat_03, beat_04, beat_05… |
| 5. Cierre | ⬜ | Aún no se ha corrido `npm run cerrar` |
| 6. Publicación | ⬜ | Pendiente (`publicacion.md`) |

## Bloqueos y fallos activos
- [qa_audio] `pausa_maxima`: Pausa máxima (s) fuera de rango (1.4 s; objetivo <= 0.62 s).

## Siguiente paso (contexto mínimo obligatorio)
- **Estación:** `estilo` · **Modelo recomendado:** `ninguno: es una decisión del dueño en el chat`
- **Skill única a cargar:** `ninguna`
- **Acción exacta:** Si el dueño aún no lo indicó en el chat, pregúntale quién lo hace y quién lo revisa («Paso · pizza_18_vs_12 · imagenes: ¿quién pone las imágenes?» (Manual: pones tus fotos o clips en una carpeta y el programa los monta con la voz y los subtítulos) y «Revisión · pizza_18_vs_12 · imagenes: ¿quién revisa la imagen?» (Manual: miras los fotogramas antes del render y el video al final)) y regístralo con `npm run paso:elegir -- --proyecto=pizza_18_vs_12 --paso=imagenes --quien=<auto|manual> --revisa=<auto|manual>`. Si ya lo dijo en el chat, regístralo directo sin volver a preguntar
- **Lee SOLO:** `proyectos/pizza_18_vs_12/PIZARRON.md`
- **PROHIBIDO leer (ahorro de contexto):** `AVANCE.md` completo, `qa_resultados.json` completo, `utileria/anclasPalabras.js`, `libreria/*.js` enteros, respaldos (`.snapshots/`, `piezas_previas/`), beats ya aprobados que no vayas a tocar ni skills de otras estaciones.
