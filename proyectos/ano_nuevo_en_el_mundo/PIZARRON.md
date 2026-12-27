# PIZARRON — ano_nuevo_en_el_mundo

> **Estado vivo automático (0 tokens).** Punto único de entrada para retomar el proyecto con cualquier modelo. No edites este archivo a mano (`npm run pizarron -- --proyecto=ano_nuevo_en_el_mundo`).

- **Título:** Te perdiste el Año Nuevo y tienes 24 horas para alcanzarlo
- **Modo:** pesado
- **Quién hace y quién revisa:** guion: lo hace un agente, lo revisa el dueño · imagenes: lo hace un agente, lo revisa el dueño
- **Estado:** **EN CURSO · dueño (revisión)** · 16 beats · **Estilo:** Sin elegir · **Skill visual:** `vc-estilo`
- **Gasto acumulado:** 2.2 M tokens (~2.3 USD API)

## Estaciones
| Estación | Estado | Detalle |
|---|---|---|
| 1. Guion | ✅ | `guion.json` (16 beats, 0 SFX) · `investigacion.md` ✓ |
| 1b. Estilo | ⬜ | Sin estilo elegido por el dueño |
| 2. Dirección | ⬜ | Faltan `storyboard.md` y `direccion.md` |
| 3. Audio | ⬜ | Falta sintetizar voz (`audio_tiempos.json`) |
| 4. Escenas | ⬜ | 0/16 beats (sin escenas) · faltan: beat_01, beat_02, beat_03, beat_04, beat_05… |
| 5. Cierre | ⬜ | Aún no se ha corrido `npm run cerrar` |
| 6. Publicación | ⬜ | Pendiente (`publicacion.md`) |

## Bloqueos y fallos activos
- Ningún fallo registrado en las compuertas corridas hasta ahora.

## Últimas decisiones del dueño (extracto de AVANCE.md)
- **Decisiones del dueño (2026-12-25):** Guion e imágenes: los hacen agentes; los revisa el dueño, sin rondas de calidad.
- **Pedido del dueño (2026-12-25):** crea un video sobre las formas interesantes en las que se celebra el fin de año alrededor del mundo, quiero que sea un guion con el objetivo de mantener 100% de ret…

## Siguiente paso (contexto mínimo obligatorio)
- **Estación:** `dueño (revisión)` · **Modelo recomendado:** `ninguno: no se lanzan agentes`
- **Skill única a cargar:** `ninguna`
- **Acción exacta:** El dueño revisa «guion» (lees el texto, lo corriges ahí mismo si quieres y lo apruebas): `npm run revisar -- --proyecto=ano_nuevo_en_el_mundo --paso=guion`
- **Lee SOLO:** `proyectos/ano_nuevo_en_el_mundo/PIZARRON.md`
- **PROHIBIDO leer (ahorro de contexto):** `AVANCE.md` completo, `qa_resultados.json` completo, `utileria/anclasPalabras.js`, `libreria/*.js` enteros, respaldos (`.snapshots/`, `piezas_previas/`), beats ya aprobados que no vayas a tocar ni skills de otras estaciones.
