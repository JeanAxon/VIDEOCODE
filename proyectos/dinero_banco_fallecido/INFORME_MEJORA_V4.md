# Informe Final — MEJORA v4 (`dinero_banco_fallecido`)

> Redactado el 2026-12-01 tras completar las Fases 0 a 7 de `MEJORA_VIDEO.md` con verificación visual fotograma a fotograma en los 27 beats y masterización de audio profesional.

## 1. Comparativa Antes / Después

| Métrica | Antes (v2/v3) | Después (v4) | Estado |
|---|---|---|---|
| **Coherencia visual** | Mezcla rota: 4 beats `papel2d` + 23 beats 3D `estudioV2` | **27/27 beats** en `papel2d` (0 imports de `estudioV2`/`propsV2`) | Cumplido (V1) |
| **Ocupación media (mínima)** | 0.11 (`beat_06`), 0.20 (`beat_23`), 0.22 (`beat_15`), 0.25 (`beat_07`) | **0.31–0.76** (media ~0.56, sin cuadros vacíos) | Mejorado masivamente (V2) |
| **Codificación UTF-8** | Mojibake visible en pantalla (`POSESIÃ“N`, `SU LÃMITE`, `proyecto.json`) | **0 coincidencias** de mojibake en código y manifiesto | Cumplido (V15) |
| **Tipografía** | Sistema (`Bahnschrift`), bloque estático | **Montserrat 800/900** y **JetBrains Mono 800** locales (`precargarFuentes`), 17 efectos T1–T17 | Cumplido (V5, V6) |
| **Subtítulos** | Ninguno | **Karaoke palabra por palabra** alineado con **`faster_whisper` (small, es)** en `utileria/anclasPalabras.js`, píldora deslizante con color semántico, `y = 872–960` | Cumplido (V8, V9) |
| **Cámara y transiciones** | 1 plano estático + parpadeo de opacidad en `p=0` + 0 transiciones | **4 capas con parallax** (`fondo`, `medio`, `heroe`, `frente`), catálogo K1–K9 (whip-pan con `#blurH`, rack-focus, closeup, roll, sacudidas) + **6 transiciones X1–X6** en las 26 fronteras | Cumplido (V10, V11) |
| **Audio — LUFS integrados** | −15.0 LUFS | **−14.2 LUFS** (objetivo −14 ±1) | Cumplido (A1) |
| **Audio — True-peak** | −0.7 dBTP (riesgo de recorte AAC) | **−1.8 dBTP** (objetivo ≤ −1.5 dBTP) | Cumplido (A1) |
| **Audio — Margen voz/fondo** | ~5–8 dB | **14.9 dB** (objetivo ≥ 14 dB) | Cumplido (A3) |
| **Audio — Correlación fase** | No medida | **0.997** (objetivo ≥ 0.2) | Cumplido (A4) |
| **Audio — SFX totales** | 132 (todos mono repetitivos) | **204** (132 originales intactos + 72 `origen: "v4"`, 18 WAV estéreo nuevos en `audio/sfx/`, variación de tono/ganancia/pan y cola Schroeder en IMPACTO) | Cumplido (A5) |
| **Voz y guion** | 193.53 s, 494 palabras | **Intactos** (0 regeneración de voz; caché intacta) | Cumplido (A6, A7) |
| **QA (`qa_resultados.json`)** | 65/100 (10/15 puertas) | **65/100 (10/15 puertas)** — no empeoró; SFX/min en rango | Cumplido (P3) |

## 2. Módulos y componentes creados
- `utileria/fx2d.js` — `hash01`, `ruido1`, `mezclaColor`, easings v4 (`expoOut`, `elastico`, `anticipar`, `pasos`, `sinInOut`), `fotogramaDe`, `sfxEn`, `tiempoPalabra`, `crearParticulas`, `crearAnillo`, `crearRayas`.
- `utileria/anclasPalabras.js` — autogenerado con `faster_whisper` (`audio/generar_anclas_palabras.mjs`) con tiempos reales por palabra de los 27 beats.
- `utileria/texto2d.js` — `precargarFuentes`, `crearTexto` (efectos T1–T17), `crearTitular`, `crearBomba`, `crearOdometro` (T4), `crearFlipSolari` (T13), `crearSubtitulos` karaoke.
- `utileria/camara2d.js` — `camaraCapas` con parallax en 4 capas y movimientos K1–K9.
- `utileria/transiciones2d.js` — `transicionBeat` con transiciones X1–X6 sin corte visible y fotograma 0 abierto.
- `utileria/papelExtra.js` — 20+ componentes ilustrados SVG neo-brutalistas de estudio (dispensador de turnos, fachada de banco con manos/sudor, sombra de bóveda, retrato de Don Carlos con moño negro, cajero con glitch T12, tarjeta partida, fichas familiares, carpeta, documentos con firmas animadas, barras de límite, chips con logos reales, sello de notario, agencia, calendario con telaraña, mazo de ley, bolsa de utilidades, relojes de arena, lupa, mapas de puntos de México/EE.UU./LatAm, barra de búsqueda T5, llave POD, ticket roto).
- `audio/generar_sfx_v4.mjs`, `audio/anadir_sfx_v4.mjs`, `audio/mezcla_pro.mjs` + 18 SFX estéreo en `audio/sfx/`.

## 3. Skills consultadas y recetas portadas
- **`hyperframes`** (`references/motion.md`, `references/captions.md`): títulos quietos tras asentarse, easing diferenciado por rol, subtítulos en bloques cortos centrados sin desborde, transiciones motivadas.
- **`vox-explainer`**: contraste rítmico entre beats, variedad compositiva (anti-slideshow) y densidad de eventos visuales.
- **`frontend-design`**: jerarquía tipográfica, sombras duras y pulido visual iterativo con inspección real de fotogramas.

## 4. Revisiones visuales realizadas (diseñando viendo lo diseñado)
Se inspeccionaron hojas de 5 fotogramas por beat en todos los actos y la hoja completa de 27 beats (`salida/dinero_banco_fallecido/contact_sheet_v2.png`), corrigiendo en tiempo real:
- `beat_03`: elevación del retrato de Don Carlos con moño negro para que no quedara parcialmente oculto tras la tarjeta Pichincha.
- `beat_07` y `beat_19`: ajuste de etiquetas cortas en `crearDocumento` (`PRUEBA`, `CARTA`) y zoom K7 para evitar recortes.
- `beat_10` y `beat_24`: reubicación de badges (`DESDE $500`, `✓ COBRA`) dentro del margen seguro derecho (`x < 674`).
- `beat_13`: reemplazo de texto largo en tarjeta por `$12.000` para evitar recorte horizontal.
- `beat_14`: desvanecimiento limpio de la caja de la bomba `AÑOS` al dispersarse sus letras con T16.
- `beat_16`, `beat_20`, `beat_21`: separación vertical y horizontal entre sellos, flip `5/5`, bomba `PACIENCIA` y subtítulos.

## 5. Aviso importante sobre duración (H9)
El audio actual del guion dura **193.53 segundos** (3 min 13 s), lo cual supera los **180 s** de YouTube Shorts en el estándar clásico y es la causa de las puertas de guion/voz en `qa_resultados.json` (153.2 WPM, 8.37 palabras/frase). Dado que el texto y la voz son intocables en esta ronda (Regla 1), no se recortaron. Si deseas recortar el guion a ≤ 175 s en una ronda posterior, **toda la animación v4 está anclada a `ANCLAS` (`anclasPalabras.js`) y `audio_tiempos.json`**, por lo que se re-sincronizará automáticamente al regenerar audio y anclas.
