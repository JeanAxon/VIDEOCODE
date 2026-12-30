# PIZARRON — moho_del_pan

> **Estado vivo automático (0 tokens).** Punto único de entrada para retomar el proyecto con cualquier modelo. No edites este archivo a mano (`npm run pizarron -- --proyecto=moho_del_pan`).

- **Título:** moho_del_pan
- **Modo:** Flash 3D (un solo agente, sin preguntas; no pasa por `npm run cerrar`)
- **Estado:** **VIDEO LISTO · falta: textos** · 19 beats (110.9 s) · **Estilo:** Flash 3D · **Skill visual:** `vc-directo`

## Estaciones
| Estación | Estado | Detalle |
|---|---|---|
| 1. Guion | ✅ | `guion.json` (19 partes, 25 SFX) |
| 1b. Estilo | ✅ | Flash 3D: no se pregunta |
| 2. Dirección | ✅ | `historia.json` ✓ |
| 3. Audio | ✅ | 110.9 s |
| 4. Escenas | ✅ | `motor/escenas.js` · última revisión: 0 graves, 53 leves |
| 5. Cierre | ✅ | MP4 hecho (`salida/moho_del_pan/moho_del_pan.mp4`) |
| 6. Publicación | ⏳ | Pendiente (`publicacion.md`) |

## Bloqueos y fallos activos
- Ningún fallo registrado en las compuertas corridas hasta ahora.

## Siguiente paso (contexto mínimo obligatorio)
- **Estación:** `publicacion` · **Modelo recomendado:** `Sonnet / Flash (mecánico)`
- **Skill única a cargar:** `distribucion-multired + ffmpeg-postrender`
- **Acción exacta:** Generar `publicacion.md` (copys multired, comentario fijado min 1, aviso legal) y exportes por plataforma
- **Lee SOLO:** `proyectos/moho_del_pan/PIZARRON.md`, `proyectos/moho_del_pan/guion.json`, `proyectos/moho_del_pan/proyecto.json`
- **PROHIBIDO leer (ahorro de contexto):** `AVANCE.md` completo, `qa_resultados.json` completo, `utileria/anclasPalabras.js`, `libreria/*.js` enteros, respaldos (`.snapshots/`, `piezas_previas/`), beats ya aprobados que no vayas a tocar ni skills de otras estaciones.
