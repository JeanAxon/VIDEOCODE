# PIZARRON — codigo_seis_numeros

> **Estado vivo automático (0 tokens).** Punto único de entrada para retomar el proyecto con cualquier modelo. No edites este archivo a mano (`npm run pizarron -- --proyecto=codigo_seis_numeros`).

- **Título:** El código de seis números
- **De prueba:** fuera del plan del canal y no se publica. Si al dueño le gusta: `npm run prueba -- --proyecto=codigo_seis_numeros --oficial --confirmado-en-chat`
- **Modo:** rápido (solo piezas que ya existen)
- **Quién hace y quién revisa:** guion: lo hace un agente, lo revisa el dueño · imagenes: lo hace un agente, lo revisa el dueño · voz: lo hace un agente, lo revisa el dueño
- **Estado:** **PUBLICADO el 2026-12-25** · 8 beats (59.5 s) · **Estilo:** Personajes 2D · **Skill visual:** `vc-laboratorio2d`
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
| 6. Publicación | ⬜ | De prueba: no se publica |

## Bloqueos y fallos activos
- Ningún fallo registrado en las compuertas corridas hasta ahora.

## Siguiente paso (contexto mínimo obligatorio)
- **Estación:** `publicado` · **Modelo recomendado:** `ninguno: no se lanzan agentes`
- **Skill única a cargar:** `vc-aprender (solo si hay capturas sin leer)`
- **Acción exacta:** No hay nada que producir. Cuando el video deje de crecer, el dueño deja sus capturas en `rendimiento/` y se corre `npm run rendimiento`
- **Lee SOLO:** `proyectos/codigo_seis_numeros/PIZARRON.md`, `proyectos/codigo_seis_numeros/guion.json`
- **PROHIBIDO leer (ahorro de contexto):** `AVANCE.md` completo, `qa_resultados.json` completo, `utileria/anclasPalabras.js`, `libreria/*.js` enteros, respaldos (`.snapshots/`, `piezas_previas/`), beats ya aprobados que no vayas a tocar ni skills de otras estaciones.
