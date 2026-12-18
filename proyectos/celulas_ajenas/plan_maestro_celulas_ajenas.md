# PLAN MAESTRO EN 2 FASES VERIFICABLES — `celulas_ajenas`

> **Producción Híbrida 3D Toon Científico-Cinematográfico + Overlays 2D (`modo: "hibrido"`, perfil editorial `"stupy_doo"`)** sobre el fenómeno del **quimerismo y microquimerismo humano** (casos documentados de Lydia Fairchild, investigaciones de J. Lee Nelson / Universidad de Washington y caso forense de donación de médula ósea en Alaska).
> **Fuente única de límites duros y perfiles:** [`reglas/limites_duros.json`](../../reglas/limites_duros.json). No copies umbrales numéricos a mano en el código; el motor lee el JSON y bloquea incumplimientos.
> **Catálogo cerrado de SFX:** [`libreria/audio/sfx/catalogo_sfx.json`](../../libreria/audio/sfx/catalogo_sfx.json).
>
> **Reglas operativas obligatorias:**
> 1. **Contexto mínimo:** lee solo [`reglas/API_LIBRERIA.md`](../../reglas/API_LIBRERIA.md) y [`reglas/limites_duros.json`](../../reglas/limites_duros.json). No leas `libreria/*.js` completos ni `utileria/anclasPalabras.js` completo.
> 2. **Dos fases estrictas:** **Fase 1 (Guion y Línea Física)** se congela y aprueba en Compuerta 1 (`0` tokens visuales) antes de abrir **Fase 2 (Dirección Técnica)** y escribir código de `beats/`.
> 3. **Candado real `--visto`:** `estado_plan.mjs --visto=A-B` exige evidencia vigente en `salida/celulas_ajenas/ver_beats_meta.json` (rango exacto cubierto + mismo hash SHA-1 de cada `beats/beat_XX.js` + PNG existente en disco + cero beats congelados).
> 4. **Revisor 3D/Híbrido:** en `modo: "hibrido"`, `ver:beats` ejecuta `motor/revisor.js` y escribe `salida/celulas_ajenas/ver_beats_revisor3d.json` (encuadre de objetos marcados con `etiquetar()`, frames vacíos y variación entre beats).
> 5. **Respaldos y estado vivo:** no edites `AUTO:ESTADO_PLAN` a mano. Crea snapshot (`node scripts/snapshots.mjs crear --proyecto=celulas_ajenas --etiqueta=<motivo>`) antes de cambios grandes.
> 6. **Escucha humana obligatoria antes de publicar:** `npm run auditar:audio` no sustituye escuchar completo `salida/celulas_ajenas/mezcla_pro.wav` y revisar fotogramas clave del MP4 final.

<!-- AUTO:ESTADO_PLAN:INICIO -->
## Estado vivo automático *(0 tokens · actualizado: 17/12/2026, 11:21:43)*
> **No edites este bloque a mano.** Refresca con `node scripts/estado_plan.mjs --proyecto=celulas_ajenas` · Marca tandas revisadas con visión con `--visto=1-6`, `--visto=7-12`, `--visto=13-18`, `--visto=19-24`, `--visto=mp4`.

**Progreso:** **8/9 pasos listos** · **Gasto:** 2,302,900 tokens (estimados) · 322% más vs. `cuenta_congelada` (545,827)

### ▶ SIGUIENTE PASO: `C2.5` — QA completo + mezcla pro (`−14 LUFS`) + render MP4
```bash
npm run qa -- --proyecto=celulas_ajenas && npm run mezcla:pro -- --proyecto=celulas_ajenas --publicar && npm run render:rapido -- --proyecto=celulas_ajenas && npm run tokens:runs
```

| Hecho | ID | Paso | Evidencia real en disco |
|---|---|---|---|
| [x] | C1.1 | Guion y manifiesto (`proyecto.json` + `guion.json`) | 24 beats · música: fondo_adictivo_v1 |
| [x] | C1.2 | Voz TTS + alineación (`audio` + `anclas:palabras`) | audio OK · anclas OK |
| [x] | C1.3 | Compuerta 1 QA (`--solo-guion-audio`) | puertas 11/11 · Stupy Doo 64/100 (VERDE) |
| [x] | C2.0 | Base visual + esqueletos (`--modo=hibrido`) + utilería | modo:hibrido · index:OK · proyecto.js:OK · utilería:6 · beats:24/24 |
| [x] | C2.1 | Tanda visual beats 1..6 + visión | revisado con visión (hash 269d75ebccc4) |
| [x] | C2.2 | Tanda visual beats 7..12 + visión | revisado con visión (hash d24b5248060f) |
| [x] | C2.3 | Tanda visual beats 13..18 + visión | revisado con visión (hash 27fc960ee3e9) |
| [x] | C2.4 | Tanda visual beats 19..24 + visión | revisado con visión (hash 6fca624bc38c) |
| [ ] | C2.5 | QA completo + mezcla pro (`−14 LUFS`) + render MP4 | qa:puertas 18/21 (64/100) · mezcla_pro:OK · mp4:generado, falta --visto=mp4 |
<!-- AUTO:ESTADO_PLAN:FIN -->

---

## 0. Ficha editorial, dirección de arte y perfil del motor

- **ID / Carpeta:** `celulas_ajenas` · `proyectos/celulas_ajenas/` *(corregido para coincidir exactamente con la carpeta real)*
- **Modo en `proyecto.json`:** `"hibrido"` *(escena 3D Toon científica + capas 2D editoriales `@libreria/capas2d.js`)*
- **Perfil en `guion.json` (`perfil`):** `"hibrido"` *(coherente con `modo: "hibrido"` en `pre:vuelo`; el guion además cumple al 100 % todas las palancas de la Fórmula Stupy Doo: `conectores_giro`, `cierre_ritual`, `formula_estructura_gancho`, `formula_curva_sfx_crescendo` y `formula_cantidad_frases`)*
- **Resolución:** `720×1280` · `30 fps` *(coherente entre `proyecto.json` e `index.html`)*
- **Concepto visual rector:** *«El mosaico humano vivo: silueta 3D translúcida que revela células ajenas doradas actuando dentro del propio cuerpo»*
- **Rigor editorial (`fuentes.md` obligatorio en Compuerta 1):** verificar y documentar antes de sintetizar audio los 3 hechos reales citados:
  1. Caso Lydia Fairchild (2002, quimerismo tetragamético por gemela absorbida en el útero).
  2. Investigaciones de microquimerismo fetal/materno y cicatrización (Dra. J. Lee Nelson, Fred Hutch / Universidad de Washington; presencia en cicatrices de cesárea, hígado, páncreas, corazón y cerebro; hipótesis en autoinmunidad).
  3. Caso forense en Alaska (2004): sospechoso en prisión cuyo perfil de ADN en sangre coincidía con su donante de médula ósea (quimera hematopoyética).

### 0.1 Dirección de arte y paleta (Estética Orgánica Toon Luminosa)

Al ser un tema biológico, **NO usar texturas realistas viscosas**. Usar estética **3D Toon Editorial Luminoso** (`MeshToonMaterial` + Fresnel/Rim-Light):

- **Fondo Macro (Laboratorio / Forense):** Azul noche profundo `#0B1020` con viñeteado suave.
- **Fondo Micro (Interior vascular):** Degradado burdeos oscuro `#240A14` → `#120612`.
- **ADN Propio / Huésped:** Cian eléctrico `#00E5FF`.
- **Células Ajenas / Quiméricas ("Rescatistas"):** Dorado cálido emisivo `#FFD166`.
- **Alerta / Forense / Lado Oscuro:** Rojo coral neón `#FF3B5C`.
- **Iluminación:** 1 luz direccional cálida + 1 luz de relleno fría + **Rim Light (contraluz)** obligatorio en células y órganos.
- **Control de luminancia (`formula_modo_visual`):** mantener los fondos oscuros estrictamente por debajo de brillo `0.20` (modo diagrama de alto contraste) para **no caer jamás en la `zona_muerta` (`0.40–0.50`, que falla QA)**. Si en pruebas visuales se busca maximizar el puntaje de `formula_modo_visual` (modo `pastel_claro`), existe la alternativa de llevar los fondos macro a crema científico claro (`#F4F7FB`) manteniendo el contraste limpio.

### 0.2 Arquitectura de retención y emoción compartible (Fórmula Stupy Doo adaptada)

1. **Gancho emocional + paradoja en `0–6.2 s` (`beat_01`):** abre en segunda persona con el vínculo universal más fuerte (**tu mamá dentro de tu corazón**) + patrón constructivo `Tu ... pero ...` (*«Tu corazón guarda células vivas de tu mamá ahora mismo, pero por ese secreto una madre casi pierde a sus hijos.»*). Ataca directamente lo que dispara compartidos en Facebook (identidad + familia) y abre un bucle narrativo concreto.
2. **Validación inmediata (`beat_02–04`):** caso real de Lydia Fairchild (una madre acusada de no ser madre de sus propios hijos) y vuelta inmediata al pecho y cerebro del espectador antes del segundo `20`.
3. **Escalera de re-enganches cada `~20–25 s`:**
   - **~25 % (`beat_06–07`):** el lazo bidireccional madre ↔ hijos para siempre.
   - **~40 % (`beat_09–10`):** giro generacional conmovedor (células vivas de tu abuela y tu tatarabuela).
   - **~50 % (`beat_11`):** pregunta de protección familiar *(reemplaza el CTA mid-roll que mataba la retención)*.
   - **~67 % (`beat_16–18`):** giro de tensión hacia el lado oscuro (enfermedades autoinmunes).
   - **~80 % (`beat_19–20`):** prueba forense brutal (el caso policial de Alaska que demuestra que no es poesía, es biología real).
4. **Cierre ritual Stupy Doo + motor de compartidos y comentarios (`beat_23–24`):** llamado emocional a enviárselo a mamá o a los hijos (`beat_23`) + cierre ritual obligatorio `"Felicidades, ya puedes..."` con pregunta polarizante (`¿te emociona o te da escalofríos?`) para comentarios (`beat_24`).

### 0.3 Arquitectura de 5 Directores al Milímetro + Director General Integrador

Para que ninguna pieza choque con otra ni quede "a criterio libre", el proyecto opera con **5 Directores Especialistas** (cada uno con especificaciones cerradas al milímetro) y **1 Director General / Integrador** encima de todos que verifica el **encaje exacto** entre áreas y tiene **poder de veto**.

#### Director 0 — Director General / Integrador *(Garante de Encaje Total)*
- **Misión única:** verificar que la salida de cada director encaje al milímetro con los otros 4 antes de liberar el siguiente paso. **No construye assets ni anima beats**; audita contratos cruzados y rechaza cualquier desviación.
- **Matriz de encaje obligatorio (6 puntos de soldadura):**
  1. **Guion ↔ Audio:** cada palabra detonadora (`palabraBomba`) del Director 1 existe exactamente en `anclasPalabras.js` del Director 2 y coincide con el golpe de SFX principal (`±0.05 s`).
  2. **Guion ↔ Arte 2D:** `titularSugerido` (máx. 4 palabras / `<= 24` caracteres) cabe holgado en `y: 64..236` sin invadir la zona bomba (`y: 240..340`).
  3. **Arte 3D ↔ Cámara:** cada módulo de `utileria3d/` respeta la escala maestra en unidades Three.js para que el héroe se proyecte siempre dentro de `x: 36..674, y: 340..856` sin recortes laterales ni choques con subtítulos (`y: 872..960`).
  4. **Arte 3D ↔ Continuidad:** `posFinal`/`lookAtFinal` y estado visual de `beat_N` coinciden con `posInicial`/`lookAtInicial` de `beat_{N+1}` en todos los planos secuencia.
  5. **Animación ↔ Audio:** la Fase B (`tBomba`) de cada beat dispara en el segundo exacto de `anclasPalabras.js`, y la Fase C mantiene movimiento real `> 6.8 %` de píxeles entre `50 % / 75 % / 92 %`.
  6. **Cierre ↔ Espectador:** aprueba el prototipo jugable de `beat_01` (5–6 s con audio) y el MP4 final junto al humano antes de `--visto=mp4`.

#### Director 1 — Director de Guion, Ritmo Verbal y Retención *(Compuerta 1)*
- **Entregables:** `guion.json` (solo estructura textual, `titularSugerido` y metadatos de voz) + `fuentes.md`.
- **Especificaciones al milímetro:**
  - `perfil: "stupy_doo"`, `velocidadVoz: 1.1`, `sintetizarPorFrase: true`, `pausaPreSeg: 0.08`, `pausaPostSeg: 0.34`, **sin `duracionMinSeg`**.
  - Cada beat lleva `titularSugerido` de **2 a 4 palabras en mayúsculas (`<= 24` caracteres)** y una **`palabraBomba`** exacta del texto para anclar `tBomba` y el SFX pico:
    - `B01`: `"TU MAMÁ EN TU CORAZÓN"` (`mamá`) · `B02`: `"NO ERA SU MADRE"` (`juró`) · `B03`: `"ADN DE SU GEMELA"` (`gemela`) · `B04`: `"VIVEN EN TI HOY"` (`equivocas`) · `B05`: `"MICROQUIMERISMO"` (`microquimerismo`) · `B06`: `"CRUZAN LA PLACENTA"` (`placenta`)
    - `B07`: `"VIAJE DE IDA Y VUELTA"` (`siempre`) · `B08`: `"HASTA TU CEREBRO"` (`cerebro`) · `B09`: `"DE TU ABUELA"` (`abuela`) · `B10`: `"DE TU TATARABUELA"` (`tatarabuela`) · `B11`: `"¿TE PROTEGEN?"` (`protegiendo`) · `B12`: `"CIENCIA REAL"` (`sorprende`)
    - `B13`: `"CIERRAN LA CICATRIZ"` (`cicatriz`) · `B14`: `"RESCATISTAS VIVOS"` (`rescatistas`) · `B15`: `"REPARAN CORAZONES"` (`corazones`) · `B16`: `"EL PRECIO OCULTO"` (`precio`) · `B17`: `"SISTEMA EN ALARMA"` (`ataca`) · `B18`: `"AUTOINMUNIDAD"` (`sabotea`)
    - `B19`: `"CASO POLICIAL REAL"` (`preso`) · `B20`: `"DONANTE DE MÉDULA"` (`médula`) · `B21`: `"NUNCA ESTUVISTE SOLO"` (`solo`) · `B22`: `"ERES UN MOSAICO VIVO"` (`mosaico`) · `B23`: `"ENVÍASELO A MAMÁ"` (`corazón`) · `B24`: `"¿EMOCIÓN O ESCALOFRÍO?"` (`escalofríos`)
  - `fuentes.md` documenta citas verificadas de los 3 casos reales (Lydia Fairchild 2002, J. Lee Nelson / Univ. de Washington, caso Alaska 2004).

#### Director 2 — Director de Audio, Diseño Sonoro y Mezcla *(Compuerta 1 + Cierre)*
- **Entregables:** bloque `musica` y `sfx` en `guion.json`, `audio_tiempos.json`, `anclasPalabras.js`, `mezcla_pro.wav`.
- **Especificaciones al milímetro:**
  - **Música:** `fondo_adictivo_v1.wav`, `volumenDb: -8`, `ducking: { threshold: 0.03, ratio: 4.5, attack: 12, release: 220 }`, `fadeInSeg: 0.25`, `fadeOutSeg: 0.5`.
  - **Niveles SFX por clase (sin excepción):** `titulo: -7 dB`, `movimiento: -9 dB`, `ui: -10 dB`, `impacto/bomba: -5 dB`, `ambiente: -12 dB`, `trans: -8 dB` (`pan` alternado `-0.45 / +0.45`).
  - **Anclaje:** cada beat usa `enSeg` exactos derivados de `anclasPalabras.js` (0.04 s entrada, `tBomba - 0.12 s` riser/golpe, `duracion - 0.22 s` transición de corte). Prohibido `enProgreso` en escalera uniforme.
  - **Curva crescendo verificable:** `4` SFX/beat en `B01–B05`, `4–5` en `B06–B14`, `6` en `B15–B21` (ratio `>= 1.2×`), `3–4` en `B22–B24` (`<= 85 %` del clímax). Total `~113` SFX (`4.71/beat`, `~41.5/min`).
  - **Masterización:** `-14.0 LUFS` (`-16.5..-12.5`), True Peak `<= -1.0 dBTP`, voz/música `>= 6.0 dB`, solape subtítulos `<= 0.015 s`.

#### Director 3 — Director de Arte, Modelado 3D y Overlays 2D *(Compuerta C2.0)*
- **Entregables:** 8 módulos en `utileria3d/*.js` + 3 SVGs en `utileria2d/*.svg` + módulo de iluminación compartida `utileria3d/lucesToon.js`.
- **Especificaciones al milímetro:**
  - **Escala maestra Three.js (1 unidad = 1 metro lógico, origen `[0, 0, 0]` = centro del área héroe):**
    - `siluetaQuimera3d.js` → exporta `crearSiluetaQuimera(THREE)` · altura total `2.6 u`, ancho hombros `1.1 u`, centro pecho en `y = +0.25 u`, cabeza en `y = +0.95 u`.
    - `corazonOrganico3d.js` → exporta `crearCorazonOrganico(THREE)` · radio `0.36 u` (escala `0.38` cuando va dentro de la silueta; escala `1.0` en primer plano `B15`).
    - `documentoAdn3d.js` → exporta `crearDocumentoAdn(THREE)` · plano curvado `1.65 × 2.15 u` + sello 3D `0.95 × 0.34 × 0.12 u`.
    - `celulaQuimerica3d.js` → exporta `crearCelulaQuimerica(THREE, { tipo })` (`'propia' | 'ajena' | 'anticuerpo'`) · radio base `0.28 u` (anticuerpo "Y" `0.26 u`).
    - `puentePlacentario3d.js` → exporta `crearPuentePlacentario(THREE)` · túnel curvo longitud `6.0 u`, radio interno `0.85 u`.
    - `arbolGenealogico3d.js` → exporta `crearArbolGenealogico(THREE)` · altura `3.2 u` (`5` niveles separados `0.68 u` en Y).
    - `tejidoCicatriz3d.js` → exporta `crearTejidoCicatriz(THREE)` · bloque sólido con tapas internas `2.4 × 1.1 × 1.2 u`, grieta central paramétrica `apertura: 1 → 0`.
    - `heliceAdn3d.js` → exporta `crearHeliceAdn(THREE)` · altura `2.8 u`, radio `0.48 u`, parámetro `separacionHebras: 0 → 0.45 u`.
  - **Contrato común de todo módulo 3D:** devuelve `{ grupo, actualizar(t, estado), limpiar?() }` y registra sus mallas principales con `etiquetar(malla, { nombre, prioridad })`.
  - **Iluminación única (`lucesToon.js`):** `DirectionalLight('#FFF3E0', 1.15)` en `[4, 6, 5]`, `HemisphereLight('#90CAF9', '#1A1025', 0.55)`, `PointLight` Rim Light (`#FFD166` en modo cálido / `#FF3B5C` en modo alerta) en `[-3.5, 2.5, -4.0]` intensidad `2.2`.
  - **Overlays 2D (`utileria2d/`):** `etiqueta_anatomica.svg`, `alerta_autoinmune.svg`, `cta_final_compartir.svg` con tipografía `>= 36 px`, trazo limpio, y velos protectores en `zIndex: 15`.

#### Director 4 — Director de Animación, Cámara y Puesta en Escena *(C2.0b + C2.1–C2.4)*
- **Entregables:** prototipo jugable `beat_01` + 4 tandas (`beats/beat_01.js` … `beat_24.js`).
- **Especificaciones al milímetro:**
  - **Cámara estándar:** `PerspectiveCamera(42, 720 / 1280, 0.1, 120)` con `yOffset` calibrado para centrar el héroe en el tercio visual `y: 340..856 px`.
  - **Estructura temporal obligatoria en cada beat:**
    - **Fase A (`0 .. tBomba`):** entrada fluida (`llegadaConPeso`), presentación clara del foco único.
    - **Fase B (`tBomba .. tBomba + 0.9 s`):** acción física pico + `crearFXPantalla` en al menos `7` beats (`B01, B02, B04, B10, B16, B17, B18, B19`).
    - **Fase C (`tBomba + 0.9 s .. duracion`):** movimiento continuo real (órbita de cámara, pulso orgánico, partículas activas) para superar `> 6.8 %` de píxeles cambiados entre `50 % / 75 % / 92 %`.
  - **Reglas técnicas duras:** `entra: null` en `beat_01`, prohibido `Math.random`, `Date.now`, `performance.now`, `requestAnimationFrame` y transición `X5`.

#### Director 5 — Director de Fotografía y QA Visual Independiente *(Revisor con poder de rechazo)*
- **Regla de oro:** **nunca es el mismo agente que escribió la tanda.**
- **Checklist binaria (basta 1 fallo para rechazar la tanda):**
  1. `beat_01` visible al 100 % en Frame 0 (cero negro inicial) y prototipo jugable de 5–6 s aprobado por el humano.
  2. Cero recortes de mallas 3D en bordes laterales (`x: 36..674`) o zona prohibida Shorts (`x >= 674, y >= 980`).
  3. Cero solapes entre Titular (`y: 64..236`), Bomba (`y: 240..340`), Héroe (`y: 340..856`) y Subtítulos (`y: 872..960`).
  4. `ver_beats_congelamiento.json`: `0` beats congelados y `similitudMaxEntreBeats <= 0.88`.
  5. `ver_beats_revisor3d.json`: `0` frames vacíos y encuadre válido de objetos etiquetados.
  6. Luminancia fuera de la `zona_muerta` (`0.40–0.50`) y lectura nítida del karaoke sobre los velos protectores (`zIndex: 15`).

---

## FASE 1 — Guion y Línea Física *(se congela antes de TTS y 3D)*

> **Regla de congelamiento:** no se sintetiza audio definitivo ni se crea ningún archivo en `beats/` hasta que esta tabla esté cerrada y validada en Compuerta 1. Prohibido poner `duracionMinSeg` en `guion.json` (genera silencios muertos).

### 1.1 Resumen cuantitativo contra `reglas/limites_duros.json` (perfil `stupy_doo`)

- **Perfil activo:** `stupy_doo`
- **Total de beats:** `24` *(4 tandas exactas de 6 beats: `1-6`, `7-12`, `13-18`, `19-24`)*
- **Conteo real de palabras:** `499` palabras *(dentro del rango `436–559`)*
- **Cantidad de frases:** `35` frases *(dentro de `28–50`, cerca de la mediana TOP `38.5`)*
- **Palabras por frase:** `14.26` *(dentro de la ventana ideal `10.7–15.0`)*
- **Conectores de giro (`pero` / `entonces`):** `13` apariciones = `2.61 %` *(puerta QA: `>= 1.2 %` ✅)*
- **Gancho constructivo (`beat_01`):** `Tu ... pero ...` · `17` palabras · duración estimada `~5.65 s` *(puerta `duracion_gancho`: `3.2–6.9 s` ✅ · `formula_estructura_gancho`: aprobado ✅)*
- **Cierre ritual (`beat_24`):** contiene `"Felicidades"` y `"ya puedes"` *(puerta `cierre_ritual`: aprobado ✅)*
- **Voz y pausas (`guion.json`):** `velocidadVoz: 1.1` *(objetivo `voz.velocidadObjetivo` para alcanzar `185–205 WPM` efectivos sin re-sintetizar)*, `sintetizarPorFrase: true`, `pausaPreSeg: 0.08`, `pausaPostSeg: 0.34` *(suma `0.42 s` por beat: cumple `pausa_maxima <= 0.62 s` y `pausa_media` en `0.37–0.47 s`)*, **sin `duracionMinSeg`**.
- **Duración estimada pre-TTS:** `~163.6 s` (`2:44` a `~195 WPM` + `10.1 s` de pausas; mismo rango ganador de `166 s` de `dinero_banco_fallecido`, dentro de `136–177 s`).
- **Música oficial:** `fondo_adictivo_v1` (`libreria/audio/musica/fondo_adictivo_v1.wav`), `volumenDb: -8`, ducking y fades dentro de `reglas/limites_duros.json` (`threshold: 0.03`, `ratio: 4.5`, `attack: 12`, `release: 220`, `fadeInSeg: 0.25`, `fadeOutSeg: 0.5`). Cero scripts generadores locales.

### 1.2 Guion cerrado y tabla de estado físico (`antes → después`)

| Beat | Texto cerrado (oraciones completas · Fórmula Stupy Doo + eje emocional familiar) | Pal. | Estado físico ANTES | Cambio / acción en beat | Estado físico DESPUÉS |
|---|---|---:|---|---|---|
| `beat_01` | «Tu corazón guarda células vivas de tu mamá ahora mismo, pero por ese secreto una madre casi pierde a sus hijos.» | 21 | Frame 0 (`entra: null`): `siluetaQuimera3d` centrada en vacío oscuro `#0B1020`, `corazonOrganico3d` latiendo en el pecho con puntos dorados encendiéndose. | Zoom rápido al corazón luminoso mientras cae el sello `¿OTRO ADN?` en zona bomba y un destello forense abre el corte al caso real. | Corazón iluminado en dorado; corte listo hacia el documento forense. |
| `beat_02` | «Mira lo que le pasó a Lydia: una prueba de ADN juró que no era madre de los hijos que acababa de parir.» | 23 | Match Cut desde el destello forense hacia `documentoAdn3d` suspendido con barras de electroforesis visibles. | Sello 3D físico cae con impacto (`NEGATIVO` rojo coral `#FF3B5C` + shake `120 ms`) sobre la hoja de ADN. | Documento sellado en rojo; barras de ADN brillan para transicionar a la silueta. |
| `beat_03` | «La acusaron de haberlos robado, pero la verdad era increíble: sus ovarios tenían el ADN de una gemela no nacida.» | 20 | Papel `documentoAdn3d` gira `90°` y se disuelve revelando `siluetaQuimera3d` completa. | Las dos capas desplazadas de la silueta (cian `#00E5FF` y dorada `#FFD166`) se separan lateralmente y muestran un foco dorado en la zona ovárica antes de volver a fundirse. | Silueta bivalente fusionada con brillo dual cian/dorado activo. |
| `beat_04` | «Entonces creerás que fue un caso único, pero te equivocas. Dentro de tu cerebro y tu pecho viven células de tu familia hoy mismo.» | 24 | `siluetaQuimera3d` en plano medio frontal en `#0B1020`. | Dolly Zoom frontal hacia cabeza y pecho: el cráneo y `corazonOrganico3d` se vuelven translúcidos revelando enjambre `celulasRescatistas` pulsando en dorado. | Enjambre dorado visible dentro de cerebro y corazón; cámara lista para entrar al torso. |
| `beat_05` | «La ciencia lo llama microquimerismo. Ocurre cuando células de otra persona cruzan tu sangre y se quedan a vivir en tus órganos.» | 22 | Cámara frente al pecho translúcido de `siluetaQuimera3d` con puntos dorados. | Dolly-In continuo atravesando la membrana del pecho: transición de escala Macro → Micro hacia fondo vascular `#240A14`, emergiendo `celulaQuimerica3d` (cian y doradas). | Escena microscópica activa dentro del torrente sanguíneo con células en movimiento continuo. |
| `beat_06` | «Todo empieza antes de nacer: en el vientre, células de tu mamá cruzan la placenta y se quedan contigo durante décadas.» | 21 | Torrente vascular microscópico con células flotando. | Cámara entra en `puentePlacentario3d` siguiendo una caravana de células doradas (`ajena`) que atraviesan la membrana vascular hacia el lado cian. | Caravana dorada cruzando el túnel placentario de arriba hacia abajo. |
| `beat_07` | «Pero el vínculo viaja en ambos sentidos. Entonces toda madre guarda células vivas de sus hijos en su cuerpo para siempre.» | 21 | `puentePlacentario3d` con flujo descendente de células doradas. | Paneo lateral revelando el carril inverso: células cian ascienden en sentido opuesto formando un intercambio bidireccional luminoso. | Túnel placentario con doble tráfico luminoso (cian ↑ / dorado ↓). |
| `beat_08` | «Esas células no desaparecen cuando creces. Se instalan en el hígado, los pulmones e incluso logran cruzar la barrera del cerebro.» | 21 | Células saliendo del túnel placentario hacia rutas vasculares. | Corte limpio (Rayos X) a plano medio interno de `siluetaQuimera3d`: tres haces dorados suben y encienden sucesivamente Hígado, Pulmones y Cerebro con `etiqueta_anatomica.svg`. | Silueta con 3 órganos iluminados y colonizados por puntos dorados. |
| `beat_09` | «Pero aquí viene lo más conmovedor: tu mamá también conserva células vivas de tu abuela y de tus hermanos mayores.» | 20 | Plano medio de `siluetaQuimera3d` iluminada en 3 órganos. | Rack Focus a una célula dorada que asciende; la cámara sube (`Crane Up`) revelando los primeros nodos de `arbolGenealogico3d` (Madre, Abuela, Hermanos). | Árbol genealógico luminoso desplegado en sus 3 niveles centrales. |
| `beat_10` | «Entonces ese lazo salta de generación en generación. Hoy podrías llevar pedazos vivos de tu tatarabuela latiendo dentro de ti.» | 20 | `arbolGenealogico3d` en 3 niveles visibles. | Pull-Back vertical que descubre los 5 niveles completos (`TATARABUELA → BISABUELA → ABUELA → MADRE → TÚ`) mientras una cascada de chispas doradas desciende hasta el nodo `TÚ`. | Nodo inferior `TÚ` cargado de energía dorada brillante. |
| `beat_11` | «Ahora hazte una pregunta clave: si esas células de tu familia llevan décadas ahí dentro, ¿solo acompañan o te están protegiendo?» | 21 | Nodo `TÚ` del árbol genealógico brillando al centro. | Zoom rápido dentro del nodo `TÚ`: se abre revelando un grupo de `celulaQuimerica3d` doradas en pausa tensa que de golpe encienden sus núcleos con destello protector. | Células doradas despiertas y en formación de despliegue dentro del torrente. |
| `beat_12` | «Científicos de la Universidad de Washington lo comprobaron. No son simples pasajeras, pero lo que hacen ante una herida parece imposible.» | 21 | Células doradas recién despertadas en el vaso sanguíneo. | Traveling lateral de alta velocidad siguiendo a 3 células doradas que aceleran con estela luminosa dejando atrás células cian estáticas. | 3 células rescatistas avanzando a toda velocidad hacia una zona roja de daño. |
| `beat_13` | «Cuando una madre tiene una cesárea, las células de su bebé viajan directo a la herida para ayudar a cerrar la cicatriz.» | 22 | 3 células doradas llegando a un borde de tejido dañado. | Corte transversal sólido de `tejidoCicatriz3d` con grieta roja abierta; las células doradas se acoplan a ambos bordes y los puentes de colágeno cierran físicamente la grieta. | Tejido `tejidoCicatriz3d` suturado y sellado con brillo dorado residual. |
| `beat_14` | «Actúan como un equipo silencioso de rescatistas biológicos. Despiertan justo cuando un órgano tuyo empieza a fallar.» | 17 | Tejido cicatrizado en primer plano. | Plano contrapicado heroico: 5 células doradas se elevan formando un arco/escudo luminoso sobre el tejido reparado mientras ondas de pulso cian se estabilizan. | Escuadrón dorado en formación listo para desplazarse a órganos vitales. |
| `beat_15` | «Ya las encontraron concentradas en hígados enfermos, en páncreas dañados e incluso reparando tejido vivo en corazones heridos.» | 18 | Escuadrón dorado en formación sobre fondo vascular. | Traveling fluido hacia `corazonOrganico3d` latiendo (`lub-dub`) con una mancha grisácea en el miocardio; el enjambre dorado aterriza y devuelve el rojo sano al músculo. | Corazón orgánico latiendo fuerte y reparado en primer plano. |
| `beat_16` | «Suena como un milagro perfecto, pero en biología casi nunca existe un regalo tan grande sin un precio oculto.» | 19 | `corazonOrganico3d` sano latiendo en luz cálida dorada. | Giro de tono: la luz cálida se apaga por un flanco y entra contraluz rojo coral `#FF3B5C`; una célula dorada queda aislada bajo un foco frío. | Célula dorada aislada en atmósfera roja de tensión. |
| `beat_17` | «Como llevan un ADN distinto al tuyo, a veces confunden a tus defensas. Entonces tu sistema inmune entra en alarma y ataca.» | 22 | Célula dorada aislada en contraluz rojo `#FF3B5C`. | Rack Focus: emergen 4 `anticuerpo` rojos en forma de "Y" escaneando la membrana dorada; salta `alerta_autoinmune.svg` (`ADN EXTRAÑO`) en zona bomba. | Anticuerpos rodeando y fijándose sobre la célula dorada. |
| `beat_18` | «Por eso la ciencia investiga una sospecha seria: estas células podrían disparar enfermedades autoinmunes donde el cuerpo se sabotea.» | 19 | Anticuerpos rojos fijados a la célula dorada. | Choque visual con chispas toon entre anticuerpos rojos y células doradas alrededor de `heliceAdn3d`, que vibra por el impacto. | `heliceAdn3d` rotando en primer plano con doble color cian/dorado visible. |
| `beat_19` | «Y esto no es poesía, hasta confundió a la policía: en Alaska, un inocente casi va preso por una prueba de ADN.» | 22 | `heliceAdn3d` girando en fondo oscuro `#0B1020`. | Match Cut forense: la hélice se alinea junto a `documentoAdn3d` (variante tarjeta de evidencia policial) con destello azul/rojo en bordes y sello `COINCIDENCIA`. | Tarjeta de evidencia policial marcada en rojo junto a la hélice bicolor. |
| `beat_20` | «Él estaba en la cárcel el día del crimen. Pero su sangre llevaba el ADN del hombre que le donó médula ósea.» | 22 | Evidencia policial junto a `heliceAdn3d`. | `heliceAdn3d` se separa longitudinalmente en sus dos hebras (cian = paciente, dorada = donante de médula) resolviendo visualmente la paradoja forense. | Doble hélice recombinada en armonía cian/dorada. |
| `beat_21` | «Entonces la biología confirma algo que cambia tu forma de verte: nunca estuviste realmente solo ni por un segundo.» | 19 | `heliceAdn3d` armonizada en primer plano. | Plano secuencia Pull-Back continuo: la hélice se encoge hacia el pecho mientras reaparece el plano completo de `siluetaQuimera3d`. | `siluetaQuimera3d` de cuerpo/torso entero en encuadre majestuoso. |
| `beat_22` | «No eres un cuerpo aislado. Eres un mosaico vivo de tu madre, tus hijos y tus ancestros cuidándote en silencio.» | 20 | `siluetaQuimera3d` en plano completo. | La silueta se ilumina como un vitral armónico cian y dorado con constelación de partículas orbitando serenamente alrededor del torso. | Silueta vitral luminosa en equilibrio cálido. |
| `beat_23` | «Envíale este video a tu mamá o a tus hijos para recordarles que, aunque estén lejos, los llevas vivos en tu corazón.» | 22 | Silueta vitral luminosa en plano completo. | Acercamiento cálido al pecho luminoso (`corazonOrganico3d` brillando en dorado) mientras entra `cta_final_compartir.svg` limpio sin tapar subtítulos. | Pecho iluminado con ícono de compartir en transición limpia. |
| `beat_24` | «Felicidades, ya puedes decir que tu familia vive en ti. Dime en comentarios: saber esto, ¿te emociona o te da escalofríos?» | 21 | Pecho luminoso en acercamiento cálido. | La silueta respira suavemente (`respirarSutil`) con las dos tarjetas limpias de voto (`EMOCIONA` vs `ESCALOFRÍOS`) en zona héroe y fade out limpio de audio. | Cierre sereno y memorable en bucle visual suave. |

### 1.3 Cierre obligatorio de Compuerta 1 (0 tokens visuales)

```powershell
npm.cmd run pre:vuelo -- --proyecto=celulas_ajenas; if ($LASTEXITCODE -eq 0) { npm.cmd run audio -- --proyecto=celulas_ajenas }; if ($LASTEXITCODE -eq 0) { npm.cmd run anclas:palabras -- --proyecto=celulas_ajenas }; if ($LASTEXITCODE -eq 0) { node scripts/auditoria_qa.mjs --proyecto=celulas_ajenas --solo-guion-audio }
```

- [ ] `proyectos/celulas_ajenas/fuentes.md` redactado con citas verificadas (Lydia Fairchild 2002, J. Lee Nelson / Univ. de Washington, caso donante de médula Alaska 2004).
- [ ] `pre:vuelo` en verde (sintaxis, coherencia `proyecto.json ↔ guion.json ↔ index.html`, palabras, música oficial, SFX existentes en `catalogo_sfx.json`).
- [ ] `salida/celulas_ajenas/qa_guion_audio.json` con `resumen.estado_general === "aprobado"` (`0` fallos y `0` alertas, incluyendo `ritmo_wpm`, `duracion_gancho`, `conectores_giro`, `cierre_ritual`, `formula_estructura_gancho`, `formula_cantidad_frases`, `formula_curva_sfx_crescendo`, `sfx_por_beat`, `densidad_sfx_minuto`).

---

## FASE 2 — Dirección Técnica *(aterrizada al motor)*

> **Solo iniciar tras Compuerta 1 en verde.** Ningún beat puede inventar piezas fuera del inventario ni usar SFX ajenos a `libreria/audio/sfx/catalogo_sfx.json`.

### 2.0 Contrato verificable de dirección visual

1. **Excepción Híbrida 3D + 2D justificada:** se usa `modo: "hibrido"` (Three.js Toon + `@libreria/capas2d.js`) porque la narrativa exige **rotación volumétrica real** de la doble hélice de ADN, viaje por el interior tubular del puente placentario, corte transversal sólido de cicatriz 3D y transparencia espacial de órganos dentro de la silueta humana. Todos los héroes 3D se registran con `etiquetar(malla, { nombre, prioridad })` de `@motor/revisor.js`.
2. **Progresión espacial y permanencia (`@libreria/estadoEscena.js`):**
   - **Frame 0 (`beat_01`, `entra: null`):** sin cortina negra inicial; `siluetaQuimera3d` visible al 100 % desde el primer fotograma.
   - **Permanencia real:** `siluetaQuimera3d` y el enjambre `celulasRescatistas` se conservan en el gestor de escena con transiciones limpias o *match cuts* (sin teletransportes ni pop-in).
   - **3 fases reales por beat:** Fase A (entrada / planteamiento), Fase B (golpe visual en `tBomba` + `crearFXPantalla` en >= 25 % de los beats), Fase C (movimiento continuo hasta `duracion` para garantizar `0` beats congelados en 50/75/92 %).
3. **Economía de texto y prohibición de micro-widgets HUD:** máximo **`2` capas de texto simultáneas**: Titular + Subtítulos Karaoke (más sello `bomba` breve solo en beats clave). **Prohibido** crear paneles falsos de Facebook/HUD recargados en medio del video.
4. **Zonas seguras obligatorias (`720×1280`, `reglas/limites_duros.json`):**
   - Titular: `x: 48..672, y: 64..236`
   - Bomba (solo beats clave): `x: 48..672, y: 240..340`
   - Héroe 3D/2D: `x: 36..674, y: 340..856`
   - Subtítulos Karaoke: `x: 48..672, y: 872..960`
   - Prohibido Shorts: `x >= 674, y >= 980`
5. **Velos protectores y determinismo:** montar velos protectores arriba y abajo (`zIndex: 15`) entre escena y UI; prohibido `Math.random`, `Date.now`, `performance.now`, `requestAnimationFrame` y transición `X5`.

### 2.1 Inventario cerrado de piezas y utilería (Compuerta C2.0)

- **Módulos `@libreria/*` reutilizados:** `@libreria/estadoEscena.js`, `@libreria/capas2d.js`, `@libreria/subtitulos.js`, `@libreria/camara.js`, `@libreria/fxPantalla.js`, `@motor/revisor.js`.
- **Piezas del proyecto (`utileria3d/` y `utileria2d/`):**

| ID pieza / overlay | Tipo | Existe desde | Escenas donde actúa | Notas de estado / `etiquetar()` |
|---|---|---|---|---|
| `siluetaQuimera3d.js` | 3D Toon | `beat_01` (Frame 0) | `exterior`, `rayos_x`, `resumen` | Dos capas (cian/dorado) + órganos translúcidos; `prioridad: 'alta'` |
| `documentoAdn3d.js` | 3D Toon | `beat_02` | `exterior`, `metafora` | Hoja curvada + barras ADN + sello físico 3D (`NEGATIVO` / `COINCIDENCIA`) |
| `corazonOrganico3d.js` | 3D Toon | `beat_04` | `rayos_x`, `macro`, `resumen` | Latido determinista `lub-dub` + mancha grisácea reparable |
| `celulaQuimerica3d.js` | 3D Toon | `beat_04` | `macro`, `rayos_x` | Variantes `propia` (cian), `ajena` (dorada) y `anticuerpo` (rojo "Y") |
| `puentePlacentario3d.js` | 3D Toon | `beat_06` | `macro` | `TubeGeometry` vascular curvo con flujo bidireccional |
| `arbolGenealogico3d.js` | 3D Toon | `beat_09` | `metafora` | 5 niveles verticales (`TATARABUELA` → `TÚ`) con cascada de partículas |
| `tejidoCicatriz3d.js` | 3D Toon | `beat_13` | `macro` | Corte transversal sólido con tapas internas y grieta suturable |
| `heliceAdn3d.js` | 3D Toon | `beat_18` | `macro`, `exterior` | Doble hélice bicolor cian/dorado separable longitudinalmente |
| `etiqueta_anatomica.svg` | SVG 2D | `beat_08` | `rayos_x` | Punteros limpios Hígado / Pulmones / Cerebro (sin micro-texto < 28 px) |
| `alerta_autoinmune.svg` | SVG 2D | `beat_17` | `macro` | Sello breve `ADN EXTRAÑO` en zona bomba (`y: 240..340`) |
| `cta_final_compartir.svg` | SVG 2D | `beat_23` | `resumen` | Tarjeta mínima de compartido + opciones `HERMOSO / ATERRADOR` (`beat_24`) |

### 2.2 Tabla obligatoria de dirección por beat (`720×1280`)

- **Valores válidos:** `Escena` = `exterior | rayos_x | metafora | macro | resumen` · `Transición` = `corte | match_cut | rayos_x | giro_2d | camara`.

| Beat | Escena | Foco único (`100 %`; resto atenuado) | Transición | Acción física muda (causa-efecto en `1 s` sin audio) | Ritmo + FX pantalla | Cámara / Capas seguras |
|---|---|---|---|---|---|---|
| `beat_01` | `exterior` | `siluetaQuimera3d` con puntos dorados | `corte` (`entra: null`) | Puntos dorados brotan en pecho/cerebro → destello policial en bordes | Dolly-in + `shake` breve en `tBomba` | `[0, 1.2, 4.8 → 3.6]` · Titular + Bomba + Karaoke |
| `beat_02` | `exterior` | `documentoAdn3d` + sello `NEGATIVO` | `match_cut` | Sello 3D cae → impacta papel → barras de ADN parpadean en rojo | Anticipación vertical + `crearFXPantalla` impacto | Cenital inclinado · Titular + Karaoke |
| `beat_03` | `rayos_x` | `siluetaQuimera3d` doble capa | `giro_2d` | Papel rota `90°` → silueta se desdobla en cian/dorado → foco ovárico | Órbita `45°` + `respirarSutil` | `[0, 1.1, 4.4]` · Titular + Karaoke |
| `beat_04` | `rayos_x` | Cerebro + `corazonOrganico3d` | `camara` | Dolly Zoom → torso se vuelve translúcido → enjambre dorado palpita | Dolly Zoom + `crearFXPantalla` pulso | Frontal pecho-cabeza · Titular + Bomba + Karaoke |
| `beat_05` | `macro` | `celulaQuimerica3d` en sangre | `camara` | Cámara atraviesa membrana → células doradas cruzan corriente cian | Dolly-In continuo sin pausa | Macro → Micro · Titular + Karaoke |
| `beat_06` | `macro` | `puentePlacentario3d` (flujo ↓) | `camara` | Caravana dorada atraviesa pared vascular hacia el lado cian | Traveling por túnel + partículas | Interior tubular · Titular + Karaoke |
| `beat_07` | `macro` | `puentePlacentario3d` (doble flujo) | `camara` | Carril inverso cian ↑ se cruza con carril dorado ↓ | Paneo lateral continuo | Vista lateral túnel · Titular + Karaoke |
| `beat_08` | `rayos_x` | 3 órganos en `siluetaQuimera3d` | `rayos_x` | Haces dorados suben e iluminan Hígado → Pulmones → Cerebro | Secuencia escalonada + etiquetas | Plano medio interno · Titular + Karaoke |
| `beat_09` | `metafora` | Nodos Madre/Abuela/Hermanos | `camara` | Célula sube (Rack Focus) → despliega 3 niveles de `arbolGenealogico3d` | `Crane Up` suave + brillo nodos | Vertical ascendente · Titular + Karaoke |
| `beat_10` | `metafora` | `arbolGenealogico3d` (5 niveles) | `camara` | Pull-Back muestra `TATARABUELA` → cascada dorada baja hasta `TÚ` | Pull-Back + `crearFXPantalla` destello | Plano general árbol · Titular + Bomba + Karaoke |
| `beat_11` | `macro` | `celulaQuimerica3d` despertando | `match_cut` | Zoom al nodo `TÚ` → se abre y núcleos dorados encienden de golpe | Pausa tensa + golpe luminoso | Zoom frontal · Titular + Karaoke |
| `beat_12` | `macro` | 3 células rescatistas acelerando | `corte` | 3 células doradas despegan con estela por el vaso sanguíneo | Traveling lateral rápido | Seguimiento lateral · Titular + Karaoke |
| `beat_13` | `macro` | `tejidoCicatriz3d` suturándose | `camara` | Células llegan a la grieta roja → bordes se aproximan y cierran | Corte transversal sólido + sutura | Primer plano herida · Titular + Karaoke |
| `beat_14` | `macro` | Escudo de 5 células doradas | `camara` | Células ascienden en contrapicado formando arco protector brillante | Contrapicado heroico + pulso | Contrapicado 3/4 · Titular + Karaoke |
| `beat_15` | `macro` | `corazonOrganico3d` reparado | `camara` | Enjambre dorado cubre mancha gris → miocardio recupera rojo vivo | Traveling + latido `lub-dub` | Primer plano corazón · Titular + Karaoke |
| `beat_16` | `macro` | Célula dorada aislada en luz roja | `corte` | Luz cálida se apaga → entra contraluz rojo `#FF3B5C` inquietante | Cambio de iluminación + `crearFXPantalla` | Encuadre tenso cerrado · Titular + Karaoke |
| `beat_17` | `macro` | 4 `anticuerpo` rojos + célula | `camara` | Anticuerpos "Y" rodean célula → salta `alerta_autoinmune.svg` | Rack Focus + `shake` + sello bomba | Primer plano conflicto · Titular + Bomba + Karaoke |
| `beat_18` | `macro` | Choque en `heliceAdn3d` | `camara` | Chispas toon entre anticuerpos y células → hélice vibra al centro | Impactos rítmicos + `crearFXPantalla` | Plano medio hélice · Titular + Karaoke |
| `beat_19` | `exterior` | Evidencia policial + `heliceAdn3d` | `match_cut` | Hélice se alinea con tarjeta policial → sello `COINCIDENCIA` cae | Destello policial + impacto sello | Plano forense inclinado · Titular + Bomba + Karaoke |
| `beat_20` | `macro` | `heliceAdn3d` separada en 2 | `camara` | Hebra cian y hebra dorada se separan y revelan doble origen | Rotación axial suave + foco doble | Primer plano hélice · Titular + Karaoke |
| `beat_21` | `resumen` | `siluetaQuimera3d` completa | `camara` | Pull-Back desde la hélice en el pecho hasta silueta entera | Pull-Back majestuoso continuo | Macro completo · Titular + Karaoke |
| `beat_22` | `resumen` | Silueta vitral cian/dorada | `camara` | Torso se enciende como vitral armónico con partículas orbitando | Órbita lenta + `respirarSutil` | Plano completo · Titular + Karaoke |
| `beat_23` | `resumen` | Pecho iluminado + `cta_final_compartir` | `camara` | Acercamiento cálido al corazón dorado + entrada limpia del ícono | Zoom suave + hold lectura | Plano medio pecho · Titular + Karaoke |
| `beat_24` | `resumen` | Silueta respirando + 2 opciones | `corte` | Opciones `HERMOSO` vs `ATERRADOR` flotan sobre silueta viva | `respirarSutil` + fade out audio | Plano equilibrado · Titular + Karaoke |

### 2.3 Mapa de SFX verificado contra `libreria/audio/sfx/catalogo_sfx.json`

> **Diseño matemático de la curva Stupy Doo (`formula_curva_sfx_crescendo`):**
> - **Inicio (`0–20 %`, beats 1–5):** `4` SFX/beat (`~10.0 / decil`) — limpio, sin saturar el arranque.
> - **Desarrollo (`20–60 %`, beats 6–14):** `4–5` SFX/beat — pulso constante en cada cambio físico.
> - **Clímax (`60–90 %`, beats 15–21):** `6` SFX/beat (`~14.0 / decil`, ratio `~1.40× >= 1.2×` ✅) — máxima energía en reparación, lado oscuro y caso policial.
> - **Cierre (`90–100 %`, beats 22–24):** `3–4` SFX/beat (`~8.5 / decil <= 85 %` del clímax ✅) — aterrizaje emocional limpio.
> - **Totales estimados:** `~113` SFX en `24` beats = **`4.71 SFX/beat`** (`3.5–6.5` ✅), **`~43.5 SFX/min`** (`36.8–66.4` ✅), cortes con SFX **`>= 75 %`** (`>= 50 %` ✅).
> - **Todos los nombres verificados en `catalogo_sfx.json`** (evitando `enProgreso` en escalera uniforme; usar tiempos `enSeg` anclados a la acción real tras generar `anclasPalabras.js`).

| Tramo | Beats | SFX verificados (`catalogo_sfx.json`) | Cantidad / beat | Justificación narrativa |
|---|---|---|---:|---|
| **Inicio (0–20 %)** | `beat_01`–`beat_05` | `pop_titulo`, `latido_grave`, `alerta_ping`, `whoosh_entrada`, `sello_goma`, `bomba_riser_hit`, `impacto_suave`, `banco_cc0/whoosh_aire_01`, `banco_cc0/brillo_cristal_01`, `banco_cc0/burbuja_02` | `4` | Arranque nítido: latido en silueta, golpe seco en sello `NEGATIVO`, inmersión líquida al entrar al cuerpo. |
| **Desarrollo (20–60 %)** | `beat_06`–`beat_14` | `banco_cc0/pop_gota_01`, `burbujas_gas`, `banco_cc0/whoosh_aire_02`, `banco_cc0/pop_entrada_01`, `banco_cc0/click_suave_01`, `banco_cc0/tick_cuenta_01`, `banco_cc0/brillo_cristal_01`, `whoosh_corto`, `sello_llenado`, `banco_cc0/remate_exito_01` | `4–5` | Flujo placentario líquido, encendido de órganos, cascada ascendente del árbol genealógico, sutura de cicatriz. |
| **Clímax (60–90 %)** | `beat_15`–`beat_21` | `latido_grave`, `bomba_riser_hit`, `banco_cc0/boom_profundo_01`, `glitch_error`, `alerta_ping`, `banco_cc0/interruptor_01`, `hielo_crujir`, `banco_cc0/obturador_01`, `sello_goma`, `disco_drop`, `banco_cc0/whoosh_rapido_01`, `banco_cc0/remate_gong_01` | `6` | Pico de densidad: latido del corazón reparado, quiebre a luz roja, alarma autoinmune, choque de anticuerpos y giro forense de Alaska. |
| **Cierre (90–100 %)** | `beat_22`–`beat_24` | `banco_cc0/brillo_cristal_01`, `banco_cc0/whoosh_aire_01`, `banco_cc0/pop_01`, `cierre_feliz`, `banco_cc0/ui_confirmar_01` | `3–4` | Aterrizaje suave y cálido para el mosaico vivo, compartido emocional y cierre ritual. |

### 2.4 Generación de esqueletos, prototipo de gancho (`beat_01`) y tandas

```powershell
npm.cmd run esqueleto:beat -- --proyecto=celulas_ajenas --modo=hibrido --todos
```

1. **C2.0 (Director de Arte):** construir primero los 8 módulos de `utileria3d/` y los 3 SVGs de `utileria2d/`.
2. **C2.0b (Validación real de los primeros 5–6 s):** renderizar `beat_01` con audio real (no solo PNG estático) y validarlo visualmente como espectador antes de animar `beats 2..24`.
3. **C2.1–C2.4 (Tandas de 6 beats con QA Visual independiente):** ejecutar cada tanda (`1-6`, `7-12`, `13-18`, `19-24`), inspeccionar `salida/celulas_ajenas/ver_beats.png` + `ver_beats_revisor3d.json` y aprobar con `--visto=A-B`:

```powershell
npm.cmd run pre:vuelo -- --proyecto=celulas_ajenas; if ($LASTEXITCODE -eq 0) { npm.cmd run ver:beats -- --proyecto=celulas_ajenas --beats=A..B }; if ($LASTEXITCODE -eq 0) { node scripts/estado_plan.mjs --proyecto=celulas_ajenas --visto=A-B }
```

---

## 3. Cierre, Auditoría Completa, Mezcla Pro y Render Final

```powershell
npm.cmd run pre:vuelo -- --proyecto=celulas_ajenas; if ($LASTEXITCODE -eq 0) { npm.cmd run qa -- --proyecto=celulas_ajenas }; if ($LASTEXITCODE -eq 0) { npm.cmd run auditar:audio -- --proyecto=celulas_ajenas }; if ($LASTEXITCODE -eq 0) { npm.cmd run mezcla:pro -- --proyecto=celulas_ajenas --publicar }; if ($LASTEXITCODE -eq 0) { npm.cmd run render:rapido -- --proyecto=celulas_ajenas }; npm.cmd run tokens:runs; npm.cmd run aprendizajes
```

### Verificación final y escucha humana obligatoria previa a publicación
- [ ] Revisar visualmente en el MP4 final la hoja de contacto y cortes clave (cero solapes, cero recortes 3D, cero frames vacíos, `beat_01` visible desde Frame 0).
- [ ] Reproducir completo `salida/celulas_ajenas/mezcla_pro.wav` y `salida/celulas_ajenas/celulas_ajenas.mp4` (dicción natural, balance voz/música `>= 6 dB`, `-14 LUFS`, pertinencia de SFX y subtítulos karaoke).
- [ ] Al confirmar el MP4 final, ejecutar: `node scripts/estado_plan.mjs --proyecto=celulas_ajenas --visto=mp4`.
