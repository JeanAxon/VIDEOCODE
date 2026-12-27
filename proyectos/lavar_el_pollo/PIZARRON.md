# PIZARRON — lavar_el_pollo

> **Estado vivo automático (0 tokens).** Punto único de entrada para retomar el proyecto con cualquier modelo. No edites este archivo a mano (`npm run pizarron -- --proyecto=lavar_el_pollo`).

- **Título:** ¿Quién ensució la ensalada?
- **Modo:** pesado
- **Quién hace y quién revisa:** guion: lo hace un agente, lo revisa el dueño · imagenes: lo hace un agente, lo revisa el dueño · voz: lo hace un agente, lo revisa un control automático
- **Estado:** **EN CURSO · escenas** · 18 beats (130.3 s) · **Estilo:** Estudio 3D · **Skill visual:** `vc-estudio3d`
- **Gasto acumulado:** 26.7 M tokens (~16.8 USD API) · recargado 0.1 M

## Estaciones
| Estación | Estado | Detalle |
|---|---|---|
| 1. Guion | ✅ | `guion.json` (18 beats, 0 SFX) · `investigacion.md` ✓ |
| 1b. Estilo | ✅ | «Estudio 3D» (`estudio_3d` + `3d_con_rotulos_2d`) |
| 2. Dirección | ✅ | `storyboard.md` ✓ · `direccion.md` (enfoque ✓, alt 6/3, crítica 0/3) |
| 3. Audio | ✅ | 130.3 s · QA audio: aprobado |
| 4. Escenas | ⏳ | 4/18 beats (beats/*.js) · `FICHA_ESCENAS.md` ✓ · faltan: beat_05, beat_06, beat_07, beat_08, beat_09… |
| 5. Cierre | ⬜ | Aún no se ha corrido `npm run cerrar` |
| 6. Publicación | ⬜ | Pendiente (`publicacion.md`) |

## Bloqueos y fallos activos
- Ningún fallo registrado en las compuertas corridas hasta ahora.

## Últimas decisiones del dueño (extracto de AVANCE.md)
- **Decisiones del dueño:** 2026-12-26 · Tema y guion: pidió un tema con potencial viral y el guion. Leyó las 18 partes y respondió «Apruebo el guion».

## Siguiente paso (contexto mínimo obligatorio)
- **Estación:** `escenas` · **Modelo recomendado:** `Opus / Pro (creativo/visual)`
- **Skill única a cargar:** `vc-estudio3d`
- **Acción exacta:** Construir tanda beat_05..beat_08 (4 beats), validar con ver:beats y actualizar FICHA_ESCENAS.md
- **Lee SOLO:** `proyectos/lavar_el_pollo/PIZARRON.md`, `proyectos/lavar_el_pollo/FICHA_ESCENAS.md`, `proyectos/lavar_el_pollo/direccion.md`, `proyectos/lavar_el_pollo/storyboard.md`, `proyectos/lavar_el_pollo/beats/beat_04.js`
- **PROHIBIDO leer (ahorro de contexto):** `AVANCE.md` completo, `qa_resultados.json` completo, `utileria/anclasPalabras.js`, `libreria/*.js` enteros, respaldos (`.snapshots/`, `piezas_previas/`), beats ya aprobados que no vayas a tocar ni skills de otras estaciones.
