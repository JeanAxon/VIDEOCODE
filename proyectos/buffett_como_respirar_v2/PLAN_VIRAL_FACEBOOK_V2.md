# PLAN VIRAL FACEBOOK V2 — `buffett_como_respirar`

> **Para el agente LLM ejecutor.** Este documento reemplaza las decisiones de guion, ritmo, dirección de arte, ingeniería de audio y publicación de `PLAN_MAESTRO_LLM.md` (v1). La v1 no funcionó en Facebook (vistas ínfimas). Tu trabajo es **rehacer el video** siguiendo este plan, dentro del motor VIDEOCODE, sin romper el determinismo por frame.
>
> **Regla de oro:** el algoritmo de Facebook Reels reparte un video a más gente solo si la primera muestra pequeña de espectadores **se queda viendo, lo ve completo o lo repite, y lo comparte o lo guarda**. Cada decisión de este plan sirve a una de esas señales: *retención en los primeros 3 s, retención sostenida, final-loop, compartidos/guardados*.

---

## 0. Contexto verificado (2 de diciembre de 2026)

- **Warren Buffett murió el martes 1 de diciembre de 2026, a los 96 años.** Lo anunció Berkshire Hathaway; su hijo Howard Buffett (presidente del consejo) dio la noticia. Dejó el cargo de CEO a finales de 2025 y el de presidente del consejo en septiembre de 2026.
- Su fortuna estimada por Forbes en enero de 2026 era de unos 149 mil millones de dólares (parte ya se estaba donando). **En el video usar solo "más de cien mil millones de dólares"**, que es verdad con cualquier estimación.
- **Esto cambia la estrategia entera:** el video v1 era evergreen y "tranquilo". Hoy el tema es noticia mundial y la búsqueda/interés sobre Buffett está en su pico. La ventana útil es de **48–96 horas**. El video v2 debe publicarse **cuanto antes** y aprovechar esa ola, **con tono respetuoso** (no morboso, no sensacionalista, sin inventar nada).
- Variable de fecha para el gancho: `FECHA_MUERTE_TEXTO` = `"ayer"` si se publica el 2 de dic; `"el martes"` si se publica del 3 al 6 de dic; si ya pasó más de una semana usar el **gancho evergreen B** (sección 3.4).
- Antes de renderizar, haz una búsqueda rápida para confirmar que no haya cambios en los datos (fecha, edad). No uses ninguna cita textual de Buffett ni cifras que no estén en este documento sin verificarlas.

---

## 1. Diagnóstico: por qué la v1 no pegó

No se tienen las métricas de Facebook, así que este diagnóstico sale del guion (`guion.json`), `proyecto.json`, `beats/beat_01.js` y `utileria/capa_editorial.js`. **Si el usuario puede aportar la curva de retención de Meta Insights, úsala para confirmar dónde se cae la gente.**

| # | Problema en v1 | Por qué mata el alcance en Facebook | Corrección en v2 |
|---|---|---|---|
| 1 | **Gancho débil**: "Warren Buffett invirtió durante más de ochenta años… La gente cree que usaba fórmulas secretas…" (7.5 s). Es una explicación, no una tensión. No hay conflicto, número, urgencia ni promesa. | Si no hay razón para quedarse en 1–3 s, el video se corta y Facebook deja de mostrarlo. | Gancho con **noticia + cifra + promesa** en 4 s. |
| 2 | **No aprovecha la noticia** (Buffett acaba de morir). | Pierde el mayor impulso de interés posible. | El gancho y el cierre usan la noticia con respeto. |
| 3 | **Duración 78 s y ritmo lento** (~2.4 palabras/s, pausas de 0.35–0.55 s entre bloques, beats de 7–10 s sin corte). | La retención cae en pantallas sin cambios. Un video de cuenta nueva necesita terminar *completo*. | **54 s**, ~3 palabras/s, un cambio visual cada 1.5–2.5 s. |
| 4 | **Sin bucle abierto**: las 4 reglas aparecen sin avisar cuántas son ni cuál es la importante. | No hay motivo para esperar al final. | Se anuncian 4 reglas en el segundo 10 y la 4ª se presenta como "la que casi nadie cumple" (tapada con candado) y se revela al final. |
| 5 | **Visual plano**: fondo crema, paleta pastel, cámara ortográfica con deriva suave, mismo plano varios segundos. | En el feed compite contra videos con alto contraste y movimiento. | Contraste alto, color plano saturado por regla, cortes cada ~2 s, *punch-ins*, *whip-pans*. |
| 6 | **Subtítulos en zona insegura**: `bottom:165px` en un lienzo de 1280 → ocupan y≈1010–1115, justo donde Facebook Reels pone descripción, nombre de página y botones. Además solo 3 bloques por beat y tamaño 32 px. | Para quien ve sin sonido (muy frecuente en el feed) el video es ilegible. | Subtítulos palabra por palabra, 54 px, banda y≈640–860, trazo negro grueso. |
| 7 | **Sin CTA ni razón para compartir/guardar**. El cierre es filosófico ("seguir respirando"). | Compartidos, envíos por mensaje y guardados son señales muy fuertes. | Cierre con pregunta genuina y valor "guardable" (las 4 reglas en una tarjeta final). |
| 8 | **Música acústica de baja energía** (`fondo_adictivo_v1` a −17 dB, cálida y plana) y SFX de bajo impacto. | No hay "pulso" que sostenga la atención. | Pulso a 120 BPM con cortes sincronizados al compás, *sub-hits*, *risers* y silencio táctico. |
| 9 | **Título/copy abstractos** ("…hasta su último día (sin fórmulas complicadas)", "como respirar"). | Poca búsqueda, poca curiosidad. | Título y copy con la noticia + beneficio (secciones 8 y 9). |
| 10 | **Resolución 720×1280.** | Facebook recomprime; fuente baja se ve borrosa. | Si el motor lo permite, renderizar a 1080×1920 (sección 7.4). |

---

## 2. Qué se conserva y qué cambia

**Se conserva (ya existe y funciona):**
- Motor VIDEOCODE: determinismo por frame, `window.irAFrame`, semillas de `fx.js`.
- Estilo **cel-shading de 3 bandas con aristas negras** (`PALETA_BUFFETT`), props procedurales (`arbol_reloj`, `caja_refrescos`, `panaderia_esquina`, `casa_vecino`, `mesa_cotidiana`, `colina_nieve`, `escena_paciencia`) y la **caricatura de Buffett** (`utileria/buffett_caricatura.png` + `personaje_buffett.js`).
- Reglas del proyecto: código y nombres **en español**, sin piezas fantasma azules translúcidas, todo opaco y con aristas `#1A1B1E`.
- Contenido de las 4 reglas (panadería, vecino nervioso, solo lo que entiendes, bola de nieve): es bueno y se entiende; lo que falla es el envoltorio.

**Cambia:** guion y duración, orden narrativo, cámara y ritmo de cortes, color por acto, capa editorial (subtítulos/HUD), diseño de sonido completo, portada, copy y estrategia de publicación.

**Sugerencia de organización:** duplica el proyecto como `proyectos/buffett_como_respirar_v2/` (o crea una rama/copia de respaldo de v1). **No borres v1.** El video final debe quedar en `salida/buffett_como_respirar_v2/`.

---

## 3. Guion v2 (54 s · ~150 palabras · ~3.0 palabras/s)

> **Si el usuario exige que ningún video dure menos de 2 minutos, no uses la versión de 54 s: aplica el Anexo D (versión larga de 2:16).** Las secciones 4 a 6 siguen valiendo, pero los tiempos y beats se rehacen según el Anexo D.

### 3.1 Principios de escritura (no los rompas al ajustar)
1. **Frase 1 = noticia + cifra** (sin saludo, sin presentación, sin "hoy les voy a contar").
2. **Cada frase aporta una imagen concreta** (refresco, panadería, casa, niño, bola de nieve). Cero jerga financiera.
3. **Bucle abierto** en el segundo ~10 (4 reglas, la 4ª es la que casi nadie cumple) y **pago** en el segundo 36.
4. Frases de 5–10 palabras; verbos en presente o pasado simple; español neutro latinoamericano (sin voseo, sin modismos locales).
5. Tono: **cercano y respetuoso**; energía de narrador que cuenta algo importante, no de vendedor.
6. Máximo **un** dato numérico por frase.

### 3.2 Texto de locución con anclas de tiempo

> Los tiempos están alineados a una grilla de **120 BPM (1 compás = 2.0 s)** para que cada beat visual y musical empiece en un compás. Son objetivos: **recalcula con la duración real del audio de la locución** (alineación forzada o duración por frase) y ajusta velocidad de voz ±5 % antes de tocar el texto.

| Beat | Tiempo | Frames (30 fps) | Locución (texto exacto) | Palabras |
|---|---|---|---|---|
| **B1 Gancho** | 0.0–4.0 s | 0–120 | "Warren Buffett murió {FECHA_MUERTE_TEXTO}. Dejó más de cien mil millones de dólares." | 11 |
| **B2 El origen** | 4.0–10.0 | 120–300 | "A los seis años compraba seis refrescos por veinticinco centavos y vendía cada uno a cinco. Ganancia: cinco centavos." | 18 |
| **B3 Bucle abierto** | 10.0–14.0 | 300–420 | "Desde ahí siguió cuatro reglas. La cuarta casi nadie la cumple." | 11 |
| **B4 Regla 1** | 14.0–22.0 | 420–660 | "Uno: compra negocios, no números en una pantalla. Una panadería con fila en la puerta vale más que cualquier gráfico." | 20 |
| **B5 Regla 2** | 22.0–30.0 | 660–900 | "Dos: ignora al vecino nervioso. Hoy te ofrece el doble; mañana, regalada. Buffett compraba cuando entraba en pánico. ¿Conoces a alguien así?" | 22 |
| **B6 Regla 3** | 30.0–36.0 | 900–1080 | "Tres: si no lo entiendes, no entres. Si no puedes explicárselo a un niño, pasa de largo." | 17 |
| **B7 Regla 4** | 36.0–46.0 | 1080–1380 | "Y la cuatro: el tiempo. Casi todo su dinero llegó después de los cincuenta años. Empezó pequeño, en una colina larga, y nunca soltó la bola de nieve." | 28 |
| **B8 Cierre** | 46.0–54.0 | 1380–1620 | "Ayer se apagó su vida… pero su bola de nieve sigue rodando. ¿Cuál de estas cuatro reglas te falta a ti?" | 21 |

- Si `FECHA_MUERTE_TEXTO` ≠ "ayer", cambia "Ayer se apagó su vida" por "Se fue hace unos días" (o equivalente) en B8.
- **Total: 54.0 s = 1620 frames** (`frame 0`–`frame 1619`).
- Datos a respetar: 6 refrescos × 5¢ = 30¢; costo 25¢; ganancia 5¢. "Casi todo su dinero llegó después de los cincuenta años" es correcto y conservador (la mayor parte llegó incluso después de los 60).
- **No inventes citas de Buffett** ni atribuyas frases literales. Todo es paráfrasis.

### 3.3 Dirección de voz por línea
Ver sección 6.1 (ingeniería de audio → voz). La lista de énfasis está ahí.

### 3.4 Ganchos alternativos (para pruebas y para después de la ola de noticias)
- **A (principal, noticia):** "Warren Buffett murió {ayer}. Dejó más de cien mil millones de dólares."
- **B (evergreen, para usar pasada la semana):** "Buffett dejó más de cien mil millones de dólares… y empezó vendiendo refrescos a los seis años."
- **C (miedo/ahorro):** "¿Te da miedo la bolsa? Mira lo que hacía Buffett cuando todos entraban en pánico."
- **No publiques las tres versiones el mismo día** (se penaliza contenido casi duplicado). Publica A ahora; B o C otro día como video distinto (mismo cuerpo, gancho y portada diferentes), solo si A funcionó o para recuperar alcance.

---

## 4. Dirección de arte v2

### 4.1 Concepto visual: "De luto a color"
Arco cromático que acompaña la emoción:
1. **B1 (0–4 s) — Noticia, tono sobrio:** fondo **tinta oscura `#14161A`** con foco de luz cálido sobre Buffett; imagen **desaturada ~80 %** (luto contenido).
2. **B2–B7 (4–46 s) — Historia, color pleno:** al decir "a los seis años" el color **inunda** la escena (desaturación 80 % → 0 % en 12 frames, `f114–f126`). Cada regla tiene **su propio color de fondo plano saturado** (ver 4.3) sobre el tablero de maqueta.
3. **B8 (46–54 s) — Cierre:** regresa al fondo oscuro de B1 (mismo plano de Buffett que el frame 0 → **bucle**), con un acento dorado `#E0A43B` de la bola de nieve y el árbol-reloj.

Mantén la maqueta de madera/papel/latón, pero **sube el contraste**: sombras más profundas (banda de sombra −15 % de luminosidad), aristas negras un poco más gruesas (`grosorContorno` de 1.4 a **1.8–2.0**), y fondos saturados detrás del tablero en lugar de crema infinito.

### 4.2 Paleta v2 (añade a `PALETA_BUFFETT`; no quites las existentes)

| Rol | HEX | Uso |
|---|---|---|
| Tinta noticia | `#14161A` | Fondo B1 y B8 |
| Amarillo titular | `#FFD23F` | Palabras clave en subtítulos, números, cartel `50 AÑOS` |
| Blanco subtítulo | `#FFFFFF` | Relleno de subtítulos (con trazo negro) |
| Rojo alerta | `#E5372B` | Pánico, tachón, `?` de la caja |
| Verde dinero | `#1FA463` | "el doble", visto bueno, ganancias |
| Fondo Regla 1 | `#F2B33D` (mostaza saturada) | Panadería |
| Fondo Regla 2 A / B | `#1FA463` → `#E5372B` (corte duro, sin fundido) | Vecino nervioso |
| Fondo Regla 3 | `#3B6EA5` (azul acero) | Mesa cotidiana |
| Fondo Regla 4 | `#2E5273` → `#E0A43B` (azul invierno a dorado al cruzar los 50) | Colina de nieve |
| Papel/tablero | `#F5EFE4` | Solo el tablero de la maqueta, nunca el fondo completo |

Reglas de contraste: texto siempre con **trazo negro**; ningún elemento importante pastel sobre fondo crema; en cada plano debe haber **un solo foco** (la cosa que explica la frase) y **una pieza de color de acento** (amarillo o rojo).

### 4.3 Plan de planos (shot list) beat por beat
Convenciones: `f` = frame; "zoom" = `ctx.camaraRig.zoom` (ortográfica); *punch-in* = subida de zoom de ~8–12 % en 6–8 frames con `easeOutQuart` sobre la palabra clave; *whip* = paneo lateral rápido (6–8 frames, `easeInOutQuart`) con 2–3 franjas de papel estiradas como motion-blur; *hit-stop* = congelar la animación 3–4 frames en el impacto. **Ningún plano dura más de 2.5 s sin un cambio visible** (cambio de plano, *punch-in*, objeto nuevo o texto nuevo).

**Zona segura (lienzo 720×1280):** contenido importante dentro de **x 48–620** (el borde derecho se reserva para botones de Facebook) y **y 150–960** (los 320 px inferiores los cubre la UI). Titulares grandes: y 150–330. Subtítulos: y 640–860.

---

#### B1 — GANCHO (f0–f120 · 0–4.0 s) · fondo `#14161A`, color desaturado 80 %
- **Frame 0 = portada.** Debe verse completo y legible **sin ningún fundido de entrada**:
  - Caricatura de Buffett **grande**, centrada, ocupando ~55–60 % del alto, con foco cálido desde arriba (luz `#FFE4B5`, intensidad 1.6) y *rim light* amarillo suave.
  - Titular gigante arriba (y 170–340): **`MURIÓ`** (blanco) / **`WARREN BUFFETT`** (`BUFFETT` en amarillo `#FFD23F`), 92 px, ExtraBold, trazo negro 8 px, mayúsculas, centrado. Debajo en pequeño: `1930 – 2026` o `96 AÑOS` (36 px).
  - Una pequeña **cinta negra de luto** en la esquina superior izquierda del titular (detalle sobrio, no más).
- **S1.1 (f0–f45):** *punch-in* lento 1.00 → 1.10 (`easeOutQuart`). Buffett respira (usa `buffett.actualizar` con `intensidad` baja). Partículas de polvo dorado a la deriva.
- **S1.2 (f45–f114):** sobre su pecho/lado derecho aparece un **contador de dígitos** `$ 100.000.000.000+` (96 px, amarillo, trazo negro) que gira (efecto odómetro) y **se bloquea en la palabra "cien mil millones"** (≈f70) con sacudida de 6 frames (`sacudir(0.05)`) y un destello blanco de 2 frames.
- **Transición a B2 (f114–f126):** *whip* hacia la derecha + el color inunda la escena (desaturación → 0 %). Fondo pasa de tinta a mostaza.

#### B2 — EL ORIGEN (f120–f300 · 4–10 s) · fondo mostaza `#F2B33D` + tablero crema
- **S2.1 (f120–f165 · 4.0–5.5 s):** plano alto (picado ~32°, zoom 1.18). La `CajaRefrescos` **cae con peso** en f124 (rebote `reboteSuave`, `sacudir(0.05)`). Etiqueta de papel kraft **`6 AÑOS`** se estampa arriba a la izquierda rotada −4°. El reloj de vida del HUD arranca en 6.
- **S2.2 (f165–f225 · 5.5–7.5 s):** *punch-in* a la caja (zoom 1.18 → 1.40). Las 6 botellas **saltan una a una** cada 5 frames (f168 a f193) con chispas de frío (`fxChispas`); etiqueta **`COMPRA: 25¢`** con la moneda grande que cae.
- **S2.3 (f225–f270 · 7.5–9.0 s):** *dolly* lateral a la derecha hasta un puestito de venta. Cada botella cruza y suelta una moneda de `5¢`; **6 monedas** se apilan, una cada 6 frames (el tono sube un semitono cada vez, ver audio).
- **S2.4 (f270–f300 · 9.0–10.0 s):** *punch-in* a la 6ª moneda que se vuelve dorada y salta. Matemática en pantalla, grande: **`30¢ − 25¢ = 5¢`** (amarillo). *Whip* de salida en f294–f300.

#### B3 — BUCLE ABIERTO: LAS 4 REGLAS (f300–f420 · 10–14 s) · fondo `#14161A` con viñeta cálida
- Plano frontal plano (cámara fija, zoom 1.0). **4 tarjetas** de papel kraft grandes (cada una ~250×330 px en pantalla) vuelan desde abajo en arco, **escalonadas cada 7 frames** (f304, f311, f318, f325) y se acomodan en una cuadrícula 2×2 con rebote. Íconos con aristas negras: 1 panadería · 2 megáfono/vecino · 3 lupa + niño · 4 bola de nieve.
- **La tarjeta 4 queda tapada con un candado** y un `???` rojo; **vibra** (`sacudir(0.04)`) y pulsa un aro rojo cuando la voz dice "casi nadie la cumple" (≈f390). Subtítulo grande amarillo: **`LA 4 CASI NADIE LA CUMPLE`**.
- **Salida (f408–f420):** la tarjeta 1 se agranda hasta llenar la pantalla y se convierte en el fondo mostaza de la Regla 1 (*match cut*).

#### B4 — REGLA 1: LA PANADERÍA (f420–f660 · 14–22 s) · fondo mostaza `#F2B33D`
- HUD: indicador de regla **`REGLA 1/4`** (cuatro puntos, el primero lleno) en y≈215. Reloj de vida en 11.
- **S4.1 (f420–f480 · 14–16 s):** una **pantalla gris con gráfica nerviosa** (barras rojas/verdes que saltan) cae y rueda fuera de cuadro; **X roja** tachándola. Subtítulo `NO NÚMEROS EN UNA PANTALLA`.
- **S4.2 (f480–f570 · 16–19 s):** la `PanaderiaEsquina` se despliega estilo **libro pop-up** (paneles que se abren con golpe seco en f486), el horno brilla (luz de punto naranja), chimenea con nubes (`fxNubes`). *Push-in* 1.15 → 1.35. La fila de **5 clientes** aparece uno cada 6 frames.
- **S4.3 (f570–f660 · 19–22 s):** **balanza**: a un lado la pantallita del gráfico (diminuta), al otro la panadería; el lado de la panadería baja con peso y el del gráfico sube. Sello amarillo **`VALE MÁS`** (*pop* elástico, f600). *Whip* de salida f654–f660.

#### B5 — REGLA 2: EL VECINO NERVIOSO (f660–f900 · 22–30 s) · fondo verde → rojo (corte duro)
- HUD: `REGLA 2/4`. Reloj de vida en 30.
- **S5.1 (f660–f730 · 22–24.3 s):** fondo verde `#1FA463`. `CasaVecino` tranquila al centro; el vecino con megáfono entra rebotando; cartel verde **`HOY: EL DOBLE`**; ondas verdes (`fxOndas`); flecha verde ↑.
- **S5.2 (f730–f790 · 24.3–26.3 s):** el cartel **gira 180°** en 8 frames (`easeOutBack`) a **`MAÑANA: REGALADA`** en rojo; el **fondo cambia a rojo en corte duro** (sin fundido), destello rojo de 2 frames, `sacudir(0.06)`, megáfono tembloroso, flecha roja ↓.
- **S5.3 (f790–f870 · 26.3–29 s):** la casa **no se mueve ni un milímetro** (plano fijo, zoom 1.2, etiqueta `LA CASA SIGUE IGUAL`). Entra la caricatura de Buffett pequeña desde la derecha con la llave dorada que cae del cartel; *punch-in* a su sonrisa. Subtítulo `COMPRABA EN EL PÁNICO`.
- **S5.4 (f870–f900):** barrido de papel (franja kraft cruza la pantalla de derecha a izquierda) → B6.

#### B6 — REGLA 3: SOLO LO QUE ENTIENDES (f900–f1080 · 30–36 s) · fondo azul acero `#3B6EA5`
- HUD: `REGLA 3/4`. Reloj de vida en 50.
- **S6.1 (f900–f960 · 30–32 s):** vista picada 32° sobre `MesaCotidiana`. La **caja negra con `?` rojo y engranajes enredados** vibra; Buffett la **empuja** con un gesto de "no, gracias" hasta que cae por el borde izquierdo y rebota en el suelo (cámara baja unos px al caer). Texto `SI NO LO ENTIENDES, NO ENTRES`.
- **S6.2 (f960–f1080 · 32–36 s):** aterrizan **1-2-3** (cada 10 frames: f972, f982, f992) el chocolate, la botella de refresco y la cartera; luego un figurín de **niño** (peón de madera pequeño) los señala sonriendo y aparece un **sello verde ✔** (`sello_llenado`) sobre la mesa. Subtítulo `¿SE LO EXPLICAS A UN NIÑO?` → `LO ENTIENDES = ENTRAS`.

#### B7 — REGLA 4: EL TIEMPO (f1080–f1380 · 36–46 s) · fondo azul invierno `#2E5273` → dorado `#E0A43B`
- HUD: `REGLA 4/4`. Reloj de vida corre de 11 a 90+.
- **S7.1 (f1080–f1140 · 36–38 s):** vuelve la tarjeta 4 con el **candado**: el candado **se abre** (llave dorada, f1100) y la tarjeta se expande a pantalla completa: **`REGLA 4: EL TIEMPO`** (92 px). *Pago* del bucle abierto.
- **S7.2 (f1140–f1240 · 38–41.3 s):** `ColinaNieve` con carteles de edad. Contador grande arriba **`50 AÑOS`** (amarillo) aparece cuando la voz dice "cincuenta"; etiqueta de papel **`CASI TODO SU DINERO`**. La bolita sale de `11` (diminuta).
- **S7.3 (f1240–f1330 · 41.3–44.3 s):** la bola rueda y **al cruzar el cartel dorado `50 AÑOS` hay *hit-stop* de 4 frames**, luego su escala **explota** (fórmula de v1: `0.35 + 4.2 * progreso^2.8`), partículas de nieve (`fxNieve`), líneas de velocidad, `sacudir(0.08)`, el fondo vira de azul a dorado en 10 frames. Cámara en *zoom-out* seguido.
- **S7.4 (f1330–f1380 · 44.3–46 s):** la bola monumental pasa por encima de la cámara y **llena la pantalla de blanco** (*white-out* en f1368–f1380) → B8.

#### B8 — CIERRE Y BUCLE (f1380–f1620 · 46–54 s) · fondo tinta `#14161A`, color desaturado ~50 %
- **S8.1 (f1380–f1470 · 46–49 s):** del blanco emerge el **mismo plano de Buffett del frame 0** (misma pose, misma luz), ahora con el `ArbolReloj` al lado y un halo dorado. Contador de edad **`96`** se bloquea. *Push-in* lento 1.10 → 1.20.
- **S8.2 (f1470–f1560 · 49–52 s):** una **bola de nieve pequeña rueda** de izquierda a derecha por el borde inferior dejando una estela dorada (`pero su bola de nieve sigue rodando`). Subtítulo en dos tiempos.
- **S8.3 (f1560–f1620 · 52–54 s):** tarjeta final **guardable** con las 4 reglas en una lista visual (íconos 1–4 pulsando suave) y la pregunta **`¿CUÁL TE FALTA A TI?`** (amarillo). Últimos 6 frames: corte seco al **frame 0** idéntico (el bucle se siente como "empieza otra vez").

---

### 4.4 Capa editorial v2 (`utileria/capa_editorial.js`)
Modifica la capa existente; mantén el estilo determinista (`actualizarSubtitulos(progreso, bloques)`), pero:

1. **Subtítulos palabra por palabra** (estilo karaoke):
   - Tipografía `Montserrat` ExtraBold / fallback `Bahnschrift`, mayúsculas, **54 px**, interlineado 1.08, máx. **2 líneas × 18 caracteres**, bloques de **2–4 palabras** (0.45–0.9 s).
   - Relleno **blanco** `#FFFFFF`, **trazo negro 8 px** (`-webkit-text-stroke` + `paint-order: stroke fill`), sombra `0 6px 0 rgba(0,0,0,.35)`.
   - **Palabra activa en amarillo `#FFD23F`** con *pop* de escala 1.0 → 1.12 → 1.0 en 6 frames.
   - Posición: centro horizontal en x 48–620, **banda y 640–860**. **Elimina la píldora kraft en `bottom:165px`.**
   - Cambia el formato de datos: de `{desde, hasta, texto, destacado}` por beat a **lista de palabras con tiempos** `{ palabra, inicioSeg, finSeg, enfasis? }` generada a partir del audio real (ver 6.1). Mantén compatibilidad si necesitas, pero el objetivo es sincronía exacta.
2. **Titular de regla** (`REGLA n/4`): píldora redonda con 4 puntos, y≈215, 22 px, entra con *spring* en 8 frames.
3. **Reloj de vida** (`6 AÑOS ─▶ 90+ AÑOS`): súbelo a y≈60–110, barra de 12 px; puntos de parada (6, 11, 30, 50, 65, 96) con marcadores; el punto dorado avanza por tramos con rebote. Si quita legibilidad en B1/B8, ocúltalo y úsalo desde B2.
4. **Contador/odómetro de dinero** para B1 y **etiquetas de papel** (`6 AÑOS`, `COMPRA: 25¢`, `VALE MÁS`, `50 AÑOS`) como componentes HTML/CSS deterministas con *pop* elástico.
5. **Portada y bucle:** exporta un PNG de `frame 0` en 1080×1920 para usar como portada (sección 8.4).
6. Respetar zona segura de 4.3. Probar en un mockup de Reels (puedes dibujar un rectángulo semitransparente en QA con las zonas bloqueadas, sin incluirlo en el render final).

---

## 5. Lenguaje de cámara y ritmo (resumen operativo)
- **Cortes/cambios visibles cada 1.5–2.5 s** (cuenta cuántos hay por beat; mínimo 3 en beats de 6+ s).
- **Cada palabra clave** de la locución tiene un evento visual en ±3 frames: *punch-in*, sello, número, sacudida o objeto.
- Transiciones **con significado** (match cut, *whip*, barrido de papel, *white-out*), nunca fundidos largos.
- Micro-movimiento permanente: deriva de cámara mínima (`derivaSutil`), partículas ambientales y respiración de personajes: **nada queda estático más de 12 frames**.
- Easing: `easeOutQuart` para entradas, `easeInOutQuart` para *whips*, `easeOutBack` para sellos/carteles, `reboteSuave` para caídas.
- Determinismo: toda aleatoriedad con semilla (1930+ como en v1), nada dependiente de `Date.now()` ni `Math.random()` sin semilla.

---

## 6. Ingeniería de sonido (detallada)

### 6.1 Locución
**Fuente:** el perfil actual es `narrador_principal`. Si el motor usa TTS, genera con estas intenciones; si hay opción de grabar voz real, es preferible.

- **Perfil vocal:** masculino o femenino de 30–45 años, **cálido, cercano, seguro**; sonrisa casi imperceptible; nunca locutor de radio ni vendedor. Ritmo **~3.0 palabras/s** (≈ +20 % respecto a v1). Entonación **descendente** al cerrar cada afirmación; **ascendente** solo en preguntas.
- **Pausas:** quita las pausas largas de v1. Valores nuevos en `guion.json`: `pausaPreSeg: 0.04`, `pausaPostSeg: 0.10` por defecto; pausas tácticas de **0.25–0.35 s** solo donde se indica abajo.
- **Duración:** `duracionMinSeg` de cada beat = valor de la tabla 3.2 (no más de la grilla). El audio manda: si la locución real dura más/menos, ajusta la velocidad ±5 % antes de reescribir.

**Énfasis y pausas por línea** (MAYÚSCULAS = golpe de énfasis, `[…]` = pausa en segundos):

| Beat | Línea con marcas |
|---|---|
| B1 | "Warren BUFFETT murió {ayer}. [0.20] Dejó más de CIEN MIL MILLONES de dólares." — *"murió ayer"* grave y sobrio, volumen un poco más bajo (intimidad). *"cien mil millones"* crescendo y lo más fuerte de la línea. |
| B2 | "A los SEIS años compraba seis refrescos por veinticinco centavos [0.12] y vendía cada uno a CINCO. [0.25] Ganancia: CINCO centavos." — tono de anécdota, ligera sonrisa. |
| B3 | "Desde ahí siguió CUATRO reglas. [0.25] La CUARTA… casi nadie la cumple." — la última frase más baja y lenta (curiosidad/misterio). |
| B4 | "UNO: compra NEGOCIOS, no números en una pantalla. [0.15] Una PANADERÍA con fila en la puerta vale MÁS que cualquier gráfico." |
| B5 | "DOS: ignora al vecino NERVIOSO. [0.10] Hoy te ofrece el DOBLE; [0.15] mañana, REGALADA. [0.20] Buffett compraba cuando entraba en PÁNICO. [0.30] ¿Conoces a ALGUIEN así?" — "doble" alegre, "regalada" caída brusca; la última pregunta lenta, íntima, mirando a cámara (ver Anexo C). |
| B6 | "TRES: si no lo entiendes, NO ENTRES. [0.15] Si no puedes explicárselo a un NIÑO, pasa de largo." |
| B7 | "Y la CUATRO: el TIEMPO. [0.25] Casi todo su dinero llegó DESPUÉS de los CINCUENTA años. [0.20] Empezó pequeño, en una colina larga, [0.10] y NUNCA soltó la bola de nieve." — crescendo hacia "nunca". |
| B8 | "Ayer se apagó su vida… [0.35] pero su BOLA DE NIEVE sigue rodando. [0.30] ¿Cuál de estas cuatro reglas te falta a ti?" — suave y humano; pregunta sincera, no empujada. |

**Cadena de procesamiento de voz** (en este orden):
1. Normalizar pico a −3 dBFS; limpiar clics de sintetizador (declick) y respiraciones fuertes (−10 dB o recorte).
2. **Paso alto 90 Hz** (12 dB/oct).
3. **EQ sustractiva:** −2 dB @ 250 Hz (Q 1.0, quita "caja"), −2.5 dB @ 3.2 kHz **solo si** suena áspera.
4. **EQ aditiva:** +1.5 dB @ 180 Hz (cuerpo), **+2.5 dB @ 4.5 kHz** (inteligibilidad en celular, Q 0.9), +2 dB shelf @ 10 kHz (aire).
5. **De-esser:** reducción de 4–6 dB en 5.5–7.5 kHz.
6. **Compresión:** 3:1, umbral −20 dB, ataque 8 ms, release 90 ms, ganancia de compensación +3 dB. Segunda compresión suave 2:1 para igualar niveles entre frases.
7. **Saturación sutil** (armónicos) para presencia en parlantes de celular.
8. **Reverb casi imperceptible:** sala muy corta (~0.25 s RT60), mezcla 3–5 %; **solo** en los ecos de B1 ("cien mil millones") y B8.
9. Limitador −1.5 dBTP.

**Sincronía de subtítulos:** obtén tiempos por palabra con alineación forzada del audio (si hay una herramienta en el repo, úsala; si no, Whisper/`whisper-timestamped` o aproximación por fonemas y duración total por frase) y guarda `locucion_palabras.json` junto a `guion.json`.

### 6.2 Música y diseño sonoro del "pulso" (120 BPM, 4/4)
Mantén `fondo_adictivo_v1` solo si puede mezclarse con estas capas; si no existe material adecuado, genera/produce una pista **libre de derechos y propia** (Facebook detecta música con copyright y puede silenciar o limitar el video; **no uses canciones comerciales**).

**Mapa por secciones (compás = 2.0 s):**

| Sección | Tiempo | Música | Notas de mezcla |
|---|---|---|---|
| B1 | 0.0–4.0 | **Sin música**. *Sub-drop* grave (45–55 Hz, 0.8 s) en f0 + *reverse swell* corto que sube a f114. Un solo `tic` seco de reloj en f45. | El silencio relativo da peso a la voz y a la noticia. |
| B2 | 4.0–10.0 | **Entra el groove en el compás 3 (4.0 s):** bombo suave + *pluck* de guitarra/marimba **mutes cortos** + shaker. 120 BPM. | Pegar el primer bombo exactamente al impacto de la caja (f124) y al color que inunda. |
| B3 | 10.0–14.0 | Se filtra a paso-bajo (cutoff 600 Hz), **riser ascendente** (ruido blanco filtrado + tono) de 10.0 a 13.9. A 13.9 **corte seco a silencio** de 0.1 s. | Tensión del bucle abierto. |
| B4–B6 | 14.0–36.0 | **Groove completo:** bombo + chasquido/palmas + bajo en corcheas + pluck/marimba + shaker. Cada regla abre con **stinger** de 1 compás (nota ascendente + *whoosh*). | La música **no se detiene**, pero baja con la voz (ducking, ver 6.4). Cada regla suma una capa nueva (R1 +palmas, R2 +bajo, R3 +arpegio) para sensación de progreso. |
| B7 | 36.0–46.0 | **Construcción:** redoble de caja crece de 40.0 a 45.6 s, riser final; **silencio total de 0.35 s entre 45.65 y 46.0 s** (la caída antes del cierre). | A 46.0: golpe de piano grave + bomba (*impact*) en el *white-out*. |
| B8 | 46.0–54.0 | **Resolución:** piano cálido lento + *pad* de cuerdas suaves, sin bombo. Último acorde se sostiene y se apaga en 53.3 s; **último tic-tac de reloj** (f1610) para empalmar con el tic de f45 (bucle). | Aire y calma; la pregunta final debe escucharse limpia. |

### 6.3 Tabla de efectos de sonido (SFX) con sincronía de frame
Principios: **cada movimiento visible tiene un sonido**; el sonido empieza **0–2 frames antes** del impacto visual (la percepción lo "pega" mejor); paneo estéreo según el movimiento (los *whips* van de L→R o R→L siguiendo la cámara); **varía el tono** de sonidos repetidos (±1–2 semitonos) para evitar el efecto "ametralladora". Los nombres en *cursiva* ya existen en `guion.json`; los marcados **[NUEVO]** hay que crearlos (síntesis/FFmpeg o librería) o reemplazar por equivalente existente.

| Tiempo (s) | Frame | Evento visual | SFX (capas) | Nivel `volumenDb`* |
|---|---|---|---|---|
| 0.00 | 0 | Portada Buffett + titular | **[NUEVO] `subdrop_noticia`** (45 Hz, 0.8 s) + *pop_titulo* | −6 / −9 |
| 1.50 | 45 | Empieza contador | `tic` seco de reloj (*tictac_reloj*, 1 golpe) | −12 |
| 1.50–2.30 | 45–70 | Odómetro girando | *odometro_rodar* (subiendo de tono) | −8 |
| 2.33 | 70 | Dígitos se bloquean (“cien mil millones”) | *impacto_suave* + **[NUEVO] `bloqueo_metalico`** + destello (*alerta_ping* suave) | −6 / −9 / −12 |
| 3.80 | 114 | *Whip* + color inunda | *whoosh_entrada* (L→R) + **[NUEVO] `swell_inverso`** que culmina en f120 | −8 / −12 |
| 4.00 | 120 | Primer bombo del groove | bombo (parte de la música) + *impacto_suave* | −7 |
| 4.13 | 124 | Cae la caja de refrescos | **[NUEVO] `caja_madera_cae`** (madera + vidrio) + `sacudir` sonoro leve | −6 |
| 4.70 | 141 | Etiqueta `6 AÑOS` | *pop_titulo* | −9 |
| 5.60–6.45 | 168–193 | 6 botellas saltan | *burbujas_gas* + 6× **[NUEVO] `botella_pop`** (+1 semitono cada una) | −10 / −9 |
| 6.20 | 186 | Moneda 25¢ cae | *moneda_cae* | −6 |
| 7.50–9.00 | 225–270 | 6 monedas se apilan (cada 6 frames) | 6× *moneda_cae* (**pitch ascendente** +1 semitono cada vez) | −8 |
| 9.00 | 270 | 6ª moneda dorada | *anillo_tintineo* + **[NUEVO] `cha_ching`** (caja registradora, 0.7 s) | −8 / −7 |
| 9.50 | 285 | `30¢ − 25¢ = 5¢` | *click_ui* ×3 (cada término) + *sello_llenado* | −10 / −8 |
| 9.80 | 294 | *Whip* de salida | *whoosh_corto* (R→L) | −9 |
| 10.00–13.90 | 300–417 | Entran 4 tarjetas, riser | *barrido_papel* ×4 (f304, 311, 318, 325, panning L,C,R,C) + riser musical | −9 |
| 12.95 | 388 | Candado en tarjeta 4 vibra | **[NUEVO] `candado_vibra`** (metal + cadena) + *alerta_ping* grave | −9 / −12 |
| 13.90–14.00 | 417–420 | Corte a silencio y expansión de tarjeta 1 | silencio 0.1 s → *bomba_riser_hit* (golpe en 14.0) | −6 |
| 14.40 | 432 | Pantalla gris con gráfica | **[NUEVO] `beeps_bolsa`** (bips nerviosos) + *glitch_error* al caer | −12 / −9 |
| 15.30 | 459 | X roja tachando | *tachon_marcador* | −7 |
| 16.20 | 486 | Panadería se despliega (pop-up) | **[NUEVO] `popup_libro`** (crujido de cartón + golpe seco) + campanilla de puerta | −7 / −10 |
| 16.80 | 504 | Horno brilla | **[NUEVO] `fuego_horno`** (whoosh cálido corto) + *vapor_silbido* leve | −12 |
| 17.00–18.80 | 510–564 | Clientes en fila (cada 6 frames) | 5× pasitos de madera **[NUEVO] `pasos_madera`** (pan-izquierda a derecha) | −14 |
| 20.00 | 600 | Sello `VALE MÁS` | *sello_llenado* + *pop_titulo* | −8 |
| 19.20–20.50 | 576–615 | Balanza cae/sube | **[NUEVO] `balanza_cae`** (golpe grave + cadena) + *whoosh_corto* (el gráfico sube) | −8 / −10 |
| 21.80 | 654 | *Whip* de salida a B5 | *whoosh_corto* (R→L) | −9 |
| 22.20 | 666 | Vecino entra con megáfono | *alerta_ping* + **[NUEVO] `megafono_feedback`** (pitido corto + "bocina cómica" suave) | −10 / −9 |
| 22.70 | 681 | Cartel `HOY: EL DOBLE` | timbre alegre (*cierre_feliz* corto) + ondas verdes (*vapor_silbido* agudo) | −10 |
| 24.30 | 730 | Cartel gira + fondo rojo | *whoosh_corto* + **[NUEVO] `sirena_corta`** (caída en tono, 0.5 s) + *impacto_suave* | −9 / −10 / −6 |
| 25.50 | 765 | Casa inmóvil | silencio breve del bajo (0.25 s) para que se oiga la voz | — |
| 26.70 | 801 | Entra Buffett con llave | *llave_abrir* + pasos suaves | −7 |
| 27.50 | 825 | Sonrisa/punch-in | *pop_titulo* | −10 |
| 29.80 | 894 | Barrido de papel a B6 | *barrido_papel* (R→L) | −8 |
| 30.40 | 912 | Caja negra vibra | **[NUEVO] `engranajes_enredados`** (metal + zumbido) | −10 |
| 31.30 | 939 | Buffett la empuja | *whoosh_corto* + **[NUEVO] `deslizar_madera`** | −9 |
| 31.80 | 954 | Caja cae y rebota | **[NUEVO] `caida_hueca`** + *glitch_error* corto | −7 / −10 |
| 32.40 | 972 | Chocolate aterriza | *impacto_suave* (agudo) + **[NUEVO] `papel_chocolate`** | −8 / −12 |
| 32.73 | 982 | Botella aterriza | *burbujas_gas* corto + golpe de vidrio | −9 |
| 33.07 | 992 | Cartera aterriza | golpe suave de cuero **[NUEVO] `cuero_golpe`** | −9 |
| 34.50 | 1035 | Niño y sello ✔ | *sello_llenado* + *cierre_feliz* corto | −8 / −10 |
| 36.00 | 1080 | Tarjeta 4 vuelve | *whoosh_entrada* + riser corto | −8 |
| 36.67 | 1100 | Candado se abre | *llave_abrir* + **[NUEVO] `candado_abre`** + *bomba_riser_hit* a las f1110 | −7 / −8 / −6 |
| 38.80 | 1164 | Cartel `50 AÑOS` aparece | *pop_titulo* | −9 |
| 39.00–41.30 | 1170–1240 | Bola rueda pequeña | **[NUEVO] `nieve_rodando_pequena`** (crujido suave que crece con la escala) | −14 → −8 |
| 41.30 | 1239 | *Hit-stop* al cruzar `50 AÑOS` | silencio de 4 frames (corte de todo menos voz) | — |
| 41.43 | 1243 | Explosión de escala | *bomba_riser_hit* + *hielo_crujir* + **[NUEVO] `rumble_grave`** (nieve que crece, 30–80 Hz) | −5 / −8 / −10 |
| 42.00–44.30 | 1260–1329 | Bola monumental en descenso | `rumble_grave` sostenido + **[NUEVO] `viento_nieve`** | −10 / −14 |
| 45.65–46.00 | 1370–1380 | Antes del *white-out* | **silencio total 0.35 s** (todas las pistas excepto un *riser* que se corta) | — |
| 46.00 | 1380 | Impacto del white-out y Buffett vuelve | golpe de piano grave + **[NUEVO] `impacto_cinematico`** (corto) | −6 / −7 |
| 46.60 | 1398 | Contador `96` | *odometro_rodar* corto + *tictac_reloj* | −10 / −12 |
| 49.00–52.00 | 1470–1560 | Bola pequeña rueda con estela | `nieve_rodando_pequena` + pad de cuerdas | −12 |
| 52.00 | 1560 | Tarjeta final de las 4 reglas | 4× *pop_titulo* (cada 6 frames) + *click_ui* | −10 |
| 53.67 | 1610 | Último tic-tac (empalme del bucle) | *tictac_reloj* (1 golpe, igual al de f45) | −12 |

\* `volumenDb` es el valor de ganancia aplicado a cada recurso en el motor (mismo uso que en v1). **Calibra al final con medición LUFS**; los valores sirven de punto de partida.

### 6.4 Mezcla, *ducking* y volumen final
**Jerarquía (de más presente a menos):** locución > impactos clave (sub-hits, `bomba_riser_hit`) > SFX de acción > música > ambientes.

- **Música bajo la voz:** ducking por *sidechain* con umbral −30 dB, **ratio 5:1, ataque 12 ms, release 220 ms**, reducción objetivo de **−7 a −9 dB** mientras habla la voz; sube a nivel completo en los silencios tácticos (0.3 s) y en los *risers*.
- **Pista de música base:** −17 dB (valor actual en `guion.json`) como punto de partida, **−13 dB** en los fragmentos sin voz (B3 riser, B7 construcción) y **sin ducking en el silencio táctico**.
- **EQ de la música bajo la voz:** corte de −3 dB entre 1.5 y 4 kHz (hueco para la inteligibilidad), paso alto 100 Hz salvo en bombo/bajo (compresión multibanda para que los graves de la música no pisen a la voz).
- **SFX:** paso alto 120 Hz salvo en impactos (que conservan graves); *whooshes* paneados ±40 %; evitar que dos SFX fuertes coincidan en el mismo frame (separa 2–3 frames o baja uno 6 dB).
- **Voz:** centrada, mono-compatible. **Música/SFX:** estéreo, pero **comprueba compatibilidad mono** (muchos celulares reproducen en mono).
- **Objetivo final:** **−14 LUFS integrado** (±1), **pico verdadero ≤ −1.5 dBTP**, rango dinámico (LRA) ≤ 7 LU. Comprobar con `ffmpeg -af loudnorm=...:print_format=json` y con `ebur128`. Sin saturación digital.
- **Prueba en pequeño:** escuchar en altavoz de celular (mono, bajo volumen) y con auriculares. Cada frase de locución debe entenderse al 30 % del volumen del teléfono.
- **Prueba silenciosa:** ver el video **sin sonido**: todo el mensaje debe entenderse solo con los subtítulos y los gráficos.

**Ejemplo de mezcla final con FFmpeg** (si el motor no mezcla por sí mismo; **antes de usarlo, revisa cómo mezcla audio VIDEOCODE** buscando "ducking" en `motor/` y `scripts/`, y respeta ese flujo si ya existe):

```bash
ffmpeg -y \
  -i salida/buffett_como_respirar_v2/video_base.mp4 \
  -i audio/locucion_procesada.wav \
  -i audio/musica_v2.wav \
  -i audio/sfx_master_v2.wav \
  -filter_complex "\
    [1:a]asplit=2[voz][vozsc]; \
    [2:a]highpass=f=100,equalizer=f=2600:t=q:w=1.2:g=-3[mus]; \
    [mus][vozsc]sidechaincompress=threshold=0.03:ratio=5:attack=12:release=220:makeup=1[musduck]; \
    [3:a]volume=0.95[sfx]; \
    [voz][musduck][sfx]amix=inputs=3:duration=first:dropout_transition=0:normalize=0, \
    alimiter=limit=0.84:level=disabled, \
    loudnorm=I=-14:TP=-1.5:LRA=7[aout]" \
  -map 0:v:0 -map "[aout]" \
  -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -movflags +faststart \
  -c:a aac -b:a 192k -ar 48000 \
  -t 54.0 \
  salida/buffett_como_respirar_v2/FINAL_buffett_como_respirar_v2.mp4
```

### 6.5 Cambios a hacer en `guion.json`
- Reducir de 9 a **8 beats** con los textos de 3.2 y IDs `beat_01`…`beat_08`.
- `pausaPreSeg`/`pausaPostSeg` según 6.1; `duracionMinSeg` = duración de la grilla (4, 6, 4, 8, 8, 6, 10, 8).
- `musica`: `pista` v2 (o la actual con automatización por secciones), `volumenDb: -17`, `fadeInSeg: 0`, `fadeOutSeg: 0.7`, `ducking`: `{threshold: 0.03, ratio: 5.0, attack: 12, release: 220}`.
- `sfx` por beat: traducir la tabla 6.3 (`enSeg` para eventos con tiempo fijo o `enProgreso` relativo al beat).

---

## 7. Plan de implementación (orden de trabajo)

### 7.1 Fase 0 — Reconocimiento (obligatoria)
1. Leer `README`, `package.json`, carpeta `motor/`, `scripts/` y `libreria/` de VIDEOCODE y **descubrir los comandos reales** de preview/render/mezcla. **No confíes en los comandos de la v1** (`render_preview.mjs`, `render_video.mjs`): verifica que existan.
2. Copiar `proyectos/buffett_como_respirar/` a `proyectos/buffett_como_respirar_v2/` y trabajar ahí.
3. Revisar skills disponibles (por ejemplo las de *hyperframes*, Three.js determinista y mezcla FFmpeg) y usarlas si ayudan, **sin cambiar el estilo del motor**.

### 7.2 Orden de archivos
1. `proyecto.json` → `duracionSeg: 54.0`, 8 beats con `duracionSeg` = 4, 6, 4, 8, 8, 6, 10, 8; títulos nuevos (`MURIÓ WARREN BUFFETT`, `LA CAJA DE REFRESCOS`, `LAS 4 REGLAS`, `1. LA PANADERÍA`, `2. EL VECINO NERVIOSO`, `3. SOLO LO QUE ENTIENDES`, `4. EL TIEMPO`, `LA BOLA SIGUE RODANDO`).
2. `guion.json` (6.5) + locución real + `locucion_palabras.json` (tiempos por palabra).
3. `utileria/paleta.js` (4.2), `utileria/fx.js` (nuevos efectos: odómetro de dígitos, *speed lines*, destellos, estela dorada), nuevos props: **tarjetas de reglas con candado** (`tarjetas_reglas.js`), **balanza** (`balanza.js`), **pantalla gris con gráfica** (`pantalla_bolsa.js`), **luz de luto/foco** (en `estadoEscena.js`).
4. `utileria/capa_editorial.js` (4.4).
5. `beats/beat_01.js`…`beat_08.js` (sección 4.3). Los beats 07–09 de v1 (`arbol_reloj`, `escena_paciencia`) se reutilizan en B8 como acento.
6. `proyecto.js` (registrar beats y nuevos props).
7. Audio: locución procesada, música v2, SFX (6.2–6.4).
8. Render, mezcla final, QA.

### 7.3 Restricciones que no se negocian
- Determinismo por frame; sin `Math.random()` sin semilla.
- Código/nombres en español; sin piezas fantasma azules translúcidas.
- Todo opaco con aristas negras; sin depender de fuentes no embebidas (si usas `Montserrat`, garantiza el fallback `Bahnschrift`/`Segoe UI`).
- No usar logos, fotos de agencias, música comercial ni material con derechos de terceros. La caricatura de Buffett es del proyecto; no sustituyas por fotos reales.
- No inventar citas ni cifras (ver sección 0).

### 7.4 Resolución y export
- Si el motor admite `deviceScaleFactor` o resolución configurable, **renderiza a 1080×1920 @ 30 fps** (escalando la capa HTML ×1.5). Si cambia el layout, mantén proporciones; si no es viable, 720×1280 con `crf 16–17` y nitidez suave.
- Códec: H.264 High, `yuv420p`, `+faststart`, audio AAC 192 kbps 48 kHz, sin marcas de agua de otras plataformas.
- Archivo final: `salida/buffett_como_respirar_v2/FINAL_buffett_como_respirar_v2.mp4`.

---

## 8. Publicación y estrategia en Facebook

### 8.1 Dónde y cuándo
- **Subir como Reel nativo** (9:16, ≤ 90 s) desde la Página/perfil, **directo a Facebook** (no reusar un archivo con marca de agua de otra red).
- **Publicar lo antes posible** (idealmente en las próximas horas) mientras la noticia está en su punto más alto. No esperar al "mejor horario" genérico.
- No compartir el link a otra plataforma en el copy ni en el primer comentario; mantener al usuario dentro de Facebook.

### 8.2 Título/copy principal (primera línea = gancho, visible antes de "Ver más")
> **Murió Warren Buffett a los 96 años 🕊️ y empezó vendiendo refrescos a los 6.**
> Estas son las 4 reglas con las que construyó su fortuna (la 4ª casi nadie la cumple) 👇
>
> 🥖 1. Compra negocios, no números
> 🏡 2. Ignora al vecino nervioso
> 🍫 3. Si no lo entiendes, no entres
> ❄️ 4. El tiempo es la bola de nieve
>
> ¿Cuál de las cuatro te falta a ti?
>
> #WarrenBuffett #EducaciónFinanciera #Inversión

- **Máximo 3 hashtags.** Sin enlaces. Sin "comenta SÍ", "etiqueta a…", "comparte para ganar…": son **cebos de interacción** y Meta los degrada. Una pregunta genuina como la de arriba sí es válida.
- Si pasan los días, adaptar la primera línea al **gancho B** de la sección 3.4.

### 8.3 Primer comentario (del propio autor, a los 1–2 min)
"Si tuvieras que quedarte con una sola regla, ¿cuál sería? 👇" (pregunta real, que invite a respuestas diversas). **Responder los comentarios en la primera hora**, con respuestas cortas y con preguntas de vuelta; las conversaciones dentro del propio Reel ayudan.

### 8.4 Portada (miniatura)
- Usa el **frame 0** (diseñado como portada) en 1080×1920: Buffett grande, `MURIÓ WARREN BUFFETT`, `BUFFETT` en amarillo. **Sin texto pequeño.** Debe leerse en una miniatura de ~120 px de ancho.
- Fuera de los 25 % inferiores y los 12 % laterales derechos (zona de interfaz).

### 8.5 Medición y siguientes pasos
Revisa en **Meta Business Suite → Insights** a las 2 h, 24 h y 72 h:
- **Vistas de 3 segundos / tasa de visionado inicial** y **curva de retención** (el pico de caída muestra qué beat arreglar).
- **Tiempo promedio de reproducción** y **% que ve hasta el final / repeticiones** (el bucle debe notarse).
- **Compartidos, envíos por mensaje, guardados y comentarios** (las señales más fuertes de recomendación).
- **Alcance a no seguidores.**
Referencias **orientativas (no oficiales)** para decidir si funcionó: retención a 3 s por encima de ~65 %, tiempo promedio ≥ 50 % de la duración, y compartidos+guardados ≥ ~1–2 % de las vistas. Si el 3 s sale bajo, cambia solo el gancho y la portada; si cae a mitad, acorta/endurece los beats 4–6.

---

## 9. Checklist de aceptación (el agente no entrega hasta cumplir TODO)

**Gancho y ritmo**
- [ ] Frame 0 ya muestra a Buffett + titular + contraste alto (sirve como portada). No hay fundido de entrada.
- [ ] La noticia y la cifra se dicen en los primeros **4 s**.
- [ ] Hay un cambio visible cada ≤ 2.5 s (cuéntalos en los 54 s).
- [ ] El bucle abierto (4 reglas / la 4ª es la importante) está entre 10 y 14 s y se paga en 36–38 s.
- [ ] Duración total **54.0 s** (±0.3 s) y beats alineados a la grilla de 2 s.

**Visual**
- [ ] Arco "luto → color → luto/dorado" ejecutado; fondo por regla con los colores de 4.2.
- [ ] Subtítulos palabra por palabra, 54 px, banda y 640–860, **nada** en los 320 px inferiores ni en los 100 px derechos.
- [ ] Sin piezas fantasma azules; todo opaco con aristas negras; determinismo (el mismo frame renderizado dos veces es idéntico).
- [ ] El último frame empalma con el frame 0 (misma pose, misma luz, mismo ángulo de péndulo/árbol).

**Audio**
- [ ] Voz inteligible y sin siseos; sin pausas muertas > 0.45 s excepto el silencio táctico de 45.65–46.0 s.
- [ ] Tabla 6.3 implementada; sonidos repetidos con variación de tono.
- [ ] Música sin copyright de terceros; ducking audible pero natural.
- [ ] **−14 LUFS (±1), pico ≤ −1.5 dBTP**, compatible con mono.
- [ ] Prueba sin sonido superada (se entiende solo con subtítulos y gráficos).

**Contenido y ética**
- [ ] Datos verificados (muerte 1 dic 2026, 96 años; "más de cien mil millones"); ninguna cita inventada.
- [ ] Tono respetuoso, sin morbo ni especulación sobre causas o herencia.
- [ ] Aviso de que es contenido educativo, no asesoría financiera, en la descripción (una línea al final: "Contenido educativo, no es asesoría financiera.").

**Entrega**
- [ ] Archivo final, 3 capturas de QA (f0, f420, f1243) y un breve `CHANGELOG_V2.md` con lo que cambió y qué quedó pendiente.


---

## Anexo A — Línea base real de la v1 (Meta Insights, 2 dic 2026)

**Datos de la v1:** 345 reproducciones · 319 espectadores · **138 reproducciones de 3 s (≈40 % de las vistas)** · 37 de 1 min (≈11 %) · tiempo promedio 16 s · **porcentaje promedio de reproducción 14 %** · 17 % llegó a 20 s · mayor caída en 0:06 · 7 reacciones, **0 comentarios, 0 compartidos, 0 seguidores nuevos** · 94.2 % no seguidores (324) y 94.2 % del tráfico por Reels · países: México 28.3 %, Ecuador 15.9 %, Colombia 13.8 %, EE. UU. 8 %, Cuba 8 %, España 6.5 %. De los espectadores, solo 20 eran seguidores (el total de seguidores de la página no se conoce).

**Lecturas que corrigen o refuerzan este plan:**
1. **Facebook sí probó el video con extraños** (94 % no seguidores). El problema fue **retención**, no distribución. El ~60 % que se fue antes de 3 s confirma que el fallo está en la portada, el primer frame y el gancho.
2. **Duración sospechosa:** 16 s ÷ 14 % ≈ **114 s**, y la gráfica de retención llega cerca de 1:50. La v1 debía durar 78 s. **Verifica la duración real del .mp4 que se subió** y asegúrate de que la v2 final mide **54 s** (±0.3 s); añade a QA una comprobación con `ffprobe` de duración de video y de audio.
3. **La portada visible era el beat 2** ("COMPRA: 25¢ · VENDE: 30¢"), sin gancho ni cara. En la v2 se elige **portada manual = frame 0** (sección 8.4).
4. **Texto de la publicación:** "Así pensaba Warren Buffet." (con una sola t) + 7 hashtags genéricos (#viral, #millonario…). Los Reels se reparten por recomendación, no por búsqueda, así que la ortografía afecta más a la credibilidad que al alcance. En la v2 usar el copy del Anexo B, siempre **"Buffett"**, máx. 3 hashtags.
5. **Audiencia:** hispanohablante de Latinoamérica. El español neutro y "dólares" funcionan; evita referencias específicas de España.

**Metas recalibradas con esta línea base** (sustituyen las orientativas de 8.5):
- Reproducciones de 3 s / vistas: de 40 % a **≥ 60–65 %**.
- Porcentaje promedio de reproducción: de 14 % a **≥ 35–40 %**.
- Al menos **algunos compartidos y guardados** (hoy son 0). Esa es la señal que más empuja a Facebook a repartirlo.
- **Revisión a las 2 h:** si el 3 s sigue < 55 %, cambia solo el gancho y la portada y vuelve a probar con un video distinto, no con una copia idéntica.


---

## Anexo B — Título, descripción y diseño de señales (sustituye a 8.2 y 8.3)

### B.1 Título y portada
- Facebook Reels puede no tener campo de título aparte: **la primera línea de la descripción hace de título** (es lo único visible antes de "Ver más"). Si el compositor tiene campo "Título", usa el mismo texto.
- **Título principal (publicar ahora):** `Murió Warren Buffett a los 96 años y empezó vendiendo refrescos a los 6 🥤`
- **Título evergreen (pasada la ola de noticias):** `Buffett empezó vendiendo refrescos a los 6 años. Estas son sus 4 reglas.`
- Texto de la portada (en el frame 0): `MURIÓ WARREN BUFFETT` (ver 4.3 B1).

### B.2 Descripción lista para pegar (versión noticia)
```
Murió Warren Buffett a los 96 años y empezó vendiendo refrescos a los 6 🥤

Estas son las 4 reglas con las que construyó su fortuna. La 4ª es la que casi nadie cumple 👇

🥖 1. Compra negocios, no números
🏡 2. Ignora al vecino nervioso
🍫 3. Si no lo entiendes, no entres
❄️ 4. Deja que el tiempo haga rodar la bola de nieve

¿Tú eres el vecino nervioso o el que sabe esperar?

Contenido educativo, no es asesoría financiera.

#WarrenBuffett #FinanzasPersonales #Inversión
```
Reglas: "Buffett" con doble t; máx. 3 hashtags específicos (nada de #viral); sin enlaces; sin "comparte", "etiqueta" ni "comenta SÍ" (cebo de interacción, Meta lo degrada).

### B.3 Una señal, un disparador (diseño deliberado por video)
Cada señal necesita su propio motivo. En los videos anteriores había likes porque el contenido agradaba, pero **0 comentarios** porque nada pedía una respuesta, y pocos compartidos porque nada decía "esto es para alguien".

| Señal | Qué la provoca | Dónde ponerla en la v2 |
|---|---|---|
| **Compartidos / envíos** | Que el espectador piense en una persona concreta | **Regla 2, el vecino nervioso** (B5): personaje reconocible ("yo conozco a uno así"). Reforzar con una línea visual: `¿CONOCES A UNO ASÍ?`. |
| **Comentarios** | Una pregunta con dos bandos, fácil de responder en una línea, sin pedir formato | Cierre de B8 y descripción: **"¿Vecino nervioso o el que sabe esperar?"** Distinta del primer comentario fijado (B.4). |
| **Guardados** | Un resumen que se quiere volver a ver | Tarjeta final con las 4 reglas (S8.3), que debe quedar legible al menos 2 s. |
| **Me gusta / reacciones** | Emoción | Homenaje sobrio del cierre y la sonrisa de Buffett en B5. |

### B.4 Primer comentario fijado y respuestas
- Primer comentario (del autor, al publicar): `Si solo pudieras aplicar una de las 4 reglas desde hoy, ¿cuál sería y por qué?`
- **Responder cada comentario durante la primera hora** con una frase corta y otra pregunta de vuelta. Eso mantiene viva la conversación dentro del Reel.

### B.5 Monetización: expectativas realistas
- Con los números actuales, un video rinde alrededor de **0.06–0.23 USD por cada 1.000 vistas** totales. A ese ritmo, **20.000 vistas serían de ~1 a ~5 USD**. La monetización sube con volumen, retención y audiencia de mayor valor; no es un objetivo que se alcance con una sola pieza.
- Los videos de **dinero, bancos, herencias y ahorro** atraen anunciantes de mayor valor que el entretenimiento general. Mantén esa temática y piensa en el público hispano de EE. UU. y México, que en el video de la herencia fue ~58 % de las vistas.


---

## Anexo C — Mecánicas de miedo legítimo y de "pienso en alguien" (compartidos)

**Principio:** el miedo que mueve a compartir es el de **perder algo propio o de alguien querido por un error evitable**, seguido siempre de una **salida clara** ("esto sí puedes hacer"). Nunca inventar riesgos, cifras ni amenazas, ni prometer rendimientos. Sin salida, el miedo genera rechazo; con ella genera utilidad ("esto se lo tengo que mandar a…").

**Diagnóstico honesto del plan hasta el Anexo B:** el tema de Buffett es de **curiosidad y homenaje**, no de miedo. Hasta aquí solo había la línea `¿CONOCES A UNO ASÍ?` y la tabla de señales (B.3). Este anexo lo hace explícito.

### C.1 Mecánicas para la v2 de Buffett
1. **Miedo a equivocarse sin saberlo (B3).** Cambiar la subtitulación de la tarjeta 4 a `LA 4 LA ROMPEMOS CASI TODOS` (en la locución se mantiene "casi nadie la cumple"). Cuando la voz dice "casi nadie", el candado vibra y se apaga la música 0.15 s. El espectador piensa: "¿yo la cumplo?".
2. **Espejo del vecino nervioso (B5, mecánica principal de compartidos).** Tras "…en pánico" hay un **silencio de 0.30 s** y la pregunta lenta **"¿Conoces a alguien así?"**. Visual (f850–f885): se congela el cartel; aparecen **3 siluetas** (hombre, mujer, adulto mayor) con un `?` sobre cada una, y una se enciende en amarillo, la del medio, mirando a cámara. Subtítulo: `¿QUIÉN ES EL VECINO NERVIOSO DE TU FAMILIA?`. Sonido: se recorta la música a −20 dB, *tictac_reloj* a −12 dB y un *pop_titulo* al encenderse la silueta. No usar "compártelo" ni "etiqueta": la pregunta basta.
3. **Costo de esperar (B7), sin números inventados.** En S7.2, junto al contador de edad, un letrero: `CADA AÑO QUE ESPERAS, LA BOLA ES MÁS CHICA`. Es una idea cualitativa, no una cifra. Si se quiere un ejemplo numérico, debe ser **hipotético, calculado correctamente y marcado "EJEMPLO"**, y se verifica antes de usar.
4. **Salida clara (B8).** La tarjeta final no solo lista las reglas: añade debajo `EMPIEZA HOY, AUNQUE SEA CON POCO` (8–10 palabras máx.). Ese es el cierre que resuelve el miedo.
5. **Compartir como despedida.** La noticia es un disparador natural: personas que admiraban a Buffett envían contenido sobre él. Mantener el tono sobrio y la frase de homenaje visible en B8.

### C.2 Plantilla para videos de miedo/familia (ej.: la herencia y el banco)
Si el video "Qué pasa con tu dinero cuando mueres" se rehace o se hace un nuevo video similar, usar este molde de ~50–60 s:
1. **0–4 s, gancho personal:** pregunta o dato propio ("Si hoy murieras, ¿quién cobra tu cuenta?"). Nada de explicar el banco todavía.
2. **4–15 s, consecuencia concreta:** una escena con nombre y cifra del ejemplo ficticio (como Don Carlos), con el miedo: "tu familia no siempre es la primera en cobrar".
3. **15–40 s, 3 pasos verificables:** cada paso es una imagen y una acción ("1. …, 2. …, 3. …"). Cuenta de 3 para guardar.
4. **40–48 s, el momento de enviar:** una pregunta que haga pensar en una persona concreta ("¿Tu mamá sabe esto? ¿Y tu papá?"). No pidas compartir.
5. **48–55 s, cierre:** aviso de consultar notario/abogado y una pregunta de bandos ("¿Tú ya lo hablaste con tu familia?").
6. **Localización:** el 58 % de las vistas del video previo vino de México y EE. UU. Usar ejemplos válidos en varios países ("tu banco") y dejar un detalle local solo de color.

### C.3 Límites
- Ninguna afirmación legal o financiera sin fuente; incluir el aviso "Contenido educativo, no es asesoría".
- Sin cebo de interacción ("comenta", "comparte", "etiqueta").
- Sin sensacionalismo sobre la muerte de Buffett ni especulación sobre su fortuna o herencia.


---

## Anexo D — Versión larga de 2:16 (requisito del usuario: ningún video menos de 2 minutos)

### D.1 Principio
La duración no paga por sí sola: según la guía de Meta para creadores, los pagos se basan en **vistas calificadas y tiempo de reproducción**, no en una duración concreta; las vistas de menos de 5 segundos no califican. Por eso una versión larga solo sirve si **sostiene el tiempo visto**. Regla de diseño: **cada 20–25 s hay un "re-gancho"** (pregunta nueva, giro visual, apuesta nueva) para que la curva de retención no se hunda a mitad del video. El gancho de 0–14 s se mantiene igual que en la versión corta (es lo que decide los primeros 5 s, que es lo que más pesa en ganancias y en alcance).

### D.2 Estructura (136 s = 4080 frames; compases de 2 s a 120 BPM → 68 compases)

| Beat | Tiempo | Contenido | Re-gancho |
|---|---|---|---|
| **L1 Gancho** | 0–4 s | Igual que B1 (noticia + cifra). | — |
| **L2 Origen** | 4–10 s | Igual que B2 (refrescos). | — |
| **L3 Bucle abierto** | 10–14 s | Igual que B3 (4 reglas; la 4ª tapada con candado). | Promesa: la 4ª se revela al final. |
| **L4 Regla 1: la panadería** | 14–46 s (32 s) | B4 ampliado: panadería + **ejemplo real** de un negocio "de barrio" que compró (dulcería See's Candies, 1972 **[VERIFICAR]**) mostrado como fila de clientes, sin logos reales. | A los ~34 s: `¿Y SI EL PRECIO CAE MAÑANA?` (lleva a la regla 2). |
| **L5 Regla 2: el vecino nervioso** | 46–80 s (34 s) | B5 ampliado: vecino + **la crisis de 2008**, cuando Buffett dijo que compraba mientras otros vendían por miedo **[VERIFICAR fecha y lo que dijo; parafrasear, no citar]**. Incluye la pregunta de las 3 siluetas del Anexo C. | A los ~66 s: `Y LA REGLA 3 ES LA QUE MÁS DUELE`. |
| **L6 Regla 3: lo que entiendes** | 80–104 s (24 s) | B6 ampliado: caja negra `?` + **ejemplo de que evitó lo que no entendía** (tecnología en el auge de internet de finales de los 90 **[VERIFICAR]**). | A los ~96 s: `PERO LA 4 ES LA QUE LO HIZO MILLONARIO`. |
| **L7 Regla 4: el tiempo** | 104–126 s (22 s) | B7 ampliado: apertura del candado, **primeras acciones a los 11 años [VERIFICAR]**, bola de nieve y cartel `50 AÑOS`. | Hit-stop al cruzar `50 AÑOS`. |
| **L8 Cierre** | 126–136 s (10 s) | B8: homenaje sobrio, árbol-reloj, pregunta de bandos y tarjeta final guardable. | Corte al frame 0 (bucle). |

**Presupuesto de palabras:** ~3.0 palabras/s → ~400 palabras en total (L1–L3 ≈ 40, L4 ≈ 95, L5 ≈ 100, L6 ≈ 70, L7 ≈ 65, L8 ≈ 30). El agente redacta el texto siguiendo 3.1 (frases cortas, español neutro) y **solo con hechos verificados**; todo lo marcado **[VERIFICAR]** se comprueba en fuentes confiables antes de usarlo, y si no se puede confirmar, se descarta o se sustituye por un ejemplo hipotético marcado como tal. Sin citas textuales de Buffett.

### D.3 Cambios técnicos respecto a la versión corta
- `proyecto.json`: `duracionSeg: 136.0`, 8 beats con duraciones 4, 6, 4, 32, 34, 24, 22, 10.
- Cada regla se divide en **3–4 planos de ≥ 2.5 s máx. sin cambio visible**, mismo criterio de 4.3; los ejemplos reales usan **props nuevos opacos** (periódico estilizado sin logos, caja de chocolates, calendario de años) con el mismo cel-shading.
- Música: el groove a 120 BPM se reparte en **4 secciones de energía** (cada regla añade una capa, y L7 culmina con el silencio de 0.35 s antes del cierre). Evitar que la música se vuelva monótona: cambiar de patrón de percusión en cada regla.
- SFX y mezcla: misma tabla 6.3 por regla, ampliada con los nuevos props; mantener −14 LUFS y pico ≤ −1.5 dBTP.
- Subtítulos y zona segura: sin cambios (4.4).
- Portada y copy: sin cambios (Anexo B); si el video supera 2 minutos, **verificar en Meta que se sube como Reel o como video largo** y que ambas opciones permiten monetizar.

### D.4 Qué vigilar en Insights (la versión larga es más difícil de retener)
- **Reproducciones de 3 s ≥ 60 %** y **vistas de más de 5 s lo más altas posible** (las menores a 5 s no cuentan para ganancias).
- Porcentaje promedio de reproducción: con 2:16, una meta realista es **≥ 25–30 %** (≈ 35–40 s), frente al 14–19 % de tus videos anteriores.
- Mirar la **curva por segundo**: si cae al inicio, cambiar el gancho; si cae en una regla concreta, acortar o reforzar esa regla.
- Si tras 2–3 videos largos la retención sigue baja, compara con una versión corta del mismo tema antes de decidir; el dato de tu propia cuenta manda sobre cualquier regla general.
