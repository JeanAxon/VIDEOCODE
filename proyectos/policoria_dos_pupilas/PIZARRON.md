# PIZARRON — policoria_dos_pupilas

> **Estado vivo automático (0 tokens).** Punto único de entrada para retomar el proyecto con cualquier modelo. No edites este archivo a mano (`npm run pizarron -- --proyecto=policoria_dos_pupilas`).

- **Título:** Le encontraron dos pupilas en el mismo ojo
- **Estado:** **PUBLICADO el 2026-12-23** · 14 beats (105.5 s) · **Estilo:** El niño en 3D · **Skill visual:** `vc-estudio3d`
- **Gasto acumulado:** 68.3 M tokens (~57.4 USD API) · recargado 2.7 M

## Estaciones
| Estación | Estado | Detalle |
|---|---|---|
| 1. Guion | ✅ | `guion.json` (14 beats, 37 SFX) · `investigacion.md` ✓ |
| 1b. Estilo | ✅ | «El niño en 3D» (`estudio_3d` + `3d_con_rotulos_2d`) |
| 2. Dirección | ✅ | `storyboard.md` ✓ · `direccion.md` (enfoque ✓, alt 6/3, crítica 12/3) |
| 3. Audio | ✅ | 105.5 s · QA audio: aprobado |
| 4. Escenas | ✅ | 14/14 beats (beats/*.js) |
| 5. Cierre | ✅ | MP4 cerrado (`salida/policoria_dos_pupilas/policoria_dos_pupilas.mp4`) |
| 6. Publicación | ✅ | `publicacion.md` ✓ · `exportes/` ✓ |

## Bloqueos y fallos activos
- Ningún fallo registrado en las compuertas corridas hasta ahora.

## Últimas decisiones del dueño (extracto de AVANCE.md)
- **Correcciones aprobadas de los fotogramas:** Tono de piel igual en todo el video (niño: 7 más oscuro; papá: cambia entre 4, 6 y 12).
- **Segunda ronda de arreglos aprobada:** 2026-12-23 · El dueño respondió «Corrige los cinco» (puntos de la crítica visual, antes del render):
- **Arreglos aprobados de las escenas animadas:** 14: papá reflejado reconocible (no silueta); chat con contenido en «Mándale esto»; el subtítulo no pisa la boca.

## Siguiente paso (contexto mínimo obligatorio)
- **Estación:** `publicado` · **Modelo recomendado:** `ninguno: no se lanzan agentes`
- **Skill única a cargar:** `vc-aprender (solo si hay capturas sin leer)`
- **Acción exacta:** No hay nada que producir. Cuando el video deje de crecer, el dueño deja sus capturas en `rendimiento/` y se corre `npm run rendimiento`
- **Lee SOLO:** `proyectos/policoria_dos_pupilas/PIZARRON.md`, `proyectos/policoria_dos_pupilas/guion.json`
- **PROHIBIDO leer (ahorro de contexto):** `AVANCE.md` completo, `qa_resultados.json` completo, `utileria/anclasPalabras.js`, `libreria/*.js` enteros, respaldos (`.snapshots/`, `piezas_previas/`), beats ya aprobados que no vayas a tocar ni skills de otras estaciones.
