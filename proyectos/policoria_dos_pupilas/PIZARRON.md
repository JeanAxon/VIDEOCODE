# PIZARRON — policoria_dos_pupilas

> **Estado vivo automático (0 tokens).** Punto único de entrada para retomar el proyecto con cualquier modelo. No edites este archivo a mano (`npm run pizarron -- --proyecto=policoria_dos_pupilas`).

- **Título:** Le encontraron dos pupilas en el mismo ojo
- **Estado:** **EN CURSO · audio** · 14 beats · **Estilo:** El niño en 3D · **Skill visual:** `vc-estudio3d`

## Estaciones
| Estación | Estado | Detalle |
|---|---|---|
| 1. Guion | ✅ | `guion.json` (14 beats, 37 SFX) · `investigacion.md` ✓ |
| 1b. Estilo | ✅ | «El niño en 3D» (`estudio_3d` + `3d_con_rotulos_2d`) |
| 2. Dirección | ✅ | `storyboard.md` ✓ · `direccion.md` (enfoque ✓, alt 6/3, crítica 12/3) |
| 3. Audio | ⏳ | Falta sintetizar voz (`audio_tiempos.json`) |
| 4. Escenas | ✅ | 14/14 beats (beats/*.js) |
| 5. Cierre | ⬜ | Aún no se ha corrido `npm run cerrar` |
| 6. Publicación | ✅ | `publicacion.md` ✓ · faltan exportes MP4 |

## Bloqueos y fallos activos
- [reparto] audio: no consta un agente propio para la voz.

## Últimas decisiones del dueño (extracto de AVANCE.md)
- **Correcciones aprobadas de los fotogramas:** Tono de piel igual en todo el video (niño: 7 más oscuro; papá: cambia entre 4, 6 y 12).
- **Segunda ronda de arreglos aprobada:** 2026-12-23 · El dueño respondió «Corrige los cinco» (puntos de la crítica visual, antes del render):
- **Arreglos aprobados de las escenas animadas:** 14: papá reflejado reconocible (no silueta); chat con contenido en «Mándale esto»; el subtítulo no pisa la boca.

## Siguiente paso (contexto mínimo obligatorio)
- **Estación:** `audio` · **Modelo recomendado:** `ninguno: es una pregunta al dueño`
- **Skill única a cargar:** `ninguna`
- **Acción exacta:** Preguntar al dueño con `AskUserQuestion`, en una sola ventana, quién lo hace y quién lo revisa: «Paso · policoria_dos_pupilas · voz: ¿quién pone la voz?» (Manual: pones tu grabación en una carpeta) y «Revisión · policoria_dos_pupilas · voz: ¿quién revisa la voz?» (Manual: la escuchas y la apruebas, o dices qué parte repetir). Opciones exactas `Manual` y `Automático`
- **Lee SOLO:** `proyectos/policoria_dos_pupilas/PIZARRON.md`
- **PROHIBIDO leer (ahorro de contexto):** `AVANCE.md` completo, `qa_resultados.json` completo, `utileria/anclasPalabras.js`, `libreria/*.js` enteros, respaldos (`.snapshots/`, `piezas_previas/`), beats ya aprobados que no vayas a tocar ni skills de otras estaciones.
