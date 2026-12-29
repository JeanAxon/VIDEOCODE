# PIZARRON — codigo_seis_numeros_v2

> **Estado vivo automático (0 tokens).** Punto único de entrada para retomar el proyecto con cualquier modelo. No edites este archivo a mano (`npm run pizarron -- --proyecto=codigo_seis_numeros_v2`).

- **Título:** El código de seis números
- **Modo:** pesado
- **Quién hace y quién revisa:** guion: lo hace un agente, lo revisa un control automático · imagenes: lo hace un agente, lo revisa un control automático · voz: lo hace un agente, lo revisa un control automático · publicacion: lo hace un agente, lo revisa un control automático
- **Estado:** **EN CURSO · escenas** · 15 beats (120.2 s) · **Estilo:** Estudio 3D con rótulos · **Skill visual:** `vc-estudio3d`

## Estaciones
| Estación | Estado | Detalle |
|---|---|---|
| 1. Guion | ✅ | `guion.json` (15 beats, 50 SFX) · `investigacion.md` ✓ |
| 1b. Estilo | ✅ | «Estudio 3D con rótulos» (`estudio_3d` + `3d_con_rotulos_2d`) |
| 2. Dirección | ✅ | `storyboard.md` ✓ · `direccion.md` (enfoque ✓, alt 5/3, crítica 4/3) |
| 3. Audio | ✅ | 120.2 s · QA audio: aprobado · `sonidos.json` ✓ |
| 4. Escenas | ✅ | 15/15 beats (beats/*.js) · `FICHA_ESCENAS.md` ✓ |
| 5. Cierre | ⏳ | Fase `previo` · OK (7): pre_vuelo, contraste, mezcla, visual, preview, ver_beats… · **Falla:** piezas, ritmo |
| 6. Publicación | ⬜ | Pendiente (`publicacion.md`) |

## Bloqueos y fallos activos
- [piezas] «escenario_sala_nocturna» parece otra cosa: «Los tres billetes parecen tarjetas o etiquetas beige planas con un óvalo impreso; la cortina de la ventana parece una fila de tubos/cilindros rígidos.».
- [piezas] «marco_foto_perfil» parece otra cosa: «Los tres cartelitos luminosos parecen gafetes o placas simples de plástico; el marco de 'PERFIL · TÚ' parece un porta-credencial o tablet gruesa de plástico gris.».
- [piezas] «escenario_cuarto_madrugada» parece otra cosa: «La sábana blanca doblada y el bulto de la cobija azul parecen una lámina rígida de plástico o cera moldeada en lugar de tela con pliegues; el cuadro en la pared parece una calcomanía plana sin marco real.».
- [ritmo] Ritmo visual en fallo (11): beat_05: sin novedad desde 29.0 s (máximo 3 s) | beat_05: sin novedad desde 35.2 s (máximo 3 s) | beat_06: sin novedad desde 35.2 s (máximo 3 s) | beat_06: sin novedad desde 41.4 s (máximo 3 s) | beat_07: sin novedad desde 45.6 s (máximo 3 s). Ejecuta: npm run ritmo -- --proyecto=codigo_seis_numeros_v2

## Últimas decisiones del dueño (extracto de AVANCE.md)
- **Decisiones del dueño:** **2026-12-27:** Rehacer «El código de seis números» desde cero en **3D · modo Pesado** porque el guion anterior necesita mejoras, el tema es muy común en el canal y conviene…

## Siguiente paso (contexto mínimo obligatorio)
- **Estación:** `escenas` · **Modelo recomendado:** `Opus / Pro (creativo/visual)`
- **Skill única a cargar:** `vc-estudio3d`
- **Acción exacta:** Corregir únicamente piezas, ritmo (beat_05, beat_06, beat_07) y relanzar `npm run cerrar -- --proyecto=codigo_seis_numeros_v2`
- **Lee SOLO:** `proyectos/codigo_seis_numeros_v2/PIZARRON.md`, `proyectos/codigo_seis_numeros_v2/FICHA_ESCENAS.md`, `salida/codigo_seis_numeros_v2/preview.png`, `proyectos/codigo_seis_numeros_v2/beats/beat_05.js`, `proyectos/codigo_seis_numeros_v2/beats/beat_06.js`, `proyectos/codigo_seis_numeros_v2/beats/beat_07.js`
- **PROHIBIDO leer (ahorro de contexto):** `AVANCE.md` completo, `qa_resultados.json` completo, `utileria/anclasPalabras.js`, `libreria/*.js` enteros, respaldos (`.snapshots/`, `piezas_previas/`), beats ya aprobados que no vayas a tocar ni skills de otras estaciones.
