# PIZARRON — sarten_en_llamas

> **Estado vivo automático (0 tokens).** Punto único de entrada para retomar el proyecto con cualquier modelo. No edites este archivo a mano (`npm run pizarron -- --proyecto=sarten_en_llamas`).

- **Título:** Sartén en llamas: nunca le eches agua
- **Modo:** pesado
- **Quién hace y quién revisa:** guion: lo hace un agente, lo revisa un control automático · imagenes: lo hace un agente, lo revisa un control automático · voz: lo hace un agente, lo revisa un control automático · publicacion: lo hace un agente, lo revisa un control automático
- **Estado:** **TERMINADO** · 14 beats (63.2 s) · **Estilo:** Estudio 3D: la historia de Carmen · **Skill visual:** `vc-estudio3d`
- **Gasto acumulado:** 79.1 M tokens (~28.9 USD API) · recargado 0.7 M

## Estaciones
| Estación | Estado | Detalle |
|---|---|---|
| 1. Guion | ✅ | `guion.json` (14 beats, 25 SFX) · `investigacion.md` ✓ |
| 1b. Estilo | ✅ | «Estudio 3D: la historia de Carmen» (`estudio_3d` + `3d_con_rotulos_2d`) |
| 2. Dirección | ✅ | `storyboard.md` ✓ · `direccion.md` (enfoque ✓, alt 6/3, crítica 12/3) |
| 3. Audio | ✅ | 63.2 s · QA audio: aprobado · `sonidos.json` ✓ |
| 4. Escenas | ✅ | 14/14 beats (beats/*.js) · `FICHA_ESCENAS.md` ✓ |
| 5. Cierre | ✅ | MP4 cerrado (`salida/sarten_en_llamas/sarten_en_llamas.mp4`) |
| 6. Publicación | ✅ | `publicacion.md` ✓ · `exportes/` ✓ |

## Bloqueos y fallos activos
- Ningún fallo registrado en las compuertas corridas hasta ahora.

## Últimas decisiones del dueño (extracto de AVANCE.md)
- **Decisiones de producción:** Predicción: 45 % (tipo cambio).
- **Decisiones del dueño (chat, 2026-12-29):** «hazlo en modo pesado y todo en automatico, entregame solo el video final».

## Siguiente paso (contexto mínimo obligatorio)
- **Estación:** `terminado (aprendizaje post-publicación)` · **Modelo recomendado:** `Sonnet / Flash`
- **Skill única a cargar:** `vc-aprender`
- **Acción exacta:** Video cerrado. Cuando el video deje de crecer, el dueño deja sus capturas en `rendimiento/` y con eso queda medido; luego una sola pasada para todos los videos: `npm run rendimiento`
- **Lee SOLO:** `proyectos/sarten_en_llamas/PIZARRON.md`, `RENDIMIENTO.md`
- **PROHIBIDO leer (ahorro de contexto):** `AVANCE.md` completo, `qa_resultados.json` completo, `utileria/anclasPalabras.js`, `libreria/*.js` enteros, respaldos (`.snapshots/`, `piezas_previas/`), beats ya aprobados que no vayas a tocar ni skills de otras estaciones.
