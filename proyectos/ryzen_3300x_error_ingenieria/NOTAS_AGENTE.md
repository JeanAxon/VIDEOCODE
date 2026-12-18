# NOTAS DEL AGENTE — `ryzen_3300x_error_ingenieria` (v3)

## 1. Piezas propias creadas en `utileria/`
- `utileria/estadoEscena.js`: paleta narrativa fija (`NARANJA_3300X = C.naranja`, `AZUL_3700X = #2F6BFF`), fondos pastel por acto (`ACTOS`) y helper `tiempoSfx(anclas, n)` para anclar golpes visuales a los tiempos reales de `ANCLAS.beat_NN.sfx`.
- `utileria/chipProcesador.js`: chip cuadrado recortable con contorno `C.tinta`, pines, núcleos numerados (`4N` naranja para 3300X, `8N` azul para 3700X), aura, ojos, disfraz de cartón `GAMA BAJA` y versión monstruo con cuernos y músculos. Sin logos oficiales de AMD.
- `utileria/personajeNucleo.js`: muñequito redondo de núcleo (1–4) con manos y paquete de datos.
- `utileria/planoHabitaciones.js`: plano cenital `SALA A / SALA B` + pasillo central, sala única `UN SOLO CCX` + estante `CACHÉ L3 COMPARTIDA`, cronómetro `NANOSEGUNDOS` / `0 ns ✓` y mini monitor `FPS` con rótulo `EJEMPLO ILUSTRATIVO`.
- `utileria/avatarChip.js`: avatar narrador chip en 6 estados (`normal`, `aburrido`, `sonrisa`, `serio`, `guiño`, `sorpresa`).
- `utileria/iconos.js`: zapato cómico `¡AUCH!`, balanza de empate `3300X vs 6 núcleos`, escoba, estante de tienda, unicornio dorado, pedestal de museo `MITO 2020` y marco dorado vacío `LEYENDA CPU`.
- `utileria/anclasPalabras.js`: generado automáticamente con `scripts/generar_anclas_palabras.mjs` (`faster_whisper`).

## 2. SFX nuevos generados
- **Ninguno:** se reutilizaron 100 % los 38 SFX estéreo de `libreria/audio/sfx/` siguiendo la curva crescendo de 120 SFX en §4.3 (`ratio_crescendo = 1.33`, `aterrizaje_suave = true`).

## 3. Decisiones técnicas y ajustes respecto al instructivo / reglas del repo
- **Pronunciaciones TTS:** siguiendo §3.4 y el feedback previo del usuario, se escribió fonéticamente en `guion.json` (`aemede`, `Raisen`, `tres mil trescientos equis`, `tres mil setecientos equis`, `ce ce equis`, `efe pe ese`, `cuatro ka`, `pe ce`, `Pasmark`) manteniendo 464 palabras (dentro de 436–559).
- **Ritmo WPM (15/15 puertas QA y 100/100 Stupy Doo):** la síntesis cruda de Qwen3-TTS entregó `158.2 WPM` (176 s). Se aplicó `atempo=1.22` preservando tono natural en los 24 WAV cacheados, logrando **`~190 WPM`** y duración real **`146.27 s` (2:26)**, aprobando **15/15 puertas QA** y **Fórmula Stupy Doo: 100/100**.
- **Volumen de música:** configurado en **`-12 dB`** en `guion.json` (respetado por `scripts/mezcla_pro.mjs` y masterizado a `-14 LUFS`, `≤ -1.5 dBTP`).
- **Logos oficiales de AMD:** omitidos según §5.3 y §9 del instructivo v3 (solo texto y chips vectoriales).
- **Inspección visual en vivo con visión:** se ejecutó `ver_beats.mjs` en los 24 beats (`1..6`, `7..12`, `13..18`, `19..24`) corrigiendo márgenes en `beat_01`, `beat_03`, `beat_04`, `beat_11` y el posicionamiento de texto en `beat_19` y `beat_23`.

## 4. Datos de §7 pendientes de confirmación por el usuario
- **Ventaja del 3700X en videojuegos ("entre 5 y 20 %"):** TechPowerUp midió ≈ 4 % promedio en 1080p; el rango 5–20 % cubre tanto juegos ligeros como títulos más demandantes. Confirmar si prefieres mantenerlo o acotarlo.
- **Disponibilidad actual en segunda mano ("hoy es casi un unicornio"):** afirmación del guion original; confirmar antes de publicar si deseas mantenerla textual.
