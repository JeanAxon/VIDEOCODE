# PIZARRON — trueno_cuenta_segundos

> **Estado vivo automático (0 tokens).** Punto único de entrada para retomar el proyecto con cualquier modelo. No edites este archivo a mano (`npm run pizarron -- --proyecto=trueno_cuenta_segundos`).

- **Título:** ¿A qué distancia cayó ese rayo? Cuenta los segundos
- **Estado:** **TERMINADO** · 6 beats (38.2 s) · **Estilo:** Ella y su perro, de cerca · **Skill visual:** `vc-laboratorio2d`
- **Gasto acumulado:** 30.7 M tokens (~21.9 USD API)

## Estaciones
| Estación | Estado | Detalle |
|---|---|---|
| 1. Guion | ✅ | `guion.json` (6 beats, 42 SFX) · `investigacion.md` ✓ |
| 1b. Estilo | ✅ | «Ella y su perro, de cerca» (`laboratorio_2d` + `laboratorio_con_personajes`) |
| 2. Dirección | ✅ | `storyboard.md` ✓ · `direccion.md` (enfoque ✓, alt 5/3, crítica 18/3) |
| 3. Audio | ✅ | 38.2 s · QA audio: aprobado · `sonidos.json` ✓ |
| 4. Escenas | ✅ | 6/6 beats (escenas.json (escenas/2)) · `FICHA_ESCENAS.md` ✓ |
| 5. Cierre | ✅ | MP4 cerrado (`salida/trueno_cuenta_segundos/trueno_cuenta_segundos.mp4`) |
| 6. Publicación | ✅ | `publicacion.md` ✓ · `exportes/` ✓ |

## Bloqueos y fallos activos
- Ningún fallo registrado en las compuertas corridas hasta ahora.

## Últimas decisiones del dueño (extracto de AVANCE.md)
- **Fotogramas aprobados por el dueño (2026-12-24):** registrado en AVANCE.md
- **Storyboard aprobado por el dueño (2026-12-24):** Aprobado completo, con el vecino mayor en los beats 04 y 06.
- **Estilo elegido por el dueño (2026-12-24):** «Ella y su perro, de cerca» (`estilo.json` → `cerca`): dibujo animado de noche, laboratorio 2D con personajes. Muestra en `proyectos/trueno_cuenta_segund…

## Siguiente paso (contexto mínimo obligatorio)
- **Estación:** `terminado (aprendizaje post-publicación)` · **Modelo recomendado:** `Sonnet / Flash`
- **Skill única a cargar:** `vc-aprender`
- **Acción exacta:** Video cerrado. El dueño deja sus capturas de Día 2 y Día 7 en `rendimiento/`; luego una sola pasada para todos los videos: `npm run rendimiento`
- **Lee SOLO:** `proyectos/trueno_cuenta_segundos/PIZARRON.md`, `RENDIMIENTO.md`
- **PROHIBIDO leer (ahorro de contexto):** `AVANCE.md` completo, `qa_resultados.json` completo, `utileria/anclasPalabras.js`, `libreria/*.js` enteros, respaldos (`.snapshots/`, `piezas_previas/`), beats ya aprobados que no vayas a tocar ni skills de otras estaciones.
