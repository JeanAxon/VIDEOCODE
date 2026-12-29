# PIZARRON — pollo_naranja

> **Estado vivo automático (0 tokens).** Punto único de entrada para retomar el proyecto con cualquier modelo. No edites este archivo a mano (`npm run pizarron -- --proyecto=pollo_naranja`).

- **Título:** Pollo a la naranja crujiente como el de restaurante chino
- **Modo:** pesado
- **Quién hace y quién revisa:** guion: lo hace un agente, lo revisa el dueño · imagenes: lo hace un agente, lo revisa el dueño · voz: lo hace un agente, lo revisa el dueño · publicacion: lo hace el dueño, lo revisa el dueño
- **Estado:** **PUBLICADO el 2026-12-27** · 21 beats (153.9 s) · **Estilo:** 3D procedural · **Skill visual:** `video-3d-procedural-remotion`
- **Gasto acumulado:** 11.7 M tokens (~6.6 USD API)

## Estaciones
| Estación | Estado | Detalle |
|---|---|---|
| 1. Guion | ✅ | `guion.json` (21 beats, 30 SFX) · `investigacion.md` ✓ |
| 1b. Estilo | ✅ | «3D procedural» (`3d_procedural` + `3d_con_rotulos_2d`) |
| 2. Dirección | ✅ | `storyboard.md` ✓ · `direccion.md` (enfoque ✓, alt 5/3, crítica 0/3) |
| 3. Audio | ✅ | 153.9 s · QA audio: aprobado · `sonidos.json` ✓ |
| 4. Escenas | ✅ | 21/21 beats (beats/*.js) · `FICHA_ESCENAS.md` ✓ |
| 5. Cierre | ✅ | MP4 cerrado (`salida/pollo_naranja/pollo_naranja.mp4`) |
| 6. Publicación | ⬜ | Pendiente (`publicacion.md`) |

## Bloqueos y fallos activos
- Ningún fallo registrado en las compuertas corridas hasta ahora.

## Últimas decisiones del dueño (extracto de AVANCE.md)
- **Decisiones del dueño (2026-12-25):** Tema: pollo a la naranja como el de restaurante chino.

## Siguiente paso (contexto mínimo obligatorio)
- **Estación:** `publicado` · **Modelo recomendado:** `ninguno: no se lanzan agentes`
- **Skill única a cargar:** `vc-aprender (solo si hay capturas sin leer)`
- **Acción exacta:** No hay nada que producir. Cuando el video deje de crecer, el dueño deja sus capturas en `rendimiento/` y se corre `npm run rendimiento`
- **Lee SOLO:** `proyectos/pollo_naranja/PIZARRON.md`, `proyectos/pollo_naranja/guion.json`
- **PROHIBIDO leer (ahorro de contexto):** `AVANCE.md` completo, `qa_resultados.json` completo, `utileria/anclasPalabras.js`, `libreria/*.js` enteros, respaldos (`.snapshots/`, `piezas_previas/`), beats ya aprobados que no vayas a tocar ni skills de otras estaciones.
