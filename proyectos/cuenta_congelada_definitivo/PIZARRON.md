# PIZARRON — cuenta_congelada_definitivo

> **Estado vivo automático (0 tokens).** Punto único de entrada para retomar el proyecto con cualquier modelo. No edites este archivo a mano (`npm run pizarron -- --proyecto=cuenta_congelada_definitivo`).

- **Título:** Tu hijo tiene tu tarjeta y tu clave, pero el banco no le entrega tu dinero: qué revisar hoy
- **Estado:** **EN CURSO · audio** · 17 beats · **Estilo:** El hijo en 3D · **Skill visual:** `vc-estudio3d`

## Estaciones
| Estación | Estado | Detalle |
|---|---|---|
| 1. Guion | ✅ | `guion.json` (17 beats, 51 SFX) · `investigacion.md` ✓ |
| 1b. Estilo | ✅ | «El hijo en 3D» (`estudio_3d` + `3d_con_rotulos_2d`) |
| 2. Dirección | ✅ | `storyboard.md` ✓ · `direccion.md` (enfoque ✓, alt 5/3, crítica 7/3) |
| 3. Audio | ⏳ | Falta sintetizar voz (`audio_tiempos.json`) |
| 4. Escenas | ✅ | 17/17 beats (beats/*.js) |
| 5. Cierre | ⬜ | Aún no se ha corrido `npm run cerrar` |
| 6. Publicación | ✅ | `publicacion.md` ✓ · faltan exportes MP4 |

## Bloqueos y fallos activos
- Ningún fallo registrado en las compuertas corridas hasta ahora.

## Últimas decisiones del dueño (extracto de AVANCE.md)
- **Correcciones aprobadas de los fotogramas:** 3 y 7: el letrero VENTANILLA sale cortado arriba; entero o fuera de cuadro.
- **Decisiones del dueño:** 2026-12-23: «vas a analizar que fallo y vamos a hacer el video definitivo con el nuevo flujo de videocode».

## Siguiente paso (contexto mínimo obligatorio)
- **Estación:** `audio` · **Modelo recomendado:** `ninguno: es una pregunta al dueño`
- **Skill única a cargar:** `ninguna`
- **Acción exacta:** Preguntar al dueño con `AskUserQuestion`, en una sola ventana, quién lo hace y quién lo revisa: «Paso · cuenta_congelada_definitivo · voz: ¿quién pone la voz?» (Manual: pones tu grabación en una carpeta) y «Revisión · cuenta_congelada_definitivo · voz: ¿quién revisa la voz?» (Manual: la escuchas y la apruebas, o dices qué parte repetir). Opciones exactas `Manual` y `Automático`
- **Lee SOLO:** `proyectos/cuenta_congelada_definitivo/PIZARRON.md`
- **PROHIBIDO leer (ahorro de contexto):** `AVANCE.md` completo, `qa_resultados.json` completo, `utileria/anclasPalabras.js`, `libreria/*.js` enteros, respaldos (`.snapshots/`, `piezas_previas/`), beats ya aprobados que no vayas a tocar ni skills de otras estaciones.
