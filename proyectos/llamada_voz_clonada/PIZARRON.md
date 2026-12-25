# PIZARRON — llamada_voz_clonada

> **Estado vivo automático (0 tokens).** Punto único de entrada para retomar el proyecto con cualquier modelo. No edites este archivo a mano (`npm run pizarron -- --proyecto=llamada_voz_clonada`).

- **Título:** Tu hijo llora al teléfono, pero acaba de entrar por la puerta
- **Estado:** **EN CURSO · escenas** · 22 beats (162.6 s) · **Estilo:** La puerta en 3D · **Skill visual:** `vc-estudio3d`

## Estaciones
| Estación | Estado | Detalle |
|---|---|---|
| 1. Guion | ✅ | `guion.json` (22 beats, 60 SFX) · `investigacion.md` ✓ |
| 1b. Estilo | ✅ | «La puerta en 3D» (`estudio_3d` + `3d_con_rotulos_2d`) |
| 2. Dirección | ✅ | `storyboard.md` ✓ · `direccion.md` (enfoque ✓, alt 7/3, crítica 6/3) |
| 3. Audio | ✅ | 162.6 s · QA audio: aprobado · `sonidos.json` ✓ |
| 4. Escenas | ✅ | 22/22 beats (beats/*.js) · `FICHA_ESCENAS.md` ✓ |
| 5. Cierre | ⏳ | Fase `previo` · OK (8): pre_vuelo, mezcla, contraste, ritmo, visual, ver_beats… · **Falla:** piezas |
| 6. Publicación | ✅ | `publicacion.md` ✓ · faltan exportes MP4 |

## Bloqueos y fallos activos
- [piezas] Sin juzgar: ciega_311072e33c.png, ciega_f9710b8f01.png, ciega_68812d4c08.png, ciega_47757b8cae.png, ciega_44d3a420bb.png, ciega_a2fe74d61e.png, ciega_4e0cc0766f.png, ciega_ba7ef286f1.png, ciega_3f23cee4a5.png, ciega_d1182e3be5.png, ciega_b0147f29e5.png, ciega_d97ab270c3.png, ciega_81db53d3c9.png, ciega_978daf4904.png, ciega_748839ceaf.png. Lo hace un agente NUEVO, con el encargo de salida/<id>/piezas/encargo_juez.md.

## Últimas decisiones del dueño (extracto de AVANCE.md)
- **Decisiones del dueño:** 2026-12-24 · Guion APROBADO: «Apruebo con el cambio». El cambio es solo en el beat 15, cuya primera frase queda: «Si sigues en la llamada hazle una pregunta que solo él pued…
- **Encargo del dueño (2026-12-24, sus palabras):** haz un nuevo video viral con videocode

## Siguiente paso (contexto mínimo obligatorio)
- **Estación:** `escenas` · **Modelo recomendado:** `Opus / Pro (creativo/visual)`
- **Skill única a cargar:** `vc-estudio3d`
- **Acción exacta:** Corregir únicamente piezas y relanzar `npm run cerrar -- --proyecto=llamada_voz_clonada`
- **Lee SOLO:** `proyectos/llamada_voz_clonada/PIZARRON.md`, `proyectos/llamada_voz_clonada/FICHA_ESCENAS.md`, `salida/llamada_voz_clonada/preview.png`
- **PROHIBIDO leer (ahorro de contexto):** `AVANCE.md` completo, `qa_resultados.json` completo, `utileria/anclasPalabras.js`, `libreria/*.js` enteros, respaldos (`.snapshots/`, `piezas_previas/`), beats ya aprobados que no vayas a tocar ni skills de otras estaciones.
