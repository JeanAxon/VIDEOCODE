# PIZARRON — seguro_beneficiario_olvidado

> **Estado vivo automático (0 tokens).** Punto único de entrada para retomar el proyecto con cualquier modelo. No edites este archivo a mano (`npm run pizarron -- --proyecto=seguro_beneficiario_olvidado`).

- **Título:** seguro_beneficiario_olvidado
- **Modo:** Flash 3D (un solo agente, sin preguntas; no pasa por `npm run cerrar`)
- **Estado:** **VIDEO LISTO · falta: textos** · 12 beats (62.6 s) · **Estilo:** Flash 3D · **Skill visual:** `vc-directo`

## Estaciones
| Estación | Estado | Detalle |
|---|---|---|
| 1. Guion | ✅ | `guion.json` (12 partes, 17 SFX) |
| 1b. Estilo | ✅ | Flash 3D: no se pregunta |
| 2. Dirección | ✅ | `historia.json` ✓ |
| 3. Audio | ✅ | 62.6 s |
| 4. Escenas | ✅ | `motor/escenas.js` · última revisión: 0 graves, 8 leves |
| 5. Cierre | ✅ | MP4 hecho (`salida/seguro_beneficiario_olvidado/seguro_beneficiario_olvidado.mp4`) |
| 6. Publicación | ⏳ | Pendiente (`publicacion.md`) |

## Bloqueos y fallos activos
- Ningún fallo registrado en las compuertas corridas hasta ahora.

## Siguiente paso (contexto mínimo obligatorio)
- **Estación:** `publicacion` · **Modelo recomendado:** `Sonnet / Flash (mecánico)`
- **Skill única a cargar:** `distribucion-multired + ffmpeg-postrender`
- **Acción exacta:** Generar `publicacion.md` (copys multired, comentario fijado min 1, aviso legal) y exportes por plataforma
- **Lee SOLO:** `proyectos/seguro_beneficiario_olvidado/PIZARRON.md`, `proyectos/seguro_beneficiario_olvidado/guion.json`, `proyectos/seguro_beneficiario_olvidado/proyecto.json`
- **PROHIBIDO leer (ahorro de contexto):** `AVANCE.md` completo, `qa_resultados.json` completo, `utileria/anclasPalabras.js`, `libreria/*.js` enteros, respaldos (`.snapshots/`, `piezas_previas/`), beats ya aprobados que no vayas a tocar ni skills de otras estaciones.
