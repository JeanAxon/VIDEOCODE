# PIZARRON — beneficiario_hijo_o_pareja

> **Estado vivo automático (0 tokens).** Punto único de entrada para retomar el proyecto con cualquier modelo. No edites este archivo a mano (`npm run pizarron -- --proyecto=beneficiario_hijo_o_pareja`).

- **Título:** Hijo o pareja: a quién le dejas tu cuenta si mueres
- **De prueba:** fuera del plan del canal y no se publica. Si al dueño le gusta: `npm run prueba -- --proyecto=beneficiario_hijo_o_pareja --oficial --confirmado-en-chat`
- **Estado:** **EN CURSO · coordinador (cierre)** · 14 beats (83.4 s) · **Estilo:** Declarativo 2D · **Skill visual:** `vc-laboratorio2d`

## Estaciones
| Estación | Estado | Detalle |
|---|---|---|
| 1. Guion | ✅ | `guion.json` (14 beats, 41 SFX) |
| 1b. Estilo | ✅ | Sin estilo elegido por el dueño |
| 2. Dirección | ⬜ | Faltan `storyboard.md` y `direccion.md` |
| 3. Audio | ✅ | 83.4 s · QA audio: aprobado |
| 4. Escenas | ✅ | 14/14 beats (escenas.json (escenas/1)) |
| 5. Cierre | ⬜ | Aún no se ha corrido `npm run cerrar` |
| 6. Publicación | ⬜ | De prueba: no se publica |

## Bloqueos y fallos activos
- [qa] `audio_rango_dinamico_lra`: Rango dinámico insuficiente: LRA=1.9 LU (objetivo >= 3 LU). Abre la mezcla (menos compresión/limitación, variar intensidad voz-música).

## Siguiente paso (contexto mínimo obligatorio)
- **Estación:** `coordinador (cierre)` · **Modelo recomendado:** `Sonnet / Flash (sin subagente)`
- **Skill única a cargar:** `ninguna (`npm run cerrar`)`
- **Acción exacta:** Ejecutar `npm run cerrar -- --proyecto=beneficiario_hijo_o_pareja --solo-previo` en segundo plano para auditar todas las compuertas
- **Lee SOLO:** `proyectos/beneficiario_hijo_o_pareja/PIZARRON.md`
- **PROHIBIDO leer (ahorro de contexto):** `AVANCE.md` completo, `qa_resultados.json` completo, `utileria/anclasPalabras.js`, `libreria/*.js` enteros, respaldos (`.snapshots/`, `piezas_previas/`), beats ya aprobados que no vayas a tocar ni skills de otras estaciones.
