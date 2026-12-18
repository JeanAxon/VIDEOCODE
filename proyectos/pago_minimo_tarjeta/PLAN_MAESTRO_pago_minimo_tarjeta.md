# PLAN MAESTRO VIRAL — `pago_minimo_tarjeta`
> **«Lo que pasa el día que pagas solo el mínimo de tu tarjeta de crédito»**
>
> **Motor:** VIDEOCODE · Papel 2D Cinético de Estudio (`@libreria/papel2d/index.js`)
> **Formato:** `720×1280` (render maestro `1080×1920` @ 30 fps) · Vertical `9:16` · Duración objetivo: **2:18 – 2:26 (138–146 s · 22 beats)**
> **Idioma y audiencia:** Español neutro panhispánico · Optimizado para **EE. UU. hispano + México** (~60 % de la audiencia comprobada de la cuenta) y extensible a toda Latinoamérica.
> **Aviso editorial obligatorio:** Contenido informativo y educativo; no constituye asesoría financiera.

<!-- AUTO:ESTADO_PLAN:INICIO -->
## Estado vivo automático *(0 tokens · actualizado: 4/12/2026, 08:42:04)*
> **No edites este bloque a mano.** Refresca con `node scripts/estado_plan.mjs --proyecto=pago_minimo_tarjeta` · Marca tandas revisadas con visión con `--visto=1-6`, `--visto=7-12`, `--visto=13-18`, `--visto=19-22`, `--visto=mp4`.

**Progreso:** **9/9 pasos listos** · **Gasto:** 422,675 tokens (estimados) · 23% menos vs. `cuenta_congelada` (545,827)

### ✅ PROYECTO COMPLETO — Listo para publicar en Facebook Reels *(pendiente escucha humana final de `mezcla_pro.wav`)* .

| Hecho | ID | Paso | Evidencia real en disco |
|---|---|---|---|
| [x] | C1.1 | Guion y manifiesto (`proyecto.json` + `guion.json`) | 22 beats · música: fondo_adictivo_v1 |
| [x] | C1.2 | Voz TTS + alineación (`audio` + `anclas:palabras`) | audio OK · anclas OK |
| [x] | C1.3 | Compuerta 1 QA (`--solo-guion-audio`) | puertas 16/16 · Stupy Doo 100/100 (VERDE) |
| [x] | C2.0 | Base visual + esqueletos (`--modo=papel2d`) + utilería SVG | index:OK · proyecto.js:OK · utilería:1 · beats:22/22 |
| [x] | C2.1 | Tanda visual beats 1..6 + visión | revisado con visión (hash 431723c62b6f) |
| [x] | C2.2 | Tanda visual beats 7..12 + visión | revisado con visión (hash 7fd2f8393b64) |
| [x] | C2.3 | Tanda visual beats 13..18 + visión | revisado con visión (hash c028ec96b265) |
| [x] | C2.4 | Tanda visual beats 19..22 + visión | revisado con visión (hash edb1dfcfbc66) |
| [x] | C2.5 | QA completo + mezcla pro (`−14 LUFS`) + render MP4 | qa:puertas 16/19 (100/100) · mezcla_pro:OK · mp4:OK y verificado |
<!-- AUTO:ESTADO_PLAN:FIN -->

---

## 0. Por qué este tema es una bomba viral (y qué heredamos de los ganadores)

1. **Error financiero masivo e invisible:** millones de personas eligen el botón de "pago mínimo" cada mes creyendo que *"van al corriente"*, sin darse cuenta de que el interés compuesto en contra convierte una compra normal en una deuda de años.
2. **Anunciantes de máximo CPM en Meta:** tarjetas de crédito, banca personal, consolidación de deuda, *credit score* y educación financiera.
3. **Veracidad matemática y cero cifras inventadas:** el cálculo central de B05–B07 está marcado explícitamente como **`EJEMPLO`** hipotético y verificado al centavo (`$1,000` al `36 %` anual = `3 %` mensual = `$30` de interés el mes 1; con un pago mínimo de `$40`, `$30` se evaporan en intereses y solo `$10` reducen capital). Cero marcas bancarias reales.
4. **Huella 100 % original frente a los demás proyectos:** concepto visual propio (**«La cinta sin fin»**: recibo térmico de papel + cinta caminadora roja + billetes que se parten `30 / 10`), música nueva (`fondo_cinta_v1.wav` en Fa# menor, 126 BPM) y guion nuevo.

---

## 1. Estrategia especializada de viralidad (Ganchos, Retención, Comentarios y Compartidas)

### 1.1 Ingeniería del Gancho (0.0 s – 4.8 s) — Meta: retención a 3 s ≥ 65 %
- **Frame 0 = Portada sin fundido (`X6_INICIAL`):** Fondo carbón `#15171C`. Al centro, un estado de cuenta blanco gigante con el botón rojo `PAGO MÍNIMO` conectado a una **cinta caminadora roja** sobre la que corre un billete verde sin avanzar. Titular arriba: **`EL PAGO MÍNIMO`** (`MÍNIMO` en amarillo `#FFD23F`).
- **Frase 1 (choque directo, sin saludos):** *"El día que pagas solo el mínimo de tu tarjeta, el banco no celebra que estés pagando: celebra que vas a tardar años en salir."*
- **Ganchos alternativos A/B (solo si 3 s < 55 % a las 2 h, en pieza nueva):**
  - **Gancho B:** *"Pagar el mínimo de tu tarjeta no te saca de deudas: es la cuota de entrada a la trampa más rentable del banco."*
  - **Gancho C:** *"¿Ves ese botón que dice pago mínimo en la app de tu banco? Mira adónde se va realmente tu dinero cuando lo aprietas."*

### 1.2 Arquitectura de Retención (> 2 min · 1 bucle abierto + 4 re-ganchos cada ~22 s)

| Minuto | Beat | Mecanismo de retención | Línea exacta |
|---|---|---|---|
| `0:00` | B01 | **Gancho de choque** | *"El banco no celebra que estés pagando: celebra que vas a tardar años en salir."* |
| `0:12` | B03 | **Bucle abierto maestro** | *"En tu estado de cuenta hay tres cifras clave, y la tercera es la única que el banco esconde en letra pequeña."* (Cifra #3 tapada con candado `???` hasta B17). |
| `0:24` | B04→B05 | **Re-gancho 1 (ejemplo tangible)** | *"Mira un ejemplo simple. Imagina una deuda de mil dólares..."* |
| `0:50` | B08→B09 | **Re-gancho 2 (escalada oculta)** | *"Pero los intereses no son el único problema. Tu puntaje de crédito baja aunque pagues puntual."* |
| `1:14` | B12 | **Espejo emocional (compartidos)** | Silencio táctico `0.30 s` + 3 siluetas: *"¿Quién en tu casa paga solo el mínimo?"* |
| `1:21` | B13→B14 | **Re-gancho 3 (botón exacto por país)** | *"Ahora mira el nombre exacto del botón que debes elegir en la app según tu país."* |
| `1:45` | B17 | **Pago del bucle abierto** | Se destapa la **Cifra #3**: `EL CUADRO FINAL DE AÑOS PAGANDO EL MÍNIMO`. |
| `1:58` | B19 | **Re-gancho 4 (alivio si no alcanza)** | *"¿Y si este mes de verdad no llegas al total?"* |

### 1.3 Matriz «Una Señal, Un Disparador» (cero cebos penalizados por Meta)

| Señal de Meta | Disparador psicológico | Implementación exacta en el video |
|---|---|---|
| **COMPARTIDOS / DM** | «Conozco a alguien que vive pagando el mínimo» | **Beat 12 (Espejo):** 3 siluetas mirando su celular (`PAREJA`, `FAMILIAR`, `AMIGO`) con `?`; la central se ilumina en `#FFD23F` con cartel `¿QUIÉN PAGA SOLO EL MÍNIMO?` + silencio `0.30 s`. |
| **COMENTARIOS** | 2 bandos claros + historias de superación | **Beat 22:** *"¿Tú usas tarjeta de crédito o prefieres puro efectivo?"* + **Primer comentario fijado:** *"¿Alguna vez sentiste que tu deuda de tarjeta no bajaba nada aunque pagabas cada mes? ¿Cómo lograste salir?"* |
| **GUARDADOS** | Guía práctica de botones + 3 pasos | **Tarjeta final guardable (Beat 22, visible ≥ 2.5 s):** Los **3 pasos para romper el mínimo** (1. Pago total / *Statement Balance* · 2. Congela esa tarjeta · 3. Abona extra al capital). |
| **REPETICIONES / LOOP** | Empalme Beat 22 → Frame 0 | En los últimos 6 frames, la cinta caminadora se frena en verde y corta limpio al estado de cuenta de Frame 0 + `tictac_reloj`. |

---

## 2. Guion maestro completo (22 beats · 478 palabras · ~199 WPM · ~2:22)

> **Regla crítica verificada:** todas las 22 palabras en **Bomba literal** aparecen **textualmente** en la locución de su beat para `definir_bombas.mjs`.
> **Calibración QA (Fórmula Stupy Doo ≥ 90/100):** `pausaPreSeg: 0.05`, `pausaPostSeg: 0.22` (`0.34` en B12 y B21). Conectores de giro en 12/22 beats (55 %).

| # | Acto | Dur. est. | Pal. | Titular (`TITULO`) | Acento titular | Bomba literal (`BOMBAS`) | Dirección de voz / énfasis | Locución exacta (`guion.json`) |
|---|---|---:|---:|---|---|---|---|---|
| **01** | Gancho | 5.5 s | 22 | `EL PAGO MÍNIMO` | `MÍNIMO` | `AÑOS` | Contundente en *tardar AÑOS en salir* | *"El día que pagas solo el mínimo de tu tarjeta, el banco no celebra que estés pagando: celebra que vas a tardar años en salir."* |
| **02** | Gancho | 5.8 s | 21 | `NO ES IR AL DÍA` | `DÍA` | `CINTA` | Contraste alivio → golpe en *CINTA* | *"Ese monto chiquito te da alivio en el momento. Pero en realidad es como correr en una cinta que avanza hacia atrás."* |
| **03** | Gancho *(Bucle)* | 6.0 s | 21 | `TRES CIFRAS CLAVE` | `TRES` | `TERCERA` | Voz misteriosa en *y la TERCERA...* | *"En tu estado de cuenta hay tres cifras clave, y la tercera es la única que el banco esconde en letra pequeña."* |
| **04** | Gancho | 5.6 s | 20 | `PARA QUÉ SIRVE` | `SIRVE` | `MULTA` | Directo y seco en *evitar la MULTA* | *"El pago mínimo solo sirve para una cosa: evitar la multa por retraso. Casi nunca está diseñado para terminar tu deuda."* |
| **05** | La Trampa | 6.4 s | 23 | `EJEMPLO: MIL DÓLARES` | `EJEMPLO` | `EJEMPLO` | Didáctico, ritmo parejo | *"Mira un ejemplo simple. Imagina una deuda de mil dólares con una tasa del treinta y seis por ciento anual, es decir, tres por ciento al mes."* |
| **06** | La Trampa | 6.2 s | 22 | `ADÓNDE VA TU PAGO` | `PAGO` | `DIEZ` | Incredulidad en *y solo DIEZ bajan tu deuda* | *"Ese mes el interés solo ya son treinta dólares. Si pagas un mínimo de cuarenta, treinta se esfuman en intereses y solo diez bajan tu deuda."* |
| **07** | La Trampa | 6.2 s | 22 | `INTERÉS SOBRE INTERÉS` | `INTERÉS` | `DOBLE` | Énfasis grave en *más del DOBLE* | *"El mes siguiente te cobran interés otra vez sobre lo que quedó. Así una compra de un día puede terminar costándote más del doble."* |
| **08** | La Trampa | 6.2 s | 21 | `SI SIGUES COMPRANDO` | `COMPRANDO` | `CRECE` | Urgencia en *la deuda CRECE más rápido* | *"Y si mientras pagas el mínimo sigues pasando la tarjeta en el súper o la gasolina, la deuda crece más rápido de lo que pagas."* |
| **09** | Daño Oculto | 6.4 s | 22 | `USO DE TU LÍNEA` | `LÍNEA` | `PUNTAJE` | Giro claro en *PERO los intereses no son...* | *"Pero los intereses no son el único problema. Cuando mantienes tu tarjeta casi al tope, tu puntaje de crédito baja aunque pagues puntual."* |
| **10** | Daño Oculto | 6.2 s | 21 | `CRÉDITOS MÁS CAROS` | `CAROS` | `SATURADO` | Serio en *por parecer SATURADO* | *"Meses después pides un préstamo para un auto o una casa, y el banco te cobra una tasa más alta por parecer saturado."* |
| **11** | Daño Oculto | 6.0 s | 20 | `MESES SIN INTERESES` | `PIERDES` | `PIERDES` | Golpe seco en *PIERDES el beneficio* | *"Además, en muchos bancos, si caes en el mínimo pierdes el beneficio de los meses sin intereses y todo empieza a cobrar tasa normal."* |
| **12** | Daño Oculto *(Espejo)* | 6.8 s | 22 | `LA TRAMPA DEL ALIVIO` | `MÍNIMO` | `MÍNIMO` | **Silencio 0.30 s** tras *Dime la verdad...* | *"El pago mínimo se siente como un respiro hoy, pero es una factura gigante mañana. Dime la verdad... ¿quién en tu casa paga solo el mínimo?"* |
| **13** | Por País | 5.4 s | 18 | `EL BOTÓN CORRECTO` | `BOTÓN` | `BOTÓN` | Giro de energía, ágil | *"Ahora mira el nombre exacto del botón que debes elegir en la app de tu banco según tu país."* |
| **14** | Por País *(MX)* | 6.8 s | 23 | `MÉXICO: SIN INTERESES` | `MÉXICO` | `CERO` | Contundente en *el interés es CERO* | *"En México ignora el pago mínimo y busca siempre la línea que dice pago para no generar intereses. Ahí el interés que pagas es cero."* |
| **15** | Por País *(EE. UU.)* | 6.8 s | 24 | `EE. UU.: STATEMENT BALANCE` | `STATEMENT` | `STATEMENT` | Pronunciación clara de *statement balance* | *"En Estados Unidos no elijas minimum payment. Selecciona statement balance cada mes; así mantienes tu credit score alto y cero intereses de APR."* |
| **16** | Por País *(Latam)* | 6.2 s | 21 | `LATAM: PAGO DE CONTADO` | `CONTADO` | `CONTADO` | Claro y práctico en *pago de CONTADO* | *"En Colombia, Perú, Ecuador y el resto de Latinoamérica busca pago total del periodo o pago de contado antes de tu fecha límite."* |
| **17** | Solución *(Pago #3)* | 6.8 s | 24 | `LA CIFRA 3 ESCONDIDA` | `CUADRO` | `CUADRO` | Clímax revelador en *el CUADRO final* | *"Y aquí está la cifra tres que casi nadie lee: el cuadro final de tu estado de cuenta que te muestra cuántos años tardarías pagando solo el mínimo."* |
| **18** | Solución | 6.4 s | 22 | `SALIR DE LA CINTA` | `CAPITAL` | `CAPITAL` | Resolutivo, 1-2-3 rítmico | *"Para romper el ciclo haz tres cosas: deja de usar esa tarjeta, paga siempre arriba del mínimo y abona cada extra directo al capital."* |
| **19** | Solución | 6.4 s | 22 | `¿Y SI NO TE ALCANZA?` | `ALCANZA` | `FIJOS` | Empático en *pagos FIJOS con tasa menor* | *"¿Y si este mes de verdad no llegas al total? Llama al banco antes de atrasarte y pregunta por un plan de pagos fijos con tasa menor."* |
| **20** | Solución | 6.0 s | 20 | `USA LA TARJETA BIEN` | `HERRAMIENTA` | `HERRAMIENTA` | Firme y luminoso en *HERRAMIENTA* | *"La tarjeta de crédito no es dinero extra: es una herramienta de pago. Si la liquidas cada mes, el que gana eres tú."* |
| **21** | Cierre Práctico | 6.4 s | 22 | `REGLA DE ORO` | `EFECTIVO` | `EFECTIVO` | Pregunta pausada + **silencio 0.35 s** al final | *"Antes de pasar la tarjeta hazte una sola pregunta: ¿si hoy tuviera que pagar esto en efectivo de mi cuenta, me alcanzaría?"* |
| **22** | Cierre + Loop | 9.5 s | 31 | `ROMPE EL MÍNIMO` | `ESTRÉS` | `ESTRÉS` | Sereno y directo en la pregunta de 2 bandos | *"El mínimo te compra paz por treinta días y te cobra estrés por tres años. Guarda estos tres pasos. Y dime: ¿tú usas tarjeta de crédito o prefieres puro efectivo?"* |

---

## 3. Dirección de Arte, Paleta, Transiciones y Zonas Seguras

### 3.1 Paleta oficial `C` (`utileria/cinta.js`)
| Token | HEX | Uso |
|---|---|---|
| `carbon` | `#15171C` | Fondo B01 (portada), B12 (espejo) y B22 (cierre-loop) |
| `papelRecibo` | `#F8F7F4` | Fondo Acto 1 (B02–B04) y B21 |
| `rosaAlerta` | `#FDE8E8` | Fondo B05–B06 |
| `coralTrampa` | `#F9C9C9` | Fondo B07–B08 |
| `grisMetal` | `#E2E7EE` | Fondo Acto 3 (B09–B11) |
| `azulApp` | `#DCECFD` | Fondo Acto 4 Por País (B13–B16) |
| `mentaSolucion` | `#D3F5E1` | Fondo B17–B18 |
| `cremaDorado` | `#FFF4D2` | Fondo B19–B20 |
| `rojo` | `#E5372B` | Cinta caminadora, interés que quema dinero, botón mínimo |
| `amarillo` | `#FFD23F` | Portada, foco espejo, palabra activa karaoke |
| `verde` | `#12B45C` | Pago total, capital, botón correcto, checks SVG |
| `azulBanco` | `#1D4E89` | App bancaria, tarjeta, estado de cuenta |
| `dorado` | `#E0A43B` | Clímax Cifra #3, regla de oro |
| `tinta` | `#101828` | Contornos (`3.5–4.5px`), sombras duras (`4px 6px 0`), texto |
| `blanco` | `#FFFFFF` | Subtítulos, tickets, pantallas |

### 3.2 Tabla única de `TRANSICIONES` (frontera `n → n+1`, `X5` prohibida, sin repetir tipo)
```js
export const TRANSICIONES = {
  1: { tipo: 'X1', color: C.rojo, dir: 'der' },
  2: { tipo: 'X2', color: C.blanco },
  3: { tipo: 'X3', color: C.amarillo },
  4: { tipo: 'X4', color: C.rojo },
  5: { tipo: 'X1', color: C.tinta, dir: 'izq' },
  6: { tipo: 'X2', color: C.rojo },
  7: { tipo: 'X3', color: C.tinta },
  8: { tipo: 'X4', color: C.blanco },
  9: { tipo: 'X1', color: C.azulBanco, dir: 'der' },
  10: { tipo: 'X2', color: C.rojo },
  11: { tipo: 'X3', color: C.carbon },
  12: { tipo: 'X1', color: C.azulApp, dir: 'izq' },
  13: { tipo: 'X2', color: C.blanco },
  14: { tipo: 'X3', color: C.verde },
  15: { tipo: 'X4', color: C.azulBanco },
  16: { tipo: 'X1', color: C.mentaSolucion, dir: 'der' },
  17: { tipo: 'X2', color: C.dorado },
  18: { tipo: 'X3', color: C.verde },
  19: { tipo: 'X1', color: C.cremaDorado, dir: 'izq' },
  20: { tipo: 'X4', color: C.blanco },
  21: { tipo: 'X2', color: C.carbon },
};
// Beat 1 entra con { tipo: 'X6_INICIAL', foco: [360, 540] }.
```

### 3.3 Zonas seguras estrictas (720×1280 — Facebook Reels)
- **Titular:** `y: 64–236` · **Bomba:** `y: 240–340` · **Héroe:** `x: 36–660, y: 345–845` (nada debajo de `y = 855`) · **Subtítulos karaoke:** `y: 868–958` · **Prohibido UI Reels:** `y > 975` o `x > 664`. **Cero emojis Unicode** (solo SVG).

---

### 3.4 Reglas Duras de Dirección Gráfica Cinematográfica *(ANTI-LETREROS / ANTI-POWERPOINT)*

> **Lección crítica aprendida en `firma_de_aval`:** un video hecho de rectángulos blancos con texto que entran en `0.5 s` y quedan congelados el resto del beat pierde retención. Queda **STRICTAMENTE PROHIBIDO** hacer diapositivas de texto.

1. **PROHIBIDO «cajas-con-texto» como héroe:** cada beat es una **escena física ilustrada en SVG** (cinta caminadora con rodillos girando, billete de `$40` partido con tijera donde `$30` arden en humo/llamas, torre de deuda duplicándose, tarjeta pasando por lector mientras caen tickets de súper/gasolina, lupa sobre la letra pequeña del recibo, balanza física entre tarjeta y billetes). Máximo **2–4 palabras** dentro de un prop.
2. **ADVERTENCIA CRÍTICA DE TIEMPO (`t` está en SEGUNDOS, NO en `0..1`):** en `render(o, t, ctx)`, `t` corre de `0` a `ctx.duracion` (`~5.5–9.5 s`). **NUNCA** termines todas las animaciones en `t = 0.7`. Reparte SIEMPRE **3 fases reales**:
   - **Fase A (`0.0 s → tBomba - 0.25 s`):** acción física inicial viva.
   - **Fase B (`tBomba - 0.10 s → tBomba + 0.90 s`):** **transformación física dramática** sincronizada con `tBomba` + `fxPantalla.flash` / `lineasImpacto` + sacudida.
   - **Fase C (`tBomba + 0.90 s → dur`):** **vida continua hasta el último frame** (rodillos girando, humo subiendo, aguja temblando, monedas cayendo en `frente`, contador avanzando). **Jamás 2 segundos congelados.**
3. **4 capas con parallax OBLIGATORIAS (`fondo`, `medio`, `heroe`, `frente`):**
   - `capas.fondo`: franjas diagonales de cinta en movimiento lento, cuadrícula de recibo térmico o rayos radiales.
   - `capas.medio`: siluetas de recibos, relojes, engranajes, ondas de impacto o escenografía bancaria.
   - `capas.heroe`: escena principal grande (**`440–580 px` × `360–440 px`**, nunca mini-íconos perdidos).
   - `capas.frente`: partículas deterministas (`hash01`: humo rojo, monedas, tickets, chispas, confeti) + `crearFXPantalla`.
4. **Variedad visual garantizada:** cero layouts repetidos en beats seguidos (B14 México, B15 EE. UU. y B16 Latam son **3 escenas físicas distintas**, no la misma tarjeta repetida).
5. **Puerta de Rechazo en `ver_beats.png`:** si al abrir `ver_beats.png` con visión los fotogramas `50%`, `75%` y `92%` se ven quietos, o si el héroe parece un letrero de texto → **RECHAZAR y re-animar antes de avanzar**.

---

## 4. Biblioteca Ilustrada `utileria/cinta.js` (12 props SVG con sub-piezas animables)

> **PROHIBIDO leer archivos fuente de `libreria/` o `utileria/` de proyectos viejos.** Lee únicamente `reglas/API_LIBRERIA.md` (78 líneas). Usa `componerBeatPapel2D`, `secuenciaTransiciones`, `crearSincronizadorAnclas`, `aplicarEntrada2D`, `ZONA_SEGURA` y `crearFXPantalla` sobre los esqueletos `--modo=papel2d`.

Exportar en `utileria/cinta.js`: `C`, `FONDO_BEAT`, `BOMBAS`, `TITULO`, `TRANSICIONES`, helper `poblarFondoCinta(capas, estilo)` (fondo animado + escenografía en `medio` + partículas `hash01` en `frente`) y **12 props SVG ilustrados con sub-piezas animables** (tamaño heroico `420–580 px`, contorno negro `4px`, sombra dura):

| Componente | Ilustración física (NO caja de texto) | Sub-partes animables | Uso |
|---|---|---|---|
| `crearCintaCorredora` | Cinta caminadora mecánica con **2 rodillos dentados giratorios**, banda con flechas rojas hacia atrás y **un billete verde con piernas corriendo** encima | `.rodar(t, vel)` (gira rodillos, corre banda y mueve piernas del billete), `.acelerar(q)`, `.frenarVerde(q)` (palanca de freno + banda verde) | B01, B02, B18, B22 |
| `crearReciboGigante` | Ticket largo de papel con bordes dentados, 3 secciones visuales y **candado negro con lupa** tapando el cuadro inferior `???` | `.desenrollar(q)`, `.vibrarCifra3(t)`, `.abrirCandadoYZoom(q)` (llave abre y despliega tabla de años) | B01, B03, B17 |
| `crearEscudoYMonto` | Escudito diminuto `SIN MULTA` a la izquierda frente a una **roca/montaña roja gigante de deuda** con grietas y símbolo `$` | `.golpearEscudo(q)`, `.pesarMontana(t)` | B04 |
| `crearBilleteTijera` | Billete verde grande `$40`, **tijeras metálicas que se cierran**, bloque `$30` que se convierte en **llamas y humo rojo subiendo**, y tirita chiquita `$10` bajando a una alcancía | `.cortar(q)`, `.quemar30(t)`, `.bajar10(q)` | B05, B06 |
| `crearTorreInteres` | Pila de bloques de deuda `$1,000` sobre un resorte/elevador con odómetro mecánico de meses (`MES 1..36`) que **crece físicamente hasta el doble (`2×`)** | `.duplicar(q)`, `.girarOdometro(t)` | B07 |
| `crearTarjetaYLector` | Tarjeta de crédito ilustrada (chip dorado, banda, relieve) deslizándose por un lector POS que **escupe tickets de súper/gasolina** sobre una montaña creciente | `.deslizar(t)`, `.escupirTickets(t)`, `.congelarTarjeta(q)`, `.volverLlaveVerde(q)` | B08, B11, B20 |
| `crearVelocimetroScore` | Velocímetro semicircular grande con aguja física roja, barra de saturación de tanque (`90% LLENO`) y burbujas `AUTO` / `CASA` con etiquetas de precio subiendo | `.llenarTanque(q)`, `.caerAguja(q)`, `.subirPrecios(t)` | B09, B10 |
| `crearTicketRasgado` | Etiqueta verde brillante `0% MSI` que se **parte físicamente en zigzag por la mitad** revelando un engranaje rojo `TASA NORMAL` detrás | `.rasgar(q)`, `.girarEngranaje(t)` | B11 |
| `crearPersonajeCelular` | Personaje expresivo sosteniendo smartphone luminoso (cabeza, hombros, manos, ojos y gesto cambiante `'alivio'|'estres'|'alerta'`) | `.gesto(tipo)`, `.iluminarFoco(q)`, `.respirar(t)` | B12, B19 |
| `crearEscenaAppPais` | **3 escenas icónicas distintas (NO tarjetas repetidas):** `'mx'` = mano pulsando botón verde en celular gigante frente a silueta Ángel/bandera ondeante + `$0`; `'us'` = celular con switch rojo `MINIMUM` saltando a verde `STATEMENT BALANCE` + velocímetro verde `SCORE ↑` + bandera; `'latam'` = mapa de Latam + calendario con fecha límite y sello verde `CONTADO` | `.animar(t, qGolpe)` (dedo pulsa botón real, switch desliza, reloj avanza) | B13, B14, B15, B16 |
| `crearBalanzaEfectivo` | Balanza metálica de dos platos: a la izquierda una tarjeta de crédito, a la derecha un fajo real de billetes verdes; el brazo oscila y se nivela con luz verde | `.balancear(t)`, `.nivelar(q)` | B21 |
| `crearCierreGuardable` | Contraste reloj verde `30 DÍAS` vs cadena/reloj rojo `3 AÑOS` + tarjeta guardable ilustrada con **3 mini-íconos SVG** + banner pregunta 2 bandos | `.mostrarContraste(q)`, `.mostrarPasos(idx, q)`, `.mostrarPregunta(q)` | B22 |

---

## 5. Storyboard Cinematográfico Beat por Beat (22 beats · 3 Fases Temporales reales + 4 Capas)

> **Regla de oro:** cada beat se programa usando `t` en **SEGUNDOS reales (`0 → dur`)**, poblando las **4 capas** (`fondo`, `medio`, `heroe`, `frente`) con **Fase A / Fase B (`tBomba`) / Fase C viva hasta `dur`**.

- **B01 — `EL PAGO MÍNIMO` ★ ESTRELLA (`#15171C` · Portada Frame 0):**
  - *[Fondo+Medio]* Franjas diagonales rojas tenues deslizándose + relojes gigantes en sombra en `medio`.
  - *[Fase A · 0→tBomba]* Frame 0 ya muestra `crearCintaCorredora` gigante (`540 px`) en el centro con el billete verde corriendo a toda velocidad y el recibo `PAGO MÍNIMO` arriba.
  - *[Fase B · `AÑOS`]* La cinta acelera al doble, el billete patina hacia atrás con chispas rojas en `frente` + sello `AÑOS PAGANDO` + `fxPantalla.flash` + sacudida.
  - *[Fase C · tBomba→dur]* Los rodillos y piernas del billete siguen corriendo sin descanso mientras vuelan monedas hacia atrás hasta `dur`. Cámara: `pullBack: true`, `zoom: [1.0, 1.08]`.
- **B02 — `NO ES IR AL DÍA` (`#F8F7F4`):**
  - *[Fondo+Medio]* Patrón de recibo térmico moviéndose hacia arriba + líneas de velocidad en `medio`.
  - *[Fase A]* Personaje/billete avanza contento con flecha verde `→` pequeña.
  - *[Fase B · `CINTA`]* El suelo se abre y aparece la **cinta mecánica roja con 3 flechas gigantes `← ← ←`** que lo empujan hacia atrás + `whip` suave.
  - *[Fase C]* Rodillos giran continuamente y flechas rojas desfilan en loop hasta `dur`. Cámara: `pan: [[-20,0],[20,0]]`.
- **B03 — `TRES CIFRAS CLAVE` (`#F8F7F4` · Bucle abierto):**
  - *[Fondo+Medio]* Rayos radiales suaves + silueta de lupa flotando en `medio`.
  - *[Fase A]* `crearReciboGigante` se desenrolla físicamente desde arriba mostrando 2 líneas claras (`MÍNIMO`, `TOTAL`) y una 3ª fila tapada con candado negro + cinta roja `???`.
  - *[Fase B · `TERCERA`]* El candado #3 crece `1.22×` y tiembla fuerte soltando chispas `?` + `fxPantalla.lineasImpacto`.
  - *[Fase C]* La lupa ronda el candado #3 latiendo hasta `dur`. Cámara: `punch` en `tBomba`.
- **B04 — `PARA QUÉ SIRVE` (`#F8F7F4`):**
  - *[Fondo+Medio]* Sombra gigante de montaña en `medio` + lluvia tenue de avisos en `fondo`.
  - *[Fase A]* `crearEscudoYMonto`: un pequeño escudo azul `SIN MULTA` detiene una gotita roja, mientras detrás crece una **montaña gigantesca de deuda** con `$`.
  - *[Fase B · `MULTA`]* Sello `SOLO EVITA MULTA` golpea el escudito mientras la montaña detrás retumba soltando piedritas en `frente`.
  - *[Fase C]* La montaña sigue intacta y pesada balanceándose imperceptiblemente hasta `dur`. Cámara: `roll: { deg: -2.5 }`.
- **B05 — `EJEMPLO: MIL DÓLARES` (`#FDE8E8`):**
  - *[Fondo+Medio]* Pizarra financiera con cuadrícula animada + pegatina amarilla girando `EJEMPLO`.
  - *[Fase A]* Caen 10 billetes de `$100` apilándose en un fajo gordo `$1,000` con polvo al caer.
  - *[Fase B · `EJEMPLO`]* Un dial rojo circular gira hasta `36% ANUAL` y se divide con destello en `3% CADA MES`.
  - *[Fase C]* La aguja del dial pulsa sobre `3%` mientras brilla la pegatina `EJEMPLO` hasta `dur`. Cámara: `zoom: [1.0, 1.06]`.
- **B06 — `ADÓNDE VA TU PAGO` (`#FDE8E8` · Clímax visual del ejemplo):**
  - *[Fondo+Medio]* Dos embudos abajo: uno rojo `INTERÉS (BANCO)` y uno verde chiquito `TU DEUDA`.
  - *[Fase A]* `crearBilleteTijera`: entra un billete grande de `$40` al centro; unas **tijeras metálicas grandes** se abren listas para cortar.
  - *[Fase B · `DIEZ`]* Las tijeras **cortan físicamente el billete en dos**: el pedazo grande de `$30` se prende en **llamas y humo rojo** volando al embudo del banco, y la tirita minúscula de `$10` cae lentamente a tu deuda + `fxPantalla.flash`.
  - *[Fase C]* Las llamas/humo del `$30` siguen subiendo en `capas.frente` mientras la tirita de `$10` apenas mueve la barra de deuda hasta `dur`. Cámara: `closeup` al corte.
- **B07 — `INTERÉS SOBRE INTERÉS` (`#F9C9C9`):**
  - *[Fondo+Medio]* Regla vertical graduada (`1×`, `1.5×`, `2×`) en `medio`.
  - *[Fase A]* `crearTorreInteres`: un bloque `$1,000` sobre un elevador comienza a sumar capas rojas de interés una por una mientras gira el odómetro (`MES 1..MES 24`).
  - *[Fase B · `DOBLE`]* La torre **cruza la marca roja `2×`** con explosión de chispas + sacudida `amp: 9` + bandera `MÁS DEL DOBLE`.
  - *[Fase C]* El odómetro sigue girando y pequeños bloques rojos siguen cayendo encima hasta `dur`.
- **B08 — `SI SIGUES COMPRANDO` (`#F9C9C9`):**
  - *[Fondo+Medio]* Silueta de carrito de súper y bomba de gasolina en `medio`.
  - *[Fase A]* `crearTarjetaYLector`: la tarjeta pasa repetidamente por el lector escupiendo tickets de `SÚPER` y `GASOLINA` que vuelan hacia una montaña de deuda.
  - *[Fase B · `CRECE`]* La montaña crece de golpe empujando hacia arriba el techo del gráfico mientras monedas chiquitas intentan bajarla sin lograrlo + `whip`.
  - *[Fase C]* Siguen saliendo tickets del lector en ritmo constante hasta `dur`.
- **B09 — `USO DE TU LÍNEA` (`#E2E7EE`):**
  - *[Fondo+Medio]* Tablero de instrumentos de automóvil en `medio`.
  - *[Fase A]* `crearVelocimetroScore`: el tanque de `LÍNEA DE CRÉDITO` se llena con líquido rojo hasta el `90%` parpadeando alarma.
  - *[Fase B · `PUNTAJE`]* La aguja del velocímetro de `SCORE` **cae de golpe desde la zona verde hasta la zona roja** rebotando + chispas de alerta + sacudida.
  - *[Fase C]* La aguja tiembla nerviosa en la zona roja mientras el indicador `90%` parpadea hasta `dur`.
- **B10 — `CRÉDITOS MÁS CAROS` (`#E2E7EE`):**
  - *[Fondo+Medio]* Silueta de concesionario de autos y casa en `medio`.
  - *[Fase A]* Ilustraciones grandes de un **auto azul** y una **casa crema** con etiquetas de precio colgadas.
  - *[Fase B · `SATURADO`]* Cae el sello rojo `SATURADO`, y las etiquetas de precio del auto y la casa **suben mecánicamente como un globo/flecha roja `TASA ↑↑`**.
  - *[Fase C]* Flechas rojas siguen subiendo alrededor de ambos precios hasta `dur`. Cámara: `pan: [[22,0],[-22,0]]`.
- **B11 — `MESES SIN INTERESES` (`#E2E7EE`):**
  - *[Fondo+Medio]* Relojes y porcentajes `%` flotando en `fondo`.
  - *[Fase A]* `crearTicketRasgado`: cupón verde brillante gigante `0% MESES SIN INTERESES` reluce al centro.
  - *[Fase B · `PIERDES`]* El cupón **se rasga físicamente en zigzag** en dos pedazos que caen hacia los lados, revelando detrás un engranaje rojo giratorio `TASA NORMAL` + `foco`.
  - *[Fase C]* El engranaje rojo sigue girando soltando chispas `%` hasta `dur`.
- **B12 — `LA TRAMPA DEL ALIVIO` ★ ESTRELLA (`#15171C` · Espejo para COMPARTIDOS):**
  - *[Fondo+Medio]* Escenario oscuro `#15171C` con **3 conos de reflector** desde arriba y polvo flotando.
  - *[Fase A]* 3 `crearPersonajeCelular` (`PAREJA`, `FAMILIAR`, `AMIGO`) iluminados solo por la luz fría de su celular, con `?` arriba.
  - *[Fase B · `MÍNIMO` + silencio `0.30 s`]* Reflectores laterales se apagan; un **foco dorado `#FFD23F` ilumina de golpe al personaje central** mirando a cámara + cartel `¿QUIÉN PAGA SOLO EL MÍNIMO?`.
  - *[Fase C]* El foco respira suave y el celular del centro parpadea la pantalla `MÍNIMO` hasta `dur`.
- **B13 — `EL BOTÓN CORRECTO` (`#DCECFD`):**
  - *[Fondo+Medio]* Mapa de América detrás de un smartphone gigante vertical (`340×430 px`).
  - *[Fase A]* En la pantalla del smartphone aparecen dos botones grandes (uno rojo parpadeante abajo, uno verde brillante arriba).
  - *[Fase B · `BOTÓN`]* Una mano/dedo ilustrado entra desde la derecha y **presiona físicamente el botón verde**, generando una onda expansiva verde.
  - *[Fase C]* El botón verde brilla con halo y estrellas hasta `dur`. Cámara: `zoom: [1.02, 1.08]`.
- **B14 — `MÉXICO: SIN INTERESES` (`#DCECFD` · Escena propia, NO tarjeta):**
  - *[Fondo+Medio]* Cinta tricolor ondeando en `medio` + silueta urbana de México en `fondo`.
  - *[Fase A]* Celular gigante inclinado con el botón rojo `MÍNIMO` tachándose con brochazo rojo.
  - *[Fase B · `CERO`]* El dedo presiona el botón verde `NO GENERAR INTERESES` y una **moneda gigante `$0` con corona verde** salta hacia arriba con confeti.
  - *[Fase C]* La moneda `$0` gira brillando mientras ondea la cinta hasta `dur`. Cámara: `pan: [[-18,0],[18,0]]`.
- **B15 — `EE. UU.: STATEMENT BALANCE` (`#DCECFD` · Escena propia, NO tarjeta):**
  - *[Fondo+Medio]* Estrellas y franjas suaves + silueta de rascacielos en `medio`.
  - *[Fase A]* Un **interruptor deslizante gigante (switch)** está en rojo `MINIMUM PAYMENT`.
  - *[Fase B · `STATEMENT`]* El interruptor **se desliza con clic fuerte a verde `STATEMENT BALANCE`**, encendiendo al lado un mini-velocímetro cuya aguja sube a verde `SCORE ↑` + escudo `0% APR`.
  - *[Fase C]* El escudo `0% APR` pulsa dorado y la aguja queda alta hasta `dur`. Cámara: `closeup`.
- **B16 — `LATAM: PAGO DE CONTADO` (`#DCECFD` · Escena propia, NO tarjeta):**
  - *[Fondo+Medio]* Silueta de Centro y Sudamérica con pines verdes pulsando.
  - *[Fase A]* Calendario físico grande con un día rodeado en círculo rojo (`FECHA LÍMITE`) y reloj corriendo.
  - *[Fase B · `CONTADO`]* Un sello gigante verde `PAGO DE CONTADO` cae justo antes de la fecha límite deteniendo el reloj con destello verde.
  - *[Fase C]* El check verde respira sobre el calendario hasta `dur`.
- **B17 — `LA CIFRA 3 ESCONDIDA` ★ ESTRELLA (`#D3F5E1` · Pago del bucle abierto):**
  - *[Fondo+Medio]* Rayos dorados girando en `fondo` + chispas ascendentes en `frente`.
  - *[Fase A]* Regresa `crearReciboGigante` del B03; el candado negro de la Fila 3 crece al centro y entra una **llave dorada**.
  - *[Fase B · `CUADRO`]* La llave abre el candado con explosión (`fxPantalla.flash` + `lineasImpacto`) y una lupa gigante amplía el **cuadro legal del estado de cuenta**: icono reloj `AÑOS` + icono billetes `COSTO TOTAL`.
  - *[Fase C]* La lupa oscila suavemente iluminando las cifras del cuadro hasta `dur`. Cámara: `punch` + sacudida.
- **B18 — `SALIR DE LA CINTA` (`#D3F5E1`):**
  - *[Fondo+Medio]* Rayos menta dinámicos + confeti discreto en `frente`.
  - *[Fase A]* `crearCintaCorredora` gira rápido en rojo; entra una **palanca de freno verde gigante** y baja de golpe deteniendo los rodillos (la cinta cambia a verde quieto).
  - *[Fase B · `CAPITAL`]* Al frenarse, saltan 3 fichas ilustradas con íconos: tarjeta congelada en cubo de hielo (`1`), billete subiendo (`2`) y flecha verde directa al bloque `CAPITAL` (`3`).
  - *[Fase C]* El bloque `CAPITAL` se encoge visiblemente mientras caen monedas verdes hasta `dur`. Cámara: `pullBack: true`.
- **B19 — `¿Y SI NO TE ALCANZA?` (`#FFF4D2`):**
  - *[Fondo+Medio]* Ondas de señal telefónica cálidas expandiéndose en `medio`.
  - *[Fase A]* `crearPersonajeCelular` (gesto `'estres'`) marca al banco antes de que el reloj llegue a rojo.
  - *[Fase B · `FIJOS`]* Del teléfono salen **3 barras iguales y ordenadas en verde** (`CUOTA FIJA · TASA MENOR`), y el personaje cambia a gesto `'alivio'`.
  - *[Fase C]* Las ondas verdes siguen emanando y las 3 barras pulsan estables hasta `dur`. Cámara: `pan: [[20,0],[-16,0]]`.
- **B20 — `USA LA TARJETA BIEN` (`#FFF4D2`):**
  - *[Fondo+Medio]* Taller limpio con engranajes dorados girando lento en `medio`.
  - *[Fase A]* `crearTarjetaYLector` en el centro rodeada de chispas; sus bordes se transforman visualmente en una **llave inglesa / herramienta verde brillante**.
  - *[Fase B · `HERRAMIENTA`]* Cae sello verde `LIQUIDADA CADA MES` y aparece una corona/trofeo sobre tu silueta.
  - *[Fase C]* Los engranajes giran en armonía y la tarjeta-herramienta brilla hasta `dur`.
- **B21 — `REGLA DE ORO` (`#F8F7F4`):**
  - *[Fondo+Medio]* Círculo dorado de regla de oro girando lento en `fondo`.
  - *[Fase A]* `crearBalanzaEfectivo`: la tarjeta cae en el plato izquierdo bajándolo; entran billetes verdes reales en el plato derecho.
  - *[Fase B · `EFECTIVO`]* Los billetes **equilibran exactamente la balanza** en horizontal perfecta, salta un check verde gigante en el pivote + **silencio táctico `0.35 s`** al cierre.
  - *[Fase C]* La balanza oscila apenas ±1° en equilibrio perfecto hasta `dur`. Cámara: `closeup`.
- **B22 — `ROMPE EL MÍNIMO` ★ ESTRELLA (`#15171C` · Cierre Guardable + Debate + Loop):**
  - *[Fondo+Medio]* Regresa el carbón `#15171C` del Frame 0 con franjas suaves y chispas doradas.
  - *[Fase A · 0.0→3.0 s]* Contraste físico: almohada/calendario verde `PAZ 30 DÍAS` vs cadena/reloj rojo `ESTRÉS 3 AÑOS` (golpe en `tBomba` `ESTRÉS`).
  - *[Fase B · 3.0→6.8 s]* `crearCierreGuardable`: tarjeta guardable con los **3 mini-íconos SVG** (botón verde, hielo en tarjeta, flecha a capital — legible ≥ 2.5 s) + aviso `Informativo, no es asesoría financiera`.
  - *[Fase C · 6.8→9.5 s]* Banner `#FFD23F` con 2 íconos enfrentados (tarjeta vs fajo de billetes): **`¿TARJETA DE CRÉDITO O PURO EFECTIVO?`** → últimos 6 frames regresan al encuadre de Frame 0 (loop).

---

## 6. Ingeniería de audio y tabla exacta de SFX (22 beats · ~122 SFX · ~51 SFX/min)

### 6.1 Música de fondo (reutilizar pista existente — 0 scripts nuevos)
- **Pista obligatoria:** `fondo_adictivo_v1` (`libreria/audio/musica/fondo_adictivo_v1.wav`, ya existe en el repo; **NO crear ningún script `generar_fondo_*.py`**).
- **Ducking en `guion.json`:** `pista: "fondo_adictivo_v1"`, `loop: true`, `volumenDb: -12`, `ducking: { threshold: 0.04, ratio: 4.5, attack: 15, release: 220 }`. Silencios tácticos de voz en B12 (`0.30 s`) y cierre de B21 (`0.35 s`).

### 6.2 Tabla exacta de SFX por beat (`libreria/audio/sfx/`)
| Beat | SFX exactos (`nombre @ enSeg / enProgreso`, `volumenDb`) | Cant. |
|---|---|---:|
| **01** | `latido_grave` (0.02s, -6), `pop_titulo` (0.04s, -7), `odometro_rodar` (p 0.35, -9), `bomba_riser_hit` (p 0.78, -6), `whoosh_entrada` (p 0.96, -9) | 5 |
| **02** | `pop_titulo` (0.04s, -7), `tictac_reloj` (p 0.32, -10), `bomba_riser_hit` (p 0.68, -7), `succion_vacio` (p 0.76, -9), `barrido_papel` (p 0.96, -9) | 5 |
| **03** | `pop_titulo` (0.04s, -7), `click_ui` (p 0.24, -10), `click_ui` (p 0.36, -10), `clank_metal` (p 0.56, -8), `bomba_riser_hit` (p 0.60, -6), `alerta_ping` (p 0.95, -9) | 6 |
| **04** | `pop_titulo` (0.04s, -7), `sello_goma` (p 0.38, -8), `bomba_riser_hit` (p 0.52, -7), `tachon_marcador` (p 0.76, -8), `whoosh_corto` (p 0.96, -9) | 5 |
| **05** | `pop_titulo` (0.04s, -7), `bomba_riser_hit` (p 0.24, -7), `tecla_maquina` (p 0.48, -10), `moneda_cae` (p 0.72, -9), `whoosh_entrada` (p 0.96, -9) | 5 |
| **06** | `pop_titulo` (0.04s, -7), `moneda_cae` (p 0.26, -9), `vapor_silbido` (p 0.54, -11), `bomba_riser_hit` (p 0.76, -6), `impacto_suave` (p 0.80, -8), `barrido_papel` (p 0.96, -9) | 6 |
| **07** | `pop_titulo` (0.04s, -7), `odometro_rodar` (p 0.32, -9), `bomba_riser_hit` (p 0.80, -7), `glitch_error` (p 0.84, -8), `whoosh_corto` (p 0.96, -9) | 5 |
| **08** | `pop_titulo` (0.04s, -7), `rasgado_ticket` (p 0.30, -9), `alerta_ping` (p 0.56, -8), `bomba_riser_hit` (p 0.70, -6), `succion_vacio` (p 0.95, -9) | 5 |
| **09** | `pop_titulo` (0.04s, -7), `solari_flip` (p 0.36, -9), `bomba_riser_hit` (p 0.66, -7), `glitch_error` (p 0.72, -8), `whoosh_entrada` (p 0.96, -9) | 5 |
| **10** | `pop_titulo` (0.04s, -7), `moneda_cae` (p 0.34, -9), `sello_goma` (p 0.68, -8), `bomba_riser_hit` (p 0.82, -7), `barrido_papel` (p 0.96, -9) | 5 |
| **11** | `pop_titulo` (0.04s, -7), `rasgado_ticket` (p 0.40, -8), `bomba_riser_hit` (p 0.48, -6), `alerta_ping` (p 0.74, -8), `whoosh_corto` (p 0.96, -9) | 5 |
| **12** | `pop_titulo` (0.04s, -7), `tictac_reloj` (p 0.54, -11), `alerta_ping` (p 0.74, -9), `bomba_riser_hit` (p 0.86, -7), `whoosh_entrada` (p 0.96, -9) | 5 |
| **13** | `pop_titulo` (0.04s, -7), `click_ui` (p 0.28, -10), `bomba_riser_hit` (p 0.44, -7), `solari_flip` (p 0.68, -8), `anillo_tintineo` (p 0.82, -9), `barrido_papel` (p 0.96, -9) | 6 |
| **14** | `pop_titulo` (0.04s, -7), `tachon_marcador` (p 0.24, -8), `click_ui` (p 0.56, -9), `bomba_riser_hit` (p 0.82, -7), `cierre_feliz` (p 0.88, -9), `whoosh_corto` (p 0.96, -9) | 6 |
| **15** | `pop_titulo` (0.04s, -7), `tachon_marcador` (p 0.24, -8), `bomba_riser_hit` (p 0.44, -7), `click_ui` (p 0.50, -9), `anillo_tintineo` (p 0.76, -9), `barrido_papel` (p 0.96, -9) | 6 |
| **16** | `pop_titulo` (0.04s, -7), `click_ui` (p 0.30, -10), `sello_llenado` (p 0.54, -8), `bomba_riser_hit` (p 0.68, -7), `tictac_reloj` (p 0.84, -10), `whoosh_entrada` (p 0.96, -9) | 6 |
| **17** | `pop_titulo` (0.04s, -7), `llave_abrir` (p 0.36, -6), `bomba_riser_hit` (p 0.42, -5), `pagina_voltea` (p 0.58, -8), `odometro_rodar` (p 0.74, -8), `alerta_ping` (p 0.86, -8), `whoosh_corto` (p 0.96, -9) | 7 |
| **18** | `pop_titulo` (0.04s, -7), `click_ui` (p 0.28, -9), `sello_llenado` (p 0.48, -8), `bomba_riser_hit` (p 0.78, -6), `confeti_pop` (p 0.84, -8), `anillo_tintineo` (p 0.88, -8), `barrido_papel` (p 0.96, -9) | 7 |
| **19** | `pop_titulo` (0.04s, -7), `alerta_ping` (p 0.30, -9), `click_ui` (p 0.52, -10), `bomba_riser_hit` (p 0.74, -7), `sello_llenado` (p 0.78, -8), `cierre_feliz` (p 0.88, -9), `whoosh_entrada` (p 0.96, -9) | 7 |
| **20** | `pop_titulo` (0.04s, -7), `encaje_pvc` (p 0.32, -9), `bomba_riser_hit` (p 0.52, -7), `anillo_tintineo` (p 0.74, -8), `cierre_feliz` (p 0.86, -8), `whoosh_corto` (p 0.96, -9) | 6 |
| **21** | `pop_titulo` (0.04s, -7), `moneda_cae` (p 0.34, -9), `bomba_riser_hit` (p 0.68, -7), `sello_goma` (p 0.74, -8), `barrido_papel` (p 0.95, -9) | 5 |
| **22** | `pop_titulo` (0.04s, -7), `bomba_riser_hit` (p 0.32, -7), `click_ui` (p 0.52, -9), `cierre_feliz` (p 0.66, -8), `tictac_reloj` (p 0.95, -11) | 5 |

**Total SFX:** `123 SFX` en `~142 s` = **`~51.9 SFX/min`** (crescendo en B14–B19, aterrizaje B21–B22).

---

## 7. Publicación en Facebook Reels (Copy, Portada y Primer Comentario)

### 7.1 Portada manual (`salida/pago_minimo_tarjeta/portada_frame_0.png`, 1080×1920)
- Frame 0 exacto: fondo `#15171C`, recibo + cinta roja + titular `EL PAGO MÍNIMO` (`MÍNIMO` en `#FFD23F`).

### 7.2 Copy principal
```text
El día que pagas solo el mínimo de tu tarjeta, el banco no celebra que estés pagando: celebra que vas a tardar años en salir 💳⏳

En tu estado de cuenta hay 3 cifras clave (la 3ª es la que casi nadie lee) 👇

✅ 1. Busca «Pago para no generar intereses» o «Statement Balance»
✅ 2. Deja de usar esa tarjeta mientras la bajas
✅ 3. Abona cada extra directo al capital

¿Tú usas tarjeta de crédito o prefieres puro efectivo y débito?

Contenido educativo e informativo, no es asesoría financiera.

#TarjetaDeCredito #FinanzasPersonales #EducacionFinanciera
```

### 7.3 Primer comentario fijado (a los 1–2 min)
> `¿Alguna vez sentiste que tu deuda de tarjeta no bajaba nada aunque pagabas cada mes? ¿Cómo lograste salir? 👇`

---

## 8. Flujo obligatorio de 2 Compuertas (ahorro 60–70 % de tokens · medición exacta)

> **Reglas duras:** (1) Lee **solo** `reglas/API_LIBRERIA.md` + esqueletos `--modo=papel2d`; **PROHIBIDO** leer `libreria/*.js` o `utileria/` de proyectos viejos. (2) **No escribas beats ni archivos visuales hasta pasar Compuerta 1 (`--solo-guion-audio`) en verde.** (3) Programa en **tandas de 5–6 beats continuando la MISMA sesión** (caché de contexto, < 8 min/tanda). (4) Corre **`npm run tokens:runs` al cerrar CADA fase** para medir gasto exacto vs. **`545,827` tokens de `cuenta_congelada`**.

### COMPUERTA 1 — Guion, Voz y QA sin navegador *(0 tokens visuales)*
- **Fase 1A (< 3 min):** correr `npm run pre:vuelo` → crear solo `proyectos/pago_minimo_tarjeta/proyecto.json` y `guion.json` usando la pista existente `fondo_adictivo_v1` (**NO crear scripts de música ni archivos visuales**) → `npm run pre:vuelo -- --proyecto=pago_minimo_tarjeta --solo-sintaxis` → `node scripts/estado_plan.mjs --proyecto=pago_minimo_tarjeta` → `npm run tokens:runs`.
- **Paso Local en Terminal (0 tokens · sin agente):**
  ```bash
  npm run audio -- --proyecto=pago_minimo_tarjeta
  npm run anclas:palabras -- --proyecto=pago_minimo_tarjeta
  node scripts/auditoria_qa.mjs --proyecto=pago_minimo_tarjeta --solo-guion-audio
  node scripts/estado_plan.mjs --proyecto=pago_minimo_tarjeta
  ```
- **Fase 1B (solo si `salida/pago_minimo_tarjeta/qa_guion_audio.json` no está en verde):** ajustar pausas/SFX en `guion.json` hasta Stupy Doo `≥ 88/100`. Cerrar con `npm run tokens:runs`.

### COMPUERTA 2 — Esqueletos, 4 Tandas de 5–6 Beats + Visión + Render *(misma sesión)*
- **Fase 2.0 (Base visual):** leer **solo** `reglas/API_LIBRERIA.md` → `npm run esqueleto:beat -- --proyecto=pago_minimo_tarjeta --modo=papel2d --todos` → crear `utileria/cinta.js`, `index.html` y `proyecto.js` → `npm run pre:vuelo -- --proyecto=pago_minimo_tarjeta --solo-sintaxis` → `npm run tokens:runs`.
- **4 tandas cortas en la MISMA sesión (`Gemini 4 Hydrogen` o `nemotron-3.5-super-vl-free`; prohibido `deepseek-v4.1-flash-free`):**
  - **Tanda 2.1 (`1..6` · estrella B01):** implementar → `npm run pre:vuelo -- --proyecto=pago_minimo_tarjeta --solo-sintaxis` → `npm run ver:beats -- --proyecto=pago_minimo_tarjeta --beats=1..6` → **abrir `ver_beats.png` con visión** → corregir → `npm run tokens:runs`.
  - **Tanda 2.2 (`7..12` · estrella B12):** mismo ciclo con `--beats=7..12` → `npm run tokens:runs`.
  - **Tanda 2.3 (`13..18` · estrella B17):** mismo ciclo con `--beats=13..18` → `npm run tokens:runs`.
  - **Tanda 2.4 (`19..22` · estrella B22):** mismo ciclo con `--beats=19..22` → `npm run tokens:runs`.
- **Fase 2.5 (Cierre, Render y Benchmark real):**
  ```bash
  npm run pre:vuelo
  npm run qa -- --proyecto=pago_minimo_tarjeta
  npm run mezcla:pro -- --proyecto=pago_minimo_tarjeta --publicar
  npm run render:rapido -- --proyecto=pago_minimo_tarjeta
  npm run tokens:runs && npm run aprendizajes && node scripts/actualizar_mapa.mjs
  ```
  Reportar consumo exacto acumulado vs. **`545,827` tokens de `cuenta_congelada`**.

### Prompts listos para pegar (Compuerta 1 y Compuerta 2)
- **Compuerta 1 (Fase 1A):** *"Lee el bloque AUTO al inicio y las secciones 2, 6 y 8 de `proyectos/pago_minimo_tarjeta/PLAN_MAESTRO_pago_minimo_tarjeta.md`. PROHIBIDO leer `libreria/` o `utileria/` de proyectos viejos, PROHIBIDO crear scripts de música (usa `fondo_adictivo_v1`) y PROHIBIDO crear archivos visuales todavía. Crea solo `proyecto.json` y `guion.json`, corre `npm run pre:vuelo -- --proyecto=pago_minimo_tarjeta --solo-sintaxis`, `node scripts/estado_plan.mjs --proyecto=pago_minimo_tarjeta` y `npm run tokens:runs`."*
- **Compuerta 2 (por tanda, misma sesión — CON PUERTA ANTI-POWERPOINT):** *"Lee ÚNICAMENTE `reglas/API_LIBRERIA.md` y `proyectos/pago_minimo_tarjeta/PLAN_MAESTRO_pago_minimo_tarjeta.md` (secciones 3.4, 4, 5 y 8). PROHIBIDO leer archivos fuente de `libreria/` o `utileria/` de proyectos viejos. Confirma que `salida/pago_minimo_tarjeta/qa_guion_audio.json` está en verde. Implementa SOLO la tanda de beats `X..Y` sobre los esqueletos `--modo=papel2d` respetando las 5 Reglas Duras de Dirección Gráfica (3.4): (a) CERO cajas-con-texto como héroe, solo escenas físicas ilustradas de `utileria/cinta.js` a escala `440–580 px`; (b) puebla SIEMPRE las 4 capas `fondo`, `medio`, `heroe` y `frente`; (c) recuerda que `t` en `render(o, t, ctx)` está en SEGUNDOS reales (`0 → dur`), repartiendo Fase A, transformación física en `tBomba` (Fase B) y vida continua hasta `dur` (Fase C). Corre `npm run ver:beats -- --proyecto=pago_minimo_tarjeta --beats=X..Y`, ABRE `salida/pago_minimo_tarjeta/ver_beats.png` con visión y RECHAZA/re-anima cualquier beat donde los frames 50%/75%/92% se vean congelados o parezcan un letrero. Cierra la tanda con `npm run tokens:runs` comparando contra los 545,827 tokens de `cuenta_congelada`."*

---

## 9. Checklist de aceptación final
- [ ] Frame 0 descubierto (`X6_INICIAL`), portada limpia `EL PAGO MÍNIMO`, gancho completo en `≤ 5.5 s`.
- [ ] 22/22 bombas ancladas literalmente en `anclasPalabras.js`; ejemplo de `$1,000` marcado explícitamente `EJEMPLO`.
- [ ] Bucle abierto en B03 (Fila 3 `???`) y pago en B17 (`CUADRO`).
- [ ] Espejo de 3 siluetas en B12 + silencio `0.30 s`; tarjeta guardable ≥ 2.5 s + pregunta de 2 bandos en B22.
- [ ] Todos los actos verificados con visión en `ver_beats.png`, cero emojis tofu, zona segura respetada.
- [ ] QA Stupy Doo `≥ 88/100`, mezcla `−14.0 ± 1.0 LUFS` / `≤ −1.5 dBTP`, `ffprobe` video = audio, prueba sin sonido superada.
