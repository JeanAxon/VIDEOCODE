# PIZARRON — desenchufas_tus_aparatos_todos

> **Estado vivo automático (0 tokens).** Punto único de entrada para retomar el proyecto con cualquier modelo. No edites este archivo a mano (`npm run pizarron -- --proyecto=desenchufas_tus_aparatos_todos`).

- **Título:** Si desenchufas tus aparatos todos los días, no estás ahorrando casi nada de luz
- **Modo:** pesado
- **Quién hace y quién revisa:** guion: lo hace un agente, lo revisa un control automático · imagenes: lo hace un agente, lo revisa un control automático · voz: lo hace un agente, lo revisa un control automático · publicacion: lo hace un agente, lo revisa un control automático
- **Estado:** **VIDEO LISTO · falta: copias para cada red** · 13 beats (106.8 s) · **Estilo:** Estudio 3D · **Skill visual:** `vc-estudio3d`
- **Gasto acumulado:** 68.0 M tokens (~33.0 USD API) · recargado 0.5 M

## Estaciones
| Estación | Estado | Detalle |
|---|---|---|
| 1. Guion | ✅ | `guion.json` (13 beats, 45 SFX) · `investigacion.md` ✓ |
| 1b. Estilo | ✅ | «Estudio 3D» (`estudio_3d` + `3d_con_rotulos_2d`) |
| 2. Dirección | ✅ | `storyboard.md` ✓ · `direccion.md` (enfoque ✓, alt 5/3, crítica 7/3) |
| 3. Audio | ✅ | 106.8 s · QA audio: aprobado · `sonidos.json` ✓ |
| 4. Escenas | ✅ | 13/13 beats (beats/*.js) · `FICHA_ESCENAS.md` ✓ |
| 5. Cierre | ✅ | MP4 cerrado (`salida/desenchufas_tus_aparatos_todos/desenchufas_tus_aparatos_todos.mp4`) |
| 6. Publicación | ✅ | `publicacion.md` ✓ · faltan exportes MP4 |

## Bloqueos y fallos activos
- Ningún fallo registrado en las compuertas corridas hasta ahora.

## Últimas decisiones del dueño (extracto de AVANCE.md)
- **Decisiones del dueño (2026-12-27, en el chat):** Modo **Pesado**, con la **gráfica local** en vez de Colab.

## Siguiente paso (contexto mínimo obligatorio)
- **Estación:** `publicacion` · **Modelo recomendado:** `Sonnet / Flash (mecánico)`
- **Skill única a cargar:** `distribucion-multired + ffmpeg-postrender`
- **Acción exacta:** Generar exportes FFmpeg y portada en `salida/<id>/exportes/`
- **Lee SOLO:** `proyectos/desenchufas_tus_aparatos_todos/PIZARRON.md`, `proyectos/desenchufas_tus_aparatos_todos/guion.json`, `proyectos/desenchufas_tus_aparatos_todos/proyecto.json`
- **PROHIBIDO leer (ahorro de contexto):** `AVANCE.md` completo, `qa_resultados.json` completo, `utileria/anclasPalabras.js`, `libreria/*.js` enteros, respaldos (`.snapshots/`, `piezas_previas/`), beats ya aprobados que no vayas a tocar ni skills de otras estaciones.
