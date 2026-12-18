# PLAN MAESTRO VIRAL EN 2 FASES — `prestar_dinero_familia`

> **Documento director completo de producción en VIDEOCODE (Guion · Dirección Visual plano a plano · Catálogo SVG · Ingeniería de Audio · Ejecución en 2 Fases · Publicación en Facebook).**
>
> Proyecto #3 del experimento A/B/C (junto a `telefono_segunda_mano` y `rentar_vs_comprar_casa`). Diseñado para probar el motor de **catarsis emocional + «indirecta compartible» + límites financieros**, y calibrado **contra las 15 puertas reales de `scripts/auditoria_qa.mjs`** (Fórmula Stupy Doo) para lograr ≥ 85/100 sin retrabajos.
>
> **Reglas operativas obligatorias para el agente ejecutor (NO NEGOCIABLES):**
> 1. **Lee SOLO [`reglas/API_LIBRERIA.md`](../../reglas/API_LIBRERIA.md) (78 líneas):** **PROHIBIDO** leer archivos fuente de `libreria/` o `utileria/` de proyectos viejos (`cuenta_congelada`, `buffett_como_respirar_v2`, etc.). Con `reglas/API_LIBRERIA.md` + los esqueletos de `npm run esqueleto:beat -- --proyecto=prestar_dinero_familia --modo=papel2d --todos` tienes todo (`componerBeatPapel2D`, `secuenciaTransiciones`, `crearSincronizadorAnclas`, `aplicarEntrada2D`, `validarCajaSegura`, `crearFXPantalla`).
> 2. **Compuerta 1 en verde antes de tocar un solo archivo visual (`0` tokens visuales):** redacta `guion.json` + música + voz + `anclas:palabras` y valida con `node scripts/auditoria_qa.mjs --proyecto=prestar_dinero_familia --solo-guion-audio` (guarda `qa_guion_audio.json` sin abrir navegador). **No escribas `utileria/` ni ningún `beat_NN.js` hasta pasar Compuerta 1 en verde.**
> 3. **Programación visual en 4 tandas cortas de 5 beats continuando la misma sesión:** nunca pidas los 20 beats en una sola corrida (evita timeouts de 15 min y aprovecha la caché de contexto). Ejecuta tandas `1..5`, `6..10`, `11..15`, `16..20` con revisión visual (`ver_beats.png`) tras cada tanda.
> 4. **Mide el impacto real, no estimado:** al cerrar **cada fase**, ejecuta `npm run tokens:runs` para importar el consumo exacto y compararlo directamente contra los **545,827 tokens** de `cuenta_congelada`.
> 5. **Estado vivo automático (0 tokens):** al empezar o cerrar cada paso, corre `node scripts/estado_plan.mjs --proyecto=prestar_dinero_familia` (y `--visto=1-5|6-10|11-15|16-20|mp4` al aprobar cada tanda con visión) para que el siguiente modelo retome directo en `▶ SIGUIENTE PASO`.

<!-- AUTO:ESTADO_PLAN:INICIO -->
## Estado vivo automático *(0 tokens · actualizado: 3/12/2026, 23:42:48)*
> **No edites este bloque a mano.** Refresca con `node scripts/estado_plan.mjs --proyecto=prestar_dinero_familia` · Marca tandas revisadas con visión con `--visto=1-5`, `--visto=6-10`, `--visto=11-15`, `--visto=16-20`, `--visto=mp4`.

**Progreso:** **3/9 pasos listos** · **Gasto:** 259,798 tokens (estimados) · 52% menos vs. `cuenta_congelada` (545,827)

### ▶ SIGUIENTE PASO: `C1.3` — Compuerta 1 QA (`--solo-guion-audio`)
```bash
node scripts/auditoria_qa.mjs --proyecto=prestar_dinero_familia --solo-guion-audio
```

| Hecho | ID | Paso | Evidencia real en disco |
|---|---|---|---|
| [x] | C1.1 | Guion y manifiesto (`proyecto.json` + `guion.json`) | 20 beats · música: fondo_sobre_v1 |
| [x] | C1.2 | Voz TTS + alineación (`audio` + `anclas:palabras`) | audio OK · anclas OK |
| [ ] | C1.3 | Compuerta 1 QA (`--solo-guion-audio`) | puertas 12/12 · Stupy Doo 100/100 (AJUSTAR) |
| [x] | C2.0 | Base visual + esqueletos (`--modo=papel2d`) + utilería SVG | index:OK · proyecto.js:OK · utilería:2 · beats:20/20 |
| [ ] | C2.1 | Tanda visual beats 1..5 + visión | beats listos · falta revisar ver_beats.png con visión |
| [ ] | C2.2 | Tanda visual beats 6..10 + visión | beats listos · falta revisar ver_beats.png con visión |
| [ ] | C2.3 | Tanda visual beats 11..15 + visión | beats listos · falta revisar ver_beats.png con visión |
| [ ] | C2.4 | Tanda visual beats 16..20 + visión | beats listos · falta revisar ver_beats.png con visión |
| [ ] | C2.5 | QA completo + mezcla pro (`−14 LUFS`) + render MP4 | qa:puertas 15/15 (100/100) · mezcla_pro:OK · mp4:generado, falta --visto=mp4 |
<!-- AUTO:ESTADO_PLAN:FIN -->

---

## 0. Ficha técnica, objetivo de negocio y cumplimiento QA

### 0.1 Por qué este tema dispara comentarios masivos e «indirectas»
- **Ángulo del experimento A/B/C:** *Herida universal + indirecta compartible*. Casi todo adulto ha prestado dinero a un familiar o amigo que desapareció o se ofendió al cobrarle. En Facebook, la gente cuenta su historia en comentarios y comparte el video en su muro como indirecta elegante sin que jamás pidas *"comparte"*.
- **Rigor editorial (no negociable):** **cero marcas de apps de mensajería ni bancos reales**; tono maduro y empático (sin odio ni toxicidad hacia la familia; enfocado en límites sanos y protección patrimonial). Aviso claro: contenido informativo de finanzas personales.

### 0.2 Ficha técnica y metas calibradas contra `scripts/auditoria_qa.mjs`
| Parámetro | Valor de este plan | Puerta real en `auditoria_qa.mjs` |
|---|---|---|
| **ID / Ruta** | `prestar_dinero_familia` · `proyectos/prestar_dinero_familia/` | — |
| **Motor visual** | `@libreria/papel2d/index.js` (`720×1280` · `30 fps` · 4 capas parallax) | Brillo `> 0.55` (`pastel_claro`) |
| **Concepto rector** | **«EL SOBRE QUE SE ROMPE»** (sobre kraft + lazo partido → chat en visto → cerebro de culpa → 4 reglas) | — |
| **Duración objetivo** | **~150 s (2:30)** · 20 beats · 6 actos (`~4.500 frames`) | `136 – 177 s` |
| **Palabras totales** | **~492 palabras** | `436 – 559 palabras` |
| **Ritmo vocal (WPM)** | **~195 WPM** (`~3.25 palabras/s`) | `175 – 208 WPM` |
| **Palabras por frase** | **~13.5 palabras/frase** (~36 frases) | `10.7 – 15.9` (`28–50` frases) |
| **Pausas por beat** | `pausaPreSeg: 0.08`, `pausaPostSeg: 0.32` → **media `0.40 s`**, máx. `0.48 s` | Media `0.37–0.47 s`, máx. `≤ 0.62 s` |
| **Gancho (Beat 01)** | **~5.2 s**, inicia con *"Cuando..."* (estructura constructiva) | `3.2 – 6.9 s` + estructura constructiva |
| **Conectores de giro** | **9 ocurrencias** literales de *"pero"* / *"entonces"* (`~1.8 %`) | `≥ 1.2 %` |
| **Cierre ritual (Beat 20)** | Incluye ***"ya puedes"*** de forma natural | Contener `"ya puedes"` o `"felicidades"` |
| **SFX totales y curva** | **110 SFX** (`~44 SFX/min`, `5.5 SFX/beat`, 100 % cortes con SFX) · Inicio `8.5/decil` → Clímax `14.3/decil` (**1.68×**) → Cierre `9.0/decil` (**63 %**) | `36.8–66.4/min`, `3.5–6.5/beat`, ratio `≥ 1.2×`, cierre `≤ 85 %` |
| **Música de fondo** | `libreria/audio/musica/fondo_adictivo_v1.wav` *(pista estándar ya existente en el repo; NO crear `generar_musica.py`)* | Reutilizable (0 tokens extra) |

---

## 1. Arquitectura Psicológica: Gancho, Retención y Señales Virales

### 1.1 Gancho 0–5 s y Portada Frame 0
- **Frame 0 = Portada manual (sin fundido de entrada; `X6_INICIAL`):** sobre kraft abierto al centro (`x 360, y 600`) con billetes saliendo hacia una mano en sombra y un **lazo/corazón geométrico partido** en rojo `#C92A2A`; titular gigante `NUNCA PRESTES SIN ESTO` (`PRESTES` en rojo). Legible a `120 px`.
- **Gancho A (Principal):** *"Cuando le prestas dinero a un familiar sin reglas, casi siempre pierdes dos cosas: tu dinero y a ese familiar."*
- **Gancho B (Alternativo — ofendido):** *"¿Por qué cuando cobras tu propio dinero el malo de la historia terminas siendo tú? La psicología tiene una respuesta brutal."*
- **Gancho C (Alternativo — banco):** *"¿Sabes por qué un banco le negó el préstamo a tu familiar y vino a pedírtelo a ti? Escucha esto antes de abrir tu billetera."*

### 1.2 Mapa de Bucle Abierto + 5 Re-ganchos (curva anti-caída para 2:30)
| Segundo aprox. | Beat | Mecánica | Tensión / Pregunta abierta | Dónde se paga |
|---:|---|---|---|---|
| **0–5 s** | B01 | **Gancho constructivo** | *"Casi siempre pierdes dos cosas: tu dinero y a ese familiar."* | B04–B08 (el ciclo de pena, visto y enojo) |
| **15 s** | B03 | **Bucle abierto principal** | *"Existen cuatro reglas… y la cuarta es la frase exacta para decir no."* (candado `REGLA 4 ???`) | B18 (se abre el candado con la frase exacta) |
| **41 s** | B06 | **Re-gancho 1 (psicología)** | *"¿Pero por qué se enojan contigo si tú les ayudaste?"* | B06–B07 (la culpa convertida en ataque) |
| **69 s** | B09 | **Re-gancho 2 (giro banco)** | *"Espera… ¿por qué no le pidió ese dinero a un banco?"* | B09–B11 (riesgo medido + último en la fila) |
| **94 s** | B12 | **Re-gancho 3 (peligro mayor)** | *"Pero hay un error todavía peor que prestar tus ahorros…"* | B12–B13 (prestar tu tarjeta o ser aval) |
| **126 s** | B18 | **Pago del bucle abierto** | Apertura del candado: **Regla 4 — la frase exacta para decir «no» sin pelear**. | B18–B20 |

### 1.3 Matriz «Una señal, un disparador» (cero cebo de interacción)
| Señal en Facebook | Disparador psicológico | Lugar exacto y ejecución |
|---|---|---|
| **Compartidos / Indirectas** | Reconocimiento instantáneo del deudor que *"no tiene"* pero sube vacaciones | **Beat 08:** burbuja `«ESTA SEMANA ANDO APRETADO»` arriba + polaroid SVG `VACACIONES` abajo + pestaña `¿A QUIÉN LE SUENA ESTA HISTORIA?` (cero "comparte"/"etiqueta"). |
| **Comentarios (Catarsis + Debate)** | Dos bandos morales + ganas de contar la experiencia propia | **Beat 20 + copy:** *"¿Tú todavía le prestas dinero a familia y amigos, o ya aprendiste a decir que no?"* |
| **Guardados** | Las 4 reglas + la frase literal para decir «no» | **Beat 20 (primeros 5.0 s):** **Tarjeta guardable** tinta `#151821` (`560×370`): `1. SOLO LO QUE PUEDES PERDER` · `2. POR ESCRITO` · `3. NUNCA AVAL` · `4. LA FRASE DEL NO`. |
| **Repeticiones / Loop** | Regreso visual y sonoro al sobre partido del Frame 0 | **Beat 20 (últimos 0.6 s):** vuelve `crearSobrePartido` en la pose exacta del Frame 0 + `rasgado_ticket`. |

---

## 2. Dirección Visual: Paleta, Zonas Seguras y Transiciones

### 2.1 Paleta oficial (`C` en `utileria/sobre.js`)
| Rol | Variable | HEX | Brillo aprox. | Uso |
|---|---|---|---|---|
| Fondo Acto 1 (Herida) | `C.papelKraft` | `#F5E6CC` | Claro (`> 0.88`) | Beats 01–03 |
| Fondo Acto 2 (Psicología) | `C.rosaTension` | `#FBD9DA` | Claro (`> 0.85`) | Beats 04–07 |
| Fondo Acto 3 (Espejo/Banco) | `C.grisUrbano` | `#E4EAF2` | Claro (`> 0.88`) | Beats 08–11 |
| Fondo Acto 4 (Aval/Peligro) | `C.ambarPeligro` | `#FDE2B8` | Claro (`> 0.88`) | Beats 12–14 |
| Fondo Acto 5 (4 Reglas) | `C.mentaLimite` | `#D1F2E1` | Claro (`> 0.87`) | Beats 15–18 |
| Fondo Acto 6 (Cierre) | `C.pergaminoClaro` | `#F5EFE4` | Claro (`> 0.90`) | Beats 19–20 *(mantiene `pastel_claro` > 0.55 en QA, con tarjeta final oscura tinta `#151821`)* |
| Acento Ruptura / Rojo | `C.rojo` | `#C92A2A` | — | Lazo partido, deuda, rechazo, aval |
| Acento Límite / Verde | `C.verde` | `#0F9D58` | — | Reglas, paz, límites sanos |
| Acento Oro / Clave | `C.oro` | `#F59E0B` | — | Regla 4, candado, destacados |
| Acento Azul Chat / Banco | `C.azul` | `#2563EB` | — | Doble check «visto», banco |
| Tinta / Contornos | `C.tinta` | `#151821` | — | Trazos `5–6 px`, sombra dura `6 px` |
| Papel Blanco | `C.blanco` | `#FFFFFF` | — | Burbujas chat, pagaré, tarjetas |

### 2.2 Zonas seguras (`720×1280`) y Transiciones emparejadas (`X5` prohibida)
- Titular `y 64–236` · Bomba `y 240–340` · Héroe `x 36–674, y 350–845` · Subtítulos karaoke `y 872–960` · Prohibido `y > 980` o `x > 674`. Cero emojis Unicode; cero `Math.random()`.
- Entrada Beat 01: `{ tipo: 'X6_INICIAL', foco: [360, 600] }`.
- Fronteras `n → n+1` en `TRANSICIONES` dentro de `utileria/sobre.js`:
  - `1→2: X1(rojo, der)` · `2→3: X2(oro)` · `3→4: X4(rojo)` · `4→5: X3(rosaTension)` · `5→6: X1(azul, izq)`
  - `6→7: X6(foco [360,600])` · `7→8: X2(grisUrbano)` · `8→9: X4(azul)` · `9→10: X1(rojo, der)` · `10→11: X3(grisUrbano)`
  - `11→12: X6(foco [360,600])` · `12→13: X2(rojo)` · `13→14: X1(verde, izq)` · `14→15: X4(verde)` · `15→16: X3(mentaLimite)`
  - `16→17: X1(oro, der)` · `17→18: X6(foco [360,600])` · `18→19: X2(tinta)` · `19→20: X4(oro)` · `20→fin: X6(foco [360,600])`.

### 2.3 Reglas Duras de Dirección Gráfica Cinematográfica *(ANTI-LETREROS / ANTI-POWERPOINT)*
> **Lección aprendida en `firma_de_aval`:** un video donde los beats son rectángulos blancos con 3 líneas de texto que terminan de animarse en `0.7 s` y quedan congelados el resto del beat pierde retención. Queda **PROHIBIDO** hacer diapositivas de texto.

1. **PROHIBIDO «cajas-con-texto» como héroe:** cada uno de los 18 props SVG debe ser una **escena física ilustrada con sub-piezas animables reales** (sobre kraft con billetes saliendo y corazón/lazo partiéndose físicamente en dos mitades, hoja de calendario `VIERNES` desprendiéndose y cayendo, silueta generosa encogiéndose con gotas de sudor al cobrar, teléfono con doble check azul `VISTO` + estática, cabeza de perfil con engranaje rojo `CULPA` girando acelerado, polaroid ilustrada con sol y palmera `VACACIONES` cayendo sobre la excusa, ventanilla de banco escupiendo sello `RECHAZADO` hacia tu billetera, sobre transformándose con cintas en caja de regalo con moño, aguja crediticia cayendo y agrietando el medidor, candado de Regla 4 abriéndose con llave dorada). Máximo **2–4 palabras** dentro de cada prop (salvo la frase literal de Regla 4 en B18).
2. **ADVERTENCIA CRÍTICA DE TIEMPO (`t` está en SEGUNDOS, NO en `0..1`):** en `render(o, t, ctx)`, `t` corre de `0` hasta `ctx.duracion` (`~5.2–9.8 s`). **NUNCA** escribas `tramo(t, 0.04, 0.28)` pensando que es progreso `[0..1]`. Reparte SIEMPRE **3 fases reales a lo largo de TODO el beat**:
   - **Fase A (`0.0 s → tBomba - 0.25 s`):** planteamiento físico vivo.
   - **Fase B (`tBomba - 0.10 s → tBomba + 0.90 s`):** **transformación física dramática** sincronizada con `tBomba` + `crearFXPantalla` (`flash` / `lineasImpacto`) + sacudida de cámara.
   - **Fase C (`tBomba + 0.90 s → dur`):** **vida continua hasta el último frame** (oscilación `Math.sin(t * 2.5)`, partículas `hash01` en `capas.frente`, engranajes/hojas/billetes/gotas en movimiento). **Jamás 2 segundos congelados.**
3. **4 capas con parallax OBLIGATORIAS en cada beat (`fondo`, `medio`, `heroe`, `frente`):** textura kraft/editorial animada en `fondo`, escenografía contextual en `medio`, héroe a **escala heroica (`440–580 px` × `360–440 px`)** y partículas deterministas `hash01` + `crearFXPantalla` en `frente`.
4. **Puerta de Rechazo Anti-PowerPoint en `ver_beats.png`:** al abrir `ver_beats.png` con visión (`8%, 25%, 50%, 75%, 92%`), si los frames `50%`, `75%` y `92%` se ven casi iguales o el héroe parece un letrero de texto → **RECHAZAR y re-animar antes de marcar `--visto`**.

---

## 3. Dirección de Guion, Storyboard Plano a Plano y SFX (Beats 01–20)

> **Pausas en `guion.json`:** `pausaPreSeg: 0.08`, `pausaPostSeg: 0.32` (media `0.40 s`, puerta `0.37–0.47 s`). Solo B07 y B18 llevan `pausaPreSeg: 0.12`, `pausaPostSeg: 0.36` (máx. `0.48 s ≤ 0.62 s`).
> **SFX:** solo archivos reales de `libreria/audio/sfx/`. Curva: **Beats 1–4 = 17 SFX (`8.5/decil`) → Beats 13–18 = 43 SFX (`14.3/decil`, ratio `1.68×`) → Beats 19–20 = 9 SFX (`9.0/decil`, 63 %)**.

---

### ACTO 1 — LA HERIDA UNIVERSAL (Fondo `#F5E6CC` · Beats 01–03)

#### Beat 01 — `NUNCA PRESTES SIN ESTO` (`0.0 – 5.2 s` · `f0 – f156`)
- **Locución (21 palabras):** *"Cuando le prestas dinero a un familiar sin reglas, casi siempre pierdes DOS COSAS: tu dinero y a ese familiar."*
- **Dirección vocal:** cercano y directo; peso claro en *DOS COSAS* y pausa micro antes de *y a ese familiar*.
- **Palabra Bomba:** `DOS COSAS` (`fondo: C.rojo, color: #FFF, fs: 58`).
- **Capas y coordenadas:** `fondo`: `crearDecorFondo` · `heroe`: `crearSobrePartido` en `(380, 600, s: 0.94)` · `frente`: `crearAnillo` + `etiquetaVertical` `(108, 600)` `DINERO Y FAMILIA`.
- **Coreografía temporal (3 eventos):**
  1. `0.00–0.45 s`: Frame 0 limpio muestra sobre kraft abierto con billetes + lazo unido + titular completo.
  2. `tBomba − 0.12 s → tBomba + 0.25 s`: el lazo/corazón geométrico se parte en dos mitades (`fractura: 0 → 1`) con anillo rojo y sacudida `[tBomba, 0.14, 9]`.
  3. `3.60–4.80 s`: aparecen las dos etiquetas separadas `DINERO` (izq) y `FAMILIA` (der).
- **Cámara:** `zoom: [1.05, 1.00]`, `rot: [0.4, -0.4]`, `punch: [{ t: tBomba, amp: 0.08 }]`, `sacudidas: [[tBomba, 0.14, 9]]`.
- **SFX (4):** `pop_titulo` (`enSeg: 0.04, -6`) · `rasgado_ticket` (`enProgreso: 0.42, -7`) · `bomba_riser_hit` (`enProgreso: 0.50, -6`) · `whoosh_entrada` (`enProgreso: 0.96, -9, pan: 0.35`).

#### Beat 02 — `EL DÍA QUE TE PIDEN` (`5.2 – 11.8 s` · `f156 – f354`)
- **Locución (24 palabras):** *"El día que te lo piden todo es urgente, cariño y promesas: te juro que el VIERNES sin falta te lo devuelvo completo."*
- **Dirección vocal:** tono cálido al principio, ligera ironía reconocible en *VIERNES sin falta*.
- **Palabra Bomba:** `VIERNES` (`fondo: C.oro, color: C.tinta, fs: 68`).
- **Capas y coordenadas:** `heroe`: `crearCalendarioViernes` en `(360, 605)`.
- **Coreografía temporal (3 eventos):**
  1. `0.20–2.40 s`: hoja gigante de calendario marcada `VIERNES`.
  2. `tBomba − 0.10 s → 4.60 s`: cae sello verde `TE PAGO SIN FALTA`.
  3. `4.80–6.20 s`: la hoja se desprende y cae dejando atrás una hoja vacía con signo `?`.
- **Cámara:** `zoom: [0.99, 1.04]`, `punch: [{ t: tBomba, amp: 0.07 }]`.
- **SFX (4):** `pop_titulo` (`enSeg: 0.04, -7`) · `pagina_voltea` (`enProgreso: 0.36, -8`) · `bomba_riser_hit` (`enProgreso: 0.64, -6`) · `whoosh_corto` (`enProgreso: 0.96, -9, pan: -0.35`).

#### Beat 03 — `CUATRO REGLAS DE HIERRO` (`11.8 – 18.4 s` · `f354 – f552`) — **[BUCLE ABIERTO]**
- **Locución (23 palabras):** *"Pero llega el viernes y el silencio empieza. Por eso existen cuatro reglas, y la CUARTA es la frase exacta para decir no."*
- **Dirección vocal:** firme en *Pero llega*; baja el volumen un punto en *la cuarta* (misterio).
- **Palabra Bomba:** `CUARTA` (`fondo: C.rojo, color: #FFF, fs: 68`).
- **Capas y coordenadas:** `heroe`: `crearCuatroReglas` en `(360, 600)` (grilla 2×2).
- **Coreografía temporal (3 eventos):** tarjetas `1–4` entran escalonadas cada `0.22 s` → tarjetas `1–3` atenúan a `0.45` → tarjeta `4` con **candado rojo/dorado** `FRASE ???` vibra (`±6°`) en `tBomba`.
- **Cámara:** `zoom: [1.00, 1.06]`, `punch: [{ t: tBomba, amp: 0.09 }]`, `sacudidas: [[tBomba, 0.15, 8]]`.
- **SFX (5):** `barrido_papel` (`enProgreso: 0.12, -9, tonoSt: -1`) · `barrido_papel` (`enProgreso: 0.24, -9, tonoSt: 1`) · `clank_metal` (`enProgreso: 0.60, -7`) · `bomba_riser_hit` (`enProgreso: 0.68, -6`) · `pagina_voltea` (`enProgreso: 0.96, -9`).

---

### ACTO 2 — LA PSICOLOGÍA DEL DEUDOR OFENDIDO (Fondo `#FBD9DA` · Beats 04–07)

#### Beat 04 — `LA TRANSFORMACIÓN` (`18.4 – 25.8 s` · `f552 – f774`)
- **Locución (26 palabras):** *"Mira qué curioso: cuando prestas te sientes generoso. Pero cuando pasa un mes y quieres cobrar lo tuyo, el que siente PENA eres tú."*
- **Dirección vocal:** empático; contraste claro entre *generoso* y *PENA*.
- **Palabra Bomba:** `PENA` (`fondo: C.rojo, color: #FFF, fs: 72`).
- **Capas y coordenadas:** `heroe`: `crearBalanzaPena` en `(360, 605)`.
- **Coreografía temporal (3 eventos):** día 1 silueta izquierda grande (`GENEROSO`) → transición `1 MES DESPUÉS` → en `tBomba` se encoge con gota de sudor SVG (`CON PENA DE COBRAR`).
- **Cámara:** `zoom: [1.04, 0.99]`, `punch: [{ t: tBomba, amp: 0.08 }]`.
- **SFX (4):** `pop_titulo` (`enSeg: 0.04, -7`) · `moneda_cae` (`enProgreso: 0.26, -8`) · `bomba_riser_hit` (`enProgreso: 0.74, -6`) · `whoosh_corto` (`enProgreso: 0.96, -9`).

#### Beat 05 — `EL SILENCIO Y LAS EXCUSAS` (`25.8 – 33.2 s` · `f774 – f996`)
- **Locución (26 palabras):** *"Escribes un mensaje amable y te dejan en VISTO. Te cruzas en la calle y cambian de acera. De pronto, tu propio dinero se volvió prohibido."*
- **Dirección vocal:** ritmo ágil y vívido; golpe seco en *VISTO*.
- **Palabra Bomba:** `VISTO` (`fondo: C.azul, color: #FFF, fs: 70`).
- **Capas y coordenadas:** `heroe`: `crearChatVisto` en `(360, 605)`.
- **Coreografía temporal (3 eventos):** burbuja saliente `«Hola, ¿cómo vas?»` → doble check azul SVG aparece en `tBomba` → sello rojo `VISTO HACE 3 SEMANAS` + barra `TEMA PROHIBIDO`.
- **Cámara:** `zoom: [1.00, 1.05]`, `punch: [{ t: tBomba, amp: 0.08 }]`.
- **SFX (5):** `pop_titulo` (`enSeg: 0.04, -7`) · `click_ui` (`enProgreso: 0.22, -9`) · `bomba_riser_hit` (`enProgreso: 0.40, -6`) · `glitch_error` (`enProgreso: 0.72, -8`) · `whoosh_entrada` (`enProgreso: 0.96, -9`).

#### Beat 06 — `¿POR QUÉ SE ENOJAN CONTIGO?` (`33.2 – 40.8 s` · `f996 – f1224`) — **[RE-GANCHO 1]**
- **Locución (26 palabras):** *"¿Pero por qué se enojan contigo si tú les ayudaste? Porque cada vez que te ven, tu cara les recuerda su CULPA y el cerebro odia deber."*
- **Dirección vocal:** tono analítico y revelador; peso claro en *CULPA*.
- **Palabra Bomba:** `CULPA` (`fondo: C.rojo, color: #FFF, fs: 68`).
- **Capas y coordenadas:** `heroe`: `crearCerebroCulpa` en `(360, 605)`.
- **Coreografía temporal (3 eventos):** entra perfil geométrico de cabeza → aparece la silueta del acreedor a la izquierda → en `tBomba` el engranaje rojo `CULPA` gira acelerado con ondas rojas.
- **Cámara:** `zoom: [1.03, 0.99]`, `punch: [{ t: tBomba, amp: 0.08 }]`.
- **SFX (5):** `pop_titulo` (`enSeg: 0.04, -7`) · `tictac_reloj` (`enProgreso: 0.36, -10`) · `bomba_riser_hit` (`enProgreso: 0.66, -6`) · `impacto_suave` (`enProgreso: 0.78, -8`) · `barrido_papel` (`enProgreso: 0.96, -9`).

#### Beat 07 — `TÚ TERMINAS SIENDO EL MALO` (`40.8 – 48.4 s` · `f1224 – f1452`) — **[SILENCIO TÁCTICO]**
- **Locución (24 palabras):** *"Entonces hacen un truco mental inconsciente: para no sentirse mal consigo mismos, te convierten a ti en el MALO, en el interesado."*
- **Dirección vocal:** micro-pausa tras `:` → verdad seca y contundente en *MALO*.
- **Palabra Bomba:** `MALO` (`fondo: C.tinta, color: C.oro, fs: 72`).
- **Capas y coordenadas:** `heroe`: `crearEtiquetaMalo` en `(360, 605)`.
- **Coreografía temporal (3 eventos):** silueta amable sosteniendo sobre abierto → flecha mental gira hacia ella → en `tBomba` cae sello rojo gigante `EL MALO / INTERESADO` con sacudida.
- **Cámara:** `zoom: [0.99, 1.05]`, `punch: [{ t: tBomba, amp: 0.09 }]`, `sacudidas: [[tBomba, 0.14, 10]]`.
- **SFX (5):** `pop_titulo` (`enSeg: 0.04, -7`) · `alerta_ping` (`enProgreso: 0.30, -9`) · `sello_goma` (`enProgreso: 0.64, -7`) · `bomba_riser_hit` (`enProgreso: 0.68, -6`) · `whoosh_corto` (`enProgreso: 0.96, -9`).

---

### ACTO 3 — LA INDIRECTA Y LA VERDAD DEL BANCO (Fondo `#E4EAF2` · Beats 08–11)

#### Beat 08 — `«ESTA SEMANA NO PUEDO»` (`48.4 – 56.2 s` · `f1452 – f1686`) — **[DISPARADOR DE COMPARTIDOS]**
- **Locución (25 palabras):** *"Y lo que más duele no es la falta de dinero: te dicen que no tienen para pagarte, pero suben fotos de fiesta o VACACIONES."*
- **Dirección vocal:** indignación serena y cómplice; golpe irónico en *VACACIONES*.
- **Palabra Bomba:** `VACACIONES` (`fondo: C.rojo, color: #FFF, fs: 56`).
- **Capas y coordenadas:** `heroe`: `crearPostVacaciones` en `(360, 605)` + `frente`: pestaña `¿A QUIÉN LE SUENA ESTA HISTORIA?` en `(360, 366)`.
- **Coreografía temporal (3 eventos):** arriba burbuja `«ESTA SEMANA ANDO APRETADO»` → abajo cae foto polaroid SVG con sol y palmera `VACACIONES` en `tBomba` → sello rojo `SIN DINERO PARA TI`.
- **Cámara:** `zoom: [1.00, 1.06]`, `punch: [{ t: tBomba, amp: 0.08 }]`, `sacudidas: [[tBomba, 0.12, 8]]`.
- **SFX (5):** `pop_titulo` (`enSeg: 0.04, -7`) · `alerta_ping` (`enProgreso: 0.34, -9`) · `pagina_voltea` (`enProgreso: 0.66, -8`) · `bomba_riser_hit` (`enProgreso: 0.80, -6`) · `barrido_papel` (`enProgreso: 0.96, -9`).

#### Beat 09 — `¿POR QUÉ NO FUE AL BANCO?` (`56.2 – 63.8 s` · `f1686 – f1914`) — **[RE-GANCHO 2]**
- **Locución (26 palabras):** *"Espera… ¿alguna vez te preguntaste por qué no le pidió ese dinero a un BANCO? Porque el banco revisó su historial y vio que no pagaría."*
- **Dirección vocal:** giro lógico contundente; golpe seco en *BANCO*.
- **Palabra Bomba:** `BANCO` (`fondo: C.azul, color: #FFF, fs: 68`).
- **Capas y coordenadas:** `heroe`: `crearBancoRechazo` en `(360, 605)`.
- **Coreografía temporal (3 eventos):** solicitud entra a ventanilla de banco → en `tBomba` sale con sello rojo `RECHAZADO` → flecha roja apunta directo hacia tu billetera.
- **Cámara:** `zoom: [1.04, 0.99]`, `punch: [{ t: tBomba, amp: 0.08 }]`.
- **SFX (5):** `pop_titulo` (`enSeg: 0.04, -7`) · `puerta_boveda` (`enProgreso: 0.36, -8`) · `bomba_riser_hit` (`enProgreso: 0.46, -6`) · `sello_goma` (`enProgreso: 0.74, -7`) · `whoosh_entrada` (`enProgreso: 0.96, -9`).

#### Beat 10 — `EL BANCO COBRA, TÚ CALLAS` (`63.8 – 71.4 s` · `f1914 – f2142`)
- **Locución (26 palabras):** *"Además, si le deben al banco y a ti, siempre le pagan primero al banco. Porque el banco tiene abogados y tú eres el ÚLTIMO en la fila."*
- **Dirección vocal:** claro y memorable; acento descendente en *ÚLTIMO*.
- **Palabra Bomba:** `ÚLTIMO` (`fondo: C.rojo, color: #FFF, fs: 68`).
- **Capas y coordenadas:** `heroe`: `crearFilaPago` en `(360, 605)`.
- **Coreografía temporal (3 eventos):** `#1 BANCO` recibe billetes → `#2 SERVICIOS` recibe billetes → cámara enfoca al fondo apagado `#ÚLTIMO: TÚ` en `tBomba`.
- **Cámara:** `zoom: [0.99, 1.05]`, `panX: [-12, 12]`, `punch: [{ t: tBomba, amp: 0.08 }]`.
- **SFX (5):** `pop_titulo` (`enSeg: 0.04, -7`) · `moneda_cae` (`enProgreso: 0.32, -8`) · `click_ui` (`enProgreso: 0.56, -10`) · `bomba_riser_hit` (`enProgreso: 0.78, -6`) · `whoosh_corto` (`enProgreso: 0.96, -9`).

#### Beat 11 — `PRÉSTAMO SIN PAPELES` (`71.4 – 78.6 s` · `f2142 – f2358`)
- **Locución (23 palabras):** *"En la práctica, un préstamo de palabra sin fechas ni condiciones deja de ser un préstamo y se convierte en un REGALO disfrazado."*
- **Dirección vocal:** sentencia limpia y definitiva en *REGALO*.
- **Palabra Bomba:** `REGALO` (`fondo: C.oro, color: C.tinta, fs: 68`).
- **Capas y coordenadas:** `heroe`: `crearSobreRegalo` en `(360, 605)`.
- **Coreografía temporal (3 eventos):** sobre `PRÉSTAMO` sin firma → le brotan cintas rojas → en `tBomba` se convierte en caja de `REGALO` con moño.
- **Cámara:** `zoom: [1.00, 1.04]`, `punch: [{ t: tBomba, amp: 0.08 }]`.
- **SFX (5):** `pop_titulo` (`enSeg: 0.04, -7`) · `barrido_papel` (`enProgreso: 0.42, -9`) · `bomba_riser_hit` (`enProgreso: 0.74, -6`) · `confeti_pop` (`enProgreso: 0.80, -9`) · `pagina_voltea` (`enProgreso: 0.96, -9`).

---

### ACTO 4 — EL PELIGRO MAYOR: TARJETA Y AVAL (Fondo `#FDE2B8` · Beats 12–14 · *Arranca crescendo 60–90 %*)

#### Beat 12 — `EL ERROR TODAVÍA PEOR` (`78.6 – 85.8 s` · `f2358 – f2574`) — **[RE-GANCHO 3]**
- **Locución (24 palabras):** *"Pero hay un error todavía peor que prestar tus ahorros: prestar tu TARJETA de crédito o firmar como aval para alguien cercano."*
- **Dirección vocal:** cambio de tono a alerta seria; peso en *TARJETA*.
- **Palabra Bomba:** `TARJETA` (`fondo: C.rojo, color: #FFF, fs: 66`).
- **Capas y coordenadas:** `heroe`: `crearTarjetaAval` en `(360, 605)`.
- **Coreografía temporal (3 eventos):** tarjeta genérica + papel `AVAL` entran → cadena roja los ata a un reloj/alarma → alerta roja parpadea en `tBomba`.
- **Cámara:** `zoom: [1.05, 1.00]`, `punch: [{ t: tBomba, amp: 0.08 }]`.
- **SFX (6):** `latido_grave` (`enSeg: 0.04, -6`) · `pop_titulo` (`enSeg: 0.10, -7`) · `clank_metal` (`enProgreso: 0.44, -8`) · `bomba_riser_hit` (`enProgreso: 0.54, -6`) · `alerta_ping` (`enProgreso: 0.76, -8`) · `whoosh_corto` (`enProgreso: 0.96, -9`).

#### Beat 13 — `SI NO PAGAN, TE HUNDES` (`85.8 – 93.2 s` · `f2574 – f2796`) — **[CLÍMAX SFX]**
- **Locución (24 palabras):** *"Si esa persona se atrasa, la deuda legal es tuya. Te llaman los cobradores, suben tus intereses y se destruye tu HISTORIAL durante años."*
- **Dirección vocal:** urgencia protectora; golpe fuerte en *HISTORIAL*.
- **Palabra Bomba:** `HISTORIAL` (`fondo: C.rojo, color: #FFF, fs: 60`).
- **Capas y coordenadas:** `heroe`: `crearHistorialRoto` en `(360, 605)`.
- **Coreografía temporal (3 eventos):** medidor crediticio en verde → aguja cae bruscamente a rojo → en `tBomba` el sello `HISTORIAL` se agrieta con sacudida.
- **Cámara:** `zoom: [1.00, 1.06]`, `punch: [{ t: tBomba, amp: 0.09 }]`, `sacudidas: [[tBomba, 0.15, 10]]`.
- **SFX (7):** `pop_titulo` (`enSeg: 0.04, -7`) · `alerta_ping` (`enProgreso: 0.24, -8`) · `glitch_error` (`enProgreso: 0.48, -7`) · `odometro_rodar` (`enProgreso: 0.62, -8`) · `bomba_riser_hit` (`enProgreso: 0.76, -6`) · `impacto_suave` (`enProgreso: 0.82, -6`) · `whoosh_entrada` (`enProgreso: 0.96, -9`).

#### Beat 14 — `AYUDAR NO ES HUNDIRTE` (`93.2 – 100.0 s` · `f2796 – f3000`)
- **Locución (23 palabras):** *"Ayudar a quien quieres es noble, pero hundirte por otro no salva a nadie. Por eso proteger tu paz empieza por poner LÍMITES."*
- **Dirección vocal:** transición cálida y madura; firme en *LÍMITES*.
- **Palabra Bomba:** `LÍMITES` (`fondo: C.verde, color: C.tinta, fs: 68`).
- **Capas y coordenadas:** `heroe`: `crearEscudoLimites` en `(360, 605)`.
- **Coreografía temporal (3 eventos):** dos círculos chocando → escudo verde desciende al centro en `tBomba` → etiquetas `TU PAZ` y `AYUDA SANA` quedan en equilibrio.
- **Cámara:** `zoom: [1.04, 0.99]`, `punch: [{ t: tBomba, amp: 0.08 }]`.
- **SFX (7):** `pop_titulo` (`enSeg: 0.04, -7`) · `impacto_suave` (`enProgreso: 0.30, -8`) · `encaje_pvc` (`enProgreso: 0.50, -8`) · `alerta_ping` (`enProgreso: 0.64, -8`) · `bomba_riser_hit` (`enProgreso: 0.78, -6`) · `sello_llenado` (`enProgreso: 0.84, -7`) · `barrido_papel` (`enProgreso: 0.96, -9`).

---

### ACTO 5 — LAS 4 REGLAS DE HIERRO (Fondo `#D1F2E1` · Beats 15–18 · *Pico crescendo SFX*)

#### Beat 15 — `REGLA 1: SOLO LO QUE SOBRA` (`100.0 – 107.6 s` · `f3000 – f3228`)
- **Locución (25 palabras):** *"Regla uno: nunca prestes dinero que necesites para vivir. Presta solo una cantidad que estés dispuesto a PERDER sin odiar a esa persona."*
- **Dirección vocal:** sabiduría serena; énfasis limpio en *PERDER*.
- **Palabra Bomba:** `PERDER` (`fondo: C.verde, color: C.tinta, fs: 68`).
- **Capas y coordenadas:** `heroe`: `crearReglaSobrante` en `(360, 605)` + badge `REGLA 1/4`.
- **Coreografía temporal (3 eventos):** frasco grande `GASTOS DE VIDA` se cierra con candado verde → frasco pequeño `LO QUE PUEDES PERDER` se ilumina en `tBomba` → check `SIN RENCOR`.
- **Cámara:** `zoom: [0.99, 1.05]`, `punch: [{ t: tBomba, amp: 0.08 }]`.
- **SFX (7):** `pop_titulo` (`enSeg: 0.04, -7`) · `llave_abrir` (`enProgreso: 0.24, -8`) · `moneda_cae` (`enProgreso: 0.46, -8`) · `bomba_riser_hit` (`enProgreso: 0.64, -6`) · `sello_llenado` (`enProgreso: 0.76, -7`) · `click_ui` (`enProgreso: 0.86, -10`) · `whoosh_corto` (`enProgreso: 0.96, -9`).

#### Beat 16 — `REGLA 2: TODO POR ESCRITO` (`107.6 – 115.0 s` · `f3228 – f3450`)
- **Locución (24 palabras):** *"Regla dos: si decides prestar una suma fuerte, pon monto y fecha por ESCRITO. Si alguien se ofende por firmar, ya te dio tu respuesta."*
- **Dirección vocal:** directo y lúcido; golpe claro en *ESCRITO*.
- **Palabra Bomba:** `ESCRITO` (`fondo: C.azul, color: #FFF, fs: 66`).
- **Capas y coordenadas:** `heroe`: `crearPagareEscrito` en `(360, 605)` + badge `REGLA 2/4`.
- **Coreografía temporal (3 eventos):** hoja de acuerdo llena `MONTO` y `FECHA` → línea de firma se traza en `tBomba` → check verde `SI SE OFENDE = NO PRESTES`.
- **Cámara:** `zoom: [1.03, 0.99]`, `punch: [{ t: tBomba, amp: 0.08 }]`.
- **SFX (7):** `pop_titulo` (`enSeg: 0.04, -7`) · `tecla_maquina` (`enProgreso: 0.24, -10`) · `tecla_maquina` (`enProgreso: 0.34, -10, tonoSt: 2`) · `bomba_riser_hit` (`enProgreso: 0.52, -6`) · `sello_goma` (`enProgreso: 0.68, -7`) · `alerta_ping` (`enProgreso: 0.82, -8`) · `pagina_voltea` (`enProgreso: 0.96, -9`).

#### Beat 17 — `REGLA 3: JAMÁS SEAS AVAL` (`115.0 – 122.4 s` · `f3450 – f3672`)
- **Locución (24 palabras):** *"Regla tres: nunca prestes tu firma, tu tarjeta ni seas AVAL. Si puedes ayudar, hazlo solo con dinero que ya tengas en la mano."*
- **Dirección vocal:** categórico y protector; peso firme en *AVAL*.
- **Palabra Bomba:** `AVAL` (`fondo: C.rojo, color: #FFF, fs: 74`).
- **Capas y coordenadas:** `heroe`: `crearNoAval` en `(360, 605)` + badge `REGLA 3/4`.
- **Coreografía temporal (3 eventos):** firma de aval + tarjeta tachadas con doble `X` roja en `tBomba` → abajo brilla mano limpia con efectivo limitado `SOLO EFECTIVO PROPIO`.
- **Cámara:** `zoom: [0.99, 1.05]`, `punch: [{ t: tBomba, amp: 0.08 }]`.
- **SFX (7):** `pop_titulo` (`enSeg: 0.04, -7`) · `tachon_marcador` (`enProgreso: 0.24, -7`) · `tachon_marcador` (`enProgreso: 0.36, -7, tonoSt: 1`) · `bomba_riser_hit` (`enProgreso: 0.48, -6`) · `sello_goma` (`enProgreso: 0.74, -7`) · `cierre_feliz` (`enProgreso: 0.84, -8`) · `whoosh_entrada` (`enProgreso: 0.96, -9`).

#### Beat 18 — `REGLA 4: LA FRASE DEL NO` (`122.4 – 131.0 s` · `f3672 – f3930`) — **[PAGO DEL BUCLE ABIERTO + SILENCIO TÁCTICO]**
- **Locución (26 palabras):** *"Y la cuarta, la frase exacta para decir no sin peleas: te quiero mucho, pero tengo por POLÍTICA no mezclar dinero con la familia."*
- **Dirección vocal:** clímax de revelación; micro-pausa tras `:` → frase lenta, cálida y respetuosa con acento en *POLÍTICA*.
- **Palabra Bomba:** `POLÍTICA` (`fondo: C.oro, color: C.tinta, fs: 62`).
- **Capas y coordenadas:** `heroe`: `crearCandadoFraseYCierre(heroe, { modo: 'candado' })` en `(360, 605)` + badge `REGLA 4/4`.
- **Coreografía temporal (3 eventos):**
  1. `0.20–1.80 s`: regresa la tarjeta `4` del Beat 03; llave dorada **abre el candado**.
  2. `2.00–6.80 s`: se despliega tarjeta blanca entre comillas gigantes con la frase literal resaltando **`POR POLÍTICA`** en `tBomba`.
  3. `7.00–8.20 s`: sello verde `RESPETUOSO Y FIRME`.
- **Cámara:** `zoom: [1.00, 1.07]`, `punch: [{ t: 1.5, amp: 0.07 }, { t: tBomba, amp: 0.09 }]`, `sacudidas: [[tBomba, 0.14, 9]]`.
- **SFX (8):** `llave_abrir` (`enSeg: 0.12, -7`) · `clank_metal` (`enProgreso: 0.18, -8`) · `alerta_ping` (`enProgreso: 0.36, -9`) · `bomba_riser_hit` (`enProgreso: 0.66, -6`) · `anillo_tintineo` (`enProgreso: 0.72, -7`) · `sello_llenado` (`enProgreso: 0.82, -7`) · `cierre_feliz` (`enProgreso: 0.88, -8`) · `barrido_papel` (`enProgreso: 0.96, -9`).

---

### ACTO 6 — VEREDICTO, TARJETA GUARDABLE Y LOOP (Fondo `#F5EFE4` · Beats 19–20 · *Aterrizaje 90–100 %*)

#### Beat 19 — `UNA BUENA RELACIÓN VALE MÁS` (`131.0 – 138.4 s` · `f3930 – f4152`)
- **Locución (24 palabras):** *"Entonces quien de verdad te aprecia respetará tu límite. Y si se enoja porque no abriste la billetera, esa RELACIÓN ya estaba rota desde antes."*
- **Dirección vocal:** verdad liberadora y serena; firme en *RELACIÓN*.
- **Palabra Bomba:** `RELACIÓN` (`fondo: C.verde, color: C.tinta, fs: 60`).
- **Capas y coordenadas:** `heroe`: `crearCandadoFraseYCierre(heroe, { modo: 'resumen' })` en `(360, 605)`.
- **Coreografía temporal (3 eventos):** lazo verde sólido `LÍMITE = RESPETO` → billetera cerrada con escudo → destello limpio.
- **Cámara:** `zoom: [0.99, 1.04]`, `punch: [{ t: tBomba, amp: 0.07 }]`.
- **SFX (5):** `pop_titulo` (`enSeg: 0.04, -7`) · `impacto_suave` (`enProgreso: 0.42, -8`) · `bomba_riser_hit` (`enProgreso: 0.72, -7`) · `anillo_tintineo` (`enProgreso: 0.82, -8`) · `whoosh_corto` (`enProgreso: 0.96, -9`).

#### Beat 20 — `¿PRESTAS O DICES QUE NO?` (`138.4 – 148.2 s` · `f4152 – f4446`) — **[TARJETA GUARDABLE + DEBATE + CIERRE RITUAL + LOOP]**
- **Locución (29 palabras):** *"Al final, ya puedes responder con calma antes de abrir tu billetera. Dime la VERDAD: ¿tú todavía le prestas dinero a familia y amigos, o ya aprendiste a decir que no?"*
- **Dirección vocal:** pausa suave al inicio; pregunta genuina de dos bandos. *(Contiene `"ya puedes"` → aprueba puerta QA `cierre_ritual`.)*
- **Palabra Bomba:** `VERDAD` (`fondo: C.oro, color: C.tinta, fs: 68`).
- **Capas y coordenadas:** `heroe`: `crearCandadoFraseYCierre(heroe, { modo: 'final' })` en `(360, 600)` + `crearSobrePartido` lista para los últimos `0.6 s`.
- **Coreografía temporal (3 eventos):**
  1. `0.20–5.20 s`: **Tarjeta guardable** tinta oscura `#151821` (`560×370`): **`4 REGLAS ANTES DE PRESTAR`**: `1. SOLO LO QUE PUEDES PERDER` · `2. MONTO Y FECHA POR ESCRITO` · `3. NUNCA TARJETA NI AVAL` · `4. LA FRASE DE POLÍTICA`. Quieta ≥ 3.2 s.
  2. `5.30–9.00 s`: bandos enfrentados `TODAVÍA PRESTO` (rojo) vs. `APRENDÍ A DECIR NO` (verde).
  3. `9.10–9.80 s`: corte seco al encuadre exacto de `crearSobrePartido` del Frame 0 (loop perfecto).
- **Cámara:** `zoom: [1.03, 1.00]`, `punch: [{ t: tBomba, amp: 0.06 }]`.
- **SFX (4):** `pop_titulo` (`enSeg: 0.10, -7`) · `bomba_riser_hit` (`enProgreso: 0.42, -8`) · `cierre_feliz` (`enProgreso: 0.66, -9`) · `rasgado_ticket` (`enProgreso: 0.94, -11`).

---

## 4. Ingeniería de Audio completa

### 4.1 Música de fondo (reutilizar pista estándar — 0 scripts nuevos)
- **Pista obligatoria:** `fondo_adictivo_v1` (`libreria/audio/musica/fondo_adictivo_v1.wav`, ya existe en el repo; **NO crear `generar_musica.py`**).
- En `guion.json`: `pista: "fondo_adictivo_v1"`, `loop: true`, `volumenDb: -12`, `ducking: { threshold: 0.08, ratio: 3.0, attack: 20, release: 220 }`, `fadeInSeg: 0.3`, `fadeOutSeg: 1.2`.

### 4.2 Mezcla y Masterización (`mezcla_pro.mjs`)
- En `guion.json`: `volumenDb: -12`, `ducking: { threshold: 0.08, ratio: 3.0, attack: 20, release: 220 }`, `fadeInSeg: 0.3`, `fadeOutSeg: 1.2`.
- `npm run mezcla:pro -- --proyecto=prestar_dinero_familia --publicar` → **−14 LUFS (±1)**, **pico ≤ −1.5 dBTP**, compatible mono, prueba silenciosa aprobada.

---

## 5. Plan de Ejecución en 2 Compuertas / 2 Fases (Cero Desperdicio de Tokens)

> **Regla de aislamiento de lectura (obligatoria):** el agente ejecutor **SOLO** puede leer este plan y [`reglas/API_LIBRERIA.md`](../../reglas/API_LIBRERIA.md) (78 líneas). **Queda estrictamente prohibido abrir archivos fuente de `libreria/` ni `utileria/` de proyectos anteriores.** Todo se construye sobre `componerBeatPapel2D`, `secuenciaTransiciones`, `crearSincronizadorAnclas`, `aplicarEntrada2D`, `validarCajaSegura`, `crearFXPantalla` y los esqueletos de `--modo=papel2d`.

### FASE 1 / COMPUERTA 1 — Guion, Audio y QA sin Navegador (`0` tokens visuales)
**Regla dura:** prohibido crear `utileria/ilustraciones.js` ni escribir un solo `beat_NN.js` hasta que `--solo-guion-audio` quede **100 % en verde**.

1. **1A · Pre-vuelo + Manifiesto + Guion (cero scripts de música ni archivos visuales todavía):**
   - Correr `npm run pre:vuelo`.
   - Crear **solo** `proyectos/prestar_dinero_familia/proyecto.json`, `guion.json` (los 20 beats literales de §3 usando `musica.pista = "fondo_adictivo_v1"`, `pausaPreSeg: 0.08`, `pausaPostSeg: 0.32` y los **110 SFX** exactos) y `utileria/definir_bombas.mjs`. **No crear `generar_musica.py` ni todavía `index.html`, `proyecto.js`, `utileria/sobre.js`, `ilustraciones.js` ni `beats/*.js`.**
2. **1B · Generación de Voz, Alineación y Validación Compuerta 1 (`--solo-guion-audio`):**
   ```bash
   npm run pre:vuelo -- --proyecto=prestar_dinero_familia --solo-sintaxis
   npm run audio -- --proyecto=prestar_dinero_familia
   npm run anclas:palabras -- --proyecto=prestar_dinero_familia
   node proyectos/prestar_dinero_familia/utileria/definir_bombas.mjs
   node scripts/auditoria_qa.mjs --proyecto=prestar_dinero_familia --solo-guion-audio
   node scripts/estado_plan.mjs --proyecto=prestar_dinero_familia
   ```
   - Inspecciona `salida/prestar_dinero_familia/qa_guion_audio.json`. Si falla o alerta `ritmo_wpm`, `duracion_total`, `beat_duracion_extrema`, `pausa_media`, `conectores_giro`, `cierre_ritual` o `formula_curva_sfx_crescendo`, **ajusta `guion.json` y vuelve a correr hasta quedar en verde**.
3. **1C · Medición real de tokens al cerrar Fase 1:**
   ```bash
   npm run tokens:runs
   ```
   - Comparar el consumo **real** registrado en `salida/prestar_dinero_familia/gasto_tokens.json` contra la línea base de **545,827 tokens** de `cuenta_congelada`.
- **GATE 1 (bloqueante):** `npm run pre:vuelo` verde · 20/20 voces + `anclasPalabras.js` + 20/20 bombas · `qa_guion_audio.json` en verde (≥ 85/100 sin fallos de guion/SFX) · `npm run tokens:runs` ejecutado.

---

### FASE 2 / COMPUERTA 2 — Esqueletos, Fábrica SVG y Tandas de 5 Beats (Misma Sesión)
> **Anti-timeout y caché de contexto:** continuar siempre la **misma sesión** de agente; dividir la programación visual en **4 tandas cortas de 5 beats** (≤ 6–8 min por tanda) en lugar de pedir los 20 beats de golpe.

1. **2A · Lectura única + Esqueletos + Fábrica Visual Propia (`utileria/`):**
   - Leer **únicamente** `reglas/API_LIBRERIA.md` (78 líneas).
   - Generar esqueletos oficiales sin gastar tokens:
     ```bash
     npm run esqueleto:beat -- --proyecto=prestar_dinero_familia --modo=papel2d --todos
     ```
   - Crear `index.html`, `proyecto.js`, `utileria/sobre.js` (paleta `C` de §2.1, `FONDO_BEAT`, `BOMBAS`, helpers `crearDecorFondo` y `etiquetaVertical`, reutilizando `componerBeatPapel2D` y `secuenciaTransiciones` de `@libreria/papel2d/index.js` — sin reescribir motor propio) y `utileria/ilustraciones.js` con los **18 props SVG vectoriales** (`objeto(padre, html, w, h)`, trazos `5–6 px` en `#151821`, cero emojis, cero `Math.random()`):
     - `crearSobrePartido` (`380×390`) · `crearCalendarioViernes` (`420×410`) · `crearCuatroReglas` (`540×430`) · `crearBalanzaPena` (`560×400`) · `crearChatVisto` (`460×410`) · `crearCerebroCulpa` (`520×410`) · `crearEtiquetaMalo` (`480×410`) · `crearPostVacaciones` (`540×430`) · `crearBancoRechazo` (`560×410`) · `crearFilaPago` (`560×400`) · `crearSobreRegalo` (`460×400`) · `crearTarjetaAval` (`540×410`) · `crearHistorialRoto` (`520×410`) · `crearEscudoLimites` (`540×400`) · `crearReglaSobrante` (`540×410`) · `crearPagareEscrito` (`520×420`) · `crearNoAval` (`540×410`) · `crearCandadoFraseYCierre` (`580×440`).
   - Validar con `npm run pre:vuelo -- --proyecto=prestar_dinero_familia --solo-sintaxis` y registrar con `npm run tokens:runs`.

2. **2B · Integración en 4 Tandas de 5 Beats (regla 80/20: 15–40 líneas por beat, cero SVG inline):**
   - **Tanda 1 (Beats 01–05):** integrar sobre esqueletos → `npm run pre:vuelo -- --proyecto=prestar_dinero_familia --solo-sintaxis` → `npm run ver:beats -- --proyecto=prestar_dinero_familia --beats=1..5` → abrir `ver_beats.png` con visión y corregir → `npm run tokens:runs`. *(Beat estrella: B01 sobre/lazo partido).*
   - **Tanda 2 (Beats 06–10):** continuar misma sesión → integrar → `npm run ver:beats -- --proyecto=prestar_dinero_familia --beats=6..10` → revisar con visión → `npm run tokens:runs`. *(Beat estrella: B08 excusa vs. vacaciones).*
   - **Tanda 3 (Beats 11–15):** continuar misma sesión → integrar → `npm run ver:beats -- --proyecto=prestar_dinero_familia --beats=11..15` → revisar con visión → `npm run tokens:runs`. *(Beat estrella: B13 historial crediticio roto).*
   - **Tanda 4 (Beats 16–20):** continuar misma sesión → integrar → `npm run ver:beats -- --proyecto=prestar_dinero_familia --beats=16..20` → revisar con visión → `npm run tokens:runs`. *(Beats estrella: B18 candado frase del no + B20 tarjeta guardable/loop).*

3. **2C · QA Completo, Masterización y Render Incremental:**
   ```bash
   npm run pre:vuelo
   npm run mezcla:pro -- --proyecto=prestar_dinero_familia --publicar
   npm run preview -- --proyecto=prestar_dinero_familia
   npm run qa -- --proyecto=prestar_dinero_familia
   npm run render:rapido -- --proyecto=prestar_dinero_familia
   ```
   - Objetivo: Fórmula Stupy Doo **≥ 85/100** y mezcla a **−14 LUFS / ≤ −1.5 dBTP**.

4. **2D · Medición Real de Tokens y Cierre (Benchmark vs. `cuenta_congelada`):**
   ```bash
   npm run tokens:runs
   npm run aprendizajes
   npm run mapa
   ```
   - Verificar consumo **real** (no estimado) en `salida/prestar_dinero_familia/gasto_tokens.json` y compararlo directamente contra los **545,827 tokens** reales de `cuenta_congelada`.

### 5.1 Prompts listos para pegar al agente ejecutor
- **Prompt Compuerta 1 (Fase 1):** *"Lee el bloque AUTO al inicio y §3, §4, §5 de `proyectos/prestar_dinero_familia/PLAN_MAESTRO_VIRAL.md`. PROHIBIDO leer archivos fuente de `libreria/` o `utileria/` de proyectos viejos, PROHIBIDO crear `generar_musica.py` (usa `fondo_adictivo_v1`) y PROHIBIDO crear archivos visuales todavía. Crea solo `proyecto.json`, `guion.json` y `utileria/definir_bombas.mjs`, corre `pre:vuelo`, genera voz + `anclas:palabras` + `definir_bombas.mjs` + `auditoria_qa.mjs --proyecto=prestar_dinero_familia --solo-guion-audio` hasta quedar en verde, y cierra con `node scripts/estado_plan.mjs --proyecto=prestar_dinero_familia && npm run tokens:runs`."*
- **Prompt Compuerta 2 (por tanda, continuando la misma sesión — CON PUERTA ANTI-POWERPOINT):** *"Lee ÚNICAMENTE `reglas/API_LIBRERIA.md` (78 líneas) y `proyectos/prestar_dinero_familia/PLAN_MAESTRO_VIRAL.md` (bloque AUTO, §2.3, §3 y §5 Compuerta 2). PROHIBIDO abrir archivos fuente de `libreria/` o `utileria/` de proyectos viejos. Confirma que `salida/prestar_dinero_familia/qa_guion_audio.json` está en verde. Genera esqueletos con `npm run esqueleto:beat -- --proyecto=prestar_dinero_familia --modo=papel2d --todos` (si aún no existen) y en esta tanda programa SOLO los beats `X..Y` respetando §2.3: (a) CERO cajas-con-texto, solo props ilustrados animables a escala `440–580 px`; (b) puebla SIEMPRE las 4 capas `fondo`, `medio`, `heroe` y `frente` + `crearFXPantalla`; (c) recuerda que `t` en `render(o, t, ctx)` está en SEGUNDOS reales (`0 → dur`), repartiendo Fase A, transformación física en `tBomba` (Fase B) y vida continua hasta `dur` (Fase C). Corre `pre:vuelo --solo-sintaxis` + `ver:beats --beats=X..Y`, ABRE `ver_beats.png` con visión y RECHAZA/re-anima cualquier beat congelado o estilo letrero. Al aprobar, cierra con `node scripts/estado_plan.mjs --proyecto=prestar_dinero_familia --visto=X-Y && npm run tokens:runs` comparando contra los 545,827 tokens de `cuenta_congelada`."*

---

## 6. Publicación en Facebook (Portada, Copy y Primer Comentario)

- **Portada manual:** Frame 0 (`NUNCA PRESTES SIN ESTO` + sobre kraft abierto + lazo partido).
- **Copy listo para pegar:**
```text
Cuando le prestas dinero a un familiar sin reglas, casi siempre pierdes dos cosas: tu dinero… y a ese familiar 💸

Antes de volver a abrir tu billetera, recuerda estas 4 reglas de oro:

1️⃣ Presta solo dinero que puedas perder sin guardar rencor
2️⃣ Si es una suma fuerte, monto y fecha por escrito
3️⃣ Nunca prestes tu tarjeta ni firmes como aval
4️⃣ Usa la frase exacta: «Tengo por política no mezclar dinero con la familia»

¿Tú todavía le prestas dinero a familia y amigos, o ya aprendiste a decir que no? 👇

Contenido informativo de finanzas personales.

#FinanzasPersonales #DineroEnFamilia #EducaciónFinanciera
```
- **Primer comentario fijado (autor, a los 1–2 min):**
  > *"¿Cuál fue la excusa más creativa que te pusieron cuando fuiste a cobrar tu propio dinero?"*
- **Metas Meta Business Suite (2 h · 24 h · 72 h):** retención 3 s `≥ 60–65 %` · promedio `≥ 28–35 %` · compartidos + guardados `≥ 2 %`.
