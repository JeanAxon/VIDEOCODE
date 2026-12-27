# PIZARRON — desenchufas_tus_aparatos_todos

> **Estado vivo automático (0 tokens).** Punto único de entrada para retomar el proyecto con cualquier modelo. No edites este archivo a mano (`npm run pizarron -- --proyecto=desenchufas_tus_aparatos_todos`).

- **Título:** Si desenchufas tus aparatos todos los días, no estás ahorrando casi nada de luz
- **Modo:** pesado
- **Quién hace y quién revisa:** guion: lo hace un agente, lo revisa un control automático · imagenes: lo hace un agente, lo revisa un control automático · voz: lo hace un agente, lo revisa un control automático · publicacion: lo hace un agente, lo revisa un control automático
- **Estado:** **EN CURSO · escenas** · 13 beats (104.3 s) · **Estilo:** Estudio 3D · **Skill visual:** `vc-estudio3d`

## Estaciones
| Estación | Estado | Detalle |
|---|---|---|
| 1. Guion | ✅ | `guion.json` (13 beats, 45 SFX) · `investigacion.md` ✓ |
| 1b. Estilo | ✅ | «Estudio 3D» (`estudio_3d` + `3d_con_rotulos_2d`) |
| 2. Dirección | ✅ | `storyboard.md` ✓ · `direccion.md` (enfoque ✓, alt 5/3, crítica 7/3) |
| 3. Audio | ✅ | 104.3 s · QA audio: aprobado · `sonidos.json` ✓ |
| 4. Escenas | ✅ | 13/13 beats (beats/*.js) · `FICHA_ESCENAS.md` ✓ |
| 5. Cierre | ⏳ | Fase `previo` · OK (8): pre_vuelo, mezcla, contraste, ritmo, visual, preview… · **Falla:** piezas |
| 6. Publicación | ⬜ | Pendiente (`publicacion.md`) |

## Bloqueos y fallos activos
- [piezas] «recibo» parece otra cosa: «Un cartel o tarjeta rígida, más que una hoja de papel».
- [piezas] Sin juzgar: ciega_b4698fc556.png, ciega_dcc3e5c87f.png, ciega_2eb15fcbbd.png. Lo hace un agente NUEVO, con el encargo de salida/<id>/piezas/encargo_juez.md.

## Últimas decisiones del dueño (extracto de AVANCE.md)
- **Decisiones del dueño (2026-12-27, en el chat):** Modo **Pesado**, con la **gráfica local** en vez de Colab.

## Siguiente paso (contexto mínimo obligatorio)
- **Estación:** `escenas` · **Modelo recomendado:** `Opus / Pro (creativo/visual)`
- **Skill única a cargar:** `vc-estudio3d`
- **Acción exacta:** Corregir únicamente piezas y relanzar `npm run cerrar -- --proyecto=desenchufas_tus_aparatos_todos`
- **Lee SOLO:** `proyectos/desenchufas_tus_aparatos_todos/PIZARRON.md`, `proyectos/desenchufas_tus_aparatos_todos/FICHA_ESCENAS.md`, `salida/desenchufas_tus_aparatos_todos/preview.png`
- **PROHIBIDO leer (ahorro de contexto):** `AVANCE.md` completo, `qa_resultados.json` completo, `utileria/anclasPalabras.js`, `libreria/*.js` enteros, respaldos (`.snapshots/`, `piezas_previas/`), beats ya aprobados que no vayas a tocar ni skills de otras estaciones.
