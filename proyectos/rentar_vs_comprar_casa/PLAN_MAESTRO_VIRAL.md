# PLAN MAESTRO VIRAL EN 2 FASES — `rentar_vs_comprar_casa`

> **Documento director completo de producción en VIDEOCODE (Guion · Dirección Visual plano a plano · Catálogo SVG · Ingeniería de Audio · Ejecución en 2 Fases · Publicación en Facebook).**
>
> Proyecto #2 del experimento A/B/C (junto a `telefono_segunda_mano` y `prestar_dinero_familia`). Diseñado para probar el motor de **ruptura de dogma familiar + polémica generacional** en Facebook, y calibrado **contra las 15 puertas reales de `scripts/auditoria_qa.mjs`** (Fórmula Stupy Doo) para lograr ≥ 85/100 sin retrabajos.
>
> **Reglas operativas obligatorias para el agente ejecutor (NO NEGOCIABLES):**
> 1. **Lee SOLO [`reglas/API_LIBRERIA.md`](../../reglas/API_LIBRERIA.md) (78 líneas):** **PROHIBIDO** leer archivos fuente de `libreria/` o `utileria/` de proyectos viejos (`cuenta_congelada`, `buffett_como_respirar_v2`, etc.). Con `reglas/API_LIBRERIA.md` + los esqueletos de `npm run esqueleto:beat -- --proyecto=rentar_vs_comprar_casa --modo=papel2d --todos` tienes todo (`componerBeatPapel2D`, `secuenciaTransiciones`, `crearSincronizadorAnclas`, `aplicarEntrada2D`, `validarCajaSegura`, `crearFXPantalla`).
> 2. **Compuerta 1 en verde antes de tocar un solo archivo visual (`0` tokens visuales):** redacta `guion.json` + música + voz + `anclas:palabras` y valida con `node scripts/auditoria_qa.mjs --proyecto=rentar_vs_comprar_casa --solo-guion-audio` (guarda `qa_guion_audio.json` sin abrir navegador). **No escribas `utileria/` ni ningún `beat_NN.js` hasta pasar Compuerta 1 en verde.**
> 3. **Programación visual en 4 tandas cortas de 5 beats continuando la misma sesión:** nunca pidas los 20 beats en una sola corrida (evita timeouts de 15 min y aprovecha la caché de contexto). Ejecuta tandas `1..5`, `6..10`, `11..15`, `16..20` con revisión visual (`ver_beats.png`) tras cada tanda.
> 4. **Mide el impacto real, no estimado:** al cerrar **cada fase**, ejecuta `npm run tokens:runs` para importar el consumo exacto y compararlo directamente contra los **545,827 tokens** de `cuenta_congelada`.
> 5. **Estado vivo automático (0 tokens):** al empezar o cerrar cada paso, corre `node scripts/estado_plan.mjs --proyecto=rentar_vs_comprar_casa` (y `--visto=1-5|6-10|11-15|16-20|mp4` al aprobar cada tanda con visión) para que el siguiente modelo retome directo en `▶ SIGUIENTE PASO`.

<!-- AUTO:ESTADO_PLAN:INICIO -->
## Estado vivo automático *(0 tokens · actualizado: 12/12/2026, 10:00:30)*
> **No edites este bloque a mano.** Refresca con `node scripts/estado_plan.mjs --proyecto=rentar_vs_comprar_casa` · Marca tandas revisadas con visión con `--visto=1-6`, `--visto=7-12`, `--visto=13-18`, `--visto=19-24`, `--visto=mp4`.

**Progreso:** **9/9 pasos listos** · **Gasto:** 728,184 tokens (estimados) · 33% más vs. `cuenta_congelada` (545,827)

### ✅ PROYECTO COMPLETO — Listo para publicar en Facebook Reels *(pendiente escucha humana final de `mezcla_pro.wav`)* .

| Hecho | ID | Paso | Evidencia real en disco |
|---|---|---|---|
| [x] | C1.1 | Guion y manifiesto (`proyecto.json` + `guion.json`) | 24 beats · música: stupy_doo_audio_1_original |
| [x] | C1.2 | Voz TTS + alineación (`audio` + `anclas:palabras`) | audio OK · anclas OK |
| [x] | C1.3 | Compuerta 1 QA (`--solo-guion-audio`) | puertas 7/7 · Stupy Doo 36/100 (VERDE) |
| [x] | C2.0 | Base visual + esqueletos (`--modo=papel2d`) + utilería SVG | index:OK · proyecto.js:OK · utilería:5 · beats:24/24 |
| [x] | C2.1 | Tanda visual beats 1..6 + visión | revisado con visión (hash ef39fea7a2d8) |
| [x] | C2.2 | Tanda visual beats 7..12 + visión | revisado con visión (hash 27f732a4681e) |
| [x] | C2.3 | Tanda visual beats 13..18 + visión | revisado con visión (hash 2556bb29454f) |
| [x] | C2.4 | Tanda visual beats 19..24 + visión | revisado con visión (hash 1493a55a5d29) |
| [x] | C2.5 | QA completo + mezcla pro (`−14 LUFS`) + render MP4 | qa:puertas 14/14 (65/100) · mezcla_pro:OK · mp4:OK y verificado |
<!-- AUTO:ESTADO_PLAN:FIN -->

---

## 0. Ficha técnica, objetivo de negocio y cumplimiento QA

### 0.1 Por qué este tema dispara comentarios masivos
- **Ángulo del experimento A/B/C:** *Polémica ideológica / ruptura de dogma familiar*. En casi toda familia hispanohablante, decir *"rentar no es tirar el dinero"* activa un debate instantáneo entre **Equipo Casa Propia a Toda Costa** y **Equipo Rentar e Invertir**.
- **Rigor editorial (no negociable):** NO demoniza comprar casa ni idealiza rentar. Presenta ambos lados con honestidad (incluyendo el error de rentar sin invertir y el riesgo de la inflación en rentas) y entrega **4 números concretos** para decidir con cabeza fría. **Cero bancos ni inmobiliarias reales**; todo número de ejemplo (`$200,000`, `$40,000`, `30 años`) lleva sello explícito **`EJEMPLO`**.

### 0.2 Ficha técnica y metas calibradas contra `scripts/auditoria_qa.mjs`
| Parámetro | Valor de este plan | Puerta real en `auditoria_qa.mjs` |
|---|---|---|
| **ID / Ruta** | `rentar_vs_comprar_casa` · `proyectos/rentar_vs_comprar_casa/` | — |
| **Motor visual** | `@libreria/papel2d/index.js` (`720×1280` · `30 fps` · 4 capas parallax) | Brillo `> 0.55` (`pastel_claro`) |
| **Concepto rector** | **«LA LLAVE Y LA CADENA»** (llave atada a 30 años → gastos fantasma → balanza renta/inversión → 4 números) | — |
| **Duración objetivo** | **~150 s (2:30)** · 20 beats · 6 actos (`~4.500 frames`) | `136 – 177 s` |
| **Palabras totales** | **~500 palabras** | `436 – 559 palabras` |
| **Ritmo vocal (WPM)** | **~196 WPM** (`~3.26 palabras/s`) | `175 – 208 WPM` |
| **Palabras por frase** | **~13.0 palabras/frase** (~38 frases) | `10.7 – 15.9` (`28–50` frases) |
| **Pausas por beat** | `pausaPreSeg: 0.08`, `pausaPostSeg: 0.32` → **media `0.40 s`**, máx. `0.50 s` | Media `0.37–0.47 s`, máx. `≤ 0.62 s` |
| **Gancho (Beat 01)** | **~5.4 s**, contiene *"pero..."* (estructura constructiva) | `3.2 – 6.9 s` + estructura constructiva |
| **Conectores de giro** | **9 ocurrencias** literales de *"pero"* / *"entonces"* (`~1.8 %`) | `≥ 1.2 %` |
| **Cierre ritual (Beat 20)** | Incluye ***"ya puedes"*** de forma natural | Contener `"ya puedes"` o `"felicidades"` |
| **SFX totales y curva** | **110 SFX** (`~44 SFX/min`, `5.5 SFX/beat`, 100 % cortes con SFX) · Inicio `8.5/decil` → Clímax `14.3/decil` (**1.68×**) → Cierre `9.0/decil` (**63 %**) | `36.8–66.4/min`, `3.5–6.5/beat`, ratio `≥ 1.2×`, cierre `≤ 85 %` |
| **Música de fondo** | `libreria/audio/musica/fondo_adictivo_v1.wav` *(pista estándar ya existente en el repo; NO crear `generar_musica.py`)* | Reutilizable (0 tokens extra) |

---

## 1. Arquitectura Psicológica: Gancho, Retención y Señales Virales

### 1.1 Gancho 0–5 s y Portada Frame 0
- **Frame 0 = Portada manual (sin fundido de entrada; `X6_INICIAL`):** casa editorial de papel centrada (`x 360, y 600`) con una **llave dorada encadenada a una pesa `30 AÑOS`** y titular gigante `¿RENTAR ES TIRAR DINERO?` (`TIRAR` tachado en rojo `#D93829`). Legible a `120 px`.
- **Gancho A (Principal):** *"Te dijeron toda la vida que rentar es tirar el dinero, pero firmar una hipoteca sin esta cuenta puede costarte dos casas."*
- **Gancho B (Alternativo — dueño real):** *"Si sacas una casa a treinta años, durante los primeros quince el dueño real no eres tú: es el banco."*
- **Gancho C (Alternativo — reunión familiar):** *"En cada reunión familiar alguien te pregunta cuándo compras casa… muéstrales este número antes de firmar nada."*

### 1.2 Mapa de Bucle Abierto + 5 Re-ganchos (curva anti-caída para 2:30)
| Segundo aprox. | Beat | Mecánica | Tensión / Pregunta abierta | Dónde se paga |
|---:|---|---|---|---|
| **0–5 s** | B01 | **Gancho constructivo** | *"Firmar una hipoteca sin esta cuenta puede costarte dos casas."* | B04–B05 (doble pago por intereses) |
| **15 s** | B03 | **Bucle abierto principal** | *"Existen cuatro números antes de firmar… y el cuarto casi nadie lo calcula."* (candado `NÚMERO 4 ???`) | B18 (se abre el candado: regla del `≤ 30 %`) |
| **42 s** | B06 | **Re-gancho 1** | *"Pero el interés no es lo único: existen tres gastos fantasma que el inquilino no paga."* | B06–B07 (impuestos, seguro, mantenimiento) |
| **70 s** | B09 | **Re-gancho 2** | *"Entonces, ¿cómo termina alguien que renta con más patrimonio?"* | B09–B11 (invertir diferencia + enganche + libertad) |
| **94 s** | B12 | **Re-gancho 3 (giro justo)** | *"Pero aquí viene la otra cara: rentar también puede arruinarte si cometes este error."* | B12–B13 (gastarse el sobrante + inflación de rentas) |
| **126 s** | B18 | **Pago del bucle abierto** | Apertura del candado: **Número 4 — cuota total ≤ 30 % de tu ingreso neto**. | B18–B20 |

### 1.3 Matriz «Una señal, un disparador» (cero cebo de interacción)
| Señal en Facebook | Disparador psicológico | Lugar exacto y ejecución |
|---|---|---|
| **Comentarios (Polémica)** | Dos bandos generacionales muy fuertes | **Beat 20 + copy:** *"¿Tú prefieres comprar casa aunque sea a treinta años, o rentar barato e invertir la diferencia?"* |
| **Compartidos / Envíos** | Espejo de la presión familiar en la cena | **Beat 08:** mesa con 3 siluetas; las laterales sueltan globo `¿Y LA CASITA PA' CUÁNDO?` apuntando a la del centro en amarillo + pestaña `¿QUIÉN TE DICE ESTO EN CADA REUNIÓN?` (cero "comparte"/"etiqueta"). |
| **Guardados** | Hoja de ruta de 4 números antes de firmar una hipoteca | **Beat 20 (primeros 5.0 s):** **Tarjeta guardable** tinta `#161B26` con borde grueso: `1. ENGANCHE ≥20%` · `2. MÍN. 7 AÑOS` · `3. GASTOS FANTASMA` · `4. CUOTA ≤30%`. |
| **Repeticiones / Loop** | Regreso visual y sonoro a la llave y cadena del Frame 0 | **Beat 20 (últimos 0.6 s):** vuelve `crearCasaCadena` en la pose exacta del Frame 0 + `llave_abrir`. |

---

## 2. Dirección Visual: Paleta, Zonas Seguras y Transiciones

### 2.1 Paleta oficial (`C` en `utileria/llave.js`)
| Rol | Variable | HEX | Brillo aprox. | Uso |
|---|---|---|---|---|
| Fondo Acto 1 (Dogma) | `C.arenaPlano` | `#F7ECD8` | Claro (`> 0.90`) | Beats 01–03 |
| Fondo Acto 2 (Hipoteca) | `C.ladrilloSuave` | `#FADBD5` | Claro (`> 0.85`) | Beats 04–07 |
| Fondo Acto 3 (Estrategia) | `C.salviaClaro` | `#D7F2E3` | Claro (`> 0.87`) | Beats 08–11 |
| Fondo Acto 4 (Trampa) | `C.ocreAlerta` | `#FCE7B8` | Claro (`> 0.88`) | Beats 12–14 |
| Fondo Acto 5 (4 Números) | `C.azulPlano` | `#D6E9FF` | Claro (`> 0.87`) | Beats 15–18 |
| Fondo Acto 6 (Veredicto) | `C.piedraClara` | `#F5EFE2` | Claro (`> 0.90`) | Beats 19–20 *(mantiene `pastel_claro` > 0.55 en QA, con tarjeta final oscura tinta `#161B26`)* |
| Acento Alerta / Cadena | `C.terracota` | `#D93829` | — | Intereses, deuda, gastos fantasma |
| Acento Patrimonio / OK | `C.esmeralda` | `#119E59` | — | Inversión, libertad, checks |
| Acento Oro / Llave | `C.dorado` | `#EAB308` | — | Llave, candado abierto, destacados |
| Acento Azul Arquitecto | `C.azulFuerte` | `#1D4ED8` | — | Planos, filtros, tasa fija |
| Tinta / Contornos | `C.tinta` | `#161B26` | — | Trazos `5–6 px`, sombra dura `6 px` |
| Papel Blanco | `C.blanco` | `#FFFFFF` | — | Planos, recibos, tarjetas |

### 2.2 Zonas seguras (`720×1280`) y Transiciones emparejadas (`X5` prohibida)
- Titular `y 64–236` · Bomba `y 240–340` · Héroe `x 36–674, y 350–845` · Subtítulos karaoke `y 872–960` · Prohibido `y > 980` o `x > 674`. Cero emojis Unicode; cero `Math.random()`.
- Entrada Beat 01: `{ tipo: 'X6_INICIAL', foco: [360, 600] }`.
- Fronteras `n → n+1` en `TRANSICIONES` dentro de `utileria/llave.js`:
  - `1→2: X1(terracota, der)` · `2→3: X2(azulFuerte)` · `3→4: X4(terracota)` · `4→5: X3(ladrilloSuave)` · `5→6: X1(esmeralda, izq)`
  - `6→7: X6(foco [360,600])` · `7→8: X2(salviaClaro)` · `8→9: X4(esmeralda)` · `9→10: X1(dorado, der)` · `10→11: X3(salviaClaro)`
  - `11→12: X6(foco [360,600])` · `12→13: X2(terracota)` · `13→14: X1(azulFuerte, izq)` · `14→15: X4(azulFuerte)` · `15→16: X3(azulPlano)`
  - `16→17: X1(dorado, der)` · `17→18: X6(foco [360,600])` · `18→19: X2(tinta)` · `19→20: X4(dorado)` · `20→fin: X6(foco [360,600])`.

### 2.3 Reglas Duras de Dirección Gráfica Cinematográfica *(ANTI-LETREROS / ANTI-POWERPOINT)*
> **Lección aprendida en `firma_de_aval`:** un video donde los beats son rectángulos blancos con 3 líneas de texto que terminan de animarse en `0.7 s` y quedan congelados el resto del beat pierde retención. Queda **PROHIBIDO** hacer diapositivas de texto.

1. **PROHIBIDO «cajas-con-texto» como héroe:** cada uno de los 18 props SVG debe ser una **escena física ilustrada con sub-piezas animables reales** (llave dorada encadenada a pesa `30 AÑOS` que cae tirando de la casa, casa blanca duplicándose en sombra roja de intereses, tubería goteando agua + billetes volando de la billetera, mesa familiar con globos gritando sobre personaje central iluminado, bloque `$40K` rompiendo ladrillos para subir en escalera verde, maleta cruzando entre dos ciudades, escalera naranja de inflación subiendo vs línea azul fija, candado del Número 4 abriéndose con llave dorada). Máximo **2–4 palabras** dentro de cada prop.
2. **ADVERTENCIA CRÍTICA DE TIEMPO (`t` está en SEGUNDOS, NO en `0..1`):** en `render(o, t, ctx)`, `t` corre de `0` hasta `ctx.duracion` (`~5.4–9.8 s`). **NUNCA** escribas `tramo(t, 0.04, 0.28)` pensando que es progreso `[0..1]`. Reparte SIEMPRE **3 fases reales a lo largo de TODO el beat**:
   - **Fase A (`0.0 s → tBomba - 0.25 s`):** planteamiento físico vivo.
   - **Fase B (`tBomba - 0.10 s → tBomba + 0.90 s`):** **transformación física dramática** sincronizada con `tBomba` + `crearFXPantalla` (`flash` / `lineasImpacto`) + sacudida de cámara.
   - **Fase C (`tBomba + 0.90 s → dur`):** **vida continua hasta el último frame** (oscilación `Math.sin(t * 2.5)`, partículas `hash01` en `capas.frente`, gotas/monedas/ladrillos/manecillas en movimiento). **Jamás 2 segundos congelados.**
3. **4 capas con parallax OBLIGATORIAS en cada beat (`fondo`, `medio`, `heroe`, `frente`):** cuadrícula de plano arquitectónico animada en `fondo`, siluetas/escenografía en `medio`, héroe a **escala heroica (`440–580 px` × `360–440 px`)** y partículas deterministas `hash01` + `crearFXPantalla` en `frente`.
4. **Puerta de Rechazo Anti-PowerPoint en `ver_beats.png`:** al abrir `ver_beats.png` con visión (`8%, 25%, 50%, 75%, 92%`), si los frames `50%`, `75%` y `92%` se ven casi iguales o el héroe parece un letrero de texto → **RECHAZAR y re-animar antes de marcar `--visto`**.

---

## 3. Dirección de Guion, Storyboard Plano a Plano y SFX (Beats 01–20)

> **Pausas en `guion.json`:** `pausaPreSeg: 0.08`, `pausaPostSeg: 0.32` (media `0.40 s`, puerta `0.37–0.47 s`). Solo B10 y B20 llevan `pausaPreSeg: 0.12`, `pausaPostSeg: 0.36` (máx. `0.48 s ≤ 0.62 s`).
> **SFX:** solo archivos reales de `libreria/audio/sfx/`. Curva: **Beats 1–4 = 17 SFX (`8.5/decil`) → Beats 13–18 = 43 SFX (`14.3/decil`, ratio `1.68×`) → Beats 19–20 = 9 SFX (`9.0/decil`, 63 %)**.

---

### ACTO 1 — EL DOGMA FAMILIAR (Fondo `#F7ECD8` · Beats 01–03)

#### Beat 01 — `¿RENTAR ES TIRAR DINERO?` (`0.0 – 5.4 s` · `f0 – f162`)
- **Locución (24 palabras):** *"Te dijeron toda la vida que rentar es tirar el dinero, pero firmar una hipoteca sin hacer esta cuenta puede costarte DOS CASAS."*
- **Dirección vocal:** tono firme y tranquilo; giro claro en *pero*; golpe seco en *DOS CASAS*.
- **Palabra Bomba:** `DOS CASAS` (`fondo: C.terracota, color: #FFF, fs: 58`).
- **Capas y coordenadas:** `fondo`: `crearDecorFondo` (cuadrícula de plano arquitectónico tenue) · `heroe`: `crearCasaCadena` en `(380, 600, s: 0.94)` · `frente`: `crearAnillo` + `etiquetaVertical` `(108, 600)` `MITO VS. CUENTA`.
- **Coreografía temporal (3 eventos):**
  1. `0.00–0.45 s`: Frame 0 limpio muestra casa editorial + llave dorada + titular completo.
  2. `1.40–3.20 s`: sello rojo tacha `¿TIRAR DINERO?` en la parte superior de la casa.
  3. `tBomba − 0.15 s → fin`: cae la pesa gris `30 AÑOS` tirando de la cadena con sacudida `[tBomba, 0.14, 9]` y aparece sombra de segunda casa `×2`.
- **Cámara:** `zoom: [1.05, 1.00]`, `rot: [0.4, -0.4]`, `punch: [{ t: tBomba, amp: 0.08 }]`, `sacudidas: [[tBomba, 0.14, 9]]`.
- **SFX (4):** `pop_titulo` (`enSeg: 0.04, -6`) · `clank_metal` (`enProgreso: 0.42, -7`) · `bomba_riser_hit` (`enProgreso: 0.72, -6`) · `whoosh_entrada` (`enProgreso: 0.96, -9, pan: 0.35`).

#### Beat 02 — `AL BANCO TAMBIÉN LE RENTAS` (`5.4 – 12.2 s` · `f162 – f366`)
- **Locución (26 palabras):** *"Muchos creen que si rentan le pagan la casa al dueño. Pero cuando pides hipoteca, durante años le pagas renta de dinero al BANCO."*
- **Dirección vocal:** revelador y empático; acento firme en *BANCO*.
- **Palabra Bomba:** `BANCO` (`fondo: C.azulFuerte, color: #FFF, fs: 68`).
- **Capas y coordenadas:** `heroe`: `crearFlujoRentaBanco` en `(360, 605)`.
- **Coreografía temporal (3 eventos):**
  1. `0.20–2.40 s`: mitad izquierda muestra casita `DUEÑO` recibiendo billete mensual.
  2. `2.60–4.80 s`: mitad derecha ilumina bóveda/edificio `BANCO` con etiqueta `RENTA DE DINERO`.
  3. `tBomba − 0.10 s → fin`: torre de monedas doradas crece hacia el banco con anillo azul.
- **Cámara:** `zoom: [0.99, 1.04]`, `panX: [-8, 8]`, `punch: [{ t: tBomba, amp: 0.07 }]`.
- **SFX (4):** `pop_titulo` (`enSeg: 0.04, -7`) · `moneda_cae` (`enProgreso: 0.34, -8`) · `bomba_riser_hit` (`enProgreso: 0.78, -6`) · `whoosh_corto` (`enProgreso: 0.96, -9, pan: -0.35`).

#### Beat 03 — `CUATRO NÚMEROS CLAVE` (`12.2 – 18.8 s` · `f366 – f564`) — **[BUCLE ABIERTO]**
- **Locución (23 palabras):** *"No digo que comprar sea malo. Solo digo que existen cuatro números antes de firmar, y el CUARTO casi nadie lo calcula."*
- **Dirección vocal:** equilibrado y sereno; baja un punto el volumen en *el cuarto* (misterio).
- **Palabra Bomba:** `CUARTO` (`fondo: C.terracota, color: #FFF, fs: 68`).
- **Capas y coordenadas:** `heroe`: `crearCuatroNumeros` en `(360, 600)` (grilla 2×2 estilo blueprint).
- **Coreografía temporal (3 eventos):**
  1. `0.25–2.00 s`: las 4 fichas numeradas aterrizan escalonadas cada `0.22 s` con `ease.back`.
  2. `2.40–4.20 s`: fichas 1–3 bajan opacidad a `0.45`; ficha `4` crece a `1.12`.
  3. `tBomba − 0.08 s → fin`: **candado rojo/dorado SVG** en ficha 4 vibra (`±6°`) con sello `???` y sacudida.
- **Cámara:** `zoom: [1.00, 1.06]`, `punch: [{ t: tBomba, amp: 0.09 }]`, `sacudidas: [[tBomba, 0.15, 8]]`.
- **SFX (5):** `barrido_papel` (`enProgreso: 0.12, -9, tonoSt: -1`) · `barrido_papel` (`enProgreso: 0.24, -9, tonoSt: 1`) · `clank_metal` (`enProgreso: 0.60, -7`) · `bomba_riser_hit` (`enProgreso: 0.68, -6`) · `pagina_voltea` (`enProgreso: 0.96, -9`).

---

### ACTO 2 — EL COSTO OCULTO DE LA HIPOTECA (Fondo `#FADBD5` · Beats 04–07)

#### Beat 04 — `LA CUENTA DE TREINTA AÑOS` (`18.8 – 26.4 s` · `f564 – f792`)
- **Locución (26 palabras):** *"Hagamos un ejemplo sencillo. Compras una casa de doscientos mil dólares con crédito a largo plazo. Entre capital e INTERESES puedes terminar pagando casi el doble."*
- **Dirección vocal:** didáctico; peso claro en *INTERESES* y *el doble*.
- **Palabra Bomba:** `INTERESES` (`fondo: C.terracota, color: #FFF, fs: 58`).
- **Capas y coordenadas:** `heroe`: `crearDobleCasa` en `(360, 605)` + `frente`: `etiquetaVertical` `(104, 605)` `EJEMPLO ILUSTRATIVO`.
- **Coreografía temporal (3 eventos):**
  1. `0.20–2.60 s`: casa blanca `EJEMPLO $200K` entra sólida a la izquierda.
  2. `tBomba − 0.12 s → 5.40 s`: brota una segunda casa roja `INTERESES` al lado derecho (`duplicar: 0 → 1`).
  3. `5.50–7.20 s`: barra inferior se sella con **`PAGAS ≈ 2 CASAS`**.
- **Cámara:** `zoom: [1.04, 0.99]`, `punch: [{ t: tBomba, amp: 0.08 }]`, `sacudidas: [[tBomba, 0.14, 9]]`.
- **SFX (4):** `pop_titulo` (`enSeg: 0.04, -7`) · `odometro_rodar` (`enProgreso: 0.34, -8`) · `bomba_riser_hit` (`enProgreso: 0.66, -6`) · `whoosh_corto` (`enProgreso: 0.96, -9`).

#### Beat 05 — `LOS PRIMEROS DIEZ AÑOS` (`26.4 – 34.0 s` · `f792 – f1020`)
- **Locución (25 palabras):** *"Y aquí está el golpe silencioso: pero durante los primeros años casi toda tu cuota mensual se va en interés, mientras la DEUDA apenas se mueve."*
- **Dirección vocal:** tono grave y pausado; golpe seco en *DEUDA*.
- **Palabra Bomba:** `DEUDA` (`fondo: C.terracota, color: #FFF, fs: 68`).
- **Capas y coordenadas:** `heroe`: `crearBarraCuotaInteres` en `(360, 605)`.
- **Coreografía temporal (3 eventos):**
  1. `0.25–2.60 s`: barra superior de cuota se llena 80 % rojo (`INTERÉS`) y 20 % verde (`CAPITAL`).
  2. `2.80–5.20 s`: calendario avanza `AÑO 1 → AÑO 10`.
  3. `tBomba − 0.08 s → fin`: barra inferior `DEUDA TOTAL` baja apenas un pedacito con sello rojo `APENAS BAJA`.
- **Cámara:** `zoom: [1.00, 1.05]`, `punch: [{ t: tBomba, amp: 0.08 }]`.
- **SFX (5):** `pop_titulo` (`enSeg: 0.04, -7`) · `tictac_reloj` (`enProgreso: 0.28, -10`) · `succion_vacio` (`enProgreso: 0.56, -8`) · `bomba_riser_hit` (`enProgreso: 0.74, -6`) · `whoosh_entrada` (`enProgreso: 0.96, -9`).

#### Beat 06 — `TRES GASTOS FANTASMA` (`34.0 – 41.4 s` · `f1020 – f1242`) — **[RE-GANCHO 1]**
- **Locución (24 palabras):** *"Pero el interés no es lo único. Al comprar aparecen tres gastos FANTASMA que el inquilino no paga: impuestos anuales, seguro y reparaciones."*
- **Dirección vocal:** ritmo de lista nítido; acento intrigante en *FANTASMA*.
- **Palabra Bomba:** `FANTASMA` (`fondo: C.terracota, color: #FFF, fs: 60`).
- **Capas y coordenadas:** `heroe`: `crearGastosFantasma` en `(360, 605)`.
- **Coreografía temporal (4 eventos):** casa al centro; aparecen 3 etiquetas rojas alrededor con pop: `IMPUESTOS` (`4.2s`), `SEGURO` (`5.2s`) y `REPARACIONES` (`6.2s`).
- **Cámara:** `zoom: [1.03, 0.99]`, `rot: [-0.3, 0.3]`, `punch: [{ t: tBomba, amp: 0.08 }]`.
- **SFX (5):** `pop_titulo` (`enSeg: 0.04, -7`) · `bomba_riser_hit` (`enProgreso: 0.44, -6`) · `click_ui` (`enProgreso: 0.64, -10`) · `click_ui` (`enProgreso: 0.78, -10, tonoSt: 2`) · `barrido_papel` (`enProgreso: 0.96, -9`).

#### Beat 07 — `TECHO, TUBERÍAS Y PINTURA` (`41.4 – 48.6 s` · `f1242 – f1458`)
- **Locución (24 palabras):** *"Si se rompe una tubería o falla el techo mientras rentas, llamas al propietario. Cuando la casa es tuya, TÚ PAGAS cada reparación de tu bolsillo."*
- **Dirección vocal:** cotidiano y claro; golpe firme en *TÚ PAGAS*.
- **Palabra Bomba:** `TÚ PAGAS` (`fondo: C.tinta, color: C.dorado, fs: 60`).
- **Capas y coordenadas:** `heroe`: `crearTuberiaRota` en `(360, 605)`.
- **Coreografía temporal (3 eventos):**
  1. `0.20–3.20 s`: izquierda `INQUILINO` levanta teléfono tranquilo (`LLAMA AL DUEÑO`).
  2. `3.40–5.00 s`: derecha `PROPIETARIO` muestra tubería goteando + llave inglesa.
  3. `tBomba − 0.08 s → fin`: billetes salen volando de la billetera derecha con sacudida.
- **Cámara:** `zoom: [0.99, 1.04]`, `punch: [{ t: tBomba, amp: 0.08 }]`, `sacudidas: [[tBomba, 0.12, 8]]`.
- **SFX (5):** `pop_titulo` (`enSeg: 0.04, -7`) · `rebote_agua` (`enProgreso: 0.28, -9`) · `bomba_riser_hit` (`enProgreso: 0.68, -6`) · `moneda_cae` (`enProgreso: 0.76, -8`) · `whoosh_corto` (`enProgreso: 0.96, -9`).

---

### ACTO 3 — ESPEJO FAMILIAR Y ESTRATEGIA DE INVERSIÓN (Fondo `#D7F2E3` · Beats 08–11)

#### Beat 08 — `LA PRESIÓN DE LA FAMILIA` (`48.6 – 56.2 s` · `f1458 – f1686`) — **[DISPARADOR DE COMPARTIDOS]**
- **Locución (24 palabras):** *"Aun así, en cada reunión familiar alguien te repite que estás atrasado. Comprar una casa por PRESIÓN social es la forma más rápida de ahogarte."*
- **Dirección vocal:** empático con ironía suave; golpe sincero en *PRESIÓN*.
- **Palabra Bomba:** `PRESIÓN` (`fondo: C.terracota, color: #FFF, fs: 66`).
- **Capas y coordenadas:** `heroe`: `crearMesaFamiliar` en `(360, 605)` + `frente`: pestaña superior `¿QUIÉN TE DICE ESTO EN CADA REUNIÓN?` en `(360, 366)`.
- **Coreografía temporal (3 eventos):**
  1. `0.25–2.20 s`: mesa con 3 siluetas en fila.
  2. `2.40–4.40 s`: globos laterales salen gritando `¿Y LA CASITA PA' CUÁNDO?`.
  3. `tBomba − 0.10 s → fin`: silueta central se ilumina en `#EAB308` sosteniendo peso encima.
- **Cámara:** `zoom: [1.00, 1.06]`, `punch: [{ t: tBomba, amp: 0.08 }]`.
- **SFX (5):** `pop_titulo` (`enSeg: 0.04, -7`) · `alerta_ping` (`enProgreso: 0.30, -9`) · `bomba_riser_hit` (`enProgreso: 0.58, -6`) · `tictac_reloj` (`enProgreso: 0.78, -10`) · `pagina_voltea` (`enProgreso: 0.96, -9`).

#### Beat 09 — `¿RENTAR Y SER MÁS RICO?` (`56.2 – 64.4 s` · `f1686 – f1932`) — **[RE-GANCHO 2]**
- **Locución (25 palabras):** *"Entonces, ¿cómo termina alguien que renta con más patrimonio? Muy simple: paga una renta mucho menor que la cuota hipotecaria e invierte la DIFERENCIA."*
- **Dirección vocal:** energético y revelador; énfasis luminoso en *DIFERENCIA*.
- **Palabra Bomba:** `DIFERENCIA` (`fondo: C.esmeralda, color: C.tinta, fs: 56`).
- **Capas y coordenadas:** `heroe`: `crearBalanzaRentaInversion` en `(360, 605)`.
- **Coreografía temporal (3 eventos):**
  1. `0.25–2.80 s`: columna izquierda `HIPOTECA + GASTOS` sube alta; columna derecha `RENTA` queda baja.
  2. `3.00–5.80 s`: el bloque sobrante se desprende etiquetado `DIFERENCIA`.
  3. `tBomba − 0.08 s → fin`: el bloque aterriza en gráfica verde creciente con destello.
- **Cámara:** `zoom: [0.98, 1.04]`, `punch: [{ t: tBomba, amp: 0.08 }]`.
- **SFX (5):** `pop_titulo` (`enSeg: 0.04, -7`) · `moneda_cae` (`enProgreso: 0.44, -8`) · `bomba_riser_hit` (`enProgreso: 0.80, -6`) · `anillo_tintineo` (`enProgreso: 0.84, -8`) · `whoosh_entrada` (`enProgreso: 0.96, -9`).

#### Beat 10 — `EL DINERO QUE NO CONGELAS` (`64.4 – 72.8 s` · `f1932 – f2184`) — **[SILENCIO TÁCTICO]**
- **Locución (26 palabras):** *"Espera… ¿y qué pasa con el enganche de cuarenta mil dólares? Si no lo congelas en ladrillos, ese dinero TRABAJA para ti mes tras mes."*
- **Dirección vocal:** pregunta curiosa; micro-pausa tras `?`; optimismo en *TRABAJA*.
- **Palabra Bomba:** `TRABAJA` (`fondo: C.dorado, color: C.tinta, fs: 66`).
- **Capas y coordenadas:** `heroe`: `crearEngancheTrabajando` en `(360, 605)`.
- **Coreografía temporal (3 eventos):**
  1. `0.25–3.00 s`: izquierda bloque gris `$40K` (`EJEMPLO`) congelado dentro de ladrillos.
  2. `3.20–5.80 s`: derecha el mismo `$40K` se libera y arma escalera verde ascendente.
  3. `tBomba − 0.08 s → fin`: chispas doradas y sello `CRECE CADA MES`.
- **Cámara:** `zoom: [1.04, 1.00]`, `punch: [{ t: tBomba, amp: 0.08 }]`.
- **SFX (5):** `alerta_ping` (`enSeg: 0.08, -9`) · `bomba_riser_hit` (`enProgreso: 0.62, -6`) · `moneda_cae` (`enProgreso: 0.74, -8, tonoSt: 2`) · `confeti_pop` (`enProgreso: 0.84, -8`) · `whoosh_corto` (`enProgreso: 0.96, -9`).

#### Beat 11 — `MOVILIDAD QUE VALE ORO` (`72.8 – 80.2 s` · `f2184 – f2406`)
- **Locución (25 palabras):** *"Además, rentar te da algo que pocas cuentas miden: LIBERTAD. Si te sale un mejor empleo en otra ciudad, recoges tus llaves y te mueves sin perder años."*
- **Dirección vocal:** aireado y ligero; énfasis limpio en *LIBERTAD*.
- **Palabra Bomba:** `LIBERTAD` (`fondo: C.esmeralda, color: C.tinta, fs: 64`).
- **Capas y coordenadas:** `heroe`: `crearLlaveMaleta` en `(360, 605)`.
- **Coreografía temporal (3 eventos):**
  1. `0.25–2.60 s`: dos siluetas de ciudad (`CIUDAD A → CIUDAD B`) conectadas por arco punteado.
  2. `tBomba − 0.10 s → 5.40 s`: maleta con llavero cruza el arco hacia `MEJOR EMPLEO`.
  3. `5.50–7.00 s`: sello verde `CERO ATADURAS`.
- **Cámara:** `zoom: [1.00, 1.04]`, `panX: [-12, 12]`, `punch: [{ t: tBomba, amp: 0.07 }]`.
- **SFX (5):** `pop_titulo` (`enSeg: 0.04, -7`) · `llave_abrir` (`enProgreso: 0.34, -8`) · `bomba_riser_hit` (`enProgreso: 0.42, -6`) · `cierre_feliz` (`enProgreso: 0.78, -9`) · `barrido_papel` (`enProgreso: 0.96, -9`).

---

### ACTO 4 — LA OTRA CARA DE LA MONEDA (Fondo `#FCE7B8` · Beats 12–14 · *Arranca crescendo 60–90 %*)

#### Beat 12 — `LA TRAMPA DEL INQUILINO` (`80.2 – 87.4 s` · `f2406 – f2622`) — **[RE-GANCHO 3]**
- **Locución (25 palabras):** *"Pero aquí viene la otra cara de la moneda. Rentar solo gana si ahorras e inviertes. Si te GASTAS lo que te sobra, sí estás perdiendo."*
- **Dirección vocal:** giro serio e imparcial; golpe de advertencia en *GASTAS*.
- **Palabra Bomba:** `GASTAS` (`fondo: C.terracota, color: #FFF, fs: 68`).
- **Capas y coordenadas:** `heroe`: `crearTrampaInquilino` en `(360, 605)`.
- **Coreografía temporal (3 eventos):**
  1. `0.25–2.80 s`: billete `SOBRANTE` duda entre flecha verde (`INVERTIR`) y roja (`GASTO`).
  2. `tBomba − 0.10 s → 5.40 s`: cae hacia bolsas rojas con rasgado.
  3. `5.50–6.80 s`: alerta roja `SIN INVERSIÓN = PIERDES`.
- **Cámara:** `zoom: [1.05, 1.00]`, `punch: [{ t: tBomba, amp: 0.08 }]`, `sacudidas: [[tBomba, 0.12, 8]]`.
- **SFX (6):** `latido_grave` (`enSeg: 0.04, -6`) · `pop_titulo` (`enSeg: 0.10, -7`) · `glitch_error` (`enProgreso: 0.48, -8`) · `bomba_riser_hit` (`enProgreso: 0.66, -6`) · `rasgado_ticket` (`enProgreso: 0.78, -8`) · `whoosh_corto` (`enProgreso: 0.96, -9`).

#### Beat 13 — `LA RENTA SIEMPRE SUBE` (`87.4 – 94.8 s` · `f2622 – f2844`) — **[CLÍMAX SFX]**
- **Locución (24 palabras):** *"Y hay otro riesgo real: la renta SUBE cada año con la inflación, pero una buena hipoteca a tasa fija te congela la cuota durante décadas."*
- **Dirección vocal:** objetivo y justo con ambos lados; acento claro en *SUBE*.
- **Palabra Bomba:** `SUBE` (`fondo: C.terracota, color: #FFF, fs: 72`).
- **Capas y coordenadas:** `heroe`: `crearEscaleraInflacion` en `(360, 605)`.
- **Coreografía temporal (3 eventos):**
  1. `0.25–2.80 s`: línea naranja `RENTA` sube escalón por escalón (`+5%`, `+10%`, `+20%`).
  2. `3.00–5.40 s`: debajo se traza línea horizontal azul sólida `TASA FIJA`.
  3. `5.50–7.00 s`: sello azul `CUOTA CONGELADA`.
- **Cámara:** `zoom: [1.00, 1.05]`, `punch: [{ t: tBomba, amp: 0.08 }]`.
- **SFX (7):** `pop_titulo` (`enSeg: 0.04, -7`) · `click_ui` (`enProgreso: 0.22, -10`) · `bomba_riser_hit` (`enProgreso: 0.34, -6`) · `odometro_rodar` (`enProgreso: 0.46, -8`) · `impacto_suave` (`enProgreso: 0.68, -7`) · `sello_goma` (`enProgreso: 0.80, -7`) · `whoosh_entrada` (`enProgreso: 0.96, -9`).

#### Beat 14 — `NO ES EMOCIÓN, ES CÁLCULO` (`94.8 – 101.6 s` · `f2844 – f3048`)
- **Locución (24 palabras):** *"Entonces pelear en internet sobre rentar o comprar no sirve de nada. No es una guerra de egos: es un CÁLCULO simple con cuatro filtros."*
- **Dirección vocal:** resolutivo, baja la pelea y abre la solución práctica; énfasis en *CÁLCULO*.
- **Palabra Bomba:** `CÁLCULO` (`fondo: C.azulFuerte, color: #FFF, fs: 64`).
- **Capas y coordenadas:** `heroe`: `crearPizarraCalculo` en `(360, 605)`.
- **Coreografía temporal (3 eventos):**
  1. `0.25–2.40 s`: tarjeta `GUERRA DE EGOS` tachada en rojo.
  2. `2.60–5.00 s`: entra calculadora estilo plano azul (`4 FILTROS`).
  3. `tBomba − 0.08 s → fin`: pantalla se enciende con `LISTO PARA CALCULAR`.
- **Cámara:** `zoom: [1.04, 0.99]`, `punch: [{ t: tBomba, amp: 0.08 }]`.
- **SFX (7):** `pop_titulo` (`enSeg: 0.04, -7`) · `tachon_marcador` (`enProgreso: 0.30, -7`) · `tecla_maquina` (`enProgreso: 0.54, -10`) · `tecla_maquina` (`enProgreso: 0.62, -10, tonoSt: 2`) · `bomba_riser_hit` (`enProgreso: 0.72, -6`) · `sello_llenado` (`enProgreso: 0.82, -7`) · `barrido_papel` (`enProgreso: 0.96, -9`).

---

### ACTO 5 — LOS 4 NÚMEROS ANTES DE FIRMAR (Fondo `#D6E9FF` · Beats 15–18 · *Pico crescendo SFX*)

#### Beat 15 — `NÚMERO 1: ENGANCHE FUERTE` (`101.6 – 109.0 s` · `f3048 – f3270`)
- **Locución (24 palabras):** *"Primero: junta al menos un VEINTE por ciento de enganche más fondo de emergencia. Entrar sin ahorros te deja atrapado ante el primer imprevisto."*
- **Dirección vocal:** voz de mentor práctico; peso firme en *VEINTE*.
- **Palabra Bomba:** `VEINTE` (`fondo: C.azulFuerte, color: #FFF, fs: 68`).
- **Capas y coordenadas:** `heroe`: `crearFiltroEnganche` en `(360, 605)` + badge `NÚMERO 1/4`.
- **Coreografía temporal (3 eventos):** barra se llena hasta `20% ENGANCHE` (`tBomba`) → entra escudo verde `FONDO DE EMERGENCIA` → sello `SIN ATRAPARTE`.
- **Cámara:** `zoom: [0.99, 1.05]`, `punch: [{ t: tBomba, amp: 0.08 }]`.
- **SFX (7):** `pop_titulo` (`enSeg: 0.04, -7`) · `moneda_cae` (`enProgreso: 0.22, -8`) · `bomba_riser_hit` (`enProgreso: 0.30, -6`) · `encaje_pvc` (`enProgreso: 0.54, -8`) · `sello_llenado` (`enProgreso: 0.72, -7`) · `alerta_ping` (`enProgreso: 0.84, -8`) · `whoosh_corto` (`enProgreso: 0.96, -9`).

#### Beat 16 — `NÚMERO 2: HORIZONTE LARGO` (`109.0 – 116.4 s` · `f3270 – f3492`)
- **Locución (25 palabras):** *"Segundo: pregúntate si vivirás ahí al menos SIETE AÑOS. Si vendes antes, los gastos de cierre, notaría e intereses se comen cualquier ganancia."*
- **Dirección vocal:** claro y directo; acento nítido en *SIETE AÑOS*.
- **Palabra Bomba:** `SIETE AÑOS` (`fondo: C.esmeralda, color: C.tinta, fs: 58`).
- **Capas y coordenadas:** `heroe`: `crearFiltroHorizonte` en `(360, 605)` + badge `NÚMERO 2/4`.
- **Coreografía temporal (3 eventos):** línea de tiempo `AÑO 1 → 7+`; tramo `1–5` tachado en rojo `COSTOS DE CIERRE`; marca `7 AÑOS` brilla verde `ZONA SANA`.
- **Cámara:** `zoom: [1.03, 0.99]`, `punch: [{ t: tBomba, amp: 0.08 }]`.
- **SFX (7):** `pop_titulo` (`enSeg: 0.04, -7`) · `tictac_reloj` (`enProgreso: 0.24, -10`) · `bomba_riser_hit` (`enProgreso: 0.40, -6`) · `tachon_marcador` (`enProgreso: 0.62, -7`) · `sello_goma` (`enProgreso: 0.76, -7`) · `cierre_feliz` (`enProgreso: 0.86, -8`) · `pagina_voltea` (`enProgreso: 0.96, -9`).

#### Beat 17 — `NÚMERO 3: GASTO REAL` (`116.4 – 123.8 s` · `f3492 – f3714`)
- **Locución (23 palabras):** *"Tercero: suma siempre impuestos, seguro y un colchón anual de MANTENIMIENTO. Si solo miras la cuota del anuncio, te estás engañando."*
- **Dirección vocal:** advertencia práctica; golpe claro en *MANTENIMIENTO*.
- **Palabra Bomba:** `MANTENIMIENTO` (`fondo: C.azulFuerte, color: #FFF, fs: 48`).
- **Capas y coordenadas:** `heroe`: `crearFiltroGastoReal` en `(360, 605)` + badge `NÚMERO 3/4`.
- **Coreografía temporal (4 eventos):** recibo desplegable suma línea a línea `CUOTA` → `+ IMPUESTOS` → `+ SEGURO` → `+ MANTENIMIENTO` = **`COSTO REAL`**.
- **Cámara:** `zoom: [0.99, 1.05]`, `punch: [{ t: tBomba, amp: 0.08 }]`.
- **SFX (8):** `pop_titulo` (`enSeg: 0.04, -7`) · `tecla_maquina` (`enProgreso: 0.20, -10`) · `tecla_maquina` (`enProgreso: 0.30, -10, tonoSt: 1`) · `tecla_maquina` (`enProgreso: 0.40, -10, tonoSt: 2`) · `bomba_riser_hit` (`enProgreso: 0.54, -6`) · `sello_llenado` (`enProgreso: 0.74, -7`) · `alerta_ping` (`enProgreso: 0.86, -8`) · `whoosh_entrada` (`enProgreso: 0.96, -9`).

#### Beat 18 — `NÚMERO 4: LA REGLA DEL 30%` (`123.8 – 132.2 s` · `f3714 – f3966`) — **[PAGO DEL BUCLE ABIERTO]**
- **Locución (29 palabras):** *"Y el cuarto, el que casi nadie calcula: que tu pago total de vivienda no supere el TREINTA por ciento de tu ingreso neto. Si lo supera, esa casa te compra a ti."*
- **Dirección vocal:** clímax de revelación; pausa micro antes de *"esa casa te compra a ti"*.
- **Palabra Bomba:** `TREINTA` (`fondo: C.dorado, color: C.tinta, fs: 68`).
- **Capas y coordenadas:** `heroe`: `crearCandado30yCierre(heroe, { modo: 'candado' })` en `(360, 605)` + badge `NÚMERO 4/4`.
- **Coreografía temporal (3 eventos):**
  1. `0.20–1.80 s`: regresa la ficha `4` del Beat 03; llave dorada **abre el candado**.
  2. `2.00–5.00 s`: medidor circular marca zona verde `≤ 30% INGRESO NETO`.
  3. `5.20–7.80 s`: zona roja `> 30%` muestra etiqueta `LA CASA TE COMPRA A TI`.
- **Cámara:** `zoom: [1.00, 1.07]`, `punch: [{ t: 1.5, amp: 0.07 }, { t: tBomba, amp: 0.09 }]`, `sacudidas: [[tBomba, 0.14, 9]]`.
- **SFX (7):** `llave_abrir` (`enSeg: 0.12, -7`) · `clank_metal` (`enProgreso: 0.20, -8`) · `odometro_rodar` (`enProgreso: 0.40, -8`) · `bomba_riser_hit` (`enProgreso: 0.54, -6`) · `anillo_tintineo` (`enProgreso: 0.62, -7`) · `impacto_suave` (`enProgreso: 0.82, -7`) · `barrido_papel` (`enProgreso: 0.96, -9`).

---

### ACTO 6 — VEREDICTO, TARJETA GUARDABLE Y LOOP (Fondo `#F5EFE2` · Beats 19–20 · *Aterrizaje 90–100 %*)

#### Beat 19 — `TECHO PROPIO O TRANQUILIDAD` (`132.2 – 139.6 s` · `f3966 – f4188`)
- **Locución (24 palabras):** *"Comprar casa no es obligación ni rentar es fracaso, pero la mejor decisión es la que construye patrimonio sin quitarte tu TRANQUILIDAD."*
- **Dirección vocal:** cálido y maduro; énfasis sereno en *TRANQUILIDAD*.
- **Palabra Bomba:** `TRANQUILIDAD` (`fondo: C.esmeralda, color: C.tinta, fs: 50`).
- **Capas y coordenadas:** `heroe`: `crearCandado30yCierre(heroe, { modo: 'resumen' })` en `(360, 605)`.
- **Coreografía temporal (3 eventos):** balanza editorial nivelada `PATRIMONIO` = `TRANQUILIDAD` → 4 checks verdes rodean la casa → brillo suave.
- **Cámara:** `zoom: [0.99, 1.04]`, `punch: [{ t: tBomba, amp: 0.07 }]`.
- **SFX (5):** `pop_titulo` (`enSeg: 0.04, -7`) · `impacto_suave` (`enProgreso: 0.42, -8`) · `bomba_riser_hit` (`enProgreso: 0.78, -7`) · `anillo_tintineo` (`enProgreso: 0.84, -8`) · `whoosh_corto` (`enProgreso: 0.96, -9`).

#### Beat 20 — `¿COMPRAR O RENTAR?` (`139.6 – 149.4 s` · `f4188 – f4482`) — **[TARJETA GUARDABLE + DEBATE + CIERRE RITUAL + LOOP]**
- **Locución (29 palabras):** *"Al final, ya puedes hacer esta CUENTA antes de girar esa llave. Dime la verdad: ¿tú prefieres comprar casa aunque sea a treinta años, o rentar barato e invertir la diferencia?"*
- **Dirección vocal:** pausa suave al inicio; pregunta sincera de debate. *(Contiene `"ya puedes"` → aprueba puerta QA `cierre_ritual`.)*
- **Palabra Bomba:** `CUENTA` (`fondo: C.dorado, color: C.tinta, fs: 68`).
- **Capas y coordenadas:** `heroe`: `crearCandado30yCierre(heroe, { modo: 'final' })` en `(360, 600)` + `crearCasaCadena` lista para los últimos `0.6 s`.
- **Coreografía temporal (3 eventos):**
  1. `0.20–5.20 s`: **Tarjeta guardable** tinta oscura `#161B26` (`560×370`): **`4 NÚMEROS ANTES DE FIRMAR`**: `1. ENGANCHE ≥20%` · `2. MÍNIMO 7 AÑOS` · `3. GASTOS FANTASMA` · `4. CUOTA ≤30%`. Quieta ≥ 3.2 s.
  2. `5.30–9.00 s`: bandos enfrentados `COMPRAR 30 AÑOS` (terracota) vs. `RENTAR E INVERTIR` (esmeralda).
  3. `9.10–9.80 s`: corte seco al encuadre exacto de `crearCasaCadena` del Frame 0 (loop perfecto).
- **Cámara:** `zoom: [1.03, 1.00]`, `punch: [{ t: tBomba, amp: 0.06 }]`.
- **SFX (4):** `pop_titulo` (`enSeg: 0.10, -7`) · `bomba_riser_hit` (`enProgreso: 0.24, -8`) · `cierre_feliz` (`enProgreso: 0.64, -9`) · `llave_abrir` (`enProgreso: 0.94, -10`).

---

## 4. Ingeniería de Audio completa

### 4.1 Música de fondo (reutilizar pista estándar — 0 scripts nuevos)
- **Pista obligatoria:** `fondo_adictivo_v1` (`libreria/audio/musica/fondo_adictivo_v1.wav`, ya existe en el repo; **NO crear `generar_musica.py`**).
- En `guion.json`: `pista: "fondo_adictivo_v1"`, `loop: true`, `volumenDb: -12`, `ducking: { threshold: 0.08, ratio: 3.0, attack: 20, release: 220 }`, `fadeInSeg: 0.3`, `fadeOutSeg: 1.2`.

### 4.2 Mezcla y Masterización (`mezcla_pro.mjs`)
- En `guion.json`: `volumenDb: -12`, `ducking: { threshold: 0.08, ratio: 3.0, attack: 20, release: 220 }`, `fadeInSeg: 0.3`, `fadeOutSeg: 1.2`.
- `npm run mezcla:pro -- --proyecto=rentar_vs_comprar_casa --publicar` → **−14 LUFS (±1)**, **pico ≤ −1.5 dBTP**, compatible mono, prueba silenciosa aprobada.

---

## 5. Plan de Ejecución en 2 Compuertas / 2 Fases (Cero Desperdicio de Tokens)

> **Regla de aislamiento de lectura (obligatoria):** el agente ejecutor **SOLO** puede leer este plan y [`reglas/API_LIBRERIA.md`](../../reglas/API_LIBRERIA.md) (78 líneas). **Queda estrictamente prohibido abrir archivos fuente de `libreria/` ni `utileria/` de proyectos anteriores.** Todo se construye sobre `componerBeatPapel2D`, `secuenciaTransiciones`, `crearSincronizadorAnclas`, `aplicarEntrada2D`, `validarCajaSegura`, `crearFXPantalla` y los esqueletos de `--modo=papel2d`.

### FASE 1 / COMPUERTA 1 — Guion, Audio y QA sin Navegador (`0` tokens visuales)
**Regla dura:** prohibido crear `utileria/ilustraciones.js` ni escribir un solo `beat_NN.js` hasta que `--solo-guion-audio` quede **100 % en verde**.

1. **1A · Pre-vuelo + Manifiesto + Guion (cero scripts de música ni archivos visuales todavía):**
   - Correr `npm run pre:vuelo`.
   - Crear **solo** `proyectos/rentar_vs_comprar_casa/proyecto.json`, `guion.json` (los 20 beats literales de §3 usando `musica.pista = "fondo_adictivo_v1"`, `pausaPreSeg: 0.08`, `pausaPostSeg: 0.32` y los **110 SFX** exactos) y `utileria/definir_bombas.mjs`. **No crear `generar_musica.py` ni todavía `index.html`, `proyecto.js`, `utileria/llave.js`, `ilustraciones.js` ni `beats/*.js`.**
2. **1B · Generación de Voz, Alineación y Validación Compuerta 1 (`--solo-guion-audio`):**
   ```bash
   npm run pre:vuelo -- --proyecto=rentar_vs_comprar_casa --solo-sintaxis
   npm run audio -- --proyecto=rentar_vs_comprar_casa
   npm run anclas:palabras -- --proyecto=rentar_vs_comprar_casa
   node proyectos/rentar_vs_comprar_casa/utileria/definir_bombas.mjs
   node scripts/auditoria_qa.mjs --proyecto=rentar_vs_comprar_casa --solo-guion-audio
   node scripts/estado_plan.mjs --proyecto=rentar_vs_comprar_casa
   ```
   - Inspecciona `salida/rentar_vs_comprar_casa/qa_guion_audio.json`. Si falla o alerta `ritmo_wpm`, `duracion_total`, `beat_duracion_extrema`, `pausa_media`, `conectores_giro`, `cierre_ritual` o `formula_curva_sfx_crescendo`, **ajusta `guion.json` y vuelve a correr hasta quedar en verde**.
3. **1C · Medición real de tokens al cerrar Fase 1:**
   ```bash
   npm run tokens:runs
   ```
   - Comparar el consumo **real** registrado en `salida/rentar_vs_comprar_casa/gasto_tokens.json` contra la línea base de **545,827 tokens** de `cuenta_congelada`.
- **GATE 1 (bloqueante):** `npm run pre:vuelo` verde · 20/20 voces + `anclasPalabras.js` + 20/20 bombas · `qa_guion_audio.json` en verde (≥ 85/100 sin fallos de guion/SFX) · `npm run tokens:runs` ejecutado.

---

### FASE 2 / COMPUERTA 2 — Esqueletos, Fábrica SVG y Tandas de 5 Beats (Misma Sesión)
> **Anti-timeout y caché de contexto:** continuar siempre la **misma sesión** de agente; dividir la programación visual en **4 tandas cortas de 5 beats** (≤ 6–8 min por tanda) en lugar de pedir los 20 beats de golpe.

1. **2A · Lectura única + Esqueletos + Fábrica Visual Propia (`utileria/`):**
   - Leer **únicamente** `reglas/API_LIBRERIA.md` (78 líneas).
   - Generar esqueletos oficiales sin gastar tokens:
     ```bash
     npm run esqueleto:beat -- --proyecto=rentar_vs_comprar_casa --modo=papel2d --todos
     ```
   - Crear `index.html`, `proyecto.js`, `utileria/llave.js` (paleta `C` de §2.1, `FONDO_BEAT`, `BOMBAS`, helpers `crearDecorFondo` y `etiquetaVertical`, reutilizando `componerBeatPapel2D` y `secuenciaTransiciones` de `@libreria/papel2d/index.js` — sin reescribir motor propio) y `utileria/ilustraciones.js` con los **18 props SVG vectoriales** (`objeto(padre, html, w, h)`, trazos `5–6 px` en `#161B26`, cero emojis, cero `Math.random()`):
     - `crearCasaCadena` (`380×400`) · `crearFlujoRentaBanco` (`560×400`) · `crearCuatroNumeros` (`540×430`) · `crearDobleCasa` (`560×400`) · `crearBarraCuotaInteres` (`560×400`) · `crearGastosFantasma` (`540×420`) · `crearTuberiaRota` (`560×400`) · `crearMesaFamiliar` (`560×430`) · `crearBalanzaRentaInversion` (`560×410`) · `crearEngancheTrabajando` (`560×410`) · `crearLlaveMaleta` (`560×400`) · `crearTrampaInquilino` (`540×410`) · `crearEscaleraInflacion` (`560×410`) · `crearPizarraCalculo` (`520×410`) · `crearFiltroEnganche` (`540×410`) · `crearFiltroHorizonte` (`560×410`) · `crearFiltroGastoReal` (`520×420`) · `crearCandado30yCierre` (`580×440`).
   - Validar con `npm run pre:vuelo -- --proyecto=rentar_vs_comprar_casa --solo-sintaxis` y registrar con `npm run tokens:runs`.

2. **2B · Integración en 4 Tandas de 5 Beats (regla 80/20: 15–40 líneas por beat, cero SVG inline):**
   - **Tanda 1 (Beats 01–05):** integrar sobre esqueletos → `npm run pre:vuelo -- --proyecto=rentar_vs_comprar_casa --solo-sintaxis` → `npm run ver:beats -- --proyecto=rentar_vs_comprar_casa --beats=1..5` → abrir `ver_beats.png` con visión y corregir → `npm run tokens:runs`. *(Beat estrella: B01 casa/cadena).*
   - **Tanda 2 (Beats 06–10):** continuar misma sesión → integrar → `npm run ver:beats -- --proyecto=rentar_vs_comprar_casa --beats=6..10` → revisar con visión → `npm run tokens:runs`. *(Beat estrella: B08 mesa familiar).*
   - **Tanda 3 (Beats 11–15):** continuar misma sesión → integrar → `npm run ver:beats -- --proyecto=rentar_vs_comprar_casa --beats=11..15` → revisar con visión → `npm run tokens:runs`. *(Beat estrella: B13 escalera de inflación).*
   - **Tanda 4 (Beats 16–20):** continuar misma sesión → integrar → `npm run ver:beats -- --proyecto=rentar_vs_comprar_casa --beats=16..20` → revisar con visión → `npm run tokens:runs`. *(Beats estrella: B18 candado 30 % + B20 tarjeta guardable/loop).*

3. **2C · QA Completo, Masterización y Render Incremental:**
   ```bash
   npm run pre:vuelo
   npm run mezcla:pro -- --proyecto=rentar_vs_comprar_casa --publicar
   npm run preview -- --proyecto=rentar_vs_comprar_casa
   npm run qa -- --proyecto=rentar_vs_comprar_casa
   npm run render:rapido -- --proyecto=rentar_vs_comprar_casa
   ```
   - Objetivo: Fórmula Stupy Doo **≥ 85/100** y mezcla a **−14 LUFS / ≤ −1.5 dBTP**.

4. **2D · Medición Real de Tokens y Cierre (Benchmark vs. `cuenta_congelada`):**
   ```bash
   npm run tokens:runs
   npm run aprendizajes
   npm run mapa
   ```
   - Verificar consumo **real** (no estimado) en `salida/rentar_vs_comprar_casa/gasto_tokens.json` y compararlo directamente contra los **545,827 tokens** reales de `cuenta_congelada`.

### 5.1 Prompts listos para pegar al agente ejecutor
- **Prompt Compuerta 1 (Fase 1):** *"Lee el bloque AUTO al inicio y §3, §4, §5 de `proyectos/rentar_vs_comprar_casa/PLAN_MAESTRO_VIRAL.md`. PROHIBIDO leer archivos fuente de `libreria/` o `utileria/` de proyectos viejos, PROHIBIDO crear `generar_musica.py` (usa `fondo_adictivo_v1`) y PROHIBIDO crear archivos visuales todavía. Crea solo `proyecto.json`, `guion.json` y `utileria/definir_bombas.mjs`, corre `pre:vuelo`, genera voz + `anclas:palabras` + `definir_bombas.mjs` + `auditoria_qa.mjs --proyecto=rentar_vs_comprar_casa --solo-guion-audio` hasta quedar en verde, y cierra con `node scripts/estado_plan.mjs --proyecto=rentar_vs_comprar_casa && npm run tokens:runs`."*
- **Prompt Compuerta 2 (por tanda, continuando la misma sesión — CON PUERTA ANTI-POWERPOINT):** *"Lee ÚNICAMENTE `reglas/API_LIBRERIA.md` (78 líneas) y `proyectos/rentar_vs_comprar_casa/PLAN_MAESTRO_VIRAL.md` (bloque AUTO, §2.3, §3 y §5 Compuerta 2). PROHIBIDO abrir archivos fuente de `libreria/` o `utileria/` de proyectos viejos. Confirma que `salida/rentar_vs_comprar_casa/qa_guion_audio.json` está en verde. Genera esqueletos con `npm run esqueleto:beat -- --proyecto=rentar_vs_comprar_casa --modo=papel2d --todos` (si aún no existen) y en esta tanda programa SOLO los beats `X..Y` respetando §2.3: (a) CERO cajas-con-texto, solo props ilustrados animables a escala `440–580 px`; (b) puebla SIEMPRE las 4 capas `fondo`, `medio`, `heroe` y `frente` + `crearFXPantalla`; (c) recuerda que `t` en `render(o, t, ctx)` está en SEGUNDOS reales (`0 → dur`), repartiendo Fase A, transformación física en `tBomba` (Fase B) y vida continua hasta `dur` (Fase C). Corre `pre:vuelo --solo-sintaxis` + `ver:beats --beats=X..Y`, ABRE `ver_beats.png` con visión y RECHAZA/re-anima cualquier beat congelado o estilo letrero. Al aprobar, cierra con `node scripts/estado_plan.mjs --proyecto=rentar_vs_comprar_casa --visto=X-Y && npm run tokens:runs` comparando contra los 545,827 tokens de `cuenta_congelada`."*

---

## 6. Publicación en Facebook (Portada, Copy y Primer Comentario)

- **Portada manual:** Frame 0 (`¿RENTAR ES TIRAR DINERO?` + casa + llave encadenada `30 AÑOS`).
- **Copy listo para pegar:**
```text
Te dijeron toda la vida que rentar es tirar el dinero… pero firmar una hipoteca sin revisar estos 4 números puede costarte dos casas 🏠📉

Antes de firmar un crédito a 20 o 30 años, revisa esto:

1️⃣ Enganche de al menos 20 % + fondo de emergencia
2️⃣ Horizonte mínimo de 7 años viviendo ahí
3️⃣ Suma gastos fantasma (impuestos, seguro y mantenimiento)
4️⃣ Cuota total ≤ 30 % de tu ingreso neto

¿Tú prefieres comprar casa aunque sea a 30 años, o rentar barato e invertir la diferencia? 👇

Contenido educativo, no es asesoría financiera ni inmobiliaria.

#FinanzasPersonales #BienesRaíces #EducaciónFinanciera
```
- **Primer comentario fijado (autor, a los 1–2 min):**
  > *"En tu ciudad hoy en día, ¿qué sale más caro al mes: pagar una renta o pagar la cuota de una hipoteca?"*
- **Metas Meta Business Suite (2 h · 24 h · 72 h):** retención 3 s `≥ 60–65 %` · promedio `≥ 28–35 %` · compartidos + guardados `≥ 1.5–2 %`.
