# PIZARRON — montes_mas_altos

> **Estado vivo automático (0 tokens).** Punto único de entrada para retomar el proyecto con cualquier modelo. No edites este archivo a mano (`npm run pizarron -- --proyecto=montes_mas_altos`).

- **Título:** La montaña más alta del mundo depende de desde dónde midas
- **De prueba:** fuera del plan del canal y no se publica. Si al dueño le gusta: `npm run prueba -- --proyecto=montes_mas_altos --oficial --confirmado-en-chat`
- **Modo:** pesado
- **Quién hace y quién revisa:** guion: lo hace un agente, lo revisa el dueño · imagenes: lo hace un agente, lo revisa el dueño
- **Estado:** **EN CURSO · dueño (revisión)** · 17 beats · **Estilo:** Sin elegir · **Skill visual:** `vc-estilo`

## Estaciones
| Estación | Estado | Detalle |
|---|---|---|
| 1. Guion | ✅ | `guion.json` (17 beats, 0 SFX) · `investigacion.md` ✓ |
| 1b. Estilo | ⬜ | Sin estilo elegido por el dueño |
| 2. Dirección | ⬜ | Faltan `storyboard.md` y `direccion.md` |
| 3. Audio | ⬜ | Falta sintetizar voz (`audio_tiempos.json`) |
| 4. Escenas | ⬜ | 0/17 beats (sin escenas) · faltan: beat_01, beat_02, beat_03, beat_04, beat_05… |
| 5. Cierre | ⬜ | Aún no se ha corrido `npm run cerrar` |
| 6. Publicación | ⬜ | Pendiente (`publicacion.md`) |

## Bloqueos y fallos activos
- Ningún fallo registrado en las compuertas corridas hasta ahora.

## Últimas decisiones del dueño (extracto de AVANCE.md)
- **Decisiones del dueño (2026-12-25):** Pedido: «hagamos un video sobre los montes mas altos del mundo».

## Siguiente paso (contexto mínimo obligatorio)
- **Estación:** `dueño (revisión)` · **Modelo recomendado:** `ninguno: no se lanzan agentes`
- **Skill única a cargar:** `ninguna`
- **Acción exacta:** El dueño revisa «guion» (lees el texto, lo corriges ahí mismo si quieres y lo apruebas): `npm run revisar -- --proyecto=montes_mas_altos --paso=guion`
- **Lee SOLO:** `proyectos/montes_mas_altos/PIZARRON.md`
- **PROHIBIDO leer (ahorro de contexto):** `AVANCE.md` completo, `qa_resultados.json` completo, `utileria/anclasPalabras.js`, `libreria/*.js` enteros, respaldos (`.snapshots/`, `piezas_previas/`), beats ya aprobados que no vayas a tocar ni skills de otras estaciones.
