# PIZARRON — orejas_crecen_edad

> **Estado vivo automático (0 tokens).** Punto único de entrada para retomar el proyecto con cualquier modelo. No edites este archivo a mano (`npm run pizarron -- --proyecto=orejas_crecen_edad`).

- **Título:** Tu oreja ya no mide lo mismo que a tus veinte
- **De prueba:** fuera del plan del canal y no se publica. Si al dueño le gusta: `npm run prueba -- --proyecto=orejas_crecen_edad --oficial --confirmado-en-chat`
- **Estado:** **EN CURSO · escenas** · 20 beats (153.7 s) · **Estilo:** La oreja de cerca en 3D · **Skill visual:** `video-3d-procedural-remotion`

## Estaciones
| Estación | Estado | Detalle |
|---|---|---|
| 1. Guion | ✅ | `guion.json` (20 beats, 0 SFX) · `investigacion.md` ✓ |
| 1b. Estilo | ✅ | «La oreja de cerca en 3D» (`3d_procedural` + `3d_con_rotulos_2d`) |
| 2. Dirección | ✅ | `storyboard.md` ✓ · `direccion.md` (enfoque ✓, alt 6/3, crítica 0/3) |
| 3. Audio | ✅ | 153.7 s · QA audio: aprobado |
| 4. Escenas | ⏳ | 0/20 beats (sin escenas) · `FICHA_ESCENAS.md` ✓ · faltan: beat_01, beat_02, beat_03, beat_04, beat_05… |
| 5. Cierre | ⬜ | Aún no se ha corrido `npm run cerrar` |
| 6. Publicación | ⬜ | Pendiente (`publicacion.md`) |

## Bloqueos y fallos activos
- [qa] `pausas_largas_revelacion`: Solo 0 pausa(s) larga(s) de 0.8–1.2 s (mínimo 1). Deja respirar las revelaciones clave en vez de llenar con SFX.
- [qa] `sfx_por_beat`: Promedio de SFX por beat fuera de rango (0; objetivo 1–3 SFX/beat).
- [qa] `cortes_con_sfx`: Cortes con SFX (%) fuera de rango (0 %; objetivo >= 50 %).

## Últimas decisiones del dueño (extracto de AVANCE.md)
- **Decisiones:** 2026-12-24 · Guion APROBADO por el dueño con tres cambios: «Apruebo con cambios. Aplico los cambios en las partes 1, 9 y 19 y preparo las muestras de estilo». El resto del texto queda…
- **Encargo del dueño (2026-12-24, sus palabras):** creo que esto es buen material para hacer un video que pegue. Hay que armarlo tomando en cuenta los datos recogidos de mi cuenta con los anteriores v…

## Siguiente paso (contexto mínimo obligatorio)
- **Estación:** `escenas` · **Modelo recomendado:** `Opus / Pro (creativo/visual)`
- **Skill única a cargar:** `video-3d-procedural-remotion`
- **Acción exacta:** Construir utilería/escenas iniciales (beat_01..beat_04), capturar styleframes y actualizar FICHA_ESCENAS.md
- **Lee SOLO:** `proyectos/orejas_crecen_edad/PIZARRON.md`, `proyectos/orejas_crecen_edad/FICHA_ESCENAS.md`, `proyectos/orejas_crecen_edad/direccion.md`, `proyectos/orejas_crecen_edad/storyboard.md`
- **PROHIBIDO leer (ahorro de contexto):** `AVANCE.md` completo, `qa_resultados.json` completo, `utileria/anclasPalabras.js`, `libreria/*.js` enteros, respaldos (`.snapshots/`, `piezas_previas/`), beats ya aprobados que no vayas a tocar ni skills de otras estaciones.
