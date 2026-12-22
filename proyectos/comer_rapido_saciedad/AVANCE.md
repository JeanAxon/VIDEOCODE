# AVANCE — `comer_rapido_saciedad`

> Producción del 20–21 de diciembre de 2026 · perfil `editorial2d` · tema `ciencia_vibrante` · postproceso `optica_cine`.

## Estación 1 — Guion (`vc-guion` + `voz-canal`)

- Tema de salud cotidiana universal: comer rápido pierde la señal de saciedad (~20 min).
- Hechos verificados en `fuentes.md` (Harvard Health, Cleveland Clinic, metaanálisis de masticación 2015, estudio 6 vs 24 min).
- 3 variantes de gancho puntuadas con `npm run gancho`; ganadora: «Comes en siete minutos y tu cerebro aún no sabe que ya comiste.» (15/15 máquina, 14/14 rúbrica).
- `borrador_guion.md` → 16 beats · 353 palabras · ~119.5 s · `compilar:guion --solo-auditar` con **0 errores y 0 avisos**.
- `guion.json` compilado y `pre:vuelo` en verde.

## Estación 2 — Audio (`vc-audio`)

- Qwen3-TTS con voz `narrador_principal` + alineación de palabras (`faster_whisper`).
- Compuerta 1: `qa_guion_audio.json` **aprobado, 5/5 puertas, 0 fallos, 0 alertas**.
- SFX de Compuerta 2: 48 SFX (3 por beat), ligados a acciones reales del beat; `pre:vuelo` valida que existan en el catálogo.
- `auditar:audio`: 4/4 puertas (WPM 175.5, ducking 17.82 dB, LUFS −15.4, pico −1.6 dBFS, karaoke 353 palabras).
- `mezcla:pro --publicar`: LUFS −14.2 · LRA 4.3 · True Peak −1.8 dBFS.

## Estación 3 — Visual Editorial 2D (`vc-editorial2d`)

- Mundo persistente por beat en `utileria/mesa.js` (cocina `interior_calido`, dos comensales, mesa, reloj, polvo ambiental) + piezas en `utileria/piezas.js`.
- 16 beats en `beats/beat_NN.js`, cableados en `proyecto.js`, con 7 planos distintos, atmósfera cálida y transiciones variadas (X1–X4).
- `estado_plan`: no aplica (proyecto sin `PLAN_MAESTRO`).
- Styleframes: `ver_beats.png` de las 16 escenas; **aprobado por el usuario** en la compuerta de styleframes.
- `ver:beats` 1..16: **ok, 0 beats congelados, riqueza 100, 0 pares similares**.
- **Desviación documentada:** `auditoria_diseno_2d.mjs` lee `compositions/beat_NN.html` de la estructura HyperFrames; este proyecto usa el cableado vigente `beats/*.js + proyecto.js` (el mismo del demo oficial y el que consume `render_video.mjs`), por lo que el auditor estático no aplica. Sus criterios de fondo (zonas seguras, tamaños, determinismo, variedad, accesibilidad) se validan con `ver:beats`, `lint:beats` y el QA del MP4 real.

## Estación 4 — QA y render (`vc-render-qa`)

- QA completo: **19/19 puertas · 43 reglas · 0 fallos · 0 alertas · estado_general aprobado** (Fórmula 65/100, Ret/Eng 100/100).
- Render en Colab (Tesla T4, `h264_nvenc`): **3621 frames · 250–255 s · 38.46 MB** → `salida/comer_rapido_saciedad/comer_rapido_saciedad.mp4`.
- Corrección post-render: el auditor de contraste marcó 7 textos sin halo; se añadió contorno a las piezas SVG y se re-renderizó.
- Auditorías post-render finales: **hoja de contacto y frame 0 ✓ · flashes 2/s (≤3) ✓ · similitud 0 pares ✓ · contraste 0 violaciones (mín. 3.13:1) ✓**.
- `npm run hecho --con-render`: **LISTO (0 fallos, 1 aviso: gasto registrado pendiente)`.

## Estación 5 — Publicación

- `publicacion.md` listo (título, descripción con aviso legal y comentario fijado del minuto 1).
- Exportes por red y subida: pendientes de ejecutar tras la escucha humana de `mezcla_pro.wav`.

