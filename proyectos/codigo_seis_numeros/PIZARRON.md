# PIZARRON — codigo_seis_numeros

> **Estado vivo automático (0 tokens).** Punto único de entrada para retomar el proyecto con cualquier modelo. No edites este archivo a mano (`npm run pizarron -- --proyecto=codigo_seis_numeros`).

- **Título:** El código de seis números
- **De prueba:** fuera del plan del canal y no se publica. Si al dueño le gusta: `npm run prueba -- --proyecto=codigo_seis_numeros --oficial --confirmado-en-chat`
- **Modo:** rápido (solo piezas que ya existen)
- **Quién hace y quién revisa:** guion: lo hace un agente, lo revisa el dueño · imagenes: lo hace un agente, lo revisa el dueño · voz: lo hace un agente, lo revisa el dueño
- **Estado:** **MP4 LISTO · Falta publicación** · 8 beats (59.5 s) · **Estilo:** Personajes 2D · **Skill visual:** `vc-laboratorio2d`
- **Gasto acumulado:** 22.4 M tokens (~13.9 USD API) · recargado 0.1 M

## Estaciones
| Estación | Estado | Detalle |
|---|---|---|
| 1. Guion | ✅ | `guion.json` (8 beats, 6 SFX) · `investigacion.md` ✓ |
| 1b. Estilo | ✅ | «Personajes 2D» (`laboratorio_2d` + `laboratorio_con_personajes`) |
| 2. Dirección | ✅ | Faltan `storyboard.md` y `direccion.md` |
| 3. Audio | ✅ | 59.5 s · QA audio: sin informe · `sonidos.json` ✓ |
| 4. Escenas | ✅ | 8/8 beats (escenas.json (escenas/2)) |
| 5. Cierre | ✅ | MP4 cerrado (`salida/codigo_seis_numeros/codigo_seis_numeros.mp4`) |
| 6. Publicación | ⏳ | Pendiente (`publicacion.md`) |

## Bloqueos y fallos activos
- Ningún fallo registrado en las compuertas corridas hasta ahora.

## Siguiente paso (contexto mínimo obligatorio)
- **Estación:** `publicacion` · **Modelo recomendado:** `ninguno: es una decisión del dueño en el chat`
- **Skill única a cargar:** `ninguna`
- **Acción exacta:** Si el dueño aún no lo indicó en el chat, pregúntale quién lo hace y quién lo revisa («Paso · codigo_seis_numeros · publicacion: ¿quién escribe los textos de publicación?» (Manual: los escribes tú) y «Revisión · codigo_seis_numeros · publicacion: ¿quién revisa los textos de publicación?» (Manual: los lees, los corriges y los apruebas)) y regístralo con `npm run paso:elegir -- --proyecto=codigo_seis_numeros --paso=publicacion --quien=<auto|manual> --revisa=<auto|manual>`. Si ya lo dijo en el chat, regístralo directo sin volver a preguntar
- **Lee SOLO:** `proyectos/codigo_seis_numeros/PIZARRON.md`
- **PROHIBIDO leer (ahorro de contexto):** `AVANCE.md` completo, `qa_resultados.json` completo, `utileria/anclasPalabras.js`, `libreria/*.js` enteros, respaldos (`.snapshots/`, `piezas_previas/`), beats ya aprobados que no vayas a tocar ni skills de otras estaciones.
