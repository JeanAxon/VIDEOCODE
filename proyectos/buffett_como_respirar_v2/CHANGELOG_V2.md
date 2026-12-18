# CHANGELOG_V2 — `buffett_como_respirar_v2` (Anexo D · Versión Larga 2:35)

Fecha de ejecución: **3 de diciembre de 2026**
Proyecto base preservado intacto en: `proyectos/buffett_como_respirar/`
Proyecto v2 creado en: `proyectos/buffett_como_respirar_v2/`

---

## 1. Decisiones y cambios aplicados frente a v1

### Guion y estructura (Anexo D + Sección 0 + Anexo B + Anexo C)
- **Actualidad verificada (3 dic 2026):** se incorporó el fallecimiento de Warren Buffett el martes 1 de diciembre de 2026 a los 96 años, usando `"el martes"` en el gancho (L1) y `"Se fue hace unos días, a los noventa y seis años…"` en el cierre (L8). Fortuna referida únicamente como `"más de cien mil millones de dólares"`, sin citas inventadas.
- **Formato largo elegido (Anexo D, > 2 min):** 8 beats (`beat_01`..`beat_08`), ~422 palabras, duración real medida por locución Qwen3-TTS: **155.17 s (2:35, 4655 frames @ 30 fps)**.
- **Re-ganchos cada 20–30 s:**
  - Fin de L4 → `¿Y SI EL PRECIO CAE MAÑANA?`
  - Fin de L5 → `LA REGLA 3 ES LA QUE MÁS DUELE`
  - Fin de L6 → `PERO LA 4 LO HIZO MILLONARIO`
- **Ejemplos históricos verificados (Anexo D):**
  - L4: Chocolatería sencilla en California (1972, See's Candies sin logos) → clientes fieles y miles de millones en retorno.
  - L5: Crisis financiera de 2008 → Buffett compró empresas sólidas con efectivo mientras los mercados entraban en pánico.
  - L6: Burbuja puntocom de finales de los años 90 → evitó lo que no entendía y protegió su capital al estallar la burbuja.
  - L7: Primeras acciones a los 11 años (1942) → bola de nieve temprana y explosión patrimonial después de los 50 años.
- **Mecánicas de compartidos, guardados y comentarios (Anexos B y C):**
  - **L3 (Bucle abierto + miedo a equivocarse):** Tarjeta 4 tapada con candado vibrante + subtítulo especial `LA 4 LA ROMPEMOS CASI TODOS`.
  - **L5 (Espejo del vecino nervioso):** 3 siluetas 3D opacas con `?`, la central iluminada en amarillo `#FFD23F` + `¿QUIÉN ES EL VECINO NERVIOSO DE TU FAMILIA?`.
  - **L7 (Costo cualitativo de esperar):** `CADA AÑO QUE ESPERAS, LA BOLA ES MÁS CHICA` + hit-stop al cruzar `50 AÑOS`.
  - **L8 (Tarjeta final guardable + salida clara + pregunta de bandos):** lista de las 4 reglas + `EMPIEZA HOY, AUNQUE SEA CON POCO` + `¿VECINO NERVIOSO O EL QUE SABE ESPERAR?` + corte limpio al frame 0 para bucle.

### Dirección de arte, 3D y capa editorial (`utileria/`)
- **Arco cromático "De luto a color":** L1 en tinta `#14161A` con desaturación al 80% → color pleno saturado por regla (mostaza `#F2B33D`, verde `#1FA463` / corte duro rojo `#E5372B`, azul acero `#3B6EA5`, azul invierno `#2E5273` → dorado `#E0A43B`) → retorno a luto/dorado en L8.
- **Tablero compactado:** se redujo el tablero crema para dejar visibles los fondos saturados por regla.
- **Nuevos props 3D cel-shaded opacos con aristas negras (`#1A1B1E`, grosor contorno 1.9):**
  - `utileria/tarjetas_reglas.js` (4 tarjetas 2×2 + candado 3D + llave dorada de desbloqueo)
  - `utileria/balanza.js` (balanza de latón/madera + `crearChocolateria1972`)
  - `utileria/extras_anexo_d.js` (`crearSiluetasEspejo`, `crearPeriodicoCrisis2008`, `crearBurbujaPuntocom`, `crearCalendarioAcciones11`)
- **Capa editorial v2 (`utileria/capa_editorial.js`):**
  - Subtítulos **karaoke palabra por palabra** alineados con `faster_whisper` (`utileria/anclasPalabras.js`), 52–54 px ExtraBold, blanco con trazo negro 8 px y palabra activa en amarillo `#FFD23F` con pop de escala, ubicados en la banda segura `y: 665–860` / `x: 48–620` (se eliminó la píldora inferior insegura de v1).
  - Portada frame 0 sin fundido (`MURIÓ WARREN BUFFETT` + cinta de luto + `1930 – 2026 · 96 AÑOS`).
  - Odómetro animado `$ 100.000.000.000+`, píldora `REGLA n/4`, reloj de vida `6 AÑOS ─▶ 96 AÑOS` y tarjeta final guardable.

### Ingeniería de audio
- **Locución:** sintetizada con Qwen3-TTS (`narrador_principal`), procesada con cadena vocal profesional (HPF 80 Hz, EQ sustractiva/aditiva, de-esser, compresor, loudnorm −16 LUFS).
- **Música 120 BPM sin copyright (`libreria/audio/musica/buffett_pulso_v2.wav`):** generada por `generar_musica_v2.py` desde `fondo_adictivo_v1.wav` con automatización por secciones: silencio + sub-drop 45 Hz en L1, entrada de groove en L2, filtro paso-bajo + corte seco en L3, progresión L4–L6, silencio táctico total de 0.35 s al cierre de L7 y resolución cálida en L8.
- **Masterización (`mezcla_pro.mjs`):**
  - Integrado: **−14.2 LUFS** (objetivo −14 ± 1 LUFS)
  - Pico verdadero: **−2.5 dBTP** (objetivo ≤ −1.5 dBTP)
  - Rango dinámico (LRA): **2.2 LU** (objetivo ≤ 7 LU)

---

## 2. Entregables generados (`salida/buffett_como_respirar_v2/`)
- `FINAL_buffett_como_respirar_v2.mp4` — Master final **1080×1920 @ 30 fps**, H.264 High, `yuv420p`, `+faststart`, AAC 192 kbps 48 kHz.
- `portada_frame_0_1080x1920.png` — Portada manual lista para subir en Facebook.
- `qa_f0.png`, `qa_regla1.png`, `qa_bola50.png` — 3 capturas de control de calidad.
- `preview.png` — Hoja de contactos de 24 frames de todo el video.

---

## 3. Pendiente / Recomendaciones al publicar
- Subir `FINAL_buffett_como_respirar_v2.mp4` directamente en Facebook (sin marcas de agua de otras redes) y seleccionar `portada_frame_0_1080x1920.png` como portada manual.
- Usar el copy exacto del **Anexo B.2** (verificando `"Buffett"` con doble t, máx. 3 hashtags `#WarrenBuffett #FinanzasPersonales #Inversión` y aviso `"Contenido educativo, no es asesoría financiera."`).
- Fijar el primer comentario del **Anexo B.4** a los 1–2 minutos y responder comentarios en la primera hora.
- Revisar Meta Insights a las 2 h, 24 h y 72 h (metas Anexo D: vistas 3 s ≥ 60 %, vistas > 5 s altas, retención promedio ≥ 25–30 %).
