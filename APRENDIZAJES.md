# APRENDIZAJES — VIDEOCODE

> **Memoria corta del repo.** Léela al empezar (≈40 líneas) en vez de reconstruir el historial.
> Autogenerada por `npm run aprendizajes` desde `.agentmesh/runs/`, `salida/*/gasto_tokens.json`, `salida/*/qa_resultados.json` y `Reportes de rendimiento/*.csv`.

## Reglas activas (leer solo esto)

- Antes de invocar a cualquier agente corre `npm run pre:vuelo`: sintaxis, imports y JSON cuestan 0 tokens.
- El video con más vistas fue «Qué pasa con tu dinero en el banco cuando falleces y cómo evitar que s» (`cuenta_congelada`): 97,690 vistas y 32.1 % de retención. Copia su gancho y estructura, no solo el tema.
- Mejor retención: «En la pizza el tamaño si importa...» (`pizza_18_vs_12`) con 40.8 % (19.989 s vistos). La retención mide el video, las vistas miden el tema.
- Cadencia: hubo hasta 4 publicaciones el mismo día (9 día(s) con lote). Límite operativo: 1 Reel/día; espacia las publicaciones para medir retención y comentarios sin canibalizarse.
- 3 proyecto(s) acumulan más de 2 rondas de corrección (el mayor: `trampa_cuenta_conjunta`, 9 rondas, 1,326,371 tokens). Define "hecho" y valida con QA antes de la primera ronda.
- 100% del gasto registrado es estimado. Importa el uso real con `npm run tokens:runs` antes de optimizar.
- QA: la regla `palabras_por_frase` (Palabras por frase) falla o alerta en 17 proyecto(s). Revisa `salida/<id>/qa_resultados.json` antes del render.
- 8 proyecto(s) se rehicieron sin rondas de corrección (el mayor: `celular_robado_banco`, 344,119 tokens). Usa `npm run contexto` + `npm run render:rapido` en lugar de reescribir.

## Datos reales acumulados

| Métrica | Valor |
|---|---:|
| Corridas de agente | 0 (0 OK · 0 fallidas) |
| Tokens de agente | 0 |
| Tokens perdidos en fallos/timeouts | 0 (0%) |
| Tokens leídos de caché (no sumados) | 0 |
| Gasto por proyecto (17 con registro) | 5,918,371 |
| Medición exacta vs estimada | 0 exactos · 5,918,371 estimados |
| Proyectos con informe QA | 17 |

**Reglas QA que más fallan:**

- `palabras_por_frase` — Palabras por frase · calificada en 17 proyecto(s)
- `conectores_giro` — Conectores de giro (%) · calificada en 17 proyecto(s)
- `formula_modo_visual` — Fórmula: Modo visual (pastel/verde vs oscuro) · calificada en 17 proyecto(s)
- `formula_curva_sfx_crescendo` — Fórmula: Curva de SFX decreciente · calificada en 17 proyecto(s)
- `formula_cantidad_frases` — Fórmula: Cantidad de frases · calificada en 17 proyecto(s)

**Rendimiento real (Facebook):** 38 video(s), retención media 18.3 % · 34 mapeado(s) a proyecto (4 sin mapa).

| Video | Proyecto | Vistas | Retención |
|---|---|---:|---:|
| Qué pasa con tu dinero en el banco cuando fallec | `cuenta_congelada` | 97,690 | 32.1 % |
| Porque solo había una candidata en tu papeleta | `papeleta_cpccs_2026` | 14,029 | 25.8 % |
| Los bancos SÍ pueden devolverte una transferenci | `transferencia_equivocada_v2` | 12,293 | 22.8 % |
| Analizamos quien podria ganar en las elecciones  | — | 9,196 | 14.9 % |
| Que es el consejo de participación ciudadana? Y  | `cpccs_verdad_oculta_2026` | 9,132 | 26.4 % |

> Emparejamiento video → proyecto por duración, título/gancho y fecha (excluye desgloses diarios y fotos).

## Bitácora automática (últimas sesiones)

<!-- bitacora:inicio -->
- 2026-12-21 · 0 corridas (0 OK) · 0 tokens de agente · 0 perdidos · 0 timeout(s) · 0 límite(s) · QA débil: palabras_por_frase (17)<!-- firma:8c4d92f41b2c -->
- 2026-12-21 · 0 corridas (0 OK) · 0 tokens de agente · 0 perdidos · 0 timeout(s) · 0 límite(s) · QA débil: palabras_por_frase (16)<!-- firma:8aae8a73f890 -->
- 2026-12-21 · 0 corridas (0 OK) · 0 tokens de agente · 0 perdidos · 0 timeout(s) · 0 límite(s) · QA débil: palabras_por_frase (16)<!-- firma:9bfe424f2e07 -->
- 2026-12-21 · 0 corridas (0 OK) · 0 tokens de agente · 0 perdidos · 0 timeout(s) · 0 límite(s) · QA débil: palabras_por_frase (15)<!-- firma:1c6a1a64bdc3 -->
- 2026-12-21 · 0 corridas (0 OK) · 0 tokens de agente · 0 perdidos · 0 timeout(s) · 0 límite(s) · QA débil: palabras_por_frase (14)<!-- firma:893e34d50849 -->
- 2026-12-21 · 0 corridas (0 OK) · 0 tokens de agente · 0 perdidos · 0 timeout(s) · 0 límite(s) · QA débil: palabras_por_frase (14)<!-- firma:57f6d3ef98bf -->
- 2026-12-20 · 0 corridas (0 OK) · 0 tokens de agente · 0 perdidos · 0 timeout(s) · 0 límite(s) · QA débil: palabras_por_frase (13)<!-- firma:3807608a828c -->
- 2026-12-20 · 0 corridas (0 OK) · 0 tokens de agente · 0 perdidos · 0 timeout(s) · 0 límite(s) · QA débil: palabras_por_frase (13)<!-- firma:d0c323b47346 -->
- 2026-12-20 · ⚠ FORZADO `render` en `celular_cuando_falleces` saltó 3 compuerta(s): QA completo NO está en verde (estado_general="fallo", fallos=2, alertas=0). Corrige y vuelve a correr: npm run qa -- --p | QA completo: la regla crítica "saturacion_visual" está en fallo (Saturación visual (0–1) fuera de rango (0.1492; objetiv | QA completo: la regla crítica "contraste_visual" está en fallo (Contraste visual (0–1) fuera de rango (0.3173; objetivo 
- 2026-12-20 · 0 corridas (0 OK) · 0 tokens de agente · 0 perdidos · 0 timeout(s) · 0 límite(s) · QA débil: palabras_por_frase (13)<!-- firma:fd0be51112e0 -->
- 2026-12-20 · 0 corridas (0 OK) · 0 tokens de agente · 0 perdidos · 0 timeout(s) · 0 límite(s) · QA débil: palabras_por_frase (13)<!-- firma:ffddbdd69969 -->
- 2026-12-20 · ⚠ FORZADO `render:rapido` en `celular_cuando_falleces` saltó 3 compuerta(s): QA completo NO está en verde (estado_general="fallo", fallos=2, alertas=0). Corrige y vuelve a correr: npm run qa -- --p | QA completo: la regla crítica "saturacion_visual" está en fallo (Saturación visual (0–1) fuera de rango (0.1492; objetiv | QA completo: la regla crítica "contraste_visual" está en fallo (Contraste visual (0–1) fuera de rango (0.3173; objetivo 
- 2026-12-20 · ⚠ FORZADO `mezcla:pro --publicar` en `celular_cuando_falleces` saltó 3 compuerta(s): QA completo NO está en verde (estado_general="fallo", fallos=2, alertas=0). Corrige y vuelve a correr: npm run qa -- --p | QA completo: la regla crítica "saturacion_visual" está en fallo (Saturación visual (0–1) fuera de rango (0.1492; objetiv | QA completo: la regla crítica "contraste_visual" está en fallo (Contraste visual (0–1) fuera de rango (0.3173; objetivo 
- 2026-12-20 · 0 corridas (0 OK) · 0 tokens de agente · 0 perdidos · 0 timeout(s) · 0 límite(s) · QA débil: palabras_por_frase (13)<!-- firma:b0aae9204563 -->
- 2026-12-20 · 0 corridas (0 OK) · 0 tokens de agente · 0 perdidos · 0 timeout(s) · 0 límite(s) · QA débil: palabras_por_frase (10)<!-- firma:4d335215d0d0 -->
- 2026-12-20 · ⚠ FORZADO `render:rapido` en `celular_cuando_falleces` saltó 3 compuerta(s): QA completo NO está en verde (estado_general="fallo", fallos=2, alertas=0). Corrige y vuelve a correr: npm run qa -- --p | QA completo: la regla crítica "saturacion_visual" está en fallo (Saturación visual (0–1) fuera de rango (0.1492; objetiv | QA completo: la regla crítica "contraste_visual" está en fallo (Contraste visual (0–1) fuera de rango (0.3173; objetivo 
- 2026-12-20 · ⚠ FORZADO `mezcla:pro --publicar` en `celular_cuando_falleces` saltó 3 compuerta(s): QA completo NO está en verde (estado_general="fallo", fallos=2, alertas=0). Corrige y vuelve a correr: npm run qa -- --p | QA completo: la regla crítica "saturacion_visual" está en fallo (Saturación visual (0–1) fuera de rango (0.1492; objetiv | QA completo: la regla crítica "contraste_visual" está en fallo (Contraste visual (0–1) fuera de rango (0.3173; objetivo 
- 2026-12-20 · 0 corridas (0 OK) · 0 tokens de agente · 0 perdidos · 0 timeout(s) · 0 límite(s) · QA débil: palabras_por_frase (9)<!-- firma:551b4ab13c64 -->
- 2026-12-20 · 0 corridas (0 OK) · 0 tokens de agente · 0 perdidos · 0 timeout(s) · 0 límite(s) · QA débil: palabras_por_frase (9)<!-- firma:f4b71a426237 -->
- 2026-12-20 · ⚠ FORZADO `render:rapido` en `celular_cuando_falleces` saltó 3 compuerta(s): QA completo NO está en verde (estado_general="fallo", fallos=2, alertas=0). Corrige y vuelve a correr: npm run qa -- --p | QA completo: la regla crítica "saturacion_visual" está en fallo (Saturación visual (0–1) fuera de rango (0.1491; objetiv | QA completo: la regla crítica "contraste_visual" está en fallo (Contraste visual (0–1) fuera de rango (0.3145; objetivo
<!-- bitacora:fin -->

<!-- manual:inicio -->
## Reglas manuales (no se sobrescriben)

Añade aquí aprendizajes que un script no puede deducir. Una línea por regla, con el coste evitado:

- **Los jobs de agentmesh (modelos free) NO prueban lo que escriben**: en `babilonia_hombre_rico` tres jobs dieron 2–6 beats con `rec.tablilla.grupo` (prop sin `.grupo`), `rec` fuera de alcance, imports faltantes y `SUELO_Y` duplicado. Tras cada job corre SIEMPRE `npm run ver:beats -- --proyecto=<id> --beats=A..B` (renderiza de verdad) antes de aceptar; `pre:vuelo` no detecta identificadores inexistentes. Coste evitado: 3 ciclos de corrección y 2 renders completos.
- **Nunca edites archivos del proyecto con `Get-Content | Set-Content` de PowerShell**: doble codifica UTF-8 (mojibake en `Ã¡`) y añade U+FFFD al inicio (SyntaxError). Usa las herramientas de edición o Node con `utf8`.

- Ejemplo: «No reescribas `proyecto.js` completo; edita solo el bloque del beat.»
- Nunca pongas `duracionMinSeg` en `guion.json` si no es estrictamente necesario (omítelo como en `firma_de_aval`): cuando `duracionMinSeg > duracionVozSeg`, genera silencios muertos de 1.5–2 s al final de cada beat que el QA global no detecta.
- `velocidadVoz` en `stupy_doo` va en `[1.0..1.12]` (objetivo 1.08, fuente `reglas/limites_duros.json`), adaptable según el tipo de video (más ágil en reels virales rápidos, más pausado en explicativos reflexivos). `atempo` se aplica sobre la voz ya sintetizada (no re-sintetiza); `velocidadVoz` **no** invalida caché TTS. Verifica con `ffprobe` que `cache_audio/beat_01.wav` sea la voz base (`archivoVozBase`, sin doble `atempo`); el derivado `__v*.wav` es el que se mezcla.
- **Límites narrativos vigentes (`stupy_doo`, por defecto):** duración y palabras libres; WPM 150–205 según el tipo de video; gancho beat 1 ≤ 7.0 s, ≤ 25 palabras y sin conectores meta; pausas media 0.32–0.70 s, techo 1.2 s por beat y ≥ 1 pausa larga de 0.8–1.2 s; SFX 20–30/min, 1–3 por beat, curva decreciente.
- **SFX y cierre ritual:** `cierreRitual` ("felicidades"/"ya puedes") y el disclaimer legal hablado son puertas **bloqueantes** en `stupy_doo`; el cierre debe dar una razón concreta para compartir y el aviso legal va en la descripción. `conectores_giro` cuenta las palabras literales "pero"/"entonces" (≥ 1,2 % de las palabras).
- En Papel 2D Cinético usa siempre fondo vivo de 4 capas (`poblarFondo*` con partículas continuas) y props SVG articulados estilo `firma_de_aval/utileria/contrato.js`; nunca dejes `<div>` estáticos congelados ni teléfonos con fuente < 54 px.
- En `beat_01` usa `entra: null` (sin iris negro `X6_INICIAL` cubriendo el frame 0) para que la portada muestre el titular y el héroe al 100%.
- **Compuerta de Styleframes / Frames iniciales con el usuario (obligatoria antes de animar):** al iniciar cada escena o tanda en Compuerta 2, genera y muestra primero al usuario los **frames iniciales (keyframes)** para validar estética, anatomía/props y metáfora visual; solo tras su aprobación/ajustes anima el resto de la escena (Fases A/B/C) y renderiza. Coste evitado: 2–3 re-renders completos por dirección visual no validada.
- **Filtro viral de 2 llaves (32 Reels reales, Dic 2026):** retención (`ρ=+0.83`) filtra los primeros lotes (mueren si <21 %), pero compartidos (`ρ=+0.55`) + comentarios (`ρ=+0.46`) deciden el Día 2 (`cajero_familiar_fallecido` 29.7 % ret y `olla_express` 27.9 % murieron en 5.6k por 0 comentarios y <1.2 comp/1k; `cuenta_congelada` 97.6k tuvo 32.1 % ret, 8.9 guard/1k, 4.5 comp/1k y 50 com). Reglas en `limites_duros.json` + `auditoria_qa.mjs` (`Ret/Eng`): (1) Beats 1–3 sin jerga jurídica fría ni país excluyente (`seguro_casa_infonavit` 7.9 %, `dinero_banco_quiebra_v2` 10.2 %); (2) ≥3 preguntas/re-enganches en el arco; (3) disparador de comentarios (brecha de país o dilema A vs B) en tramo medio, nunca solo en el último beat; (4) `cierreRitual` bloqueante en `stupy_doo`: cierra con motivo altruista para compartir en familia y pon el aviso legal en la descripción, no hablado; (5) máx. 1 Reel/día (subir 3–4 el mismo día canibalizó a <1k vistas) + comentario fijado en el minuto 1. Coste evitado: producir videos completos con techo <1,300 vistas.
- **Duración libre y densidad útil anti-receta (decisión del dueño, 2026-12-21; sustituye el mínimo de 90 s):** no hay duración ni palabras mínimas o máximas. Cada beat aporta un hecho verificable, mecanismo, acción o límite nuevo, o se fusiona/elimina: prohibido el relleno recetado (misma plantilla Si→pero→lista en todos los beats, preguntas en cadena, escenas repetidas con sinónimos); prohibidas como apertura de beat las frases comodín que anuncian sin decir («ahora viene lo que casi nadie entiende», «pero ojo» al inicio): se reconocen y se saltan antes del hecho, y al inicio queman el arranque del beat — todo beat abre con hecho, consecuencia o acción. En el texto hablado solo se permiten puntos, nada más: ni comas ni dos puntos ni signos de interrogación o exclamación (las listas van como frases cortas cerradas con punto); la marca el aviso `puntuacion_solo_puntos` de Fase A. El público detecta la receta y abandona. Re-enganches declarativos sutiles sin interrogantes (bucle, contraste, umbral concreto, prueba de 5 s). Voz obligatoria personal y directa en segunda persona, como chisme a un conocido («si haces esto, pasa esto», anécdota cercana de arranque, imperativos hablados al espectador) de principio a fin; prohibidas la exposición impersonal de manual y el narrador frío en tercera persona. Coste evitado: videos de 60–80 s simplones con techo bajo y re-rondas enteras de corrección por falta de sustancia.
- **Separación de ideas por puntos (sin comas borradas a la fuerza, 2026-12-20):** como están prohibidas las comas en el texto hablado, nunca pegues dos cláusulas, una explicación o un inciso de corrido en la misma frase (Qwen3-TTS lo lee atropellado sin pausa natural). Divide cada idea en frases cortas cerradas con punto (≤ 14 palabras; auditado en Fase A por `frase_sin_separar_por_puntos` en `scripts/compilar_guion.mjs`). Coste evitado: locuciones corridas/confusas que obligan a re-sintetizar beats completos.
- **Prohibido repetir animaciones en bucle (`% 1`) en el héroe durante un beat (2026-12-20):** nunca uses `(t * k) % 1` para reiniciar y repetir una acción narrativa del héroe (billetes que reaparecen y cruzan 4 veces, golpes o transferencias en loop). Cada acción narrativa ocurre **una sola vez** (Fase A entrada → Fase B acción/giro en `tBomba` → Fase C consecuencia/estado final vivo con secundarios/cámara, nunca rebobinando). Auditado por `bucle_repetitivo_en_beat` en `scripts/lint_beats.mjs`. Coste evitado: videos con aspecto robótico/artificial.
- **Alertas de QA (decisión del dueño, 2026-12-21):** con alertas y sin fallos sí se publica, pero siempre se indican al usuario (regla y motivo).
<!-- manual:fin -->
