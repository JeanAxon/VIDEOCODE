# PIZARRON — mujeres_al_volante

> **Estado vivo automático (0 tokens).** Punto único de entrada para retomar el proyecto con cualquier modelo. No edites este archivo a mano (`npm run pizarron -- --proyecto=mujeres_al_volante`).

- **Título:** «Hasta con dos cervezas manejo mejor que tú»
- **Estado:** **EN CURSO · audio** · 16 beats · **Estilo:** Pareja en 3D de noche · **Skill visual:** `vc-estudio3d`

## Estaciones
| Estación | Estado | Detalle |
|---|---|---|
| 1. Guion | ✅ | `guion.json` (16 beats, 48 SFX) · `investigacion.md` ✓ |
| 1b. Estilo | ✅ | «Pareja en 3D de noche» (`estudio_3d` + `3d_con_rotulos_2d`) |
| 2. Dirección | ✅ | `storyboard.md` ✓ · `direccion.md` (enfoque ✓, alt 7/3, crítica 5/3) |
| 3. Audio | ⏳ | Falta sintetizar voz (`audio_tiempos.json`) |
| 4. Escenas | ✅ | 16/16 beats (beats/*.js) · `FICHA_ESCENAS.md` ✓ |
| 5. Cierre | ⬜ | Aún no se ha corrido `npm run cerrar` |
| 6. Publicación | ⬜ | Pendiente (`publicacion.md`) |

## Bloqueos y fallos activos
- Ningún fallo registrado en las compuertas corridas hasta ahora.

## Últimas decisiones del dueño (extracto de AVANCE.md)
- **Video nocturno y cierre en Colab (2026-12-25): AUTORIZADO POR EL DUEÑO:** Palabras: «Sí, termínalo. Marco el video como nocturno, paso controles cortos, renderizo en Colab y mezclo; no publico».
- **Excepción de piezas (2026-12-24): AUTORIZADA POR EL DUEÑO, SOLO ESTE VIDEO:** Palabras: «Sí, autorizo. Excepción solo aquí; si pasan los demás controles, renderizo en Colab sin publicar».
- **Cierre completo (2026-12-24): AUTORIZADO, CON RENDER EN COLAB:** El dueño necesita el video cuanto antes. Palabras: «Sí, hazlo todo. Conecto efectos y renderizo en Colab si pasan los controles; no …

## Siguiente paso (contexto mínimo obligatorio)
- **Estación:** `audio` · **Modelo recomendado:** `ninguno: es una pregunta al dueño`
- **Skill única a cargar:** `ninguna`
- **Acción exacta:** Preguntar al dueño con `AskUserQuestion`, en una sola ventana, quién lo hace y quién lo revisa: «Paso · mujeres_al_volante · voz: ¿quién pone la voz?» (Manual: pones tu grabación en una carpeta) y «Revisión · mujeres_al_volante · voz: ¿quién revisa la voz?» (Manual: la escuchas y la apruebas, o dices qué parte repetir). Opciones exactas `Manual` y `Automático`
- **Lee SOLO:** `proyectos/mujeres_al_volante/PIZARRON.md`
- **PROHIBIDO leer (ahorro de contexto):** `AVANCE.md` completo, `qa_resultados.json` completo, `utileria/anclasPalabras.js`, `libreria/*.js` enteros, respaldos (`.snapshots/`, `piezas_previas/`), beats ya aprobados que no vayas a tocar ni skills de otras estaciones.
