# PIZARRON — cajero_billete_falso

> **Estado vivo automático (0 tokens).** Punto único de entrada para retomar el proyecto con cualquier modelo. No edites este archivo a mano (`npm run pizarron -- --proyecto=cajero_billete_falso`).

- **Título:** El cajero te dio un billete falso: qué hacer antes de entregarlo
- **Estado:** **PUBLICADO el 2026-12-24** · 13 beats (84.1 s) · **Estilo:** Dibujo 2D del cajero · **Skill visual:** `vc-laboratorio2d`
- **Gasto acumulado:** 46.4 M tokens (~33.3 USD API) · recargado 0.8 M

## Estaciones
| Estación | Estado | Detalle |
|---|---|---|
| 1. Guion | ✅ | `guion.json` (13 beats, 32 SFX) · `investigacion.md` ✓ |
| 1b. Estilo | ✅ | «Dibujo 2D del cajero» (`laboratorio_2d` + `laboratorio_con_personajes`) |
| 2. Dirección | ✅ | `storyboard.md` ✓ · `direccion.md` (enfoque ✓, alt 5/3, crítica 6/3) |
| 3. Audio | ✅ | 84.1 s · QA audio: aprobado |
| 4. Escenas | ✅ | 13/13 beats (escenas.json (escenas/2)) · `FICHA_ESCENAS.md` ✓ |
| 5. Cierre | ⏳ | Fase `final` · OK (12): pre_vuelo, ver_beats_1_6, visual, ver_beats_7_12, ver_beats_13_13, ritmo… · **Falla:** estetica |
| 6. Publicación | ✅ | `publicacion.md` ✓ · `exportes/` ✓ |

## Bloqueos y fallos activos
- [estetica] Estética 24.6/100 por debajo del umbral 43.1 (calibrado con referencias buenas vs videos propios). Peores beats: beat_11 (14.3: degradados, velos y grano que ensucian el color (las referencias usan zonas de color limpio); contraste de luz excesivo; el contenido se amontona arriba) · beat_04 (18.2: degradados, velos y grano que ensucian el color (las referencias usan zonas de color limpio); saturación excesiva en zonas grandes; el contenido se amontona arriba) · beat_12 (20: degradados, velos y grano que ensucian el color (las referencias usan zonas de color limpio); contraste de luz excesivo; negros y blancos puros en exceso). Mira salida/cajero_billete_falso/estetica_peores.png.

## Últimas decisiones del dueño (extracto de AVANCE.md)
- **Decisiones del dueño:** 2026-12-23: aceptó hacer un video hermano de `cajero_no_entrego_dinero` con el tema «El cajero te dio un billete falso»: «Empieza el guion».

## Siguiente paso (contexto mínimo obligatorio)
- **Estación:** `publicado` · **Modelo recomendado:** `ninguno: no se lanzan agentes`
- **Skill única a cargar:** `vc-aprender (solo si hay capturas sin leer)`
- **Acción exacta:** No hay nada que producir. Cuando el video deje de crecer, el dueño deja sus capturas en `rendimiento/` y se corre `npm run rendimiento`
- **Lee SOLO:** `proyectos/cajero_billete_falso/PIZARRON.md`, `proyectos/cajero_billete_falso/guion.json`
- **PROHIBIDO leer (ahorro de contexto):** `AVANCE.md` completo, `qa_resultados.json` completo, `utileria/anclasPalabras.js`, `libreria/*.js` enteros, respaldos (`.snapshots/`, `piezas_previas/`), beats ya aprobados que no vayas a tocar ni skills de otras estaciones.
