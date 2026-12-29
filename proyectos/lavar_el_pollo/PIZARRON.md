# PIZARRON — lavar_el_pollo

> **Estado vivo automático (0 tokens).** Punto único de entrada para retomar el proyecto con cualquier modelo. No edites este archivo a mano (`npm run pizarron -- --proyecto=lavar_el_pollo`).

- **Título:** ¿Quién ensució la ensalada?
- **Modo:** pesado
- **Quién hace y quién revisa:** guion: lo hace un agente, lo revisa el dueño · imagenes: lo hace un agente, lo revisa el dueño · voz: lo hace un agente, lo revisa un control automático · publicacion: lo hace el dueño, lo revisa el dueño
- **Estado:** **PUBLICADO el 2026-12-27** · 18 beats (130.3 s) · **Estilo:** Estudio 3D · **Skill visual:** `vc-estudio3d`
- **Gasto acumulado:** 24.5 M tokens (~11.6 USD API) · recargado 0.1 M

## Estaciones
| Estación | Estado | Detalle |
|---|---|---|
| 1. Guion | ✅ | `guion.json` (18 beats, 58 SFX) · `investigacion.md` ✓ |
| 1b. Estilo | ✅ | «Estudio 3D» (`estudio_3d` + `3d_con_rotulos_2d`) |
| 2. Dirección | ✅ | `storyboard.md` ✓ · `direccion.md` (enfoque ✓, alt 6/3, crítica 0/3) |
| 3. Audio | ✅ | 130.3 s · QA audio: aprobado · `sonidos.json` ✓ |
| 4. Escenas | ✅ | 18/18 beats (beats/*.js) · `FICHA_ESCENAS.md` ✓ |
| 5. Cierre | ✅ | MP4 cerrado (`salida/lavar_el_pollo/lavar_el_pollo.mp4`) |
| 6. Publicación | ⬜ | Pendiente (`publicacion.md`) |

## Bloqueos y fallos activos
- Ningún fallo registrado en las compuertas corridas hasta ahora.

## Últimas decisiones del dueño (extracto de AVANCE.md)
- **Decisiones del dueño:** 2026-12-26 · Tema y guion: pidió un tema con potencial viral y el guion. Leyó las 18 partes y respondió «Apruebo el guion».

## Siguiente paso (contexto mínimo obligatorio)
- **Estación:** `publicado` · **Modelo recomendado:** `ninguno: no se lanzan agentes`
- **Skill única a cargar:** `vc-aprender (solo si hay capturas sin leer)`
- **Acción exacta:** No hay nada que producir. Cuando el video deje de crecer, el dueño deja sus capturas en `rendimiento/` y se corre `npm run rendimiento`
- **Lee SOLO:** `proyectos/lavar_el_pollo/PIZARRON.md`, `proyectos/lavar_el_pollo/guion.json`
- **PROHIBIDO leer (ahorro de contexto):** `AVANCE.md` completo, `qa_resultados.json` completo, `utileria/anclasPalabras.js`, `libreria/*.js` enteros, respaldos (`.snapshots/`, `piezas_previas/`), beats ya aprobados que no vayas a tocar ni skills de otras estaciones.
