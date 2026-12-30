# PLAN MAESTRO VIRAL EN 2 FASES — `democracia_parche_a_parche`

> **Documento director completo de producción en VIDEOCODE** (Guion · Dirección visual plano a plano · Estilo nuevo «Colcha de Parches» · Ingeniería de audio · Ejecución en 2 compuertas · Publicación).
> Proyecto piloto del estilo nuevo definido en [`proyectos/democracia_parche_a_parche/ESTILO_COLCHA_DE_PARCHES.md`](ESTILO_COLCHA_DE_PARCHES.md). Tema: **cómo funciona y cómo evolucionó la democracia**, contado como una cadena **problema → solución → nuevo problema → nueva solución**, sin fechas, hasta la actualidad.
>
> **Reglas operativas obligatorias para el agente ejecutor (NO NEGOCIABLES):**
> 1. **Lectura permitida (y solo esta):** este plan · [`proyectos/democracia_parche_a_parche/ESTILO_COLCHA_DE_PARCHES.md`](ESTILO_COLCHA_DE_PARCHES.md) · [`reglas/API_LIBRERIA.md`](../../reglas/API_LIBRERIA.md) · [`reglas/limites_duros.json`](../../reglas/limites_duros.json) · `APRENDIZAJES.md`. **Prohibido** leer `libreria/*.js` o la `utileria/` de otros proyectos. **Única excepción:** copiar como plantilla de arranque `proyectos/rentar_vs_comprar_casa/index.html` y `proyecto.js` (≈60 líneas en total), cambiando id, título, fondo `#F8EFDD` y los 20 imports de beats.
> 2. **Fuente única de límites:** si algo de este plan difiere de `reglas/limites_duros.json` o de lo que exige `pre:vuelo`/`auditoria_qa`, **manda el motor**; ajusta el guion, no el límite. Las cifras de esta ficha son calibraciones, no copias del JSON.
> 3. **Compuerta 1 en verde antes de tocar un solo archivo visual (0 tokens visuales):** `guion.json` → `audio` → `anclas:palabras` → `auditoria_qa --solo-guion-audio` con `estado_general === "aprobado"`. No existe `utileria/` ni `beats/` hasta entonces. **Sin scripts generadores de música** (`generar_musica*.py`, `generar_fondo_*.py`): se usa la pista oficial.
> 4. **Sin atajos ni beats estáticos:** cada beat tiene **4 capas activas** (`fondo`, `medio`, `heroe`, `frente`) y **3 fases reales en segundos** (A planteamiento vivo → B golpe en `tBomba` + `crearFXPantalla` → C vida continua hasta `duracion`). Determinismo puro (`hash01`; cero `Math.random`/`Date.now`/`performance.now`/`requestAnimationFrame`/CSS `transition`/emojis Unicode/`X5`).
> 5. **Tandas de 5 beats en la misma sesión** (`1-5`, `6-10`, `11-15`, `16-20`), cada una cerrada con `ver:beats` + visión sobre `ver_beats.png` + `--visto=A-B`. Nunca los 20 beats de una vez (timeouts de 15 min).
> 6. **Anti-bucle:** no repitas `npm run audio` a ciegas (es incremental y cacheado); si falla, lee el error y `.agentmesh/runs/*.json` antes de reintentar **una** vez. No reescribas `guion.json` entero para arreglar WPM: ajusta `velocidadVoz` (ver §4.1).
> 7. **Respaldos y medición:** snapshot antes de reescribir visuales ya hechos (`node scripts/snapshots.mjs crear --proyecto=democracia_parche_a_parche --etiqueta=<motivo>`); al cerrar cada compuerta corre `npm run tokens:runs`.
> 8. **Escucha humana obligatoria** de `salida/democracia_parche_a_parche/mezcla_pro.wav` antes de publicar.

<!-- AUTO:ESTADO_PLAN:INICIO -->
## Estado vivo automático *(0 tokens · actualizado: 5/12/2026, 19:58:42)*
> **No edites este bloque a mano.** Refresca con `node scripts/estado_plan.mjs --proyecto=democracia_parche_a_parche` · Marca tandas revisadas con visión con `--visto=1-5`, `--visto=6-10`, `--visto=11-15`, `--visto=16-20`, `--visto=mp4`.

**Progreso:** **8/9 pasos listos** · **Gasto:** 379,148 tokens (estimados) · 31% menos vs. `cuenta_congelada` (545,827)

### ▶ SIGUIENTE PASO: `C2.5` — QA completo + mezcla pro (`−14 LUFS`) + render MP4
```bash
npm run qa -- --proyecto=democracia_parche_a_parche && npm run mezcla:pro -- --proyecto=democracia_parche_a_parche --publicar && npm run render:rapido -- --proyecto=democracia_parche_a_parche && npm run tokens:runs
```

| Hecho | ID | Paso | Evidencia real en disco |
|---|---|---|---|
| [x] | C1.1 | Guion y manifiesto (`proyecto.json` + `guion.json`) | 20 beats · música: fondo_adictivo_v1 |
| [x] | C1.2 | Voz TTS + alineación (`audio` + `anclas:palabras`) | audio OK · anclas OK |
| [x] | C1.3 | Compuerta 1 QA (`--solo-guion-audio`) | puertas 7/7 · Stupy Doo 64/100 (VERDE) |
| [x] | C2.0 | Base visual + esqueletos (`--modo=papel2d`) + utilería SVG | index:OK · proyecto.js:OK · utilería:3 · beats:20/20 |
| [x] | C2.1 | Tanda visual beats 1..5 + visión | revisado con visión (hash 9baf86b856ae) |
| [x] | C2.2 | Tanda visual beats 6..10 + visión | revisado con visión (hash c4dcce384d00) |
| [x] | C2.3 | Tanda visual beats 11..15 + visión | revisado con visión (hash ab65a43bff5c) |
| [x] | C2.4 | Tanda visual beats 16..20 + visión | revisado con visión (hash eff4f347a66b) |
| [ ] | C2.5 | QA completo + mezcla pro (`−14 LUFS`) + render MP4 | qa:puertas 9/12 (64/100) · mezcla_pro:OK · mp4:generado, falta --visto=mp4 |
<!-- AUTO:ESTADO_PLAN:FIN -->

---

## 0. Ficha editorial y concepto rector

- **ID / Carpeta:** `democracia_parche_a_parche` · `proyectos/democracia_parche_a_parche/`
- **Estilo:** **«Colcha de Parches»** (nuevo, Papel 2D Cinético acumulativo) · motor `@libreria/papel2d/index.js` · `720×1280` · `30 fps`.
- **Concepto visual rector:** *«LA COLCHA REMENDADA»* — la democracia no apareció completa: es una colcha de papel que la humanidad fue remendando. Cada **problema** es una **grieta roja**; cada **solución** es un **parche cosido** que tapa la grieta… y a veces tensa otra costura. La colcha del final (9 parches cosidos + 3 celdas «?») es la **portada (frame 0) y el cierre (loop)**.
- **Narrador y voz:** `narrador_principal` (voz predeterminada del repo) · **Música:** pista oficial de fondo a **`volumenDb: -10`** (ver §4).
- **Rigor editorial (no negociable):**
  - **Cero fechas, cero nombres propios** (personas, partidos, países, ciudades), cero banderas/logos/símbolos de partidos, cero cifras. Si surge un dato numérico: marcar `[VERIFICAR]` y no usarlo hasta confirmarlo.
  - **No partidista:** colores semánticos (rojo = problema, verde = solución), nunca asociados a partidos. No se promueve a ningún bando ni se pide votar por nadie.
  - **Honestidad estructural:** cada solución se presenta con su límite (cada parche genera el siguiente problema). La democracia se muestra como **proceso imperfecto y en construcción**, no como propaganda ni como derrota.
  - Representación inclusiva por **color, accesorio y altura**, nunca por rasgos étnicos.
  - Contenido educativo; descripción de proceso general, no análisis de ningún país concreto.
- **Límites técnicos (voz, música, ducking, fades, zonas seguras, congelamiento):** [`reglas/limites_duros.json`](../../reglas/limites_duros.json).

### 0.1 Ficha técnica calibrada (verifica contra `pre:vuelo` y `auditoria_qa`)

| Parámetro | Valor de este plan | Referencia en el motor |
|---|---|---|
| **Beats** | **20** (1 gancho + 9 ciclos × 2 beats + 1 cierre) · 6 actos | `tandas`: 20 → `1-5, 6-10, 11-15, 16-20` |
| **Duración estimada** | **≈ 150–156 s** (la real sale de `audio_tiempos.json`) | `duracion_total` en `limites_duros.json` (136–177 s) |
| **Palabras totales** | **468** (conteo del §3, verificar con `pre:vuelo`) | `palabras_totales` (436–559) |
| **Ritmo (WPM)** | **≈ 182–190** con `velocidadVoz: 1.10` | `voz.wpmMin..wpmMax` (175–208) |
| **Frases / palabras por frase** | **40 frases · 11.7 palabras/frase** | `formula_cantidad_frases`, `palabras_por_frase` |
| **Conectores de giro** | **19** «pero»/«entonces» (≈ 4 %) — es el **motor narrativo** | `conectores_giro` (≥ 1.2 %) |
| **Gancho (beat 01)** | 17 palabras ≈ 5.3 s · estructura «Si… pero…» | `duracion_gancho` + `formula_estructura_gancho` |
| **Cierre ritual (beat 20)** | contiene literal **«ya puedes»** | `cierre_ritual` |
| **SFX** | ≈ 110 (≈ 43/min · ≈ 5.5/beat) · curva inicio 8.5/decil → clímax B13–B18 → aterrizaje B19–B20 | `densidad_sfx_minuto`, `sfx_por_beat`, `formula_curva_sfx_crescendo` |
| **Música** | `fondo_adictivo_v1` · `volumenDb: -10` | `musica.volumenDbMin/Max` (−18…−10) |

---

## 1. Arquitectura psicológica: gancho, retención y señales

### 1.1 Qué enseña (el recorrido progresivo)

Cada fila es un **ciclo**: un problema real de cualquier sistema de decisión colectiva y el parche que se inventó. El espectador entiende «cómo funciona» porque **ve por qué cada pieza existe**.

| Ciclo | Problema (beat P) | Solución (beat S) | Celda · pastel | Idea que se enseña | Lo que deja abierto |
|---:|---|---|---|---|---|
| 1 | **B02** Un solo jefe decide todo y nadie lo frena | **B03** La gente se reúne y decide por mayoría: **ASAMBLEA** | 1 · `p1` | Decisión colectiva | ¿Y si somos demasiados? |
| 2 | **B04** La ciudad crece; asistir a todo es **IMPOSIBLE** | **B05** Se elige a **REPRESENTANTES** | 2 · `p2` | Delegar el poder | ¿Y si no se van nunca? |
| 3 | **B06** Los elegidos se eternizan: el cargo se vuelve **TRONO** | **B07** **ELECCIONES** periódicas + límites de mandato | 3 · `p3` | Poder temporal y revocable | ¿Y si el que gobierna también hace y juzga las leyes? |
| 4 | **B08** Todo el **PODER** en una sola mano | **B09** Se divide en **TRES**: leyes, ejecución, justicia | 4 · `p4` | Frenos y contrapesos | ¿Y si la mayoría abusa? |
| 5 | **B10** La **MAYORÍA** puede aplastar a quien piensa distinto | **B11** **CONSTITUCIÓN** con derechos que no se votan | 5 · `p5` | Límites a la mayoría | ¿Y quién puede votar? |
| 6 | **B12** Votan solo unos pocos: **EXCLUIDOS** | **B13** **UN VOTO** por persona | 6 · `p6` | Igualdad política | ¿Y si el voto se tuerce? |
| 7 | **B14** **TRAMPA**: compra y presión de votos | **B15** Voto **SECRETO** + árbitro electoral independiente | 7 · `p7` | Integridad del voto | ¿Y si el poder se esconde? |
| 8 | **B16** **CORRUPCIÓN**: favores, contratos secretos | **B17** Prensa libre, control y **TRANSPARENCIA** | 8 · `p8` | Vigilancia del poder | ¿Y si la gente deja de creer? |
| 9 | **B18** Hoy: **DESCONFIANZA**, noticias falsas, abstención | **B19** **PARTICIPACIÓN** continua: informarte, votar, vigilar, exigir | 9 · `p9` | La democracia depende de ti | ¿Qué parche falta? (celdas «?») |

### 1.2 Gancho 0–5 s y portada (frame 0)

- **Frame 0 = la colcha final** (9 parches cosidos + 3 celdas «?» + aguja dorada) con el titular **«DEMOCRACIA: / PARCHE A PARCHE»** (acento `PARCHE`). Legible a 120 px. Sin fundido de entrada (`entra: null`, `X6_INICIAL`, foco `[360, 600]`).
- **Gancho (B01):** *«Si hoy puedes votar, es porque alguien arregló un error, pero cada arreglo creó un problema NUEVO.»* → promete el esquema de todo el video (**arreglo → problema nuevo**) en 5 s.
- **Regla de arranque (aprendida de `cuenta_congelada`, cuyo mayor abandono fue en el segundo 4):** el **primer enunciado** del B01 debe terminar en **≤ 3 s** y la bomba `NUEVO` caer en **≤ 5 s**. Si el TTS pasa de 3 s, **no acelerar la voz**: partir en dos enunciados cambiando la coma por punto, sin tocar palabras: *«Si hoy puedes votar, es porque alguien arregló un error. Pero cada arreglo creó un problema NUEVO.»* (el «Pero» sigue contando como conector). Medir en la Compuerta 1 y anotar el resultado en §11.
- **Gancho B (alternativo si el A no pasa QA):** *«Si hoy tu voto cuenta, es por una cadena de arreglos, pero cada arreglo trajo un problema NUEVO.»*
- **Efecto visual del gancho:** en «NUEVO» los 9 parches se **descosen en cascada** y la colcha queda lisa: el espectador queda con la pregunta «¿cómo se cosió todo eso?». El video responde remendándola otra vez, parche a parche.

### 1.3 Mapa de retención (estímulo nuevo cada ≤ 8 s)

| Segundo aprox. | Beat | Mecánica | Tensión / pregunta abierta | Dónde se paga |
|---:|---|---|---|---|
| **0–5** | B01 | Gancho «arreglo → problema nuevo» + colcha que se descose | ¿Cómo se coció esto? | B02–B19 (cada parche) |
| **6–14** | B02 | 1.er problema: un jefe, sin freno | ¿Quién lo detiene? | B03 |
| **14–29** | B03–B04 | Parche 1 → problema inmediato (la plaza ya no cabe) | **Patrón PERO→ENTONCES instalado** | B05 |
| **44–59** | B06–B08 | Eternizarse → elecciones → todo el poder junto | Re-gancho 1: «¿y quién vigila al que gobierna?» | B09 |
| **59–76** | B08–B10 | Tres poderes → la mayoría abusa | Re-gancho 2: giro moral (la mayoría también puede fallar) | B11 |
| **85–99** | B11–B13 | Derechos → exclusión → un voto | Re-gancho 3: «esas reglas no valían para todos» | B13 |
| **99–137** | B14–B18 | Trampa → voto secreto → corrupción → transparencia → hoy | **Clímax (SFX ×1.7)**: el problema llega al presente | B19 |
| **137–154** | B19–B20 | El último parche eres tú → colcha completa con «?» | **Bucle abierto final:** ¿qué arreglo falta? | Comentarios + loop |

### 1.4 Matriz «Una señal, un disparador» (sin cebo de interacción)

| Señal | Disparador psicológico | Lugar y ejecución |
|---|---|---|
| **Comentarios** | Pregunta abierta con respuesta personal | **B20:** *«Dime: ¿qué arreglo falta hoy?»* + 3 celdas «?» pulsando al ritmo de la voz |
| **Guardados** | Resumen visual útil | **B20 (≥ 3.2 s quieto):** **tarjeta guardable** = la colcha completa con los **9 parches rotulados** (`ASAMBLEA` · `REPRESENTANTES` · `ELECCIONES` · `TRES PODERES` · `CONSTITUCIÓN` · `UN VOTO` · `VOTO SECRETO` · `TRANSPARENCIA` · `PARTICIPACIÓN`) |
| **Compartidos** | Identificación con el hartazgo actual | **B18:** la plaza que se vacía por desconfianza + **B19:** «el último ingrediente eres tú» |
| **Repeticiones / loop** | Cierre = portada | **B20 (últimos 0.6 s):** corte seco a la composición exacta del frame 0 |

---

## 2. Dirección visual: el estilo «Colcha de Parches»

> Especificación completa y reglas duras en [`proyectos/democracia_parche_a_parche/ESTILO_COLCHA_DE_PARCHES.md`](ESTILO_COLCHA_DE_PARCHES.md). Aquí se fija lo que **este video** necesita.

### 2.1 Paleta (`C` en `utileria/colcha.js`)

`papelCrema #F8EFDD` · `kraft #E6D2A8` · `tinta #1C1B25` · `hiloRojo #D63B2F` · `hiloVerde #1F9D63` · `dorado #F2B632` · `azulPueblo #2F5BD6` · parches `p1 #FFD9B8` `p2 #BFDDFF` `p3 #CDEFC4` `p4 #DCCBFF` `p5 #FFF1A6` `p6 #FFCBD8` `p7 #BCEBE4` `p8 #D9E8A8` `p9 #FFC8BA`. Trazos tinta 5–6 px, sombra dura 6 px. Brillo medio del frame siempre `> 0.55`.

### 2.2 La colcha de fondo (capa `fondo`, persistente)

- Rejilla **3 columnas × 4 filas = 12 celdas de 240×320** sobre los 720×1280. Función pura `estadoColcha(numBeat)` → por celda `{ estado: 'cosida' | 'activa_grieta' | 'activa_cosiendo' | 'lisa' | 'interrogante' }`.
- **Regla de estado por beat:**

| Beat | Celdas 1…9 | Celdas 10–12 |
|---|---|---|
| B01 | Frame 0: **1–9 cosidas** → en «NUEVO» se descosen todas → quedan **lisas** | `?` → se borran |
| B02 | 1 `activa_grieta` (grieta en `tBomba`), 2–9 lisas | lisas |
| B03 | 1 `activa_cosiendo` → `cosida` | lisas |
| B04…B19 | Beat P del ciclo *k*: celda *k* `activa_grieta`, 1…*k−1* `cosida`. Beat S: celda *k* `activa_cosiendo`→`cosida`. | lisas |
| B20 | 1–9 `cosida`; **10–12 `interrogante`** (borde punteado, `?` cosido) | `interrogante` |

- **Mapa de iconos decorativos por celda** (sin texto, silueta de 1 trazo): 1 manos alzadas · 2 hilos que convergen · 3 calendario circulado · 4 triángulo · 5 libro · 6 signo igual · 7 candado/ojo · 8 lupa · 9 aguja con hilo.

### 2.3 Zonas seguras (`720×1280`) y capas

- Titular `y 64–236` · Bomba `y 240–340` · Héroe `x 36–674, y 340–856` (héroe a **520–600 × 400–440 px**, centrado en `(360, 600)`) · Subtítulos karaoke `y 872–960` · **Prohibido** `y > 980` o `x > 674`. Valores oficiales en `limites_duros.json`.
- **Capas:** `fondo` = colcha + patrón de papel · `medio` = plaza/multitud/escenografía · `heroe` = prop del beat · `frente` = sello `PERO`/`ENTONCES`, hilos sueltos, partículas de papel `hash01`, `crearFXPantalla`, insignia `PARCHE n/9`.

### 2.4 Transiciones X1–X6 (X5 prohibida) — color por frontera

Frontera **S→P en `hiloRojo`**, **P→S en `hiloVerde`**. Definir `TRANSICIONES` en `utileria/colcha.js`:

`1→2 X1(rojo, der)` · `2→3 X2(verde)` · `3→4 X4(rojo)` · `4→5 X3(verde)` · `5→6 X1(rojo, izq)` · `6→7 X6(verde, foco [360,600])` · `7→8 X2(rojo)` · `8→9 X3(verde)` · `9→10 X1(rojo, der)` · `10→11 X4(verde)` · `11→12 X2(rojo)` · `12→13 X1(verde, izq)` · `13→14 X3(rojo)` · `14→15 X4(verde)` · `15→16 X1(rojo, der)` · `16→17 X6(verde, foco [360,600])` · `17→18 X2(rojo)` · `18→19 X3(verde)` · `19→20 X4(dorado)` · `20→fin X6(foco [360,600])`.

### 2.5 Reglas anti-letrero / anti-PowerPoint (adaptadas a este estilo)

1. **Prohibidas las cajas-con-texto como héroe.** Cada héroe es una **escena física de papel con sub-piezas animables** (§3 las nombra). Máximo **2–4 palabras** dentro de cada prop.
2. **`t` está en SEGUNDOS** (`0 → duracion`), no en `0..1`. Ancla las acciones a **palabras exactas** con `S.palabra('texto', n)` / `tiempoPalabra(ANCLAS.beat_NN, …)` y a `tBomba`, no a segundos fijos (las duraciones reales salen del audio).
3. **Cada beat de ciclo lleva su sello** (`PERO` rojo / `ENTONCES` verde, capa `frente`, fs ≈ 40, esquina superior del héroe `x 60–260, y 350–420`) cayendo en la palabra «pero»/«entonces» (±0.1 s) con `sello_goma`.
4. **Puerta de rechazo en `ver_beats.png`** (8 %, 25 %, 50 %, 75 %, 92 %): si 50/75/92 % se ven casi iguales, o el héroe parece un letrero, **RECHAZAR y re-animar** antes de `--visto`.
5. **Variedad:** no más de 2 beats seguidos con la misma estructura de cámara; rota K1–K9.

### 2.6 Utilería a crear (nada más; todo lo demás sale de `@libreria/papel2d`)

- `utileria/colcha.js`: `C`, `CELDAS`, `TRANSICIONES`, `crearColchaFondo`, `estadoColcha`, `crearGrieta`, `crearParche`, `crearCostura`, `crearAguja`, `crearSelloPERO`, `crearSelloENTONCES`, `crearInterrogante`.
- `utileria/ciudadanos.js`: `crearCiudadano`, `crearMultitud`, `crearJefe`, `crearRepresentante`, `crearTu`.
- `utileria/ilustraciones.js`: **20 props héroe**, uno por beat, con tamaño `ancho×alto`: `crearColchaPortada 600×480` · `crearPlazaJefe 560×430` · `crearAsamblea 580×420` · `crearPlazaDesbordada 580×420` · `crearHilosRepresentantes 580×430` · `crearSillaTrono 520×440` · `crearUrnaCalendario 560×430` · `crearManoUnica 540×440` · `crearTresPoderes 580×440` · `crearMayoriaAplasta 580×420` · `crearLibroDerechos 540×440` · `crearPuertaCuerda 580×420` · `crearFilaUrna 580×420` · `crearUrnaTrampa 560×430` · `crearCabinaSecreta 540×440` · `crearMaletinBajoMesa 560×420` · `crearCortinaLuz 580×440` · `crearPantallasFalsas 560×440` · `crearAgujaCiudadana 580×440` · `crearColchaCompleta 620×500`.
- `utileria/definir_bombas.mjs`: genera las bombas desde `guion.json` (si el flujo lo exige, como en otros proyectos).

---

## 3. Dirección de guion, storyboard plano a plano y SFX (Beats 01–20)

> **Cómo leer cada beat.** `tBomba` = instante de la palabra bomba en `ANCLAS` (no es fijo). Las acciones se anclan a **palabras** (`S.palabra('…')`), no a segundos. «Progreso» en los SFX es una **estimación** a partir de la posición de la palabra; tras `anclas:palabras` **recalcula** cada `enProgreso` para que el golpe caiga en `[−0.10 s, +0.03 s]` del evento visual. Los SFX son archivos reales de `libreria/audio/sfx/`.
> **Pausas en `guion.json`:** `pausaPreSeg: 0.08`, `pausaPostSeg: 0.32` en todos los beats (media 0.40 s); en B20 `pausaPostSeg: 0.36`. Confirma contra `pre:vuelo` (media y máximo).
> **Convención de bombas:** problema → `fondo: C.hiloRojo, color: #FFFFFF`; solución → `fondo: C.hiloVerde, color: #FFFFFF`; gancho y cierre → `fondo: C.dorado, color: C.tinta`; B19 → `fondo: C.azulPueblo, color: #FFFFFF`.
> **Plantilla de cada beat de ciclo** (ver `proyectos/democracia_parche_a_parche/ESTILO_COLCHA_DE_PARCHES.md` §2): sello `PERO`/`ENTONCES` en la palabra correspondiente → escena → golpe en `tBomba` (grieta en P / puntada final en S + `flash`) → vida continua.

---

### ACTO 1 — EL PRIMER PROBLEMA (Beats 01–03)

#### Beat 01 — `DEMOCRACIA: PARCHE A PARCHE` (≈ 5.7 s) — **[GANCHO + PORTADA]**
- **Locución (17 palabras):** *«Si hoy puedes votar, es porque alguien arregló un error, pero cada arreglo creó un problema NUEVO.»*
- **Dirección vocal:** tono firme, curioso; ligera subida en *arregló*; giro claro en *pero*; golpe seco en *NUEVO*.
- **Bomba:** `NUEVO` (`fondo: C.dorado, color: C.tinta, fs: 68`), `palabraAcento: "NUEVO"`.
- **Colcha (fondo):** frame 0 = **celdas 1–9 cosidas + 10–12 «?»** (portada). En `tBomba` todo se descose → papel liso.
- **Capas:** `medio`: ciudadanos de papel diminutos (`azulPueblo`) asomando por el borde inferior de la colcha · `heroe`: `crearColchaPortada` en `(360, 600)` 600×480 (colcha en primer plano con aguja dorada flotando) · `frente`: hilos sueltos y polvo de papel `hash01`.
- **Coreografía (3 fases):**
  1. **A (0 → «error»):** frame 0 limpio y legible (titular completo + colcha + aguja que respira). Sin sello. La aguja tira suavemente de un hilo.
  2. **B (`tBomba` −0.15 → +0.9 s, «NUEVO»):** las costuras del parche 1…9 se **descosen en cascada** (`escalonar`, 0.08 s entre parches); los parches vuelan fuera con rotación `hash01`; `flash` + `lineasImpacto`; aparece una **grieta roja diminuta** en la celda 1 (anticipa B02).
  3. **C (hasta el final):** hilos sueltos ondulan (`Math.sin(t·2.5)`), polvo de papel cae; la aguja gira buscando por dónde coser.
- **Cámara:** `zoom: [1.05, 1.00]`, `rot: [0.4, −0.4]`, `punch: [{ t: tBomba, amp: 0.08 }]`, `sacudidas: [[tBomba, 0.14, 9]]`. **Entrada:** `{ tipo: 'X6_INICIAL', foco: [360, 600] }` con `entra: null`.
- **SFX (4):** `pop_titulo` (`enSeg 0.04, −6`) · `click_ui` (`0.30, −10`) · `bomba_riser_hit` (`0.78, −6`) · `rasgado_ticket` (`0.95, −8`).

#### Beat 02 — `UN SOLO JEFE` (≈ 8.2 s) — **[CICLO 1 · PROBLEMA]**
- **Locución (25 palabras):** *«Imagina un pueblo donde un solo JEFE decide todo: quién come, quién trabaja y quién calla. Nadie puede frenarlo, y su palabra es la ley.»*
- **Dirección vocal:** narrador de cuento oscuro, pausado; peso en *JEFE*; acelera levemente en la lista y baja en *calla*.
- **Bomba:** `JEFE` (`fondo: C.hiloRojo, color: #FFF, fs: 72`).
- **Colcha:** celda 1 `activa_grieta` (kraft liso; la grieta se rasga en `tBomba`).
- **Capas:** `medio`: plaza circular de adoquines con 12 ciudadanos de papel en semicírculo · `heroe`: `crearPlazaJefe` `(360, 600)` 560×430 — pedestal con **JEFE** (figura grande, corona dorada, brazo largo señalando) y globo `YO DECIDO` · `frente`: hilo rojo y partículas de papel oscuro.
- **Coreografía:**
  1. **A (0 → «JEFE»):** la plaza se arma; los ciudadanos entran en fila (`escalonar`); el jefe crece 0.6→1.0 en «un solo».
  2. **B (`tBomba`):** la corona se infla, su **sombra cubre a la multitud**, **grieta roja** se rasga en la celda 1 + `flash` + sacudida.
  3. **C («Nadie puede frenarlo» → fin):** un ciudadano intenta levantar la mano y la mano del jefe lo empuja hacia abajo (en `S.palabra('frenarlo')`); en «ley» baja un sello `LEY` sobre la plaza; ciudadanos tiemblan, corona brilla.
- **Cámara:** `zoom: [1.00, 1.05]`, `punch: [{ t: tBomba, amp: 0.08 }]`, `sacudidas: [[tBomba, 0.14, 9]]`.
- **SFX (5):** `pop_titulo` (`enSeg 0.04, −7`) · `bomba_riser_hit` (`0.22, −6`) · `rasgado_ticket` (`0.29, −8`) · `latido_grave` (`0.62, −7`) · `whoosh_entrada` (`0.96, −9, pan 0.35`).

#### Beat 03 — `TODOS A LA PLAZA` (≈ 7.6 s) — **[CICLO 1 · SOLUCIÓN]**
- **Locución (23 palabras):** *«Entonces la gente se cansó y se reunió en la plaza. Cada persona levantaba la mano, y la mayoría decidía: nació la ASAMBLEA.»*
- **Dirección vocal:** alivio contenido; sube la energía en *levantaba la mano*; golpe cálido en *ASAMBLEA*.
- **Bomba:** `ASAMBLEA` (`fondo: C.hiloVerde, color: #FFF, fs: 56`).
- **Colcha:** celda 1 `activa_cosiendo` → `cosida` con parche `p1` (icono: manos alzadas). Insignia `PARCHE 1/9`.
- **Capas:** `medio`: casitas de papel y farolas · `heroe`: `crearAsamblea` `(360, 600)` 580×420 — semicírculo de 9 ciudadanos con manos alzadas; el jefe, **reducido a la mitad**, sentado en un banquito · `frente`: sello `ENTONCES` (verde) + partículas verdes.
- **Coreografía:**
  1. **A (0 → «plaza»):** sello `ENTONCES` en la palabra; los ciudadanos **llegan corriendo** y forman el semicírculo.
  2. **A2 («levantaba la mano»):** las manos suben una a una; la **mayoría (más de la mitad) levanta la mano** y una barra verde de conteo crece más que la roja (sin números).
  3. **B («ASAMBLEA»):** la **aguja cose** el perímetro del parche `p1` sobre la grieta (0.9 s) + `flash` verde + insignia `PARCHE 1/9`.
  4. **C:** manos suben y bajan con oscilación; el jefe mira pequeño; hilos de costura brillan.
- **Cámara:** `zoom: [1.04, 1.00]`, `punch: [{ t: tBomba, amp: 0.07 }]`.
- **SFX (5):** `pop_titulo` (`enSeg 0.04, −7`) · `sello_goma` (`enSeg 0.45, −7`) · `click_ui` (`0.55, −10`) · `bomba_riser_hit` (`0.88, −6`) · `cierre_feliz` (`0.95, −9`).

---

### ACTO 2 — CRECER Y DELEGAR (Beats 04–07)

#### Beat 04 — `LA PLAZA YA NO CABE` (≈ 7.3 s) — **[CICLO 2 · PROBLEMA]**
- **Locución (22 palabras):** *«Pero la ciudad creció y ya no cabía nadie en la plaza. Con tanto trabajo, asistir a cada votación se volvió IMPOSIBLE.»*
- **Dirección vocal:** frustración creciente; ritmo que se acelera y se corta en seco en *IMPOSIBLE*.
- **Bomba:** `IMPOSIBLE` (`fondo: C.hiloRojo, color: #FFF, fs: 52`).
- **Colcha:** celda 2 `activa_grieta` (celda 1 ya cosida `p1`).
- **Capas:** `medio`: casas de papel que **brotan** y suben (la ciudad crece) · `heroe`: `crearPlazaDesbordada` `(360, 600)` 580×420 — plaza redonda donde la multitud (6 → 40 figuras con `escalonar`/`hash01`) se **aprieta y cae por el borde**; alrededor, reloj y herramientas (martillo, canasto) tiran de ciudadanos con hilos · `frente`: sello `PERO` (rojo) + polvo.
- **Coreografía:**
  1. **A («Pero»):** sello `PERO`; la ciudad crece y la multitud aumenta.
  2. **A2 («asistir a cada votación»):** ciudadanos miran el reloj y son **jalados hacia afuera** por los hilos de las herramientas.
  3. **B («IMPOSIBLE»):** **tachón rojo** sobre la plaza + **grieta** en la celda 2 + sacudida.
  4. **C:** figuras siguen cayendo del borde; reloj gira.
- **Cámara:** `zoom: [1.00, 1.05]`, `sacudidas: [[tBomba, 0.14, 9]]`.
- **SFX (5):** `pop_titulo` (`enSeg 0.04, −7`) · `sello_goma` (`enSeg 0.40, −7`) · `tictac_reloj` (`0.55, −10`) · `bomba_riser_hit` (`0.86, −6`) · `rasgado_ticket` (`0.94, −8`).

#### Beat 05 — `ELEGIR A QUIEN DECIDA` (≈ 7.6 s) — **[CICLO 2 · SOLUCIÓN]**
- **Locución (23 palabras):** *«Entonces se inventó algo clave: elegir REPRESENTANTES. Tú votas por alguien de confianza, y esa persona decide por ti en nombre de todos.»*
- **Dirección vocal:** didáctico y claro; golpe en *REPRESENTANTES*; énfasis íntimo en *Tú* y *por ti*.
- **Bomba:** `REPRESENTANTES` (`fondo: C.hiloVerde, color: #FFF, fs: 46`).
- **Colcha:** celda 2 `activa_cosiendo` → `cosida` con parche `p2` (icono: hilos que convergen). Insignia `PARCHE 2/9`.
- **Capas:** `medio`: mesa curva con 4 **representantes** (figuras medianas con pin azul) · `heroe`: `crearHilosRepresentantes` `(360, 600)` 580×430 — 12 ciudadanos abajo, representantes arriba y **hilos azules** (bézier con `dash` animado) que conectan cada ciudadano con su representante · `frente`: sello `ENTONCES`, partículas azules.
- **Coreografía:**
  1. **A («se inventó algo clave»):** los ciudadanos regresan a sus casas (la plaza se vacía) y la mesa de representantes sube desde abajo.
  2. **B («REPRESENTANTES»):** los **hilos se tensan** y brillan; la aguja cose el parche `p2` + `flash` verde + `PARCHE 2/9`.
  3. **C («Tú votas»):** un ciudadano con **borde dorado (el «tú»)** deposita un papelito en una urna chica y su hilo sube hasta un representante; en «decide por ti» el representante levanta la mano y **todos los hilos vibran**.
- **Cámara:** `zoom: [0.99, 1.05]`, `punch: [{ t: tBomba, amp: 0.08 }]`.
- **SFX (6):** `pop_titulo` (`enSeg 0.04, −7`) · `sello_goma` (`enSeg 0.45, −7`) · `bomba_riser_hit` (`0.26, −6`) · `click_ui` (`0.42, −10`) · `click_ui` (`0.54, −10, tonoSt 2`) · `whoosh_corto` (`0.96, −9`).

#### Beat 06 — `EL CARGO SE VOLVIÓ TRONO` (≈ 7.9 s) — **[CICLO 3 · PROBLEMA]**
- **Locución (24 palabras):** *«Pero hubo un detalle: los elegidos se quedaban en el cargo para siempre. Lo que era un servicio se convirtió en un nuevo TRONO.»*
- **Dirección vocal:** irónico, bajando el tono; larga caída en *para siempre*; golpe grave en *TRONO*.
- **Bomba:** `TRONO` (`fondo: C.hiloRojo, color: #FFF, fs: 72`).
- **Colcha:** celda 3 `activa_grieta` (1–2 cosidas).
- **Capas:** `medio`: ciudadanos pequeños abajo mirando hacia arriba · `heroe`: `crearSillaTrono` `(360, 600)` 520×440 — silla sencilla con un **representante sentado**; a la izquierda un **calendario cuyas hojas vuelan** (sin números ni años) · `frente`: sello `PERO`, hojas de papel flotando.
- **Coreografía:**
  1. **A («Pero hubo un detalle»):** sello `PERO`; el representante se acomoda en la silla.
  2. **A2 («para siempre»):** las hojas del calendario vuelan sin parar y **la silla crece en altura**, le brotan brazos dorados y un respaldo con puntas.
  3. **B («TRONO»):** la **corona baja** sobre el representante, la silla es un trono; **grieta** en la celda 3 + `flash` + sacudida.
  4. **C:** ciudadanos se empequeñecen; la corona brilla; hojas siguen cayendo.
- **Cámara:** `zoom: [1.03, 0.99]`, `rot: [−0.3, 0.3]`, `sacudidas: [[tBomba, 0.14, 9]]`.
- **SFX (5):** `pop_titulo` (`enSeg 0.04, −7`) · `sello_goma` (`enSeg 0.40, −7`) · `tictac_reloj` (`0.50, −10`) · `bomba_riser_hit` (`0.86, −6`) · `rasgado_ticket` (`0.95, −8`).

#### Beat 07 — `EL CARGO TIENE FECHA` (≈ 6.7 s) — **[CICLO 3 · SOLUCIÓN]**
- **Locución (20 palabras):** *«Entonces llegaron las ELECCIONES periódicas y los límites de mandato. Si gobiernas mal, el pueblo te puede cambiar sin violencia.»*
- **Dirección vocal:** esperanza práctica; énfasis en *ELECCIONES* y *sin violencia*.
- **Bomba:** `ELECCIONES` (`fondo: C.hiloVerde, color: #FFF, fs: 56`).
- **Colcha:** celda 3 `activa_cosiendo` → `cosida` con parche `p3` (icono: calendario circulado). Insignia `PARCHE 3/9`.
- **Capas:** `medio`: fila de ciudadanos esperando turno · `heroe`: `crearUrnaCalendario` `(360, 600)` 560×430 — **urna transparente** con papeletas cayendo; calendario con **un día circulado con hilo verde** (sin número); reloj de arena `MANDATO` · `frente`: sello `ENTONCES`, confeti de papel verde.
- **Coreografía:**
  1. **A (`ENTONCES` + «ELECCIONES», muy pronto):** la urna baja, el calendario sube y el día se **encierra con hilo verde**; en `tBomba` la aguja cose el parche `p3`.
  2. **A2 («límites de mandato»):** el reloj de arena se vacía; el trono se **desinfla** y vuelve a ser silla.
  3. **C («te puede cambiar sin violencia»):** el representante se levanta, **entrega la corona-testigo** (relevo) a otro y se va caminando tranquilo; check verde. Papeletas y confeti siguen cayendo.
- **Cámara:** `zoom: [1.04, 1.00]`, `punch: [{ t: tBomba, amp: 0.07 }]`.
- **SFX (5):** `pop_titulo` (`enSeg 0.04, −7`) · `sello_goma` (`enSeg 0.45, −7`) · `bomba_riser_hit` (`0.17, −6`) · `cierre_feliz` (`0.72, −9`) · `whoosh_entrada` (`0.96, −9`).

---

### ACTO 3 — SEPARAR EL PODER Y PROTEGER A LAS MINORÍAS (Beats 08–11)

#### Beat 08 — `TODO EL PODER JUNTO` (≈ 8.5 s) — **[CICLO 4 · PROBLEMA]** *(re-gancho 1)*
- **Locución (26 palabras):** *«Pero quien gobernaba también hacía las leyes y juzgaba a sus críticos. Con todo el PODER en una sola mano, el abuso volvía a ser fácil.»*
- **Dirección vocal:** advertencia clara; ritmo de lista en *gobernaba / leyes / juzgaba*; golpe en *PODER*.
- **Bomba:** `PODER` (`fondo: C.hiloRojo, color: #FFF, fs: 72`).
- **Colcha:** celda 4 `activa_grieta` (1–3 cosidas).
- **Capas:** `medio`: columnas de un edificio público de papel · `heroe`: `crearManoUnica` `(360, 600)` 540×440 — **una mano gigante dorada** que sostiene tres objetos: **megáfono/cetro** (gobernar), **libro `LEYES`** (hacer leyes) y **mazo** (juzgar); abajo un crítico diminuto atrapado bajo una campana de papel · `frente`: sello `PERO`, hilo rojo.
- **Coreografía:**
  1. **A («gobernaba» → «leyes» → «juzgaba»):** los tres objetos **aparecen uno por uno** en la mano, anclados a cada palabra; el mazo golpea en «juzgaba».
  2. **A2 («sus críticos»):** la campana de papel cae sobre el crítico.
  3. **B («PODER»):** la mano se **cierra** sobre los tres objetos; **grieta** en la celda 4 + `flash` + sacudida.
  4. **C:** la mano pulsa lentamente, la campana tiembla.
- **Cámara:** `zoom: [1.00, 1.06]`, `sacudidas: [[tBomba, 0.14, 9]]`.
- **SFX (6):** `pop_titulo` (`enSeg 0.04, −7`) · `sello_goma` (`enSeg 0.40, −7`) · `impacto_suave` (`0.46, −7`) · `bomba_riser_hit` (`0.58, −6`) · `rasgado_ticket` (`0.64, −8`) · `whoosh_corto` (`0.96, −9`).

#### Beat 09 — `TRES PODERES, TRES FRENOS` (≈ 8.2 s) — **[CICLO 4 · SOLUCIÓN]**
- **Locución (25 palabras):** *«Entonces se dividió el poder en TRES: uno hace las leyes, otro las ejecuta y otro las juzga. Así cada uno vigila a los demás.»*
- **Dirección vocal:** claro y ordenado; cuenta con la voz *uno… otro… otro*; satisfacción en *vigila*.
- **Bomba:** `TRES` (`fondo: C.hiloVerde, color: #FFF, fs: 76`).
- **Colcha:** celda 4 `activa_cosiendo` → `cosida` con parche `p4` (icono: triángulo). Insignia `PARCHE 4/9`.
- **Capas:** `medio`: edificio público dividido en tres alas · `heroe`: `crearTresPoderes` `(360, 600)` 580×440 — la mano gigante **se rasga en tres** y forma un **triángulo**: **LEYES** (libro), **EJECUTAR** (megáfono) y **JUZGAR** (balanza); **hilos tensos** entre las tres piezas con pequeñas flechas ida y vuelta (frenos y contrapesos) · `frente`: sello `ENTONCES`, partículas lavanda.
- **Coreografía:**
  1. **A («Entonces se dividió»):** la mano gigante se **parte en tres** (rasgado vertical) en la palabra `TRES`; en `tBomba` la aguja cose el parche `p4` + `flash` + `PARCHE 4/9`.
  2. **A2 («uno hace… otro las ejecuta… otro las juzga»):** cada pieza **se activa en su palabra** (libro se abre, megáfono suena, balanza se equilibra).
  3. **C («Así cada uno vigila»):** aparecen **ojos** sobre cada pieza mirando a la siguiente; los hilos vibran y las flechas circulan.
- **Cámara:** `zoom: [1.00, 1.05]`, `punch: [{ t: tBomba, amp: 0.08 }]`.
- **SFX (6):** `pop_titulo` (`enSeg 0.04, −7`) · `sello_goma` (`enSeg 0.45, −7`) · `bomba_riser_hit` (`0.26, −6`) · `rasgado_ticket` (`0.34, −8`) · `click_ui` (`0.62, −10`) · `whoosh_corto` (`0.96, −9`).

#### Beat 10 — `CUANDO GANAR ES ABUSAR` (≈ 8.2 s) — **[CICLO 5 · PROBLEMA]** *(re-gancho 2: giro moral)*
- **Locución (25 palabras):** *«Pero aún quedaba otra falla: si la MAYORÍA decide todo, puede aplastar a quienes piensan distinto. Ganar una votación no debería permitir quitarte tus derechos.»*
- **Dirección vocal:** serio y equilibrado, sin dramatizar; peso en *MAYORÍA*; baja en *quitarte tus derechos*.
- **Bomba:** `MAYORÍA` (`fondo: C.hiloRojo, color: #FFF, fs: 62`).
- **Colcha:** celda 5 `activa_grieta` (1–4 cosidas).
- **Capas:** `medio`: dos grupos de figuras de papel (mayoría `p2` celeste grande / minoría `p6` rosa pequeña, ambos con contorno tinta; **colores no partidistas**) · `heroe`: `crearMayoriaAplasta` `(360, 600)` 580×420 — bloque grande de la mayoría con cartel `GANAMOS`; una **papeleta gigante** cae sobre el grupo pequeño; los accesorios de la minoría (megáfono, libro, escudo) **vuelan hacia la mayoría** · `frente`: sello `PERO`, hilo rojo.
- **Coreografía:**
  1. **A (`PERO` + «MAYORÍA»):** el bloque grande **se infla** en `tBomba`; **grieta** en la celda 5 + `flash`.
  2. **A2 («aplastar a quienes piensan distinto»):** la papeleta gigante **cae** y aplasta con rebote suave (sin violencia gráfica).
  3. **C («quitarte tus derechos»):** los accesorios de la minoría salen volando hacia la mayoría; la minoría queda pequeña y sin voz.
- **Cámara:** `zoom: [1.05, 1.00]`, `sacudidas: [[tBomba, 0.12, 8]]`.
- **SFX (6):** `pop_titulo` (`enSeg 0.04, −7`) · `sello_goma` (`enSeg 0.40, −7`) · `bomba_riser_hit` (`0.30, −6`) · `rasgado_ticket` (`0.33, −8`) · `impacto_suave` (`0.58, −7`) · `whoosh_entrada` (`0.96, −9`).

#### Beat 11 — `DERECHOS QUE NO SE VOTAN` (≈ 9.1 s) — **[CICLO 5 · SOLUCIÓN]**
- **Locución (28 palabras):** *«Entonces se escribió una CONSTITUCIÓN con derechos que ni la mayoría puede borrar: expresarte, pensar distinto, tener un juicio justo. Perder una votación no te deja sin voz.»*
- **Dirección vocal:** tono de garantía, cálido y sólido; énfasis en *ni la mayoría puede borrar*; remate suave en *sin voz*.
- **Bomba:** `CONSTITUCIÓN` (`fondo: C.hiloVerde, color: #FFF, fs: 48`).
- **Colcha:** celda 5 `activa_cosiendo` → `cosida` con parche `p5` (icono: libro). Insignia `PARCHE 5/9`.
- **Capas:** `medio`: valla de hilo grueso **cosida** alrededor del grupo pequeño · `heroe`: `crearLibroDerechos` `(360, 600)` 540×440 — **libro grande** con cinta que se abre y suelta **tres escudos** (`EXPRESARTE` megáfono · `PENSAR` cabeza · `JUICIO` balanza); la mayoría empuja la valla y **rebota** · `frente`: sello `ENTONCES`, destellos limón.
- **Coreografía:**
  1. **A (`ENTONCES` + «CONSTITUCIÓN», temprano):** el libro desciende y se abre; en `tBomba` la aguja cose el parche `p5` + `flash` + `PARCHE 5/9`.
  2. **A2 («expresarte, pensar distinto, tener un juicio justo»):** **un escudo por palabra** vuela a la minoría.
  3. **C («Perder una votación no te deja sin voz»):** la mayoría empuja la valla de hilo y **rebota**; la minoría levanta el megáfono (burbuja `VOZ`).
- **Cámara:** `zoom: [1.03, 0.99]`, `punch: [{ t: tBomba, amp: 0.08 }]`.
- **SFX (6):** `pop_titulo` (`enSeg 0.04, −7`) · `sello_goma` (`enSeg 0.45, −7`) · `bomba_riser_hit` (`0.16, −6`) · `click_ui` (`0.30, −10`) · `impacto_suave` (`0.74, −7`) · `whoosh_corto` (`0.96, −9`).

---

### ACTO 4 — QUIÉN PUEDE VOTAR Y QUE EL VOTO SEA LIMPIO (Beats 12–15)

#### Beat 12 — `VOTAN SOLO ALGUNOS` (≈ 6.3 s) — **[CICLO 6 · PROBLEMA]** *(re-gancho 3)*
- **Locución (19 palabras):** *«Pero esas reglas no valían para todos. Votaban solo unos pocos, mientras mujeres, pobres y grupos enteros quedaban EXCLUIDOS.»*
- **Dirección vocal:** pausa breve tras *todos*; tono grave y honesto, sin dramatismo; golpe contenido en *EXCLUIDOS*.
- **Bomba:** `EXCLUIDOS` (`fondo: C.hiloRojo, color: #FFF, fs: 56`).
- **Colcha:** celda 6 `activa_grieta` (1–5 cosidas).
- **Capas:** `medio`: la plaza de fondo y la urna al fondo · `heroe`: `crearPuertaCuerda` `(360, 600)` 580×420 — **portón con cuerda tensa** frente a la urna; una fila corta de figuras entra; detrás, una **multitud variada** (por accesorio: delantal, casco, pañoleta, bastón; **nunca por rasgos étnicos**) queda fuera; cartel `SOLO ALGUNOS` · `frente`: sello `PERO`, hilo rojo.
- **Coreografía:**
  1. **A («esas reglas no valían para todos»):** una **cuerda cruza** el portón frente a la multitud.
  2. **A2 («solo unos pocos»):** 3–4 figuras pasan por debajo de la cuerda hacia la urna; el resto empuja y rebota.
  3. **B («EXCLUIDOS»):** **X roja** sobre el grupo de afuera + **grieta** en la celda 6 + `flash` + sacudida.
  4. **C:** la multitud de afuera sigue empujando; la cuerda vibra.
- **Cámara:** `zoom: [1.00, 1.05]`, `sacudidas: [[tBomba, 0.12, 8]]`.
- **SFX (6):** `pop_titulo` (`enSeg 0.04, −7`) · `sello_goma` (`enSeg 0.40, −7`) · `alerta_ping` (`0.30, −9`) · `clank_metal` (`0.52, −8`) · `bomba_riser_hit` (`0.86, −6`) · `rasgado_ticket` (`0.95, −8`).

#### Beat 13 — `UNA PERSONA, UN VOTO` (≈ 7.6 s) — **[CICLO 6 · SOLUCIÓN]** *(inicio del clímax SFX)*
- **Locución (23 palabras):** *«Entonces, tras largas luchas, el voto se amplió: una persona, UN VOTO. Ricos o pobres, hombres o mujeres, todos pasaron a contar igual.»*
- **Dirección vocal:** esperanza serena; ritmo parejo en *una persona, UN VOTO*; énfasis en *contar igual*.
- **Bomba:** `UN VOTO` (`fondo: C.hiloVerde, color: #FFF, fs: 66`).
- **Colcha:** celda 6 `activa_cosiendo` → `cosida` con parche `p6` (icono: signo igual). Insignia `PARCHE 6/9`.
- **Capas:** `medio`: fila de figuras de todas las alturas y accesorios · `heroe`: `crearFilaUrna` `(360, 600)` 580×420 — la **cuerda se desata y cae**; todos avanzan hacia la urna, cada uno deposita **una papeleta idéntica**; una **torre de bloques iguales** y una balanza nivelada con `=` · `frente`: sello `ENTONCES`, confeti de papel.
- **Coreografía:**
  1. **A («tras largas luchas»):** la cuerda **cae**; la fila avanza.
  2. **B («UN VOTO», ≈ mitad del beat):** cada figura deja **una papeleta idéntica**; aguja cose el parche `p6` + `flash` + `PARCHE 6/9`.
  3. **C («Ricos o pobres, hombres o mujeres»):** las figuras de distinta altura **igualan su escala** a 1.0 y brillan igual; la balanza queda nivelada.
- **Cámara:** `zoom: [1.00, 1.04]`, `punch: [{ t: tBomba, amp: 0.08 }]`.
- **SFX (7):** `pop_titulo` (`enSeg 0.04, −7`) · `sello_goma` (`enSeg 0.45, −7`) · `clank_metal` (`0.22, −8`) · `click_ui` (`0.36, −10`) · `bomba_riser_hit` (`0.46, −6`) · `cierre_feliz` (`0.78, −9`) · `whoosh_entrada` (`0.96, −9`).

#### Beat 14 — `VOTO CON TRAMPA` (≈ 7.6 s) — **[CICLO 7 · PROBLEMA]**
- **Locución (23 palabras):** *«Pero votar no bastaba si había TRAMPA. Se compraban votos, se presionaba a los votantes y los resultados podían cambiar en la oscuridad.»*
- **Dirección vocal:** tensión baja y sostenida; acento en *TRAMPA*; baja la voz en *oscuridad*.
- **Bomba:** `TRAMPA` (`fondo: C.hiloRojo, color: #FFF, fs: 68`).
- **Colcha:** celda 7 `activa_grieta` (1–6 cosidas).
- **Capas:** `medio`: mesa de conteo con papeletas; viñeta suave (brillo medio sigue `> 0.55`) · `heroe`: `crearUrnaTrampa` `(360, 600)` 560×430 — **urna de cartón**; una mano desliza **sobres con billetes**; una figura grande mira por encima del hombro de un votante y le señala (presión); en la mesa una **sombra** cambia papeletas · `frente`: sello `PERO`, hilo rojo.
- **Coreografía:**
  1. **A («Pero votar no bastaba»):** votante frente a la urna; en `tBomba` («TRAMPA») la **urna se agrieta**; **grieta** en celda 7 + `flash` + sacudida.
  2. **A2 («se compraban votos»):** la mano desliza los sobres con billetes.
  3. **A3 («se presionaba»):** la figura grande se inclina sobre el votante.
  4. **C («cambiar en la oscuridad»):** una sombra intercambia papeletas en la mesa de conteo; la viñeta se cierra levemente.
- **Cámara:** `zoom: [1.04, 0.99]`, `sacudidas: [[tBomba, 0.12, 8]]`.
- **SFX (7):** `pop_titulo` (`enSeg 0.04, −7`) · `sello_goma` (`enSeg 0.40, −7`) · `moneda_cae` (`0.16, −8`) · `bomba_riser_hit` (`0.26, −6`) · `rasgado_ticket` (`0.30, −8`) · `glitch_error` (`0.64, −8`) · `whoosh_corto` (`0.96, −9`).

#### Beat 15 — `TU VOTO ES SECRETO` (≈ 7.9 s) — **[CICLO 7 · SOLUCIÓN]**
- **Locución (24 palabras):** *«Entonces llegaron el voto SECRETO, las urnas vigiladas y un árbitro electoral independiente. Nadie sabe lo que votaste y el conteo se puede observar.»*
- **Dirección vocal:** tono de seguridad; baja a un susurro cómplice en *SECRETO*; firme en *independiente*.
- **Bomba:** `SECRETO` (`fondo: C.hiloVerde, color: #FFF, fs: 62`).
- **Colcha:** celda 7 `activa_cosiendo` → `cosida` con parche `p7` (icono: candado/ojo). Insignia `PARCHE 7/9`.
- **Capas:** `medio`: mesa de conteo bien iluminada · `heroe`: `crearCabinaSecreta` `(360, 600)` 540×440 — **cabina con cortina** (se ve solo el calzado del votante), **urna transparente** vigilada por 2 observadores con lupa y un **árbitro gris plata** (neutral, sin colores partidistas) con silbato · `frente`: sello `ENTONCES`, destellos turquesa.
- **Coreografía:**
  1. **A (`ENTONCES` + «SECRETO», temprano):** la **cortina se cierra** y el figurón que presionaba (de B14) queda afuera con una X; en `tBomba` la aguja cose el parche `p7` + `flash` + `PARCHE 7/9`.
  2. **A2 («urnas vigiladas… árbitro»):** observadores acercan la lupa; el árbitro **levanta el silbato** en «independiente».
  3. **C («el conteo se puede observar»):** las papeletas salen una a una a la mesa y las lupas las siguen; la luz de la mesa se enciende.
- **Cámara:** `zoom: [1.00, 1.05]`, `punch: [{ t: tBomba, amp: 0.08 }]`.
- **SFX (7):** `pop_titulo` (`enSeg 0.04, −7`) · `sello_goma` (`enSeg 0.45, −7`) · `bomba_riser_hit` (`0.19, −6`) · `barrido_papel` (`0.28, −9`) · `vapor_silbido` (`0.56, −8`) · `sello_llenado` (`0.82, −7`) · `whoosh_entrada` (`0.96, −9`).

---

### ACTO 5 — VIGILAR AL PODER Y LLEGAR AL PRESENTE (Beats 16–19)

#### Beat 16 — `EL PODER SE ESCONDE` (≈ 7.6 s) — **[CICLO 8 · PROBLEMA]** *(clímax SFX)*
- **Locución (23 palabras):** *«Pero el poder también aprendió a esconderse: dinero que compra favores, contratos secretos y funcionarios que nadie vigila. La CORRUPCIÓN devora la confianza.»*
- **Dirección vocal:** enumeración seca y creciente; golpe grave en *CORRUPCIÓN*; cae en *confianza*.
- **Bomba:** `CORRUPCIÓN` (`fondo: C.hiloRojo, color: #FFF, fs: 52`).
- **Colcha:** celda 8 `activa_grieta` (1–7 cosidas).
- **Capas:** `medio`: **cortina pesada** al fondo ocultando una sala · `heroe`: `crearMaletinBajoMesa` `(360, 600)` 560×420 — mesa de oficina con un funcionario; **por debajo** un sobre/maletín pasa de mano en mano; **documentos con sello `SECRETO`** apilados; ojos del funcionario cerrados; a la izquierda un **medidor de confianza** (corazón-termómetro) que baja · `frente`: sello `PERO`, hilo rojo oscuro.
- **Coreografía:**
  1. **A («esconderse»):** la cortina se cierra y la sala se oculta.
  2. **A2 («dinero que compra favores» → «contratos secretos» → «funcionarios que nadie vigila»):** el sobre **circula bajo la mesa**; los documentos se **sellan**; los ojos se cierran.
  3. **B («CORRUPCIÓN», tarde):** el **medidor de confianza llega a cero**; la **grieta** se extiende en la celda 8 + `flash` + sacudida.
  4. **C:** hilos de confianza se deshilachan y caen.
- **Cámara:** `zoom: [1.03, 0.99]`, `sacudidas: [[tBomba, 0.14, 9]]`.
- **SFX (7):** `pop_titulo` (`enSeg 0.04, −7`) · `sello_goma` (`enSeg 0.40, −7`) · `moneda_cae` (`0.22, −8`) · `pagina_voltea` (`0.44, −9`) · `latido_grave` (`0.64, −7`) · `bomba_riser_hit` (`0.80, −6`) · `rasgado_ticket` (`0.95, −8`).

#### Beat 17 — `LUZ SOBRE EL PODER` (≈ 7.3 s) — **[CICLO 8 · SOLUCIÓN]** *(pico de SFX)*
- **Locución (22 palabras):** *«Entonces nacieron la prensa libre, los organismos de control y la TRANSPARENCIA. Lo que se hace a la luz, se puede cuestionar.»*
- **Dirección vocal:** apertura y claridad; sube en *TRANSPARENCIA*; cierre firme en *cuestionar*.
- **Bomba:** `TRANSPARENCIA` (`fondo: C.hiloVerde, color: #FFF, fs: 46`).
- **Colcha:** celda 8 `activa_cosiendo` → `cosida` con parche `p8` (icono: lupa). Insignia `PARCHE 8/9`.
- **Capas:** `medio`: la sala del B16 sin cortina · `heroe`: `crearCortinaLuz` `(360, 600)` 580×440 — la **cortina se abre** revelando el sobre iluminado por un **foco cónico**; alrededor: **periódico** (`NOTICIA`), **lupa de control** y **libro abierto** de cuentas; el medidor de confianza **vuelve a llenarse** · `frente`: sello `ENTONCES`, partículas de luz.
- **Coreografía:**
  1. **A (`ENTONCES` + «prensa libre»):** la cortina **se abre**; aparece el periódico.
  2. **A2 («organismos de control»):** lupa y libro de cuentas se acercan al sobre.
  3. **B («TRANSPARENCIA»):** el foco ilumina la sala; la aguja cose el parche `p8` + `flash` + `PARCHE 8/9`; el medidor sube.
  4. **C («a la luz, se puede cuestionar»):** burbujas de ciudadanos con `¿?` suben hacia el foco; el sobre queda a la vista.
- **Cámara:** `zoom: [0.99, 1.05]`, `punch: [{ t: tBomba, amp: 0.08 }]`.
- **SFX (8):** `pop_titulo` (`enSeg 0.04, −7`) · `sello_goma` (`enSeg 0.45, −7`) · `barrido_papel` (`0.22, −9`) · `pagina_voltea` (`0.34, −9`) · `bomba_riser_hit` (`0.50, −6`) · `anillo_tintineo` (`0.58, −8`) · `cierre_feliz` (`0.84, −9`) · `whoosh_corto` (`0.96, −9`).

#### Beat 18 — `LA CONFIANZA SE ROMPE` (≈ 8.5 s) — **[CICLO 9 · PROBLEMA · ACTUALIDAD]**
- **Locución (26 palabras):** *«Pero hoy el desafío es otro: noticias falsas, DESCONFIANZA y gente que ya no vota porque cree que nada cambia. Una democracia sin ciudadanos se vacía.»*
- **Dirección vocal:** presente, cercano, sin dramatismo; baja la voz en *DESCONFIANZA*; pausa mínima antes de *Una democracia*; cierre casi susurrado en *se vacía*.
- **Bomba:** `DESCONFIANZA` (`fondo: C.hiloRojo, color: #FFF, fs: 48`).
- **Colcha:** celda 9 `activa_grieta` (1–8 cosidas). Un instante (`desaturarCanvas` leve) las celdas 1–8 **se apagan** y vuelven.
- **Capas:** `medio`: plaza en tonos más fríos · `heroe`: `crearPantallasFalsas` `(360, 600)` 560×440 — ciudadanos mirando **teléfonos** (siluetas) con **burbujas de mensajes** marcadas `FALSO`; una **urna con telarañas**; los **hilos de B05 entre ciudadanos y representantes** se cortan con **tijeras** · `frente`: sello `PERO`, hilo rojo.
- **Coreografía:**
  1. **A («noticias falsas»):** burbujas `FALSO` brotan de los teléfonos y vuelan.
  2. **B («DESCONFIANZA»):** los ciudadanos **se dan la espalda**; las **tijeras cortan** los hilos; **grieta** en la celda 9 + `flash` + sacudida.
  3. **C («ya no vota… nada cambia»):** la urna cubre de telarañas; la barra de participación baja.
  4. **C2 («Una democracia sin ciudadanos se vacía»):** **la plaza se vacía** figura a figura hasta quedar solo la silueta de la plaza (silencio visual; sin SFX en los últimos 1.2 s salvo el corte).
- **Cámara:** `zoom: [1.00, 1.06]`, `sacudidas: [[tBomba, 0.14, 9]]`.
- **SFX (7):** `pop_titulo` (`enSeg 0.04, −7`) · `sello_goma` (`enSeg 0.40, −7`) · `glitch_error` (`0.26, −8`) · `bomba_riser_hit` (`0.32, −6`) · `rasgado_ticket` (`0.36, −8`) · `latido_grave` (`0.80, −7`) · `whoosh_entrada` (`0.96, −9`).

#### Beat 19 — `EL PARCHE FINAL ERES TÚ` (≈ 7.6 s) — **[CICLO 9 · SOLUCIÓN]** *(aterrizaje)*
- **Locución (23 palabras):** *«Entonces el último ingrediente no es una ley: eres tú. Informarte, votar, vigilar y exigir cuentas es lo que mantiene viva la PARTICIPACIÓN.»*
- **Dirección vocal:** cálido, directo a cámara; pausa breve antes de *eres tú*; ritmo parejo en la lista; cierre firme en *PARTICIPACIÓN*.
- **Bomba:** `PARTICIPACIÓN` (`fondo: C.azulPueblo, color: #FFF, fs: 46`).
- **Colcha:** celda 9 `activa_cosiendo` → `cosida` con parche `p9` (icono: aguja con hilo). Insignia `PARCHE 9/9`.
- **Capas:** `medio`: plaza que vuelve a llenarse de figuras · `heroe`: `crearAgujaCiudadana` `(360, 600)` 580×440 — **el «tú»** (silueta `azulPueblo` con borde dorado) sostiene una **aguja gigante**; alrededor **cuatro iconos**: lupa/libro (`INFORMARTE`), urna (`VOTAR`), ojo (`VIGILAR`), megáfono (`EXIGIR`) · `frente`: sello `ENTONCES`, destellos azules.
- **Coreografía:**
  1. **A (`ENTONCES` + «eres tú»):** foco de luz sobre el «tú» (círculo dorado).
  2. **A2 («Informarte, votar, vigilar y exigir»):** los **cuatro iconos se encienden uno por palabra** y lanzan un hilo a la aguja.
  3. **B («PARTICIPACIÓN»):** el «tú» **cose la grieta de la celda 9** con los cuatro hilos + `flash` + `PARCHE 9/9`.
  4. **C:** los hilos cortados de B18 **se reconectan** y los ciudadanos **se giran y se ven de nuevo**; la plaza se llena.
- **Cámara:** `zoom: [1.04, 1.00]`, `punch: [{ t: tBomba, amp: 0.08 }]`.
- **SFX (5):** `pop_titulo` (`enSeg 0.04, −7`) · `sello_goma` (`enSeg 0.45, −7`) · `anillo_tintineo` (`0.50, −8, tonoSt 2`) · `bomba_riser_hit` (`0.88, −6`) · `cierre_feliz` (`0.96, −9`).

---

### ACTO 6 — LA COLCHA COMPLETA Y LA PREGUNTA ABIERTA (Beat 20)

#### Beat 20 — `¿QUÉ PARCHE FALTA?` (≈ 8.8 s) — **[CIERRE RITUAL + TARJETA GUARDABLE + LOOP]**
- **Locución (27 palabras):** *«Todo derecho que tienes fue un parche a un problema anterior. Por eso ya puedes ver la democracia como una OBRA inacabada. Dime: ¿qué arreglo falta hoy?»*
- **Dirección vocal:** cierre cálido y pausado; sonrisa en la voz; *ya puedes* natural (cumple `cierre_ritual`); pregunta final abierta y sincera.
- **Bomba:** `OBRA` (`fondo: C.dorado, color: C.tinta, fs: 72`).
- **Colcha:** 1–9 `cosida`; **10–12 `interrogante`**.
- **Capas:** `medio`: ciudadanos de papel alrededor de la colcha · `heroe`: `crearColchaCompleta` `(360, 600)` 620×500 — la **colcha completa 3×4** con los 9 parches **rotulados** (fs ≥ 22 px, validar con `ajustarTextoZona`) y 3 celdas «?» · `frente`: aguja dorada flotando, destellos.
- **Coreografía:**
  1. **A («Todo derecho…»):** **pull-back** (`pullBack: true`): la cámara se aleja y revela la colcha completa; los parches se **iluminan en orden** (1→9).
  2. **A2 (≥ 3.2 s quieto, «ya puedes ver…»):** **tarjeta guardable** estable (las puntadas siguen vivas; cero congelamiento).
  3. **B («OBRA», ≈ 75 % del beat):** las **3 celdas «?» brillan** y la aguja dorada se posa sobre la primera.
  4. **C («Dime: ¿qué arreglo falta hoy?»):** las «?» **laten al ritmo de la voz**. **Últimos 0.6 s:** corte seco a la **composición exacta del frame 0** (loop perfecto con la colcha del B01).
- **Cámara:** `pullBack: true`, `zoom: [1.00, 1.03]`, `punch: [{ t: tBomba, amp: 0.06 }]`. **Salida:** `X6` con foco `[360, 600]`.
- **SFX (4):** `pop_titulo` (`enSeg 0.10, −7`) · `bomba_riser_hit` (`0.72, −8`) · `cierre_feliz` (`0.82, −9`) · `pagina_voltea` (`0.97, −10`).

---

### 3.1 Conteo y curva de SFX (verifica con `auditoria_qa`)

| Tramo | Beats | SFX | Intención |
|---|---|---:|---|
| Inicio (0–15 %) | B01–B02 | 9 | Entrada limpia, el motor PERO→ENTONCES se instala |
| Desarrollo | B03–B12 | 55 | Ritmo constante de ciclos |
| **Clímax (60–90 %)** | **B13–B18** | **44** | **Máxima densidad: el problema llega al presente** |
| Aterrizaje (90–100 %) | B19–B20 | 9 | Calma y cierre |
| **Total** | 20 | **117** | ≈ 46 SFX/min · ≈ 5.85/beat (rango del motor en `auditoria_qa`) |

> Si `formula_curva_sfx_crescendo` falla (ratio clímax/inicio ≥ 1.2 y aterrizaje ≤ 85 % del clímax), añade/quita **1–2 SFX** en B13–B18 o B19–B20; **no** reescribas el guion.

---

## 4. Ingeniería de audio completa

> **Principio:** la voz manda; la música sostiene el pulso; los SFX **marcan el motor narrativo** (grieta, sello, puntada). Todos los números salen de `reglas/limites_duros.json` (los valores de abajo están **dentro** de sus rangos).

### 4.1 Voz (predeterminada del repo)

| Parámetro | Valor | Nota |
|---|---|---|
| Perfil | `narrador_principal` (`libreria/audio/voces/narrador_principal.wav` + `.json`) | Voz predeterminada. **No cambiar** ni crear voces nuevas. Síntesis Qwen3-TTS. |
| `velocidadVoz` | **1.10** (rango `0.98–1.12`) | `atempo` sobre la voz ya sintetizada: **no re-sintetiza** y **no invalida** la caché TTS. |
| Ritmo esperado | **≈ 182–190 WPM** (palabras ÷ duración total **con pausas**) | Debe caer en `voz.wpmMin..wpmMax` (175–208). |
| Pausas | `pausaPreSeg 0.08` + `pausaPostSeg 0.32` (media 0.40 s); B20 `pausaPostSeg 0.36` | Confirmar media y máximo contra `pre:vuelo`. **No** poner `duracionMinSeg` en el guion (genera silencios muertos). |

- **Si `ritmo_wpm` < mínimo:** sube `velocidadVoz` a **1.12** (sin re-sintetizar) y re-corre `anclas` + QA; luego, si hace falta, baja `pausaPostSeg` a 0.28. **Recortar palabras BAJA el WPM, no lo sube.** Si `ritmo_wpm` > máximo: baja `velocidadVoz` a 1.06–1.08.
- **Dirección de lectura (para el TTS):** las palabras en MAYÚSCULAS son las bombas (énfasis, no gritos). Mantén comas y dos puntos del §3 (marcan respiración). *«Pero…»* y *«Entonces…»* abren frase con coma o pausa mínima: son el **ritmo del video**.
- **Pronunciación a escuchar:** `CONSTITUCIÓN`, `REPRESENTANTES`, `TRANSPARENCIA`, `PARTICIPACIÓN`, `CORRUPCIÓN`. Si el TTS tropieza en un beat, cambia **solo esa palabra** (se re-sintetiza solo ese beat) y revalida; no reescribas el guion.
- **Verificación:** con `ffprobe`, `cache_audio/beat_01.wav` debe ser la voz base (`archivoVozBase`, sin doble `atempo`); el derivado `__v*.wav` es el que se mezcla.

### 4.2 Música de fondo a −10 dB

| Parámetro | Valor | Rango en `limites_duros.json` |
|---|---|---|
| Pista | `fondo_adictivo_v1` (`libreria/audio/musica/fondo_adictivo_v1.wav`, `pistaRecomendada` del repo) · `loop: true` | `pistasPermitidas` |
| **`volumenDb`** | **`−10`** (requisito del proyecto) | `−18…−10`: **−10 es el tope permitido** |
| Ducking | `threshold 0.03` · `ratio 5.5` · `attack 12 ms` · `release 240 ms` | `0.02–0.05` · `3.8–6.0` · `5–25` · `150–320` |
| Fades | `fadeInSeg 0.3` · `fadeOutSeg 0.6` | `0.1–0.5` · `0.25–0.75` |

- **Pista:** se asume la pista estándar del repo. Si prefieres otra, debe estar en `musica.pistasPermitidas`/`archivosPermitidos` (y en `libreria/audio/catalogo.json`) antes de usarla. **Prohibido** crear scripts generadores de música dentro del proyecto.
- **Por qué el ducking es más firme que en proyectos previos:** a −10 dB la música queda ~2 dB más alta que en los videos anteriores (−12 dB); el **ducking de 5.5:1** protege la inteligibilidad de la voz y la regla `relacionVozMusicaMinDb` (≥ 6 dB).
- **Si `auditar:audio` marca la relación voz/música baja, NO bajes el `−10`.** Ajusta en este orden: (1) `ratio` hacia 6.0; (2) `threshold` hacia 0.02; (3) `release` hacia 280 ms; (4) baja 1 dB los SFX de los beats densos (B13–B18). Si aun así falla, repórtalo.

### 4.3 SFX: la firma sonora del estilo

| Evento visual | SFX (de `libreria/audio/sfx/`) | Dónde |
|---|---|---|
| Titular asentado | `pop_titulo` (`−6/−7 dB`) | `enSeg 0.04` en todos los beats |
| Sello **PERO** / **ENTONCES** | `sello_goma` (`−7 dB`) | Con la palabra «pero»/«entonces» (≈ `enSeg 0.40–0.45`), B03–B19 |
| **Grieta** (problema) | `rasgado_ticket` (`−8 dB`) | En `tBomba` de los beats P |
| **Parche cosido** (solución) | `click_ui` (`−10 dB`), `anillo_tintineo`, `cierre_feliz` (`−9 dB`) | Puntadas en la aguja; remate al cerrar el parche |
| Palabra bomba | `bomba_riser_hit` (`−6 dB`) | Riser que **termina** en `tBomba` |
| Poder abusivo / vacío | `latido_grave`, `impacto_suave` | B02, B16, B18, B08, B10 |
| Fallo moderno | `glitch_error` | B14, B18 |
| Corte entre beats | `whoosh_corto`/`whoosh_entrada`/`barrido_papel`/`pagina_voltea`/`rasgado_ticket` (`−9 dB`, `pan ±0.35` alternado) | Último SFX del beat, `enProgreso ≥ 0.94` (100 % de cortes con SFX) |

- Sincronía: golpe visual dentro de **[−0.10 s, +0.03 s]** del SFX. Recalcula `enProgreso` con `ANCLAS` tras `anclas:palabras`.
- **Aire:** nunca más de 2 SFX en 0.3 s; en los últimos 1.2 s de B18 no hay SFX (solo el corte): el **silencio** vende «la plaza vacía».
- Conteo total ≈ **117 SFX** (§3.1): inicio 9 → clímax B13–B18 (43) → aterrizaje B19–B20 (9).

### 4.4 Mezcla y masterización (`mezcla_pro.mjs`)

- Buses: **voz** (centro) · **música** (sidechain con ducking) · **SFX** (estéreo, reverb corta) → limitador maestro.
- Objetivos (`audioObjetivo` del JSON): **`−14 LUFS`** objetivo de `mezcla:pro` (rango QA `−16.5…−12.5`) · **True Peak ≤ −1.5 dBTP** (límite `−1.0`) · **voz/música ≥ 6 dB** · solapamiento de subtítulos ≤ 0.015 s · caja de subtítulos 620 px · gap ≥ 18 px.
- Ejecución: `npm run auditar:audio -- --proyecto=democracia_parche_a_parche` → `npm run mezcla:pro -- --proyecto=democracia_parche_a_parche --publicar`.

### 4.5 Escucha humana obligatoria (checklist)

- [ ] Pronunciación y naturalidad del TTS en las 5 palabras largas (§4.1).
- [ ] Se entiende **cada** *«Pero…»/«Entonces…»* (ni la música ni el sello lo tapan).
- [ ] La música a −10 se siente presente pero **no compite** con la voz (probar a 30 % de volumen y en parlante de teléfono).
- [ ] Los SFX de grieta/parche caen con la imagen (±0.1 s) y no cansan en B13–B18.
- [ ] El silencio final de B18 funciona y el cierre de B20 se siente como loop.
- [ ] Subtítulos karaoke legibles sobre la colcha.

### 4.6 Plantilla de `guion.json` (transcribir los 20 beats desde §3, sin cambiar el texto)

```json
{
  "proyecto": "democracia_parche_a_parche",
  "idioma": "es",
  "formato": { "ancho": 720, "alto": 1280, "fps": 30 },
  "voz": { "perfil": "narrador_principal", "idioma": "es", "velocidadVoz": 1.10 },
  "musica": {
    "pista": "fondo_adictivo_v1",
    "loop": true,
    "volumenDb": -10,
    "ducking": { "threshold": 0.03, "ratio": 5.5, "attack": 12, "release": 240 },
    "fadeInSeg": 0.3,
    "fadeOutSeg": 0.6
  },
  "sfx": [],
  "beats": [
    {
      "id": "beat_01",
      "titularSugerido": "DEMOCRACIA: PARCHE A PARCHE",
      "palabraAcento": "NUEVO",
      "texto": "Si hoy puedes votar, es porque alguien arregló un error, pero cada arreglo creó un problema NUEVO.",
      "pausaPreSeg": 0.08,
      "pausaPostSeg": 0.32,
      "bomba": { "texto": "NUEVO", "fondo": "#F2B632", "color": "#1C1B25", "fs": 68 },
      "sfx": [
        { "nombre": "pop_titulo", "enSeg": 0.04, "volumenDb": -6 },
        { "nombre": "click_ui", "enProgreso": 0.30, "volumenDb": -10 },
        { "nombre": "bomba_riser_hit", "enProgreso": 0.78, "volumenDb": -6 },
        { "nombre": "rasgado_ticket", "enProgreso": 0.95, "volumenDb": -8 }
      ]
    },
    {
      "id": "beat_02",
      "titularSugerido": "UN SOLO JEFE",
      "palabraAcento": "JEFE",
      "texto": "Imagina un pueblo donde un solo JEFE decide todo: quién come, quién trabaja y quién calla. Nadie puede frenarlo, y su palabra es la ley.",
      "pausaPreSeg": 0.08,
      "pausaPostSeg": 0.32,
      "bomba": { "texto": "JEFE", "fondo": "#D63B2F", "color": "#FFFFFF", "fs": 72 },
      "sfx": [
        { "nombre": "pop_titulo", "enSeg": 0.04, "volumenDb": -7 },
        { "nombre": "bomba_riser_hit", "enProgreso": 0.22, "volumenDb": -6 },
        { "nombre": "rasgado_ticket", "enProgreso": 0.29, "volumenDb": -8 },
        { "nombre": "latido_grave", "enProgreso": 0.62, "volumenDb": -7 },
        { "nombre": "whoosh_entrada", "enProgreso": 0.96, "volumenDb": -9, "pan": 0.35 }
      ]
    }
  ]
}
```

*(Los beats 03–20 siguen exactamente el mismo esquema con `texto`, `titularSugerido`, `palabraAcento`, `bomba` (§3 y convención de colores) y `sfx` de cada ficha de beat.)*

---

## 5. Plan de ejecución en 2 compuertas (cero desperdicio de tokens)

### FASE 1 / COMPUERTA 1 — Guion, audio y QA sin navegador (0 tokens visuales)

**Regla dura:** ningún archivo visual (`index.html`, `proyecto.js`, `utileria/colcha.js`, `utileria/ciudadanos.js`, `utileria/ilustraciones.js`, `beats/*.js`) hasta que `--solo-guion-audio` quede **100 % en verde**. La única pieza de `utileria/` permitida en esta fase es `definir_bombas.mjs` (no es visual), **solo si** el flujo la exige.

1. **1A — Pre-vuelo y guion:**
   ```bash
   npm run pre:vuelo
   ```
   - `proyectos/democracia_parche_a_parche/proyecto.json` **ya existe**: verifica que `audio.volumenDb` es `-10`. Crea `guion.json` con los **20 beats literales del §3** y la plantilla del §4.6 (música `fondo_adictivo_v1`, **sin** crear scripts generadores de música).
2. **1B — Voz, alineación y validación de Compuerta 1:**
   ```bash
   npm run pre:vuelo -- --proyecto=democracia_parche_a_parche && npm run audio -- --proyecto=democracia_parche_a_parche && npm run anclas:palabras -- --proyecto=democracia_parche_a_parche && node scripts/auditoria_qa.mjs --proyecto=democracia_parche_a_parche --solo-guion-audio
   ```
   - Verifica `salida/democracia_parche_a_parche/qa_guion_audio.json` → `resumen.estado_general === "aprobado"` (cero `reglas_fallo` y cero `reglas_alerta`).
   - Tras `anclas`, **recalcula `enProgreso`** de `bomba_riser_hit` y de los SFX de evento para que caigan en la ventana de sincronía y, si cambias el guion, repite solo lo necesario.
3. **1C — Medición real:** `npm run tokens:runs`.

**Si falla una regla (corrige y repite; no reescribas el guion entero):**

| Regla | Causa típica | Arreglo mínimo |
|---|---|---|
| `ritmo_wpm` | WPM < 175 por pausas | `velocidadVoz` → 1.12; luego `pausaPostSeg` → 0.28 |
| `duracion_total` | Fuera de 136–177 s | Ajusta `velocidadVoz` o pausas (no palabras) |
| `beat_duracion_extrema` | Beat muy largo (B11, B20) | Baja `pausaPostSeg` de ese beat |
| `pausa_media` / `pausa_maxima` | Suma pre+post fuera de banda | Reajusta pre/post por beat (media 0.37–0.47, máx ≤ 0.62 según `pre:vuelo`) |
| `conectores_giro` | — | Ya hay 19; verifica que se cuentan «Pero»/«Entonces» al inicio de frase |
| `cierre_ritual` | Falta «ya puedes» en B20 | Ya incluido: no lo quites |
| `formula_curva_sfx_crescendo` | Ratio clímax/inicio o aterrizaje | ±1–2 SFX en B13–B18 / B19–B20 |
| `sfx_por_beat` / `cortes_con_sfx` | Techo o suelo | Último SFX de cada beat en `enProgreso ≥ 0.94` |
| `palabras_por_frase` / `formula_cantidad_frases` | Segmentación por `:` | Reparte puntuación sin cambiar el sentido |

**GATE 1 (bloqueante):** `pre:vuelo` verde · 20/20 voces + `anclasPalabras.js` · `qa_guion_audio.json` aprobado · `npm run tokens:runs` ejecutado.

---

### FASE 2 / COMPUERTA 2 — Esqueletos, utilería de la colcha y tandas de 5 beats (misma sesión)

1. **2A — Lectura única, esqueletos y utilería:**
   - Lee **únicamente**: este plan (§0, §2, §3, §5), `proyectos/democracia_parche_a_parche/ESTILO_COLCHA_DE_PARCHES.md`, `reglas/API_LIBRERIA.md`.
   - Genera esqueletos (0 tokens): `npm run esqueleto:beat -- --proyecto=democracia_parche_a_parche --modo=papel2d --todos`
   - Copia como plantilla `index.html` y `proyecto.js` de `proyectos/rentar_vs_comprar_casa/` (cambia id, título, fondo `#F8EFDD` y `urlAudioMezcla`).
   - Crea la utilería del §2.6 (`colcha.js`, `ciudadanos.js`, `ilustraciones.js`) con SVG vectorial (`objeto(padre, html, w, h)`), trazos 5–6 px tinta, bordes dentados con `hash01`, **cero emojis, cero `Math.random`**. Inserta en `proyecto.js` `await precargarFuentes()`.
   - Valida: `npm run pre:vuelo -- --proyecto=democracia_parche_a_parche --solo-sintaxis` y `npm run tokens:runs`.
2. **2B — Integración en 4 tandas de 5 beats (15–40 líneas por beat, cero SVG inline en los beats):**

   | Tanda | Beats | Beats estrella | Comando de cierre (un solo bloque) |
   |---|---|---|---|
   | 1 | 01–05 | B01 (colcha que se descose), B03 (primer parche) | `npm run pre:vuelo -- --proyecto=democracia_parche_a_parche && npm run ver:beats -- --proyecto=democracia_parche_a_parche --beats=1..5 && node scripts/estado_plan.mjs --proyecto=democracia_parche_a_parche --visto=1-5` |
   | 2 | 06–10 | B08 (mano única), B09 (tres poderes) | `… --beats=6..10 … --visto=6-10` |
   | 3 | 11–15 | B13 (un voto), B15 (cabina secreta) | `… --beats=11..15 … --visto=11-15` |
   | 4 | 16–20 | B18 (plaza que se vacía), B20 (colcha completa + loop) | `… --beats=16..20 … --visto=16-20` |

   - Antes de cada `--visto`, **abre `salida/democracia_parche_a_parche/ver_beats.png` con visión** y aplica la **puerta anti-PowerPoint** (§2.5). Verifica en cada beat: celda activa correcta, previas cosidas, sello en la palabra, 4 capas, 3 fases, sin solapes con titular/bomba/subtítulos.
   - `estado_plan.mjs` calcula las tandas (`20 beats → 1-5, 6-10, 11-15, 16-20`); lee `SIGUIENTE PASO` y **no re-ejecutes pasos ya verdes**.
3. **2C — QA completo, masterización y render:**
   ```bash
   npm run pre:vuelo -- --proyecto=democracia_parche_a_parche && npm run qa -- --proyecto=democracia_parche_a_parche && npm run auditar:audio -- --proyecto=democracia_parche_a_parche && npm run mezcla:pro -- --proyecto=democracia_parche_a_parche --publicar && npm run render:rapido -- --proyecto=democracia_parche_a_parche && npm run tokens:runs
   ```
   - **Escucha humana** de `mezcla_pro.wav` y del MP4 (§4.5) → `node scripts/estado_plan.mjs --proyecto=democracia_parche_a_parche --visto=mp4`.
4. **2D — Cierre y aprendizaje:**
   ```bash
   npm run aprendizajes && npm run mapa
   ```
   - Si el piloto aprueba el checklist de `proyectos/democracia_parche_a_parche/ESTILO_COLCHA_DE_PARCHES.md` §10, propón extraer `crearGrieta/crearParche/crearCostura/crearAguja` a `libreria/papel2d/` (decisión del usuario).

### 5.1 Prompts listos para pegar al agente ejecutor

- **Prompt Compuerta 1:** *«Lee `proyectos/democracia_parche_a_parche/PLAN_MAESTRO_democracia_parche_a_parche.md` (bloque AUTO, §0, §3, §4, §5 Compuerta 1), `reglas/limites_duros.json` y `APRENDIZAJES.md`. PROHIBIDO leer `libreria/*.js` o utilería de otros proyectos, PROHIBIDO crear scripts de música (usa `fondo_adictivo_v1` a `volumenDb: -10`) y PROHIBIDO crear archivos visuales todavía. Crea `guion.json` con los 20 beats literales del §3 (plantilla §4.6), corre `pre:vuelo`, genera voz + `anclas:palabras` + `auditoria_qa --solo-guion-audio` hasta quedar en verde, y cierra con `node scripts/estado_plan.mjs --proyecto=democracia_parche_a_parche && npm run tokens:runs`.»*
- **Prompt Compuerta 2 (por tanda, misma sesión, con puerta anti-PowerPoint):** *«Lee ÚNICAMENTE este plan (§2, §3 de los beats X..Y), `proyectos/democracia_parche_a_parche/ESTILO_COLCHA_DE_PARCHES.md` y `reglas/API_LIBRERIA.md`. Confirma que `qa_guion_audio.json` está aprobado. Genera esqueletos con `npm run esqueleto:beat -- --proyecto=democracia_parche_a_parche --modo=papel2d --todos` si no existen y programa SOLO los beats X..Y respetando: (a) cero cajas-con-texto, solo escenas de papel con sub-piezas animables a 520–600 px; (b) 4 capas `fondo/medio/heroe/frente` + colcha de fondo con el estado de celdas del §2.2 + `crearFXPantalla`; (c) `t` en SEGUNDOS, acciones ancladas a palabras con `S.palabra()`, 3 fases A/B(`tBomba`)/C vivas hasta `dur`; (d) sello PERO/ENTONCES en su palabra. Corre `pre:vuelo --solo-sintaxis` + `ver:beats --beats=X..Y`, ABRE `ver_beats.png` con visión y RECHAZA/re-anima cualquier beat congelado o tipo letrero. Al aprobar: `node scripts/estado_plan.mjs --proyecto=democracia_parche_a_parche --visto=X-Y && npm run tokens:runs`.»*

---

## 6. Publicación (portada, copy y primer comentario)

- **Portada manual:** frame 0 (colcha completa con 9 parches + 3 «?» y el titular `DEMOCRACIA: PARCHE A PARCHE`).
- **Copy listo para pegar:**
```text
Si hoy puedes votar, es porque alguien arregló un error… y cada arreglo creó un problema nuevo.

La democracia no apareció completa: es una colcha remendada parche a parche.
Asamblea → Representantes → Elecciones → Tres poderes → Constitución → Un voto → Voto secreto → Transparencia → Participación.

Y la colcha sigue con celdas vacías. ¿Qué parche crees que falta hoy? 👇

Contenido educativo, no partidista.

#Democracia #EducaciónCívica #Participación
```
- **Primer comentario fijado (autor, a los 1–2 min):** *«Si tuvieras que coser un décimo parche, ¿qué problema de hoy arreglaría?»*
- **Cadencia:** publicar a las **08:00 (hora de la página)**, **solo**: ningún otro reel en las 24 h siguientes (máx. 1 reel/día). El video es atemporal: no hay prisa, se publica con el QA en verde y el arranque revisado. **No re-subir** el mismo archivo si se estanca (duplicado = castigo); un segundo intento es un archivo distinto (gancho B, portada distinta) con ≥ 48 h de diferencia.
- **Metas y lectura temprana:** ver §9 (única fuente de metas; sustituye cualquier cifra suelta).

---

## 7. Decisiones abiertas y riesgos conocidos

| Tema | Estado | Acción |
|---|---|---|
| **Pista de fondo** | Se asume `fondo_adictivo_v1` (pista recomendada del repo) | Si el usuario quiere otra, registrarla en `pistasPermitidas` y `catalogo.json` antes de `guion.json` |
| **Música a −10 dB** | Es el tope permitido (`−18…−10`) | Si falla voz/música, ajustar ducking, **no** el volumen (§4.2) |
| **WPM con 468 palabras** | Margen estrecho (≈ 182–190 vs mínimo 175) | Subir `velocidadVoz` a 1.12 antes de tocar palabras |
| **Estilo nuevo sin proyecto de referencia** | `utileria/` se escribe desde cero | Tandas pequeñas, `ver:beats` + visión en cada una; no copiar utilería de otros proyectos |
| **Neutralidad** | Contenido general, sin países ni partidos | Revisar B12 (exclusión) y B10 (mayoría) con visión: sin estereotipos ni colores partidistas |
| **Afirmaciones históricas** | Redactadas en términos generales, sin fechas ni cifras | Cualquier dato concreto que se añada → `[VERIFICAR]` antes de usarlo |

---

## 8. Diagnóstico y ADN de `cuenta_congelada` aplicado a este tema

### 8.1 Qué dicen los datos del canal (reporte 28-nov → 5-dic, 14 reels)

- Solo `cuenta_congelada` despegó: **94.925 vistas, 686 guardados (7,2 por 1.000), 343 compartidos (3,6 por 1.000), 53,4 s de promedio (32 % visto)**. Prometía **proteger tu dinero**: despegó por **utilidad guardable y compartible**, no por comentarios.
- Un tema de actualidad sin gancho ni utilidad (`buffett_como_respirar_v2`, publicado un día después de la noticia) hizo solo **5.134 vistas**. **El tema solo no empuja; empujan el gancho y la utilidad.**
- Mayor abandono de `cuenta_congelada`: **segundo 4** → el primer enunciado debe contener el gancho y durar ≤ 3 s (§1.2).
- Línea base: mediana de los 14 reels ≈ 3.000 vistas; 12.000 ya es «viral».
- En finanzas/cívica los comentarios son raros (0–0,4 por 1.000): **la meta principal son guardados y compartidos**.
- Publicar varios reels el mismo día castiga: este video sale **solo** (§6).

### 8.2 Debilidad de este tema y cómo se compensa

Es un **explicador educativo**; a diferencia de `cuenta_congelada`, no protege el dinero del espectador. Riesgo: entretiene pero no da razón para guardar ni compartir. Estas palancas ya están en el diseño y NO se recortan al animar:

| Palanca | Dónde | Mecanismo |
|---|---|---|
| **Guardado por utilidad** | B20 (≥ 3,2 s quieto) | **Tarjeta guardable**: la colcha con los 9 parches rotulados |
| **Compartido por identidad** | B18–B19 | «Hoy hay desconfianza» + «el último parche eres tú» |
| **Giro de enseñanza** | B09–B10 | «Tres poderes» y «la mayoría también puede abusar» |
| **Bucle** | B01 ↔ B20 | La portada es el cierre; la pregunta final queda abierta |
| **Comentario de fricción mínima** | B20 | «Dime: ¿qué arreglo falta hoy?» + comentario fijado (§6) |

### 8.3 ADN de `cuenta_congelada` → este proyecto

| Ingrediente | Aplicación aquí |
|---|---|
| Idea-madre con palabras de un mismo campo | Campo **costura**: grieta, parche, hilo, aguja, colcha, remendar |
| Gancho = hecho que «nadie te avisa» | «Si hoy puedes votar, es porque alguien arregló un error… y cada arreglo creó un problema NUEVO» |
| Escena concreta antes de explicar | B02: un pueblo con un solo jefe antes de cualquier concepto |
| Tensión por etapas | Nueve ciclos problema → solución → nuevo problema (§1.1) |
| Un solo bucle abierto y una sola lista | Una lista (los 9 parches) y un bucle (¿qué parche falta?) |
| Cierre = regalo + acción compartible | Tarjeta guardable + pregunta abierta (B20) |
| Frases afirmativas, una idea por beat | 40 frases, ≈ 11,7 palabras por frase, un parche por beat |

---

## 9. Criterios de éxito, control y plan B

| Métrica | `cuenta_congelada` (referencia) | Meta de `democracia_parche_a_parche` |
|---|---|---|
| Vistas a las 48 h | 94.925 (acumulado) | **Piso ≥ 3.000 · bueno ≥ 6.000 · éxito ≥ 12.000** |
| Segundos promedio vistos | 53,4 | **≥ 40** |
| % visto promedio | 32,1 % | **≥ 26 %** |
| Pasan 3 s | ≈ 46,5 % | **≥ 52 %** |
| Pico de abandono | 0:04 | **Fuera de 0:00–0:10** |
| Compartidos / 1.000 vistas | 3,6 | **≥ 3,5** |
| Guardados / 1.000 vistas | 7,2 | **≥ 6,0** (palanca: tarjeta guardable del B20) |
| Comentarios / 1.000 vistas | 0,40 | **≥ 0,3** (extra, no criterio de fracaso) |

- **Lectura temprana (3 h):** si impresiones < 600 y promedio visto < 12 s → el problema es el **arranque o la portada**, no el tema. Comparar de nuevo a las **18 h y 48 h**.
- **Plan B:** si a las 48 h hay **< 3.000 vistas** y promedio visto < 20 s con el arranque ya corregido: **no re-subir el mismo archivo**; producir un archivo distinto con el **gancho B** (§1.2) y portada distinta, ≥ 48 h después. Si también se estanca, el ángulo «explicador cívico sin utilidad personal» se declara agotado para este canal y el siguiente proyecto vuelve a la receta que sí funcionó: **«dinero tuyo que se pierde por un trámite que nadie te explica» + plazo + lista de pasos + cierre «regalo para tu familia»**.
- **Costo/beneficio:** anotar en §11 horas y tokens gastados (`npm run tokens:runs`).

---

## 10. Ciclo de aprendizaje con los reportes de rendimiento

1. Tras publicar, el autor deja el CSV nuevo en `Reportes de rendimiento\`. Se mide a las **3 h, 18 h y 48 h**.
2. El agente lee el CSV más reciente, localiza el reel por su descripción (columna `Título`), calcula la tabla de §9 y la **anota en §11**.
3. Compara con `cuenta_congelada` y decide con el plan B de §9.
4. Solo cuando una hipótesis se confirme en **2 o más videos**, añadir **una línea** en el bloque manual de `APRENDIZAJES.md`. Hipótesis a probar:
   - Estilo **«Colcha de Parches»** (acumulativo, loop con la portada) frente a estilos anteriores.
   - Tarjeta guardable final (B20) como palanca de guardados en un tema sin utilidad personal.
   - Estructura **problema → solución → nuevo problema** frente a listas de reglas.
   - Publicar solo, a las 08:00, frente a publicar en grupo.
   - Regla de arranque ≤ 3 s en el primer enunciado: mirar el pico de abandono.

---

## 11. NOTAS (append-only, con fecha)

- _2026-12-05 · Plan completado._ Se añaden §8 (diagnóstico y ADN de `cuenta_congelada`), §9 (metas y plan B), §10 (ciclo de aprendizaje) y esta sección; en §1.2 la regla de arranque ≤ 3 s y en §6 la cadencia de publicación (08:00, solo, sin re-subir). Estructura equiparada a `buffett_rolls_royce/plan.md`. Pendiente solo de ejecución: Compuerta 1 y Compuerta 2. Medir en la Compuerta 1 la duración real del primer enunciado del B01.
