# PIZARRON — messi_estatura

> **Estado vivo automático (0 tokens).** Punto único de entrada para retomar el proyecto con cualquier modelo. No edites este archivo a mano (`npm run pizarron -- --proyecto=messi_estatura`).

- **Título:** Messi iba a medir 1,60
- **Modo:** pesado
- **Quién hace y quién revisa:** imagenes: lo hace un agente, lo revisa el dueño · publicacion: lo hace el dueño, lo revisa el dueño
- **Estado:** **MP4 LISTO · Falta publicación** · 23 beats (181.6 s) · **Estilo:** Estudio 3D · **Skill visual:** `vc-estudio3d`
- **Gasto acumulado:** 8.4 M tokens (~2.1 USD API)

## Estaciones
| Estación | Estado | Detalle |
|---|---|---|
| 1. Guion | ✅ | `guion.json` (23 beats, 182 SFX) · `investigacion.md` ✓ |
| 1b. Estilo | ✅ | «Estudio 3D» (`estudio_3d` + `3d_con_rotulos_2d`) |
| 2. Dirección | ✅ | `storyboard.md` ✓ · `direccion.md` (enfoque ✓, alt 6/3, crítica 0/3) |
| 3. Audio | ✅ | 181.6 s · QA audio: aprobado · `sonidos.json` ✓ |
| 4. Escenas | ✅ | 23/23 beats (beats/*.js) · `FICHA_ESCENAS.md` ✓ |
| 5. Cierre | ✅ | MP4 cerrado (`salida/messi_estatura/messi_estatura.mp4`) |
| 6. Publicación | ⏳ | Pendiente (`publicacion.md`) |

## Bloqueos y fallos activos
- Ningún fallo registrado en las compuertas corridas hasta ahora.

## Últimas decisiones del dueño (extracto de AVANCE.md)
- **Decisiones del dueño (2026-12-24, con sus palabras):** **Estilo:** "elijo el estilo 3d para el video". Es la propuesta `estudio` (Estudio 3D). Lo dijo en el chat, no con el botón: falta que quede a…

## Siguiente paso (contexto mínimo obligatorio)
- **Estación:** `publicacion` · **Modelo recomendado:** `ninguno: no se lanzan agentes`
- **Skill única a cargar:** `ninguna`
- **Acción exacta:** Lo hace el dueño: `npm run manual -- --proyecto=messi_estatura --paso=publicacion`
- **Lee SOLO:** `proyectos/messi_estatura/PIZARRON.md`
- **PROHIBIDO leer (ahorro de contexto):** `AVANCE.md` completo, `qa_resultados.json` completo, `utileria/anclasPalabras.js`, `libreria/*.js` enteros, respaldos (`.snapshots/`, `piezas_previas/`), beats ya aprobados que no vayas a tocar ni skills de otras estaciones.
