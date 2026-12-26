# PIZARRON — cristiano_otras_decisiones

> **Estado vivo automático (0 tokens).** Punto único de entrada para retomar el proyecto con cualquier modelo. No edites este archivo a mano (`npm run pizarron -- --proyecto=cristiano_otras_decisiones`).

- **Título:** Cristiano: ¿y si hubiera tomado otras decisiones?
- **Estado:** **EN CURSO · escenas** · 15 beats (97.7 s) · **Estilo:** Cómic 2D · cara aprobada · **Skill visual:** `vc-laboratorio2d`
- **Gasto acumulado:** 22.4 M tokens (~14.8 USD API) · recargado 0.2 M

## Estaciones
| Estación | Estado | Detalle |
|---|---|---|
| 1. Guion | ✅ | `guion.json` (15 beats, 42 SFX) · `investigacion.md` ✓ |
| 1b. Estilo | ✅ | «Cómic 2D · cara aprobada» (`laboratorio_2d` + `laboratorio_con_personajes`) |
| 2. Dirección | ✅ | `storyboard.md` ✓ · `direccion.md` (enfoque ✓, alt 7/3, crítica 6/3) |
| 3. Audio | ✅ | 97.7 s · QA audio: aprobado · `sonidos.json` ✓ |
| 4. Escenas | ✅ | 15/15 beats (escenas.json (escenas/2)) · `FICHA_ESCENAS.md` ✓ |
| 5. Cierre | ⏳ | Fase `final` · OK (11): pre_vuelo, mezcla, juez_direccion, contraste, ver_beats, preview… · **Falla:** estetica |
| 6. Publicación | ⬜ | Pendiente (`publicacion.md`) |

## Bloqueos y fallos activos
- [estetica] Estética 41.7/100 por debajo del umbral 43.1 (calibrado con referencias buenas vs videos propios). Peores beats: beat_10 (18.3: degradados, velos y grano que ensucian el color (las referencias usan zonas de color limpio); saturación excesiva en zonas grandes; el contenido se amontona arriba) · beat_13 (22: saturación excesiva en zonas grandes; el tercio inferior está vacío; degradados, velos y grano que ensucian el color (las referencias usan zonas de color limpio)) · beat_06 (22.9: degradados, velos y grano que ensucian el color (las referencias usan zonas de color limpio); saturación excesiva en zonas grandes; el contenido se amontona arriba). Mira salida/cristiano_otras_decisiones/estetica_peores.png.

## Últimas decisiones del dueño (extracto de AVANCE.md)
- **Decisiones del dueño:** 2026-12-24 · Guion: aprobó la voz ajustada de 15 beats con un cambio en el beat 04. La segunda frase pasa a ser: «Un diario italiano acusó a Florentino Pérez de influir para…

## Siguiente paso (contexto mínimo obligatorio)
- **Estación:** `escenas` · **Modelo recomendado:** `Opus / Pro (creativo/visual)`
- **Skill única a cargar:** `vc-laboratorio2d`
- **Acción exacta:** Corregir únicamente estetica (beat_06, beat_10, beat_13) y relanzar `npm run cerrar -- --proyecto=cristiano_otras_decisiones`
- **Lee SOLO:** `proyectos/cristiano_otras_decisiones/PIZARRON.md`, `proyectos/cristiano_otras_decisiones/FICHA_ESCENAS.md`, `salida/cristiano_otras_decisiones/estetica_peores.png`, `proyectos/cristiano_otras_decisiones/escenas.json`
- **PROHIBIDO leer (ahorro de contexto):** `AVANCE.md` completo, `qa_resultados.json` completo, `utileria/anclasPalabras.js`, `libreria/*.js` enteros, respaldos (`.snapshots/`, `piezas_previas/`), beats ya aprobados que no vayas a tocar ni skills de otras estaciones.
