# PIZARRON — estatura_hijos_pareja

> **Estado vivo automático (0 tokens).** Punto único de entrada para retomar el proyecto con cualquier modelo. No edites este archivo a mano (`npm run pizarron -- --proyecto=estatura_hijos_pareja`).

- **Título:** «No te cases con ese bajito»
- **Estado:** **EN CURSO · audio** · 20 beats · **Estilo:** La cena en 3D · **Skill visual:** `vc-estudio3d`

## Estaciones
| Estación | Estado | Detalle |
|---|---|---|
| 1. Guion | ✅ | `guion.json` (20 beats, 18 SFX) · `investigacion.md` ✓ |
| 1b. Estilo | ✅ | «La cena en 3D» (`estudio_3d` + `3d_con_rotulos_2d`) |
| 2. Dirección | ✅ | `storyboard.md` ✓ · `direccion.md` (enfoque ✓, alt 5/3, crítica 0/3) |
| 3. Audio | ⏳ | Falta sintetizar voz (`audio_tiempos.json`) |
| 4. Escenas | ⬜ | 5/20 beats (beats/*.js) · `FICHA_ESCENAS.md` ✓ · faltan: beat_06, beat_07, beat_08, beat_09, beat_10… |
| 5. Cierre | ⬜ | Aún no se ha corrido `npm run cerrar` |
| 6. Publicación | ⬜ | Pendiente (`publicacion.md`) |

## Bloqueos y fallos activos
- Ningún fallo registrado en las compuertas corridas hasta ahora.

## Últimas decisiones del dueño (extracto de AVANCE.md)
- **Decisiones:** 2026-12-24 · Guion APROBADO por el dueño: «Apruebo el guion». Las muestras de estilo van «con este texto, sin cambiarlo». Texto hablado cerrado: cualquier cambio se le consulta antes.
- **Encargo del dueño (2026-12-24, sus palabras):** Estoy seguro que la gente es cada vez mas grande, almenos en latinoameria, los jovenes son mas grandes en cada generacion, y es porque existe una reg…

## Siguiente paso (contexto mínimo obligatorio)
- **Estación:** `audio` · **Modelo recomendado:** `ninguno: es una pregunta al dueño`
- **Skill única a cargar:** `ninguna`
- **Acción exacta:** Preguntar al dueño con `AskUserQuestion`, en una sola ventana, quién lo hace y quién lo revisa: «Paso · estatura_hijos_pareja · voz: ¿quién pone la voz?» (Manual: pones tu grabación en una carpeta) y «Revisión · estatura_hijos_pareja · voz: ¿quién revisa la voz?» (Manual: la escuchas y la apruebas, o dices qué parte repetir). Opciones exactas `Manual` y `Automático`
- **Lee SOLO:** `proyectos/estatura_hijos_pareja/PIZARRON.md`
- **PROHIBIDO leer (ahorro de contexto):** `AVANCE.md` completo, `qa_resultados.json` completo, `utileria/anclasPalabras.js`, `libreria/*.js` enteros, respaldos (`.snapshots/`, `piezas_previas/`), beats ya aprobados que no vayas a tocar ni skills de otras estaciones.
