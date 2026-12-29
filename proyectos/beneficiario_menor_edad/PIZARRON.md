# PIZARRON — beneficiario_menor_edad

> **Estado vivo automático (0 tokens).** Punto único de entrada para retomar el proyecto con cualquier modelo. No edites este archivo a mano (`npm run pizarron -- --proyecto=beneficiario_menor_edad`).

- **Título:** Si pusiste a tu hijo menor de beneficiario, el banco no le va a entregar ese dinero
- **De prueba:** fuera del plan del canal y no se publica. Si al dueño le gusta: `npm run prueba -- --proyecto=beneficiario_menor_edad --oficial --confirmado-en-chat`
- **Estado:** **EN CURSO · coordinador (cierre)** · 18 beats (162.9 s) · **Estilo:** 3D / Imperativo · **Skill visual:** `video-3d-procedural-remotion`

## Estaciones
| Estación | Estado | Detalle |
|---|---|---|
| 1. Guion | ✅ | `guion.json` (18 beats, 104 SFX) |
| 1b. Estilo | ✅ | Sin estilo elegido por el dueño |
| 2. Dirección | ⬜ | Faltan `storyboard.md` y `direccion.md` |
| 3. Audio | ✅ | 162.9 s · QA audio: aprobado |
| 4. Escenas | ✅ | 18/18 beats (escenas.json (escenas/1)) |
| 5. Cierre | ⬜ | Aún no se ha corrido `npm run cerrar` |
| 6. Publicación | ⬜ | De prueba: no se publica |

## Bloqueos y fallos activos
- [qa] `contraste_visual`: Contraste visual (0–1) fuera de rango (0.3728; objetivo <= 0.25).
- [qa] `saturacion_visual`: Saturación visual (0–1) fuera de rango (0.1613; objetivo 0.17–0.42).

## Siguiente paso (contexto mínimo obligatorio)
- **Estación:** `coordinador (cierre)` · **Modelo recomendado:** `Sonnet / Flash (sin subagente)`
- **Skill única a cargar:** `ninguna (`npm run cerrar`)`
- **Acción exacta:** Ejecutar `npm run cerrar -- --proyecto=beneficiario_menor_edad --solo-previo` en segundo plano para auditar todas las compuertas
- **Lee SOLO:** `proyectos/beneficiario_menor_edad/PIZARRON.md`
- **PROHIBIDO leer (ahorro de contexto):** `AVANCE.md` completo, `qa_resultados.json` completo, `utileria/anclasPalabras.js`, `libreria/*.js` enteros, respaldos (`.snapshots/`, `piezas_previas/`), beats ya aprobados que no vayas a tocar ni skills de otras estaciones.
