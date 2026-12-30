# PIZARRON — calentar_carro_frio_v2

> **Estado vivo automático (0 tokens).** Punto único de entrada para retomar el proyecto con cualquier modelo. No edites este archivo a mano (`npm run pizarron -- --proyecto=calentar_carro_frio_v2`).

- **Título:** calentar_carro_frio_v2
- **Versión 2 de `calentar_carro_frio`:** ya trae el guion, la voz y las escenas; corrige solo lo pedido y no toques el original. **El dueño pide:** Storyboard nuevo: que en cada plano pase algo y se vea lo que dice el guion. Mismo guion y misma voz.
- **Modo:** Flash 3D (un solo agente, sin preguntas; no pasa por `npm run cerrar`)
- **Estado:** **EN CURSO · direccion** · 10 beats (81.0 s) · **Estilo:** Flash 3D · **Skill visual:** `vc-directo`

## Estaciones
| Estación | Estado | Detalle |
|---|---|---|
| 1. Guion | ✅ | `guion.json` (10 partes, 18 SFX) |
| 1b. Estilo | ✅ | Flash 3D: no se pregunta |
| 2. Dirección | ✅ | `historia.json` ✓ |
| 3. Audio | ✅ | 81.0 s |
| 4. Escenas | ⬜ | `motor/escenas.js` · sin revisión anotada |
| 5. Cierre | ⬜ | Falta hacer el video |
| 6. Publicación | ⬜ | Pendiente (`publicacion.md`) |

## Bloqueos y fallos activos
- Ningún fallo registrado en las compuertas corridas hasta ahora.

## Siguiente paso (contexto mínimo obligatorio)
- **Estación:** `direccion` · **Modelo recomendado:** `Opus / Pro (un solo agente)`
- **Skill única a cargar:** `vc-directo`
- **Acción exacta:** Escribir `storyboard.json` (qué pasa en cada plano), pasar `npm run directo -- --proyecto=calentar_carro_frio_v2 --paso=storyboard` y su revisor
- **Lee SOLO:** `proyectos/calentar_carro_frio_v2/PIZARRON.md`, `proyectos/calentar_carro_frio_v2/directo.json`, `proyectos/calentar_carro_frio_v2/plan.json`, `proyectos/calentar_carro_frio_v2/storyboard.json`
- **PROHIBIDO leer (ahorro de contexto):** `AVANCE.md` completo, `qa_resultados.json` completo, `utileria/anclasPalabras.js`, `libreria/*.js` enteros, respaldos (`.snapshots/`, `piezas_previas/`), beats ya aprobados que no vayas a tocar ni skills de otras estaciones.
