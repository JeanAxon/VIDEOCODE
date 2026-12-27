# PIZARRON — mujeres_al_volante

> **Estado vivo automático (0 tokens).** Punto único de entrada para retomar el proyecto con cualquier modelo. No edites este archivo a mano (`npm run pizarron -- --proyecto=mujeres_al_volante`).

- **Título:** «Hasta con dos cervezas manejo mejor que tú»
- **Estado:** **MP4 LISTO · Falta publicación** · 16 beats (114.7 s) · **Estilo:** Pareja en 3D de noche · **Skill visual:** `vc-estudio3d`
- **Gasto acumulado:** 37.4 M tokens (~26.7 USD API) · recargado 0.8 M

## Estaciones
| Estación | Estado | Detalle |
|---|---|---|
| 1. Guion | ✅ | `guion.json` (16 beats, 48 SFX) · `investigacion.md` ✓ |
| 1b. Estilo | ✅ | «Pareja en 3D de noche» (`estudio_3d` + `3d_con_rotulos_2d`) |
| 2. Dirección | ✅ | `storyboard.md` ✓ · `direccion.md` (enfoque ✓, alt 7/3, crítica 5/3) |
| 3. Audio | ✅ | 114.7 s · QA audio: aprobado · `sonidos.json` ✓ |
| 4. Escenas | ✅ | 16/16 beats (beats/*.js) · `FICHA_ESCENAS.md` ✓ |
| 5. Cierre | ✅ | MP4 cerrado (`salida/mujeres_al_volante/mujeres_al_volante.mp4`) |
| 6. Publicación | ⏳ | Pendiente (`publicacion.md`) |

## Bloqueos y fallos activos
- Ningún fallo registrado en las compuertas corridas hasta ahora.

## Últimas decisiones del dueño (extracto de AVANCE.md)
- **Video nocturno y cierre en Colab (2026-12-25): AUTORIZADO POR EL DUEÑO:** Palabras: «Sí, termínalo. Marco el video como nocturno, paso controles cortos, renderizo en Colab y mezclo; no publico».
- **Excepción de piezas (2026-12-24): AUTORIZADA POR EL DUEÑO, SOLO ESTE VIDEO:** Palabras: «Sí, autorizo. Excepción solo aquí; si pasan los demás controles, renderizo en Colab sin publicar».
- **Cierre completo (2026-12-24): AUTORIZADO, CON RENDER EN COLAB:** El dueño necesita el video cuanto antes. Palabras: «Sí, hazlo todo. Conecto efectos y renderizo en Colab si pasan los controles; no …

## Siguiente paso (contexto mínimo obligatorio)
- **Estación:** `publicacion` · **Modelo recomendado:** `ninguno: es una decisión del dueño en el chat`
- **Skill única a cargar:** `ninguna`
- **Acción exacta:** Si el dueño aún no lo indicó en el chat, pregúntale quién lo hace y quién lo revisa («Paso · mujeres_al_volante · publicacion: ¿quién escribe los textos de publicación?» (Manual: los escribes tú) y «Revisión · mujeres_al_volante · publicacion: ¿quién revisa los textos de publicación?» (Manual: los lees, los corriges y los apruebas)) y regístralo con `npm run paso:elegir -- --proyecto=mujeres_al_volante --paso=publicacion --quien=<auto|manual> --revisa=<auto|manual>`. Si ya lo dijo en el chat, regístralo directo sin volver a preguntar
- **Lee SOLO:** `proyectos/mujeres_al_volante/PIZARRON.md`
- **PROHIBIDO leer (ahorro de contexto):** `AVANCE.md` completo, `qa_resultados.json` completo, `utileria/anclasPalabras.js`, `libreria/*.js` enteros, respaldos (`.snapshots/`, `piezas_previas/`), beats ya aprobados que no vayas a tocar ni skills de otras estaciones.
