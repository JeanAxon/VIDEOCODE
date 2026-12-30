# PIZARRON — trampa_deuda_heredada_v2

> **Estado vivo automático (0 tokens).** Punto único de entrada para retomar el proyecto con cualquier modelo. No edites este archivo a mano (`npm run pizarron -- --proyecto=trampa_deuda_heredada_v2`).

- **Título:** trampa_deuda_heredada_v2
- **Versión 2 de `trampa_deuda_heredada`:** ya trae el guion, la voz y las escenas; corrige solo lo pedido y no toques el original. **El dueño pide:** Prueba de 10 s: subtítulos con frase grande y palabras clave detrás del personaje
- **De prueba:** fuera del plan del canal y no se publica. Si al dueño le gusta: `npm run prueba -- --proyecto=trampa_deuda_heredada_v2 --oficial --confirmado-en-chat`
- **Modo:** Flash 3D (un solo agente, sin preguntas; no pasa por `npm run cerrar`)
- **Estado:** **EN CURSO · escenas** · 11 beats (65.4 s) · **Estilo:** Flash 3D · **Skill visual:** `vc-directo`

## Estaciones
| Estación | Estado | Detalle |
|---|---|---|
| 1. Guion | ✅ | `guion.json` (11 partes, 27 SFX) |
| 1b. Estilo | ✅ | Flash 3D: no se pregunta |
| 2. Dirección | ✅ | `historia.json` ✓ |
| 3. Audio | ✅ | 65.4 s |
| 4. Escenas | ⏳ | `motor/escenas.js` · sin revisión anotada |
| 5. Cierre | ⬜ | Falta hacer el video |
| 6. Publicación | ⬜ | De prueba: no se publica |

## Bloqueos y fallos activos
- Ningún fallo registrado en las compuertas corridas hasta ahora.

## Siguiente paso (contexto mínimo obligatorio)
- **Estación:** `escenas` · **Modelo recomendado:** `Opus / Pro (un solo agente)`
- **Skill única a cargar:** `vc-directo`
- **Acción exacta:** Terminar las escenas y revisarlas: `npm run directo -- --proyecto=trampa_deuda_heredada_v2 --paso=revisar`; después, `npm run directo -- --proyecto=trampa_deuda_heredada_v2 --paso=video`
- **Lee SOLO:** `proyectos/trampa_deuda_heredada_v2/PIZARRON.md`, `proyectos/trampa_deuda_heredada_v2/historia.json`, `proyectos/trampa_deuda_heredada_v2/motor/escenas.js`
- **PROHIBIDO leer (ahorro de contexto):** `AVANCE.md` completo, `qa_resultados.json` completo, `utileria/anclasPalabras.js`, `libreria/*.js` enteros, respaldos (`.snapshots/`, `piezas_previas/`), beats ya aprobados que no vayas a tocar ni skills de otras estaciones.
