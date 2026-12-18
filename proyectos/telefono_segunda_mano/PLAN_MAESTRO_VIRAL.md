# PLAN MAESTRO VIRAL EN 2 FASES — `telefono_segunda_mano`

> **Documento director completo de producción en VIDEOCODE (Guion · Dirección Visual plano a plano · Catálogo SVG · Ingeniería de Audio · Ejecución en 2 Fases · Publicación en Facebook).**
>
> Diseñado a partir de los dos proyectos de mejor rendimiento del canal (`buffett_como_respirar_v2` y `cuenta_congelada`, ~15.000 vistas combinadas) y calibrado **contra las 15 puertas reales de `scripts/auditoria_qa.mjs`** (Fórmula Stupy Doo) para no perder tokens en retrabajos de QA.
>
> **Reglas operativas obligatorias para el agente ejecutor (NO NEGOCIABLES):**
> 1. **Lee SOLO [`reglas/API_LIBRERIA.md`](../../reglas/API_LIBRERIA.md) (78 líneas):** **PROHIBIDO** leer archivos fuente de `libreria/` o `utileria/` de proyectos viejos (`cuenta_congelada`, `buffett_como_respirar_v2`, etc.). Con `reglas/API_LIBRERIA.md` + los esqueletos de `npm run esqueleto:beat -- --proyecto=telefono_segunda_mano --modo=papel2d --todos` tienes todo (`componerBeatPapel2D`, `secuenciaTransiciones`, `crearSincronizadorAnclas`, `aplicarEntrada2D`, `validarCajaSegura`, `crearFXPantalla`).
> 2. **Compuerta 1 en verde antes de tocar un solo archivo visual (`0` tokens visuales):** redacta `guion.json` + música + voz + `anclas:palabras` y valida con `node scripts/auditoria_qa.mjs --proyecto=telefono_segunda_mano --solo-guion-audio` (guarda `qa_guion_audio.json` sin abrir navegador). **No escribas `utileria/` ni ningún `beat_NN.js` hasta pasar Compuerta 1 en verde.**
> 3. **Programación visual en 4 tandas cortas de 5 beats continuando la misma sesión:** nunca pidas los 20 beats en una sola corrida (evita timeouts de 15 min y aprovecha la caché de contexto). Ejecuta tandas `1..5`, `6..10`, `11..15`, `16..20` con revisión visual (`ver_beats.png`) tras cada tanda.
> 4. **Mide el impacto real, no estimado:** al cerrar **cada fase**, ejecuta `npm run tokens:runs` para importar el consumo exacto y compararlo directamente contra los **545,827 tokens** de `cuenta_congelada`.
> 5. **Estado vivo automático (0 tokens):** al empezar o cerrar cada paso, corre `node scripts/estado_plan.mjs --proyecto=telefono_segunda_mano` (y `--visto=1-5|6-10|11-15|16-20|mp4` al aprobar cada tanda con visión) para que el siguiente modelo retome directo en `▶ SIGUIENTE PASO`.

<!-- AUTO:ESTADO_PLAN:INICIO -->
## Estado vivo automático *(0 tokens · actualizado: 4/12/2026, 01:41:31)*
> **No edites este bloque a mano.** Refresca con `node scripts/estado_plan.mjs --proyecto=telefono_segunda_mano` · Marca tandas revisadas con visión con `--visto=1-5`, `--visto=6-10`, `--visto=11-15`, `--visto=16-20`, `--visto=mp4`.

**Progreso:** **9/9 pasos listos** · **Gasto:** 482,705 tokens (estimados) · 12% menos vs. `cuenta_congelada` (545,827)

### ✅ PROYECTO COMPLETO — Listo para publicar en Facebook Reels *(pendiente escucha humana final de `mezcla_pro.wav`)* .

| Hecho | ID | Paso | Evidencia real en disco |
|---|---|---|---|
| [x] | C1.1 | Guion y manifiesto (`proyecto.json` + `guion.json`) | 20 beats · música: fondo_adictivo_v1 |
| [x] | C1.2 | Voz TTS + alineación (`audio` + `anclas:palabras`) | audio OK · anclas OK |
| [x] | C1.3 | Compuerta 1 QA (`--solo-guion-audio`) | puertas 16/16 · Stupy Doo 64/100 (VERDE) |
| [x] | C2.0 | Base visual + esqueletos (`--modo=papel2d`) + utilería SVG | index:OK · proyecto.js:OK · utilería:2 · beats:20/20 |
| [x] | C2.1 | Tanda visual beats 1..5 + visión | revisado con visión (hash 7f1aec0934d2) |
| [x] | C2.2 | Tanda visual beats 6..10 + visión | revisado con visión (hash 2fe5dce3c60b) |
| [x] | C2.3 | Tanda visual beats 11..15 + visión | revisado con visión (hash f346c85fff7f) |
| [x] | C2.4 | Tanda visual beats 16..20 + visión | revisado con visión (hash 2b77dd55346a) |
| [x] | C2.5 | QA completo + mezcla pro (`−14 LUFS`) + render MP4 | qa:puertas 16/19 (64/100) · mezcla_pro:OK · mp4:OK y verificado |
<!-- AUTO:ESTADO_PLAN:FIN -->

---

## 0. Ficha técnica, objetivo de negocio y cumplimiento QA

### 0.1 Por qué este tema compite fuerte en Facebook
- **Ángulo del experimento A/B/C:** *Astucia de consumo + ahorro inmediato* (frente a `rentar_vs_comprar_casa` = dogma familiar y `prestar_dinero_familia` = herida emocional/indirecta).
- **Tesis contraintuitiva:** la mayoría cree que comprar usado es conformarse con sobras. En realidad, el mayor desplome de valor de un teléfono ocurre en los primeros 12 meses; quien entra después de esa caída con un gama alta de 1–2 años puede usarlo un año y revenderlo casi al mismo precio — o incluso con ganancia si compró debajo del mercado.
- **Rigor editorial (no negociable):** **cero nombres ni logos de marcas reales** (nunca mencionar iPhone/Samsung; siempre *"teléfono nuevo"*, *"gama alta"*, *"seminuevo"*). Todos los montos (`$1,000`, `$650`, `$580`, `$550`, `$520`) llevan la etiqueta visual explícita **`EJEMPLO`** (ilustración de mercado, nunca estadística inventada).

### 0.2 Ficha técnica y metas calibradas contra `scripts/auditoria_qa.mjs`
| Parámetro | Valor de este plan | Puerta real en `auditoria_qa.mjs` |
|---|---|---|
| **ID / Ruta** | `telefono_segunda_mano` · `proyectos/telefono_segunda_mano/` | — |
| **Motor visual** | `@libreria/papel2d/index.js` (`720×1280` · `30 fps` · 4 capas parallax) | Brillo `> 0.55` (`pastel_claro`) |
| **Concepto rector** | **«LA ETIQUETA DE PRECIO»** (sello roto → curva caída → rebote → lupa) | — |
| **Duración objetivo** | **~150 s (2:30)** · 20 beats · 6 actos (`~4.500 frames`) | `136 – 177 s` |
| **Palabras totales** | **~495 palabras** | `436 – 559 palabras` |
| **Ritmo vocal (WPM)** | **~195 WPM** (`~3.25 palabras/s`) | `175 – 208 WPM` |
| **Palabras por frase** | **~12.5 palabras/frase** (~40 frases) | `10.7 – 15.9` (`28–50` frases) |
| **Pausas por beat** | `pausaPreSeg: 0.08`, `pausaPostSeg: 0.32` → **media `0.40 s`**, máx. `0.45 s` | Media `0.37–0.47 s`, máx. `≤ 0.62 s` |
| **Gancho (Beat 01)** | **~5.2 s**, inicia con *"Cuando..."* e incluye *"pero..."* | `3.2 – 6.9 s` + estructura constructiva |
| **Conectores de giro** | **9 ocurrencias** literales de *"pero"* / *"entonces"* (`~1.8 %`) | `≥ 1.2 %` |
| **Cierre ritual (Beat 20)** | Incluye ***"ya puedes"*** de forma natural | Contener `"ya puedes"` o `"felicidades"` |
| **SFX totales y curva** | **110 SFX** (`~44 SFX/min`, `5.5 SFX/beat`, 100 % cortes con SFX) · Inicio `8.5/decil` → Clímax `14.7/decil` (**1.73×**) → Cierre `9.0/decil` (**61 %**) | `36.8–66.4/min`, `3.5–6.5/beat`, ratio `≥ 1.2×`, cierre `≤ 85 %` |
| **Música de fondo** | `libreria/audio/musica/fondo_adictivo_v1.wav` *(pista estándar ya existente en el repo; NO crear `generar_musica.py`)* | Reutilizable (0 tokens extra) |

---

## 1. Arquitectura Psicológica: Gancho, Retención y Señales Virales

### 1.1 Gancho 0–5 s y Portada Frame 0
- **Frame 0 = Portada manual (sin fundido de entrada; `X6_INICIAL`):** caja blanca minimalista centrada (`x 360, y 595`) con cinta roja diagonal rasgándose, etiqueta de precio `-$300` disparada hacia la derecha y titular gigante `NO COMPRES NUEVO` (`NUEVO` en rojo `#E63946`). Legible incluso en miniatura de `120 px`.
- **Gancho A (Principal):** *"Cuando rompes el sello de un teléfono nuevo, ya perdiste cientos de dólares… pero hay gente que usa gama alta gratis."*
- **Gancho B (Alternativo — deuda, para otro día):** *"Sacar un teléfono nuevo a veinticuatro cuotas es el negocio favorito de las tiendas… pero existe un método para cambiar cada año sin perder dinero."*
- **Gancho C (Alternativo — contraintuitivo):** *"El teléfono más caro que puedes comprar no es el último modelo: es cualquier teléfono nuevo de caja."*

### 1.2 Mapa de Bucle Abierto + 5 Re-ganchos (curva anti-caída para 2:30)
| Segundo aprox. | Beat | Mecánica | Tensión / Pregunta abierta | Dónde se paga |
|---:|---|---|---|---|
| **0–5 s** | B01 | **Gancho constructivo** | *"Hay gente que usa gama alta gratis."* | B09–B11 (el costo real de `$30` o ganancia `+$80`) |
| **15 s** | B03 | **Bucle abierto principal** | *"Solo funciona si pasas cuatro filtros… y el tercero es el que casi nadie revisa."* (candado rojo `FILTRO 3 ???`) | B17 (llave dorada abre el candado: `-15 %` de piso de reventa) |
| **42 s** | B06 | **Re-gancho 1** | *"Pero mira qué pasa después del primer año."* | B06–B07 (la curva se aplana en meseta) |
| **70 s** | B10 | **Re-gancho 2** | *"Entonces, ¿cómo logra alguna gente incluso ganar dinero?"* | B10–B11 (comprar con paciencia + margen al comprar) |
| **94 s** | B12–B13 | **Re-gancho 3 (miedo real)** | *"Entonces, ¿por qué casi nadie compra usado? Por un miedo muy real…"* | B13–B14 (reporte de operadora y piezas maquilladas) |
| **125 s** | B17 | **Pago del bucle abierto** | Se abre el candado del **Filtro 3** con la fórmula del `-15 %`. | B17–B20 |

### 1.3 Matriz «Una señal, un disparador» (cero cebo de interacción)
| Señal en Facebook | Disparador psicológico | Lugar exacto y ejecución |
|---|---|---|
| **Compartidos / Envíos** | *"Esto es idéntico a mi amigo / pareja / hermano"* | **Beat 08:** 3 siluetas en fila; la central se ilumina en `#FFD23F` con un ticket gigante `24 CUOTAS` que cae mientras el teléfono se encoge a `50 %`. Pestaña superior: `¿QUIÉN ACABA DE SACAR UNO A CUOTAS?` (nunca decir *"comparte"* ni *"etiqueta"*). |
| **Comentarios (Debate)** | Dos tribus reales con argumentos fuertes | **Beat 20 + copy:** *"¿Eres equipo caja nueva sellada o equipo seminuevo inteligente?"* |
| **Guardados (Bookmarks)** | Lista práctica de 4 filtros para usar el día de la compra | **Beat 20 (primeros 5.0 s):** **Tarjeta guardable** crema `#FFF3D6` (`560×410`) centrada y quieta ≥ 3 s con los 4 filtros numerados. |
| **Repeticiones / Loop** | Cierre visual y sonoro idéntico al inicio | **Beat 20 (últimos 0.6 s):** regresa `crearCajaSello` en la pose exacta del Frame 0 + `tictac_reloj`. |

---

## 2. Dirección Visual: Paleta, Zonas Seguras y Transiciones

### 2.1 Paleta oficial (`C` en `utileria/etiqueta.js`)
| Rol | Variable | HEX | Brillo aprox. | Uso |
|---|---|---|---|---|
| Fondo Acto 1 (Gancho) | `C.cremaTicket` | `#FFF3D6` | Claro (`> 0.90`) | Beats 01–03 |
| Fondo Acto 2 (Caída) | `C.coralAlerta` | `#FFE0DC` | Claro (`> 0.85`) | Beats 04–07 |
| Fondo Acto 3 (Rebote) | `C.mentaGanancia` | `#D2F5E3` | Claro (`> 0.86`) | Beats 08–11 |
| Fondo Acto 4 (Trampas) | `C.ambarSospecha` | `#FFE8B6` | Claro (`> 0.88`) | Beats 12–14 |
| Fondo Acto 5 (Filtros) | `C.azulInspeccion` | `#D8ECFF` | Claro (`> 0.87`) | Beats 15–18 |
| Fondo Acto 6 (Cierre) | `C.cremaEditorial` | `#F6EFE0` | Claro (`> 0.90`) | Beats 19–20 *(mantiene brillo promedio > 0.55 para QA `pastel_claro`, con tarjetas de alto contraste tinta `#111827`)* |
| Acento Pérdida / Alerta | `C.rojo` | `#E63946` | — | Sello roto, caída, reporte, cuotas |
| Acento Ganancia / OK | `C.verde` | `#0FA958` | — | Meseta, reventa, checks `✓` |
| Acento Oro / Clave | `C.oro` | `#F5B700` | — | Ganancia `+$80`, llave, Filtro 3 |
| Acento Amarillo | `C.amarillo` | `#FFD23F` | — | Karaoke activo, silueta iluminada |
| Acento Naranja Trampa | `C.naranja` | `#F77F00` | — | Piezas maquilladas |
| Acento Azul Técnico | `C.azul` | `#1D4ED8` | — | Lupa IMEI, filtros, trato seguro |
| Tinta / Contornos | `C.tinta` | `#111827` | — | Trazos `5–6 px` en SVG, sombra dura `6 px` |
| Papel Blanco | `C.blanco` | `#FFFFFF` | — | Cajas, etiquetas, tarjetas |

### 2.2 Reglas de encuadre no negociables (`720×1280`, 30 fps)
- **Titular:** `y 64–236` (asentado y quieto en `≤ 0.35 s`).
- **Palabra bomba:** `y 240–340` (un solo golpe visual por beat en `[−0.10 s, +0.03 s]` de `tBomba`).
- **Área Héroe:** `x 36–674`, `y 350–845` (ningún prop puede invadir `y > 855` ni `x > 670`).
- **Subtítulos karaoke:** `y 872–960`.
- **Zona prohibida (UI de Facebook Reels):** nada en `y > 980` ni `x > 674`.
- **Etiquetas laterales:** cuando haya una nota secundaria vertical, usar `etiquetaVertical` rotada `-90°` pegada al margen izquierdo (`x 96–130`), nunca debajo de `y = 855`.
- **Cero glifos tofu:** prohibido cualquier emoji Unicode (`📱`, `🔒`, `✓` raro) en textos SVG/HTML; todo ícono se dibuja en `<svg>` puro.
- **Determinismo total:** prohibido `Math.random()`, `Date.now()`, `performance.now()`, `requestAnimationFrame` y CSS `transition`. Todo es función pura de `t` usando `tramo()`, `ease.*`, `mezcla()`, `lim()` y `hash01()`.

### 2.3 Tabla de Transiciones emparejadas (`TRANSICIONES` en `utileria/etiqueta.js` — `X5` prohibida)
- Entrada Beat 01: `{ tipo: 'X6_INICIAL', foco: [360, 595] }` (Frame 0 descubierto al 100 %).
- Fronteras `n → n+1` (definidas una sola vez):
  - `1→2`: `{ tipo: 'X1', color: C.rojo, dir: 'der' }` · `2→3`: `{ tipo: 'X2', color: C.verde }`
  - `3→4`: `{ tipo: 'X4', color: C.rojo }` · `4→5`: `{ tipo: 'X3', color: C.coralAlerta }`
  - `5→6`: `{ tipo: 'X1', color: C.verde, dir: 'izq' }` · `6→7`: `{ tipo: 'X6', foco: [360, 595] }`
  - `7→8`: `{ tipo: 'X2', color: C.mentaGanancia }` · `8→9`: `{ tipo: 'X4', color: C.verde }`
  - `9→10`: `{ tipo: 'X1', color: C.oro, dir: 'der' }` · `10→11`: `{ tipo: 'X3', color: C.mentaGanancia }`
  - `11→12`: `{ tipo: 'X6', foco: [360, 595] }` · `12→13`: `{ tipo: 'X2', color: C.rojo }`
  - `13→14`: `{ tipo: 'X1', color: C.naranja, dir: 'izq' }` · `14→15`: `{ tipo: 'X4', color: C.azul }`
  - `15→16`: `{ tipo: 'X3', color: C.azulInspeccion }` · `16→17`: `{ tipo: 'X1', color: C.oro, dir: 'der' }`
  - `17→18`: `{ tipo: 'X6', foco: [360, 595] }` · `18→19`: `{ tipo: 'X2', color: C.tinta }`
  - `19→20`: `{ tipo: 'X4', color: C.amarillo }` · `20→fin`: `{ tipo: 'X6', foco: [360, 595] }`

### 2.4 Reglas Duras de Dirección Gráfica Cinematográfica *(ANTI-LETREROS / ANTI-POWERPOINT)*
> **Lección aprendida en `firma_de_aval`:** un video donde los beats son rectángulos blancos con 3 líneas de texto que terminan de animarse en `0.7 s` y quedan congelados el resto del beat pierde retención. Queda **PROHIBIDO** hacer diapositivas de texto.

1. **PROHIBIDO «cajas-con-texto» como héroe:** cada uno de los 18 props SVG debe ser una **escena física ilustrada con sub-piezas animables reales** (caja con cinta roja rasgándose en dos mitades, billetes desprendiéndose de la gráfica de caída, lámina plástica despegándose de la pantalla del teléfono, carcasa convirtiéndose en bloque de ladrillo gris con grietas, tapa trasera abriéndose como rayos X con batería roja parpadeando `12%`, lupa metálica barriendo los 15 dígitos IMEI, candado del Filtro 3 abriéndose con llave dorada). Máximo **2–4 palabras** dentro de cada prop.
2. **ADVERTENCIA CRÍTICA DE TIEMPO (`t` está en SEGUNDOS, NO en `0..1`):** en `render(o, t, ctx)`, `t` corre de `0` hasta `ctx.duracion` (`~5.2–9.8 s`). **NUNCA** escribas `tramo(t, 0.04, 0.28)` pensando que es progreso `[0..1]`. Reparte SIEMPRE **3 fases reales a lo largo de TODO el beat**:
   - **Fase A (`0.0 s → tBomba - 0.25 s`):** planteamiento físico vivo.
   - **Fase B (`tBomba - 0.10 s → tBomba + 0.90 s`):** **transformación física dramática** sincronizada con `tBomba` + `crearFXPantalla` (`flash` / `lineasImpacto`) + sacudida de cámara.
   - **Fase C (`tBomba + 0.90 s → dur`):** **vida continua hasta el último frame** (oscilación `Math.sin(t * 2.5)`, partículas `hash01` en `capas.frente`, odómetro/reloj girando, lupa/billetes/chispas moviéndose). **Jamás 2 segundos congelados.**
3. **4 capas con parallax OBLIGATORIAS en cada beat (`fondo`, `medio`, `heroe`, `frente`):** textura/cuadrícula animada en `fondo`, escenografía contextual en `medio`, héroe a **escala heroica (`440–580 px` × `360–440 px`)** y partículas deterministas `hash01` + `crearFXPantalla` en `frente`.
4. **Puerta de Rechazo Anti-PowerPoint en `ver_beats.png`:** al abrir `ver_beats.png` con visión (`8%, 25%, 50%, 75%, 92%`), si los frames `50%`, `75%` y `92%` se ven casi iguales o el héroe parece un letrero de texto → **RECHAZAR y re-animar antes de marcar `--visto`**.

---

## 3. Dirección de Guion, Storyboard Plano a Plano y SFX (Beats 01–20)

> **Convenciones:**
> - **Pausas en `guion.json`:** todos los beats llevan `pausaPreSeg: 0.08`, `pausaPostSeg: 0.32` (media exacta `0.40 s`, puerta QA `0.37–0.47 s`). Solo B10 y B20 llevan `pausaPostSeg: 0.36` / `pausaPreSeg: 0.14` (máx. `0.50 s ≤ 0.62 s`).
> - **Palabra Bomba literal:** aparece en **MAYÚSCULAS** dentro de la locución y coincide exactamente con `BOMBAS[n].texto` en `etiqueta.js` y `BOMBAS_TEXTO` en `definir_bombas.mjs`.
> - **Regla de ritmo visual:** mínimo 3 cambios visibles por beat (ningún tramo > 2.2 s estático).
> - **SFX:** todos existen literalmente en `libreria/audio/sfx/`. Curva diseñada: **Beats 1–4 = 17 SFX (`8.5/decil`) → Beats 13–18 = 44 SFX (`14.7/decil`, ratio `1.73×`) → Beats 19–20 = 9 SFX (`9.0/decil`, 61 % del clímax)**.

---

### ACTO 1 — EL SELLO ROTO (Fondo `#FFF3D6` · Beats 01–03)

#### Beat 01 — `NO COMPRES NUEVO` (`0.0 – 5.2 s` · `f0 – f156`)
- **Locución (22 palabras):** *"Cuando rompes el sello de un teléfono nuevo, ya PERDISTE cientos de dólares. Pero hay gente que usa gama alta gratis."*
- **Dirección vocal:** directo y contundente desde la sílaba 1; golpe descendente en *PERDISTE*; sonrisa intrigante en *gratis*.
- **Palabra Bomba:** `PERDISTE` (`fondo: C.rojo, color: #FFF, fs: 66`).
- **Capas y coordenadas (`720×1280`):**
  - `fondo`: `crearDecorFondo(fondo)` (puntos/cuadrícula editorial tenue + etiquetas flotantes suaves).
  - `heroe`: `crearCajaSello(heroe)` centrada en `(380, 600, s: 0.94)`.
  - `frente`: `crearAnillo(frente, { color: C.rojo })` + `etiquetaVertical` izquierda `(108, 600)` con `COSTO REAL`.
- **Coreografía temporal (3 eventos):**
  1. `0.00–0.45 s`: Frame 0 limpio ya muestra la caja sellada + titular asentado; leve zoom-in `1.04 → 1.00`.
  2. `tBomba − 0.25 s → tBomba + 0.20 s`: la cinta roja se rasga en dos mitades (`rasgar(q)`) y la etiqueta `-$300` sale disparada hacia `(565, 485)` con anillo expansivo y sacudida `[tBomba, 0.14, 9]`.
  3. `3.50–4.80 s`: aparece el sello verde `COSTO: $0` abajo derecha `(510, 745)` al decir *"gratis"*.
- **Cámara:** `zoom: [1.05, 1.00]`, `rot: [0.4, -0.4]`, `punch: [{ t: tBomba, amp: 0.08 }]`, `sacudidas: [[tBomba, 0.14, 9]]`.
- **SFX (4):** `pop_titulo` (`enSeg: 0.04, -6`) · `rasgado_ticket` (`enProgreso: 0.22, -7`) · `bomba_riser_hit` (`enProgreso: 0.44, -6`) · `whoosh_entrada` (`enProgreso: 0.96, -9, pan: 0.35`).

#### Beat 02 — `GAMA ALTA CASI GRATIS` (`5.2 – 12.0 s` · `f156 – f360`)
- **Locución (26 palabras):** *"No es un truco raro ni son teléfonos dañados. Es gente común que compra seminuevo, lo usa un año entero y lo vende casi al MISMO PRECIO."*
- **Dirección vocal:** cercano, desarmando sospechas; acento claro y limpio en *MISMO PRECIO*.
- **Palabra Bomba:** `MISMO PRECIO` (`fondo: C.verde, color: C.tinta, fs: 54`).
- **Capas y coordenadas:**
  - `fondo`: `crearDecorFondo(fondo)`.
  - `heroe`: `crearCicloReventa(heroe)` centrado en `(360, 605, s: 0.96)`.
  - `frente`: `crearAnillo(frente, { color: C.verde })`.
- **Coreografía temporal (4 eventos):**
  1. `0.20–1.50 s`: entra el aro central con teléfono seminuevo (`escala 0.7 → 1.0, ease.back`).
  2. `1.80–3.20 s`: nodo 1 `COMPRA` (arriba izq) se ilumina verde; flecha 1 se traza.
  3. `3.30–4.70 s`: nodo 2 `12 MESES` (derecha) gira las manecillas del reloj SVG.
  4. `tBomba − 0.10 s → tBomba + 0.30 s`: nodo 3 `VENTA` estalla en verde con billete girando y anillo expansivo.
- **Cámara:** `zoom: [0.98, 1.04]`, `panX: [-8, 8]`, `punch: [{ t: tBomba, amp: 0.07 }]`.
- **SFX (4):** `pop_titulo` (`enSeg: 0.04, -7`) · `tictac_reloj` (`enProgreso: 0.48, -10`) · `bomba_riser_hit` (`enProgreso: 0.74, -6`) · `whoosh_corto` (`enProgreso: 0.96, -9, pan: -0.35`).

#### Beat 03 — `CUATRO FILTROS CLAVE` (`12.0 – 18.6 s` · `f360 – f558`) — **[BUCLE ABIERTO]**
- **Locución (25 palabras):** *"Pero cuidado: comprar usado sin método sale carísimo. Solo funciona si pasas cuatro filtros, y el TERCERO es el que casi nadie revisa."*
- **Dirección vocal:** advertencia en *Pero cuidado*; baja el volumen un punto en *el tercero* (misterio).
- **Palabra Bomba:** `TERCERO` (`fondo: C.rojo, color: #FFF, fs: 66`).
- **Capas y coordenadas:**
  - `fondo`: `crearDecorFondo(fondo)`.
  - `heroe`: `crearCuadriculaFiltros(heroe)` centrada en `(360, 600)` (4 tarjetas `235×190` en grilla 2×2).
  - `frente`: `crearAnillo(frente, { color: C.rojo })`.
- **Coreografía temporal (3 eventos):**
  1. `0.25–1.90 s`: tarjetas `1`, `2`, `3`, `4` aterrizan escalonadas cada `0.24 s` con `ease.back`.
  2. `2.40–4.20 s`: tarjetas 1, 2 y 4 atenúan opacidad a `0.45` mientras tarjeta `3` crece `1.0 → 1.12`.
  3. `tBomba − 0.08 s → fin`: el **candado rojo SVG** de la tarjeta 3 vibra (`±6°`) con sello `???` y sacudida `[tBomba, 0.15, 8]`.
- **Cámara:** `zoom: [1.00, 1.06]`, `punch: [{ t: tBomba, amp: 0.09 }]`, `sacudidas: [[tBomba, 0.15, 8]]`.
- **SFX (5):** `barrido_papel` (`enProgreso: 0.10, -9, tonoSt: -1`) · `barrido_papel` (`enProgreso: 0.22, -9, tonoSt: 1`) · `clank_metal` (`enProgreso: 0.62, -7`) · `bomba_riser_hit` (`enProgreso: 0.68, -6`) · `pagina_voltea` (`enProgreso: 0.96, -9`).

---

### ACTO 2 — LA CAÍDA DEL NUEVO (Fondo `#FFE0DC` · Beats 04–07)

#### Beat 04 — `EL IMPUESTO DEL SELLO` (`18.6 – 26.2 s` · `f558 – f786`)
- **Locución (25 palabras):** *"Hagamos un ejemplo sencillo. Compras un gama alta nuevo en mil dólares. Apenas sales de la tienda, ya es un teléfono USADO para el mercado."*
- **Dirección vocal:** didáctico y claro; golpe seco de realidad en *USADO*.
- **Palabra Bomba:** `USADO` (`fondo: C.rojo, color: #FFF, fs: 68`).
- **Capas y coordenadas:** `heroe`: `crearEtiquetaPrecio(heroe)` en `(360, 605)` + `frente`: `etiquetaVertical` `(104, 605)` con `EJEMPLO DE MERCADO`.
- **Coreografía temporal (3 eventos):**
  1. `0.20–2.40 s`: entra la gran etiqueta colgante con `$1,000` y sello `EJEMPLO` oscilando suavemente (`±3°`).
  2. `2.50–4.80 s`: el odómetro numérico empieza a rodar bajando `$1,000 → $820`.
  3. `tBomba − 0.06 s → fin`: cae el **sello de goma rojo `USADO`** en diagonal `-11°` con golpe y sacudida `[tBomba, 0.14, 10]`.
- **Cámara:** `zoom: [1.04, 0.99]`, `rot: [-0.4, 0.4]`, `punch: [{ t: tBomba, amp: 0.08 }]`, `sacudidas: [[tBomba, 0.14, 10]]`.
- **SFX (4):** `pop_titulo` (`enSeg: 0.04, -7`) · `odometro_rodar` (`enProgreso: 0.34, -8`) · `sello_goma` (`enProgreso: 0.68, -6`) · `whoosh_corto` (`enProgreso: 0.96, -9`).

#### Beat 05 — `LA CAÍDA DEL AÑO UNO` (`26.2 – 34.0 s` · `f786 – f1020`)
- **Locución (26 palabras):** *"Durante los primeros doce meses ocurre la CAÍDA más brutal. Ese teléfono de mil dólares puede bajar fácil a seiscientos cincuenta. Se evaporaron trescientos cincuenta dólares."*
- **Dirección vocal:** tono descendente en *CAÍDA*; pausa micro antes de *trescientos cincuenta*.
- **Palabra Bomba:** `CAÍDA` (`fondo: C.rojo, color: #FFF, fs: 68`).
- **Capas y coordenadas:** `heroe`: `crearGraficaDepreciacion(heroe)` en `(360, 605)` en modo Tramo 1 (`mes 0 → 12`).
- **Coreografía temporal (3 eventos):**
  1. `0.20–1.80 s`: aparecen ejes `MES 0 → MES 12` y punto inicial `$1,000` (etiqueta `EJEMPLO`).
  2. `tBomba − 0.15 s → 4.60 s`: línea roja se traza cayendo en picada hasta `$650` (`progresoRojo: 0 → 1`).
  3. `4.60–7.20 s`: 3 billetes SVG se desprenden hacia abajo con badge rojo `-$350`.
- **Cámara:** `zoom: [1.00, 1.05]`, `panY: [-6, 8]`, `punch: [{ t: tBomba, amp: 0.08 }]`.
- **SFX (5):** `pop_titulo` (`enSeg: 0.04, -7`) · `bomba_riser_hit` (`enProgreso: 0.34, -6`) · `glitch_error` (`enProgreso: 0.56, -8`) · `succion_vacio` (`enProgreso: 0.78, -9`) · `whoosh_entrada` (`enProgreso: 0.96, -9`).

#### Beat 06 — `PERO AL AÑO DOS...` (`34.0 – 41.4 s` · `f1020 – f1242`) — **[RE-GANCHO 1]**
- **Locución (24 palabras):** *"Pero mira qué pasa después del primer año. La caída SE FRENA casi por completo. De seiscientos cincuenta baja apenas a quinientos ochenta."*
- **Dirección vocal:** giro optimista y despierto en *Pero mira*; firme y satisfactorio en *SE FRENA*.
- **Palabra Bomba:** `SE FRENA` (`fondo: C.verde, color: C.tinta, fs: 62`).
- **Capas y coordenadas:** `heroe`: `crearGraficaDepreciacion(heroe)` en `(360, 605)` con Tramo 1 ya trazado y Tramo 2 activándose (`mes 12 → 24`).
- **Coreografía temporal (3 eventos):**
  1. `0.15–2.20 s`: la cámara desplaza el foco hacia la derecha del gráfico (`MES 12 → MES 24`).
  2. `tBomba − 0.10 s → 4.40 s`: la línea pasa de rojo a **verde brillante horizontal** (`progresoVerde: 0 → 1`) frenando en `$580`.
  3. `4.50–6.90 s`: se ilumina la franja verde `ZONA INTELIGENTE` con brillo sutil.
- **Cámara:** `zoom: [1.03, 1.00]`, `panX: [-14, 14]`, `punch: [{ t: tBomba, amp: 0.07 }]`.
- **SFX (5):** `pop_titulo` (`enSeg: 0.04, -7`) · `alerta_ping` (`enProgreso: 0.28, -9`) · `bomba_riser_hit` (`enProgreso: 0.48, -6`) · `impacto_suave` (`enProgreso: 0.54, -8`) · `barrido_papel` (`enProgreso: 0.96, -9`).

#### Beat 07 — `PAGAS EL LUJO DE ABRIRLO` (`41.4 – 48.6 s` · `f1242 – f1458`)
- **Locución (24 palabras):** *"¿Notas la diferencia? El primer dueño pagó el golpe fuerte solo por el lujo de despegar el PLÁSTICO. El segundo dueño disfruta casi el mismo equipo."*
- **Dirección vocal:** tono cómplice e irónico suave en *PLÁSTICO*; cierre cálido en *mismo equipo*.
- **Palabra Bomba:** `PLÁSTICO` (`fondo: C.tinta, color: C.amarillo, fs: 62`).
- **Capas y coordenadas:** `heroe`: `crearComparativaDuenos(heroe)` en `(360, 605)` (tarjeta partida `560×400`).
- **Coreografía temporal (3 eventos):**
  1. `0.20–2.30 s`: mitad izquierda (rojo) entra mostrando `PRIMER DUEÑO · -$350`.
  2. `tBomba − 0.15 s → tBomba + 0.35 s`: lámina translúcida de plástico se despega hacia arriba-derecha (`despegar: 0 → 1`).
  3. `4.80–6.80 s`: mitad derecha (verde) se enciende con `SEGUNDO DUEÑO · -$70` y destellos en el teléfono.
- **Cámara:** `zoom: [0.99, 1.04]`, `rot: [0.3, -0.3]`, `punch: [{ t: tBomba, amp: 0.07 }]`.
- **SFX (5):** `pop_titulo` (`enSeg: 0.04, -7`) · `rasgado_ticket` (`enProgreso: 0.52, -7`) · `bomba_riser_hit` (`enProgreso: 0.56, -7`) · `click_ui` (`enProgreso: 0.80, -10`) · `whoosh_corto` (`enProgreso: 0.96, -9`).

---

### ACTO 3 — EL REBOTE DEL SEMINUEVO (Fondo `#D2F5E3` · Beats 08–11)

#### Beat 08 — `EL AMIGO DE 24 CUOTAS` (`48.6 – 56.4 s` · `f1458 – f1692`) — **[DISPARADOR DE COMPARTIDOS]**
- **Locución (25 palabras):** *"Mientras tanto, siempre hay alguien que saca el último modelo a veinticuatro CUOTAS, pero todavía lo está pagando cuando ya vale la mitad."*
- **Dirección vocal:** humor cotidiano reconocible; ligera pausa antes de *pero todavía*.
- **Palabra Bomba:** `CUOTAS` (`fondo: C.rojo, color: #FFF, fs: 68`).
- **Capas y coordenadas:** `heroe`: `crearSiluetasCuotas(heroe)` en `(360, 605)` + `frente`: pestaña superior discreta `¿QUIÉN ACABA DE SACAR UNO A CUOTAS?` en `(360, 366)`.
- **Coreografía temporal (3 eventos):**
  1. `0.25–2.20 s`: aparecen 3 siluetas geométricas en fila (`x 190, 360, 530`).
  2. `tBomba − 0.15 s → 4.60 s`: la silueta central se enciende en `#FFD23F` y desenrolla un ticket vertical interminable (`CUOTA 1… 12… 24`).
  3. `5.00–7.20 s`: el icono del teléfono al lado se encoge al `50%` con etiqueta roja `VALE LA MITAD`.
- **Cámara:** `zoom: [1.00, 1.06]`, `punch: [{ t: tBomba, amp: 0.08 }]`, `sacudidas: [[tBomba, 0.12, 7]]`.
- **SFX (5):** `pop_titulo` (`enSeg: 0.04, -7`) · `tecla_maquina` (`enProgreso: 0.34, -10`) · `bomba_riser_hit` (`enProgreso: 0.46, -6`) · `tictac_reloj` (`enProgreso: 0.76, -10`) · `pagina_voltea` (`enProgreso: 0.96, -9`).

#### Beat 09 — `EL TRUCO DEL SEMINUEVO` (`56.4 – 64.8 s` · `f1692 – f1944`)
- **Locución (29 palabras):** *"Ahora bien, mira quien compra inteligente. Busca ese equipo de un año en quinientos ochenta, lo cuida bien, lo vende en quinientos cincuenta y le costó apenas TREINTA dólares al año."*
- **Dirección vocal:** energético y limpio; triunfo tranquilo en *TREINTA*.
- **Palabra Bomba:** `TREINTA` (`fondo: C.verde, color: C.tinta, fs: 66`).
- **Capas y coordenadas:** `heroe`: `crearTelefonoBoomerang(heroe)` en `(360, 605)`.
- **Coreografía temporal (4 eventos):**
  1. `0.30–2.40 s`: entra el teléfono seminuevo con etiqueta `EJEMPLO $580` y funda verde protectora (`encaje`).
  2. `2.60–4.60 s`: reloj de 12 meses completa una vuelta rápida.
  3. `4.80–6.40 s`: billete `$550` regresa en arco boomerang verde hacia el centro.
  4. `tBomba − 0.08 s → fin`: placa final verde/oro `COSTO REAL: $30 / AÑO` con pop y brillo.
- **Cámara:** `zoom: [0.98, 1.04]`, `rot: [-0.3, 0.3]`, `punch: [{ t: tBomba, amp: 0.09 }]`.
- **SFX (5):** `pop_titulo` (`enSeg: 0.04, -7`) · `encaje_pvc` (`enProgreso: 0.36, -9`) · `moneda_cae` (`enProgreso: 0.60, -8`) · `bomba_riser_hit` (`enProgreso: 0.78, -6`) · `whoosh_entrada` (`enProgreso: 0.96, -9`).

#### Beat 10 — `¿USARLO Y GANAR DINERO?` (`64.8 – 73.2 s` · `f1944 – f2196`) — **[RE-GANCHO 2 + SILENCIO TÁCTICO]**
- **Locución (27 palabras):** *"Entonces, ¿cómo logra alguna gente incluso GANAR dinero? Porque compra con paciencia cuando alguien necesita vender rápido, y meses después revende sin apuro al precio normal."*
- **Dirección vocal:** pregunta genuina en *GANAR*; silencio breve tras el signo `?` → revelación tranquila.
- **Palabra Bomba:** `GANAR` (`fondo: C.oro, color: C.tinta, fs: 68`).
- **Capas y coordenadas:** `heroe`: `crearBalanzaPaciencia(heroe)` en `(360, 605)`.
- **Coreografía temporal (3 eventos):**
  1. `0.25–2.80 s`: entra balanza equilibrada; platillo izquierdo recibe etiqueta `COMPRA PACIENTE: $520` (`EJEMPLO`).
  2. `3.00–5.60 s`: platillo derecho recibe etiqueta dorada `VENTA SIN APURO: $600`; la barra se inclina.
  3. `5.80–7.80 s`: chispa dorada `+$80 DE GANANCIA` salta sobre el centro.
- **Cámara:** `zoom: [1.04, 1.00]`, `punch: [{ t: tBomba, amp: 0.08 }]`.
- **SFX (5):** `pop_titulo` (`enSeg: 0.04, -7`) · `bomba_riser_hit` (`enProgreso: 0.30, -6`) · `moneda_cae` (`enProgreso: 0.66, -8, tonoSt: 2`) · `confeti_pop` (`enProgreso: 0.82, -8`) · `whoosh_corto` (`enProgreso: 0.96, -9`).

#### Beat 11 — `NO ES SUERTE, ES MARGEN` (`73.2 – 80.8 s` · `f2196 – f2424`)
- **Locución (24 palabras):** *"No es magia ni suerte. En cualquier mercado, la ganancia no se hace el día que vendes: se asegura el día que COMPRAS barato."*
- **Dirección vocal:** sentencia memorable y pausada; acento rotundo en *COMPRAS*.
- **Palabra Bomba:** `COMPRAS` (`fondo: C.verde, color: C.tinta, fs: 64`).
- **Capas y coordenadas:** `heroe`: `crearSelloMargen(heroe)` en `(360, 605)`.
- **Coreografía temporal (3 eventos):**
  1. `0.25–2.60 s`: 3 etiquetas de precio aterrizan en escalera (`$650 MERCADO`, `$580 JUSTO`, `$520 GANGA`).
  2. `2.80–5.20 s`: la etiqueta `$520` se ilumina verde con estrella SVG.
  3. `tBomba − 0.08 s → fin`: gran sello editorial rotado `-8°` **`GANAS AL COMPRAR`** cae con impacto.
- **Cámara:** `zoom: [1.00, 1.05]`, `punch: [{ t: tBomba, amp: 0.08 }]`, `sacudidas: [[tBomba, 0.12, 8]]`.
- **SFX (5):** `pop_titulo` (`enSeg: 0.04, -7`) · `solari_flip` (`enProgreso: 0.32, -8`) · `sello_llenado` (`enProgreso: 0.72, -7`) · `bomba_riser_hit` (`enProgreso: 0.76, -6`) · `barrido_papel` (`enProgreso: 0.96, -9`).

---

### ACTO 4 — LAS 3 TRAMPAS (Fondo `#FFE8B6` · Beats 12–14 · *Arranca crescendo 60–90 %*)

#### Beat 12 — `¿POR QUÉ CASI NADIE?` (`80.8 – 87.4 s` · `f2424 – f2622`)
- **Locución (22 palabras):** *"Entonces, si es tan buen negocio, ¿por qué casi nadie compra usado? Por un MIEDO muy real: que el teléfono barato salga carísimo."*
- **Dirección vocal:** cambio de energía a cautela empática; peso en *MIEDO*.
- **Palabra Bomba:** `MIEDO` (`fondo: C.rojo, color: #FFF, fs: 68`).
- **Capas y coordenadas:** `heroe`: `crearPuertaTrampa(heroe)` en `(360, 605)`.
- **Coreografía temporal (3 eventos):**
  1. `0.20–2.40 s`: etiqueta brillante `GANGA` flota tentadora sobre pedestal blanco.
  2. `tBomba − 0.10 s → 4.60 s`: debajo se descubre el resorte rojo metálico comprimido (`resorte: 0 → 1`).
  3. `4.70–6.20 s`: señal triangular roja `!` parpadea en ritmo determinista.
- **Cámara:** `zoom: [1.05, 1.00]`, `punch: [{ t: tBomba, amp: 0.08 }]`.
- **SFX (6):** `latido_grave` (`enSeg: 0.04, -6`) · `pop_titulo` (`enSeg: 0.10, -7`) · `clank_metal` (`enProgreso: 0.42, -8`) · `bomba_riser_hit` (`enProgreso: 0.56, -6`) · `alerta_ping` (`enProgreso: 0.76, -8`) · `whoosh_corto` (`enProgreso: 0.96, -9`).

#### Beat 13 — `TRAMPA 1: BLOQUEADO` (`87.4 – 94.8 s` · `f2622 – f2844`) — **[RE-GANCHO 3 · CLÍMAX SFX]**
- **Locución (24 palabras):** *"Primera trampa: teléfonos con deuda o reporte. Al principio encienden perfecto, pero semanas después la operadora corta la señal y te quedas con un LADRILLO."*
- **Dirección vocal:** tensión creciente; golpe seco y definitivo en *LADRILLO*.
- **Palabra Bomba:** `LADRILLO` (`fondo: C.rojo, color: #FFF, fs: 64`).
- **Capas y coordenadas:** `heroe`: `crearTelefonoLadrillo(heroe)` en `(360, 605)`.
- **Coreografía temporal (4 eventos):**
  1. `0.20–2.20 s`: teléfono verde encendido con 4 barras de señal llenas (`OK`).
  2. `2.40–4.80 s`: las barras caen una por una (`4 → 3 → 2 → 1 → X ROJA`).
  3. `tBomba − 0.10 s → fin`: cortina de textura transforma la carcasa en bloque de ladrillo gris pesado + sello `BLOQUEADO`.
- **Cámara:** `zoom: [1.00, 1.06]`, `punch: [{ t: tBomba, amp: 0.09 }]`, `sacudidas: [[tBomba, 0.15, 10]]`.
- **SFX (7):** `pop_titulo` (`enSeg: 0.04, -7`) · `click_ui` (`enProgreso: 0.24, -10`) · `click_ui` (`enProgreso: 0.34, -10, tonoSt: -2`) · `glitch_error` (`enProgreso: 0.52, -7`) · `bomba_riser_hit` (`enProgreso: 0.78, -6`) · `impacto_suave` (`enProgreso: 0.84, -6`) · `whoosh_entrada` (`enProgreso: 0.96, -9`).

#### Beat 14 — `TRAMPA 2: PIEZAS FALSAS` (`94.8 – 102.2 s` · `f2844 – f3066`)
- **Locución (24 palabras):** *"Segunda trampa: equipos MAQUILLADOS. Por fuera brillan como nuevos, pero por dentro traen pantalla genérica o una batería gastada que no llega ni a la tarde."*
- **Dirección vocal:** alerta práctica; contraste claro entre *"por fuera"* y *"pero por dentro"*.
- **Palabra Bomba:** `MAQUILLADOS` (`fondo: C.naranja, color: C.tinta, fs: 54`).
- **Capas y coordenadas:** `heroe`: `crearRayosXTelefono(heroe)` en `(360, 605)`.
- **Coreografía temporal (3 eventos):**
  1. `0.20–2.40 s`: carcasa reluciente con destellos falsos (`COMO NUEVO`).
  2. `2.60–5.00 s`: la tapa frontal se desliza hacia la derecha como ventana de rayos X (`apertura: 0 → 1`).
  3. `5.10–7.00 s`: adentro parpadea batería roja `12%` + sello naranja `PANTALLA GENÉRICA`.
- **Cámara:** `zoom: [1.04, 0.99]`, `panX: [8, -8]`, `punch: [{ t: tBomba, amp: 0.08 }]`.
- **SFX (7):** `pop_titulo` (`enSeg: 0.04, -7`) · `bomba_riser_hit` (`enProgreso: 0.24, -6`) · `pagina_voltea` (`enProgreso: 0.38, -8`) · `alerta_ping` (`enProgreso: 0.58, -8, tonoSt: -1`) · `alerta_ping` (`enProgreso: 0.70, -8, tonoSt: 1`) · `tachon_marcador` (`enProgreso: 0.82, -7`) · `barrido_papel` (`enProgreso: 0.96, -9`).

---

### ACTO 5 — LOS 4 FILTROS ANTI-ESTAFA (Fondo `#D8ECFF` · Beats 15–18 · *Pico crescendo SFX*)

#### Beat 15 — `FILTRO 1: REVISA EL IMEI` (`102.2 – 109.6 s` · `f3066 – f3288`)
- **Locución (25 palabras):** *"Por eso existen los cuatro filtros. Primero: revisa el código IMEI antes de pagar. Si tiene reporte de robo o bloqueo de operadora, camina y no mires atrás."*
- **Dirección vocal:** resolutivo y claro; autoridad práctica en *IMEI*.
- **Palabra Bomba:** `IMEI` (`fondo: C.azul, color: #FFF, fs: 72`).
- **Capas y coordenadas:** `heroe`: `crearLupaIMEI(heroe)` en `(360, 605)` + badge superior `FILTRO 1/4`.
- **Coreografía temporal (3 eventos):**
  1. `0.20–2.50 s`: pantalla marca `*#06#` y despliega 15 dígitos en JetBrains Mono.
  2. `tBomba − 0.10 s → 5.00 s`: lupa azul barre los dígitos de izquierda a derecha (`lupaX: 0 → 1`).
  3. `5.10–7.00 s`: sello verde `LIMPIO` arriba y sello rojo tachado `REPORTADO` abajo.
- **Cámara:** `zoom: [0.99, 1.05]`, `punch: [{ t: tBomba, amp: 0.08 }]`.
- **SFX (8):** `pop_titulo` (`enSeg: 0.04, -7`) · `tecla_maquina` (`enProgreso: 0.20, -10`) · `tecla_maquina` (`enProgreso: 0.28, -10, tonoSt: 2`) · `alerta_ping` (`enProgreso: 0.40, -8`) · `bomba_riser_hit` (`enProgreso: 0.46, -6`) · `sello_llenado` (`enProgreso: 0.72, -7`) · `tachon_marcador` (`enProgreso: 0.84, -8`) · `whoosh_corto` (`enProgreso: 0.96, -9`).

#### Beat 16 — `FILTRO 2: BATERÍA Y PANTALLA` (`109.6 – 117.2 s` · `f3288 – f3516`)
- **Locución (25 palabras):** *"Segundo: prueba cámaras, carga, altavoces y salud de BATERÍA en persona. Que la pantalla responda suave y que no tenga cuentas ajenas bloqueando el inicio."*
- **Dirección vocal:** ágil, formato checklist rítmico; golpe claro en *BATERÍA*.
- **Palabra Bomba:** `BATERÍA` (`fondo: C.verde, color: C.tinta, fs: 64`).
- **Capas y coordenadas:** `heroe`: `crearChecklistPruebas(heroe)` en `(360, 605)` + badge `FILTRO 2/4`.
- **Coreografía temporal (4 eventos):** las 4 estaciones laterales se encienden con check verde SVG en secuencia exacta: `CÁMARA` (`1.2s`) → `CARGA` (`2.4s`) → `BATERÍA ≥85%` (`tBomba`) → `SIN CUENTA` (`5.6s`).
- **Cámara:** `zoom: [1.03, 0.99]`, `rot: [0.3, -0.3]`, `punch: [{ t: tBomba, amp: 0.08 }]`.
- **SFX (7):** `pop_titulo` (`enSeg: 0.04, -7`) · `click_ui` (`enProgreso: 0.20, -10`) · `click_ui` (`enProgreso: 0.34, -10, tonoSt: 1`) · `click_ui` (`enProgreso: 0.48, -10, tonoSt: 2`) · `bomba_riser_hit` (`enProgreso: 0.56, -6`) · `cierre_feliz` (`enProgreso: 0.80, -8`) · `pagina_voltea` (`enProgreso: 0.96, -9`).

#### Beat 17 — `FILTRO 3: PISO DE REVENTA` (`117.2 – 125.6 s` · `f3516 – f3768`) — **[PAGO DEL BUCLE ABIERTO]**
- **Locución (28 palabras):** *"Y el tercero, el que casi nadie aplica: busca hoy mismo en cuánto se vende ese modelo usado. Si no lo compras al menos quince por ciento abajo, no es GANGA."*
- **Dirección vocal:** emoción de revelación en *"Y el tercero"*; golpe concluyente en *GANGA*.
- **Palabra Bomba:** `GANGA` (`fondo: C.oro, color: C.tinta, fs: 68`).
- **Capas y coordenadas:** `heroe`: `crearCandadoReventa(heroe)` en `(360, 605)` + badge `FILTRO 3/4`.
- **Coreografía temporal (4 eventos):**
  1. `0.20–1.80 s`: regresa la tarjeta `3` con el candado rojo del Beat 03; entra llave dorada y **abre el candado** (`abierto: 0 → 1`).
  2. `2.00–4.40 s`: la tarjeta se expande a calculadora editorial mostrando `MERCADO: $650` (`EJEMPLO`).
  3. `4.60–6.20 s`: baja barra `-15%` hasta `TU TOPE: $550`.
  4. `tBomba − 0.08 s → fin`: sello verde/oro `COMPRA SEGURA` + anillo expansivo.
- **Cámara:** `zoom: [1.00, 1.07]`, `punch: [{ t: 1.5, amp: 0.07 }, { t: tBomba, amp: 0.09 }]`, `sacudidas: [[tBomba, 0.14, 9]]`.
- **SFX (8):** `llave_abrir` (`enSeg: 0.12, -7`) · `clank_metal` (`enProgreso: 0.18, -8`) · `odometro_rodar` (`enProgreso: 0.42, -8`) · `alerta_ping` (`enProgreso: 0.60, -8`) · `bomba_riser_hit` (`enProgreso: 0.78, -6`) · `anillo_tintineo` (`enProgreso: 0.83, -7`) · `sello_llenado` (`enProgreso: 0.89, -7`) · `whoosh_entrada` (`enProgreso: 0.96, -9`).

#### Beat 18 — `FILTRO 4: TRATO SEGURO` (`125.6 – 132.8 s` · `f3768 – f3984`)
- **Locución (23 palabras):** *"Cuarto: nunca transfieras por adelantado. Reúnete en un lugar PÚBLICO con cámaras, prueba tu propio chip adentro y paga solo cuando todo esté verificado."*
- **Dirección vocal:** protector, claro, sin rodeos; peso en *PÚBLICO*.
- **Palabra Bomba:** `PÚBLICO` (`fondo: C.azul, color: #FFF, fs: 66`).
- **Capas y coordenadas:** `heroe`: `crearTratoSeguro(heroe)` en `(360, 605)` + badge `FILTRO 4/4`.
- **Coreografía temporal (3 eventos):**
  1. `0.20–2.40 s`: arriba, tarjeta `TRANSFERENCIA ADELANTADA` tachada con gran `X` roja.
  2. `tBomba − 0.10 s → 4.80 s`: abajo, ícono de centro comercial/cámara + chip SIM encajando en el teléfono.
  3. `5.00–6.80 s`: sello verde `PAGO VERIFICADO`.
- **Cámara:** `zoom: [1.04, 1.00]`, `punch: [{ t: tBomba, amp: 0.08 }]`.
- **SFX (7):** `pop_titulo` (`enSeg: 0.04, -7`) · `tachon_marcador` (`enProgreso: 0.22, -7`) · `encaje_pvc` (`enProgreso: 0.46, -8`) · `bomba_riser_hit` (`enProgreso: 0.52, -6`) · `sello_goma` (`enProgreso: 0.76, -7`) · `cierre_feliz` (`enProgreso: 0.86, -8`) · `barrido_papel` (`enProgreso: 0.96, -9`).

---

### ACTO 6 — VEREDICTO, TARJETA GUARDABLE Y LOOP (Fondo `#F6EFE0` · Beats 19–20 · *Aterrizaje 90–100 %*)

#### Beat 19 — `ESTRENAR SIN DEUDAS` (`132.8 – 140.2 s` · `f3984 – f4206`)
- **Locución (24 palabras):** *"Pero si aplicas estos cuatro filtros, estrenas un gama alta cada año SIN DEUDAS, sin intereses y dejando que otro pague la caída de precio."*
- **Dirección vocal:** alivio y cierre triunfal sin exagerar; firme en *SIN DEUDAS*.
- **Palabra Bomba:** `SIN DEUDAS` (`fondo: C.verde, color: C.tinta, fs: 58`).
- **Capas y coordenadas:** `heroe`: `crearCierreGuardable(heroe, { modo: 'resumen' })` en `(360, 605)`.
- **Coreografía temporal (3 eventos):**
  1. `0.20–2.60 s`: recibo `DEUDA 24 MESES` se tacha en rojo y cae fuera de cuadro.
  2. `tBomba − 0.10 s → 5.20 s`: teléfono gama alta brilla al centro rodeado por los 4 checks verdes en órbita.
  3. `5.40–7.00 s`: placa tinta/oro `AHORRO REAL CADA AÑO`.
- **Cámara:** `zoom: [0.99, 1.04]`, `punch: [{ t: tBomba, amp: 0.07 }]`.
- **SFX (5):** `pop_titulo` (`enSeg: 0.04, -7`) · `tachon_marcador` (`enProgreso: 0.34, -8`) · `bomba_riser_hit` (`enProgreso: 0.56, -7`) · `anillo_tintineo` (`enProgreso: 0.78, -8`) · `whoosh_corto` (`enProgreso: 0.96, -9`).

#### Beat 20 — `¿CAJA NUEVA O SEMINUEVO?` (`140.2 – 150.0 s` · `f4206 – f4500`) — **[TARJETA GUARDABLE + DEBATE + CIERRE RITUAL + LOOP]**
- **Locución (26 palabras):** *"Al final, ya puedes DECIDIR con números antes de romper ese sello. Dime la verdad: ¿eres equipo caja nueva sellada, o equipo seminuevo inteligente?"*
- **Dirección vocal:** pausa suave al inicio; sonrisa conversacional; entonación genuina de debate en los dos equipos. *(Contiene `"ya puedes"` → aprueba puerta QA `cierre_ritual`.)*
- **Palabra Bomba:** `DECIDIR` (`fondo: C.amarillo, color: C.tinta, fs: 66`).
- **Capas y coordenadas:** `heroe`: `crearCierreGuardable(heroe, { modo: 'final' })` en `(360, 600)` + `crearCajaSello` oculta lista para los últimos 0.6 s.
- **Coreografía temporal (3 eventos):**
  1. `0.20–5.20 s`: **Tarjeta guardable** tinta oscura `#111827` con borde grueso y texto crema ultra legible (`560×370`): **`4 FILTROS ANTI-ESTAFA`**: `1. IMEI LIMPIO` · `2. BATERÍA Y PANTALLA` · `3. -15% REVENTA` · `4. LUGAR PÚBLICO`. Quieta durante ≥ 3.2 s para poder guardar/capturar.
  2. `5.30–9.00 s`: debajo aparecen dos bandos enfrentados con rebote: `CAJA SELLADA` (rojo) vs. `SEMINUEVO` (verde) + pregunta `¿DE QUÉ EQUIPO ERES?`.
  3. `9.10–9.80 s`: corte seco al encuadre exacto de `crearCajaSello` del Frame 0 (loop perfecto).
- **Cámara:** `zoom: [1.03, 1.00]`, `punch: [{ t: tBomba, amp: 0.06 }]`.
- **SFX (4):** `pop_titulo` (`enSeg: 0.10, -7`) · `bomba_riser_hit` (`enProgreso: 0.24, -8`) · `cierre_feliz` (`enProgreso: 0.62, -9`) · `tictac_reloj` (`enProgreso: 0.94, -11`).

---

## 4. Ingeniería de Audio completa

### 4.1 Música de fondo (reutilizar pista estándar — 0 scripts nuevos)
- **Pista obligatoria:** `fondo_adictivo_v1` (`libreria/audio/musica/fondo_adictivo_v1.wav`, ya existe en el repo; **NO crear `generar_musica.py`**).
- En `guion.json`: `pista: "fondo_adictivo_v1"`, `loop: true`, `volumenDb: -12`, `ducking: { threshold: 0.08, ratio: 3.0, attack: 20, release: 220 }`, `fadeInSeg: 0.3`, `fadeOutSeg: 1.2`.

### 4.2 Mezcla y Masterización (`mezcla_pro.mjs`)
- En `guion.json`: `volumenDb: -12`, `ducking: { threshold: 0.08, ratio: 3.0, attack: 20, release: 220 }`, `fadeInSeg: 0.3`, `fadeOutSeg: 1.2`.
- Ejecutar `npm run mezcla:pro -- --proyecto=telefono_segunda_mano --publicar`.
- Objetivos medidos: **−14 LUFS integrado (±1)**, **pico verdadero ≤ −1.5 dBTP**, compatibilidad mono verificada y **prueba silenciosa** (todo comprensible sin audio).

---

## 5. Plan de Ejecución en 2 Compuertas / 2 Fases (Cero Desperdicio de Tokens)

> **Regla de aislamiento de lectura (obligatoria):** el agente ejecutor **SOLO** puede leer este plan y [`reglas/API_LIBRERIA.md`](../../reglas/API_LIBRERIA.md) (78 líneas). **Queda estrictamente prohibido abrir archivos fuente de `libreria/` ni `utileria/` de proyectos anteriores.** Todo se construye sobre `componerBeatPapel2D`, `secuenciaTransiciones`, `crearSincronizadorAnclas`, `aplicarEntrada2D`, `validarCajaSegura`, `crearFXPantalla` y los esqueletos de `--modo=papel2d`.

### FASE 1 / COMPUERTA 1 — Guion, Audio y QA sin Navegador (`0` tokens visuales)
**Regla dura:** prohibido crear `utileria/ilustraciones.js` ni escribir un solo `beat_NN.js` hasta que `--solo-guion-audio` quede **100 % en verde**.

1. **1A · Pre-vuelo + Manifiesto + Guion (cero scripts de música ni archivos visuales todavía):**
   - Correr `npm run pre:vuelo`.
   - Crear **solo** `proyectos/telefono_segunda_mano/proyecto.json`, `guion.json` (los 20 beats literales de §3 usando `musica.pista = "fondo_adictivo_v1"`, `pausaPreSeg: 0.08`, `pausaPostSeg: 0.32` y los **110 SFX** exactos) y `utileria/definir_bombas.mjs`. **No crear `generar_musica.py` ni todavía `index.html`, `proyecto.js`, `utileria/etiqueta.js`, `ilustraciones.js` ni `beats/*.js`.**
2. **1B · Generación de Voz, Alineación y Validación Compuerta 1 (`--solo-guion-audio`):**
   ```bash
   npm run pre:vuelo -- --proyecto=telefono_segunda_mano --solo-sintaxis
   npm run audio -- --proyecto=telefono_segunda_mano
   npm run anclas:palabras -- --proyecto=telefono_segunda_mano
   node proyectos/telefono_segunda_mano/utileria/definir_bombas.mjs
   node scripts/auditoria_qa.mjs --proyecto=telefono_segunda_mano --solo-guion-audio
   node scripts/estado_plan.mjs --proyecto=telefono_segunda_mano
   ```
   - Inspecciona `salida/telefono_segunda_mano/qa_guion_audio.json`. Si falla o alerta `ritmo_wpm`, `duracion_total`, `beat_duracion_extrema`, `pausa_media`, `conectores_giro`, `cierre_ritual` o `formula_curva_sfx_crescendo`, **ajusta `guion.json` y vuelve a correr hasta quedar en verde**.
3. **1C · Medición real de tokens al cerrar Fase 1:**
   ```bash
   npm run tokens:runs
   ```
   - Comparar el consumo **real** registrado en `salida/telefono_segunda_mano/gasto_tokens.json` contra la línea base de **545,827 tokens** de `cuenta_congelada`.
- **GATE 1 (bloqueante):** `npm run pre:vuelo` verde · 20/20 voces + `anclasPalabras.js` + 20/20 bombas · `qa_guion_audio.json` en verde (≥ 85/100 sin fallos de guion/SFX) · `npm run tokens:runs` ejecutado.

---

### FASE 2 / COMPUERTA 2 — Esqueletos, Fábrica SVG y Tandas de 5 Beats (Misma Sesión)
> **Anti-timeout y caché de contexto:** continuar siempre la **misma sesión** de agente; dividir la programación visual en **4 tandas cortas de 5 beats** (≤ 6–8 min por tanda) en lugar de pedir los 20 beats de golpe.

1. **2A · Lectura única + Esqueletos + Fábrica Visual Propia (`utileria/`):**
   - Leer **únicamente** `reglas/API_LIBRERIA.md` (78 líneas).
   - Generar esqueletos oficiales sin gastar tokens:
     ```bash
     npm run esqueleto:beat -- --proyecto=telefono_segunda_mano --modo=papel2d --todos
     ```
   - Crear `index.html`, `proyecto.js`, `utileria/etiqueta.js` (paleta `C` de §2.1, `FONDO_BEAT`, `BOMBAS`, helpers `crearDecorFondo` y `etiquetaVertical`, reutilizando `componerBeatPapel2D` y `secuenciaTransiciones` de `@libreria/papel2d/index.js` — sin reescribir motor propio) y `utileria/ilustraciones.js` con los **18 props SVG vectoriales** (`objeto(padre, html, w, h)`, trazos `5–6 px` en `#111827`, cero emojis, cero `Math.random()`):
     - `crearCajaSello` (`340×380`) · `crearCicloReventa` (`540×420`) · `crearCuadriculaFiltros` (`540×430`) · `crearEtiquetaPrecio` (`380×410`) · `crearGraficaDepreciacion` (`560×400`) · `crearComparativaDuenos` (`560×400`) · `crearSiluetasCuotas` (`560×430`) · `crearTelefonoBoomerang` (`540×420`) · `crearBalanzaPaciencia` (`560×400`) · `crearSelloMargen` (`540×410`) · `crearPuertaTrampa` (`460×410`) · `crearTelefonoLadrillo` (`440×420`) · `crearRayosXTelefono` (`540×410`) · `crearLupaIMEI` (`540×420`) · `crearChecklistPruebas` (`560×420`) · `crearCandadoReventa` (`540×420`) · `crearTratoSeguro` (`540×420`) · `crearCierreGuardable` (`580×440`).
   - Validar con `npm run pre:vuelo -- --proyecto=telefono_segunda_mano --solo-sintaxis` y registrar con `npm run tokens:runs`.

2. **2B · Integración en 4 Tandas de 5 Beats (regla 80/20: 15–40 líneas por beat, cero SVG inline):**
   - **Tanda 1 (Beats 01–05):** integrar sobre esqueletos → `npm run pre:vuelo -- --proyecto=telefono_segunda_mano --solo-sintaxis` → `npm run ver:beats -- --proyecto=telefono_segunda_mano --beats=1..5` → abrir `ver_beats.png` con visión y corregir → `npm run tokens:runs`. *(Beat estrella: B01 portada/gancho).*
   - **Tanda 2 (Beats 06–10):** continuar misma sesión → integrar → `npm run ver:beats -- --proyecto=telefono_segunda_mano --beats=6..10` → revisar con visión → `npm run tokens:runs`. *(Beat estrella: B08 espejo 24 cuotas).*
   - **Tanda 3 (Beats 11–15):** continuar misma sesión → integrar → `npm run ver:beats -- --proyecto=telefono_segunda_mano --beats=11..15` → revisar con visión → `npm run tokens:runs`. *(Beat estrella: B13 ladrillo bloqueado).*
   - **Tanda 4 (Beats 16–20):** continuar misma sesión → integrar → `npm run ver:beats -- --proyecto=telefono_segunda_mano --beats=16..20` → revisar con visión → `npm run tokens:runs`. *(Beats estrella: B17 candado + B20 tarjeta guardable/loop).*

3. **2C · QA Completo, Masterización y Render Incremental:**
   ```bash
   npm run pre:vuelo
   npm run mezcla:pro -- --proyecto=telefono_segunda_mano --publicar
   npm run preview -- --proyecto=telefono_segunda_mano
   npm run qa -- --proyecto=telefono_segunda_mano
   npm run render:rapido -- --proyecto=telefono_segunda_mano
   ```
   - Objetivo: Fórmula Stupy Doo **≥ 85/100** y mezcla a **−14 LUFS / ≤ −1.5 dBTP**.

4. **2D · Medición Real de Tokens y Cierre (Benchmark vs. `cuenta_congelada`):**
   ```bash
   npm run tokens:runs
   npm run aprendizajes
   npm run mapa
   ```
   - Verificar consumo **real** (no estimado) en `salida/telefono_segunda_mano/gasto_tokens.json` y compararlo directamente contra los **545,827 tokens** reales de `cuenta_congelada`.

### 5.1 Prompts listos para pegar al agente ejecutor
- **Prompt Compuerta 1 (Fase 1):** *"Lee el bloque AUTO al inicio y §3, §4, §5 de `proyectos/telefono_segunda_mano/PLAN_MAESTRO_VIRAL.md`. PROHIBIDO leer archivos fuente de `libreria/` o `utileria/` de proyectos viejos, PROHIBIDO crear `generar_musica.py` (usa `fondo_adictivo_v1`) y PROHIBIDO crear archivos visuales todavía. Crea solo `proyecto.json`, `guion.json` y `utileria/definir_bombas.mjs`, corre `pre:vuelo`, genera voz + `anclas:palabras` + `definir_bombas.mjs` + `auditoria_qa.mjs --proyecto=telefono_segunda_mano --solo-guion-audio` hasta quedar en verde, y cierra con `node scripts/estado_plan.mjs --proyecto=telefono_segunda_mano && npm run tokens:runs`."*
- **Prompt Compuerta 2 (por tanda, continuando la misma sesión — CON PUERTA ANTI-POWERPOINT):** *"Lee ÚNICAMENTE `reglas/API_LIBRERIA.md` (78 líneas) y `proyectos/telefono_segunda_mano/PLAN_MAESTRO_VIRAL.md` (bloque AUTO, §2.4, §3 y §5 Compuerta 2). PROHIBIDO abrir archivos fuente de `libreria/` o `utileria/` de proyectos viejos. Confirma que `salida/telefono_segunda_mano/qa_guion_audio.json` está en verde. Genera esqueletos con `npm run esqueleto:beat -- --proyecto=telefono_segunda_mano --modo=papel2d --todos` (si aún no existen) y en esta tanda programa SOLO los beats `X..Y` respetando §2.4: (a) CERO cajas-con-texto, solo props ilustrados animables a escala `440–580 px`; (b) puebla SIEMPRE las 4 capas `fondo`, `medio`, `heroe` y `frente` + `crearFXPantalla`; (c) recuerda que `t` en `render(o, t, ctx)` está en SEGUNDOS reales (`0 → dur`), repartiendo Fase A, transformación física en `tBomba` (Fase B) y vida continua hasta `dur` (Fase C). Corre `pre:vuelo --solo-sintaxis` + `ver:beats --beats=X..Y`, ABRE `ver_beats.png` con visión y RECHAZA/re-anima cualquier beat congelado o estilo letrero. Al aprobar, cierra con `node scripts/estado_plan.mjs --proyecto=telefono_segunda_mano --visto=X-Y && npm run tokens:runs` comparando contra los 545,827 tokens de `cuenta_congelada`."*

---

## 6. Publicación en Facebook (Portada, Copy y Primer Comentario)

- **Portada manual:** Frame 0 (`NO COMPRES NUEVO` + caja con sello rojo rasgándose + `-$300`).
- **Copy listo para pegar:**
```text
Cuando rompes el sello de un teléfono nuevo, ya perdiste cientos de dólares 📉

Así es como mucha gente usa un gama alta cada año casi gratis (y los 4 filtros para que no te estafen):

🔎 1. Revisa el IMEI antes de pagar
🔋 2. Prueba batería, pantalla y que no tenga cuentas
🏷️ 3. Cómpralo al menos 15 % debajo de su precio de reventa
🤝 4. Trato en lugar público y cero adelantos

¿Tú eres equipo caja nueva sellada o equipo seminuevo inteligente? 👇

Contenido informativo de finanzas personales.

#FinanzasPersonales #AhorroInteligente #ComprasInteligentes
```
- **Primer comentario fijado (autor, a los 1–2 min):**
  > *"Si compraras teléfono mañana, ¿cuál es el miedo #1 que te frena para comprar uno de segunda mano? (batería, garantía, estafas…)"*
- **Metas en Meta Business Suite (2 h · 24 h · 72 h):** retención a 3 s `≥ 60–65 %` · promedio de reproducción `≥ 28–35 %` (~42–52 s) · compartidos + guardados `≥ 1.5–2 %`.
