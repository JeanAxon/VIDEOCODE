# PLAN MAESTRO VIRAL EN 2 FASES — `guitarra_electrica_por_dentro`

> **Plantilla de producción en VIDEOCODE (Papel 2D Cinético · `@libreria/papel2d/index.js`), clonando el estilo de [`olla_express_por_dentro`](../olla_express_por_dentro/PLAN_MAESTRO_olla_express_por_dentro.md).**
> **Fuente única de límites duros:** [`reglas/limites_duros.json`](../../reglas/limites_duros.json). Fórmula de referencia: [`FORMULA_STUPY_DOO.md`](../../referencias/Stupy_Doo_dataset/FORMULA_STUPY_DOO.md).
> **Guion de origen:** video `DAXIHG83xi4` del dataset (`referencias/Stupy_Doo_dataset/transcripts/DAXIHG83xi4.json`). Se conserva la cadena de ingeniería y el esqueleto narrativo; **todas las frases están reescritas** (ver §1.1).

<!-- AUTO:ESTADO_PLAN:INICIO -->
<!-- Se genera solo: `node scripts/estado_plan.mjs --proyecto=guitarra_electrica_por_dentro` -->
<!-- AUTO:ESTADO_PLAN:FIN -->

---

## 0. Ficha editorial y concepto rector

- **ID / Carpeta:** `guitarra_electrica_por_dentro` · `proyectos/guitarra_electrica_por_dentro/`
- **Título:** *«Esa varilla escondida dentro del mástil de tu guitarra NO está de adorno»* (72 caracteres; arquetipo "NO está de adorno" + objeto cotidiano + negación, según §3.4 de la fórmula).
- **Concepto visual rector:** *«Corte transversal 2D plano estilo Stupy Doo de una guitarra eléctrica armada pieza por pieza sobre lienzo carbón, con tarjetas de diagnóstico y la misma paleta de tintas de la olla (carbón pizarra, marfil, cobre/terracota para tensión y zumbido, azul petróleo para campo magnético y señal, latón para cotas y acento).»*
- **Guitarra en vertical:** el instrumento se dibuja de pie en el lienzo 720×1280 (cabeza arriba, cuerpo abajo). La cámara continua viaja por el mástil: cabeza → clavijas → mástil → pastillas → puente → cuerno. Aprovecha el formato vertical y sustituye el "zoom a la olla" por un recorrido.
- **Rigor editorial:** cero marcas reales en pantalla (nada de Fender/Gibson/D'Addario), física verificada o marcada `[VERIFICAR]` en `fuentes.md` (ver §4), aviso de seguridad en el beat 19.
- **Límites técnicos:** ver [`reglas/limites_duros.json`](../../reglas/limites_duros.json).

### 0.1 Respuesta corta a "¿es por el guion?"

Solo en parte. Según la fórmula del corpus (181 videos), las palancas con efecto real son: **contraste visual bajo, WPM alto (~195), pausas máximas cortas (≤ 0.62 s), gancho constructivo largo (~4.7 s) y el tema** (ingeniería cotidiana = 55 % del TOP). Cortes por minuto y duración **no** discriminan. El guion pesa mucho (gancho "Si… ya tienes… pero", "pero/entonces" 2–5× más frecuentes, cierre ritual), pero el ritmo de voz, la planitud visual y el objeto elegido pesan igual. Por eso este plan fija las tres capas a la vez.

---

## 1. Compuerta 1 — Guion, Audio, Anclas y QA (0 tokens visuales)

### 1.1 Qué se cambió respecto al guion fuente

| Elemento | Fuente (`DAXIHG83xi4`) | Esta versión |
|---|---|---|
| Redacción | Texto original | **Reescrita frase por frase** (verbos, analogías y orden interno distintos) |
| Gancho | "Si a una tabla le clavas el palo y le estiras seis cuerdas…" | "Si le clavas un palo a una tabla y le tiendes seis cuerdas de acero…" |
| Analogía de la tensión | Costal de cemento | Niño grande colgado de la tabla; cifra **verificada** (§4) |
| Pastilla | "El alambre oye la luz de tu casa" | La bobina capta el campo de los cables de la casa; cancelación explicada como resta |
| Peso de la cabeza | La guitarra "se va de picada" con correa | El cuello pesa más que el cuerpo al colgarla; el cuerno mueve el punto de apoyo |
| Consejo final | Cuarto de vuelta y esperar un día | Igual de práctico, pero **con la guitarra afinada** y mención a destapar la cabeza |
| Cierre | "…para ser el alma de la fiesta" | "Felicidades, construiste una guitarra eléctrica" (mismo ritual que la olla) |
| Título | "Esa tapita en la cabeza de tu guitarra" | Objeto distinto: **la varilla escondida** (el alma) |

**Se conserva a propósito (es la fórmula, no el texto):** la cadena física (cuerdas → puente → clavijas → mástil/placa → alma → pastilla → pastilla doble → cuerno → tuerca), el patrón "Pero… / Entonces… / Ese es el X", y el cierre ritual.

> **Nota de originalidad:** el objeto coincide con un video ya publicado del canal de referencia. Si quieres evitar la coincidencia temática, el mismo esqueleto funciona con otro instrumento (bajo, ukelele, banjo) cambiando solo los beats 8–10 y 15–16. Decisión abierta en §5.

### 1.2 Guion en 20 beats (texto final para `guion.json`)

Duraciones estimadas con 195 wpm y pausas `0.08 + 0.34 s`. **El valor real sale de `audio_tiempos.json`** tras `npm run audio`.

| # | `titularSugerido` | `texto` (una frase completa por oración, nunca partida entre beats) | Palabras | Dur. est. |
|---|---|---|---:|---:|
| 01 | YA TIENES GUITARRA | Si le clavas un palo a una tabla y le tiendes seis cuerdas de acero, ya tienes una guitarra. | 19 | 6.3 s |
| 02 | 50 KILOS DE JALÓN | Pero al afinarlas, las seis jalan casi cincuenta kilos juntas, como colgar a un niño grande de la tabla, y doblan los clavos donde van amarradas. | 26 | 8.4 s |
| 03 | EL PUENTE | Entonces atornillas una placa gruesa de acero y pasas cada cuerda por un agujero, metiéndola desde atrás. Ese es el puente. | 21 | 6.9 s |
| 04 | SE REGRESA SOLA | Pero una cuerda amarrada a un clavo no se afina: la giras con los dedos y se regresa sola. | 19 | 6.3 s |
| 05 | TORNILLO SIN FIN | Entonces la enrollas en un poste que gira con un tornillo sin fin, apoyado en los dientes de un engrane. | 20 | 6.6 s |
| 06 | LAS CLAVIJAS | Más de diez vueltas de perilla mueven el poste apenas una, y la cuerda ya no puede hacer girar la perilla. Esas son las clavijas. | 25 | 8.1 s |
| 07 | EL MÁSTIL CABECEA | Pero ese jalón inclina la cabeza del mástil hacia adelante y lo arranca de la tabla. Entonces le abres un nicho a su medida y lo encajas ahí. | 28 | 9.0 s |
| 08 | PLACA DEL MÁSTIL | Lo sujetas desde atrás con cuatro tornillos largos que muerden una placa de acero. Esa es la placa del mástil. | 19 | 6.3 s |
| 09 | COMO UN ARCO | Encima le pegas la tabla con los trastes. Pero esos cincuenta kilos lo doblan como un arco y las cuerdas se alejan de los trastes. | 25 | 8.1 s |
| 10 | EL ALMA | Entonces le cavas un canal a lo largo, metes una varilla de acero que empuja en sentido contrario y lo tapas. Ese es el alma. | 25 | 8.1 s |
| 11 | SOLO MADERA | Pero eléctrica todavía no es. La tabla es maciza y casi no suena, así que debajo de las cuerdas metes imanes con miles de vueltas de alambre de cobre. | 29 | 9.4 s |
| 12 | LA PASTILLA | Cuando la cuerda vibra sobre el imán, sacude su campo y empuja una corriente por el alambre hasta el amplificador. Esa es la pastilla. | 24 | 7.8 s |
| 13 | ZUMBIDO | Pero esa bobina también capta el campo de los cables de tu casa, y el amplificador zumba. Entonces le pegas otra, enrollada al revés y con su imán volteado. | 29 | 9.4 s |
| 14 | PASTILLA DOBLE | El zumbido llega igual a las dos y, como una va al revés, se resta hasta desaparecer. La cuerda, en cambio, suma, porque los imanes también van invertidos. Esa es la pastilla doble. | 34 | 10.9 s |
| 15 | SE INCLINA AL PISO | Pero al colgártela del hombro, el cuello pesa más que el cuerpo y la guitarra se inclina hacia el piso. | 20 | 6.6 s |
| 16 | EL CUERNO | Entonces estiras la tabla en un cuerno hacia arriba y ahí pones el botón de la correa. Ese es el cuerno. | 21 | 6.9 s |
| 17 | LLEGAN LAS LLUVIAS | Ahora sí suena, hasta que llega la temporada de lluvias: la madera se hincha, el mástil se dobla otra vez y las cuerdas quedan altísimas. | 25 | 8.1 s |
| 18 | TUERCA DEL ALMA | Entonces el alma no va fija: termina en una tuerca, y con una llave Allen la aprietas para enderezar el mástil. Esa es la tuerca del alma. | 27 | 8.7 s |
| 19 | UN CUARTO DE VUELTA | Si después de las lluvias tu guitarra amanece con las cuerdas altísimas, no se arruinó. Destapa la cabeza, afínala y dale a la tuerca un cuarto de vuelta a la derecha. Espera un día. | 34 | 10.9 s |
| 20 | CONSTRUISTE UNA GUITARRA | Ya sabes por qué tu guitarra trae una varilla escondida y una tapita en la cabeza. Felicidades, construiste una guitarra eléctrica. | 21 | 6.9 s |

### 1.3 Presupuesto de guion (cálculo manual previo; la verdad la da `auditoria_qa.mjs`)

| Métrica | Esta versión | Ventana de `limites_duros.json` / fórmula |
|---|---:|---|
| Palabras totales | **491** | 436–559 (objetivo ~487) ✅ |
| Duración total estimada | **~160 s** | 136–177 s ✅ |
| WPM sobre duración total con pausas | **~184** | 175–208 ✅ (la voz sale a ~195 sin pausas) |
| Frases | 36 | ~38 ✅ |
| Palabras por frase | 13.6 | 10.7–15.9 ✅ |
| Gancho (beat 1) | 19 palabras · ~5.9 s | 3.2–6.9 s ✅; patrón "Si… ya tienes" ✅ |
| Pausa media / máxima por beat | 0.42 / 0.42 s | 0.37–0.47 / ≤ 0.62 ✅ |
| Conectores de giro (`pero` + `entonces`) | 14 (7 + 7) → **2.9 %** | ≥ 1.2 % ✅ |
| Revelaciones "Ese es el X" | 8 (puente, clavijas, placa, alma, pastilla, pastilla doble, cuerno, tuerca del alma) | firma del canal |
| Cierre ritual | "Felicidades, construiste…" | `felicidades` / `ya puedes` en el último beat ✅ |

**Riesgos de ritmo:** los beats 14 y 19 pasan de 10 s (la olla tope en 9 s). En el render cada uno debe repartirse en **tres representaciones visuales** (una cada ~3 s) para no caer en "beat que solo tiembla". Si el QA pide acortar, recorta primero el "Espera un día" del 19.

### 1.4 `guion.json` (parámetros copiados de `olla_express_por_dentro`)

- `voz`: `motor: qwen3tts`, `modelo: Qwen/Qwen3-TTS-12Hz-0.6B-Base`, `perfil: narrador_principal`, `referenciaWav: libreria/audio/voces/narrador_principal.wav`, `idioma: es`, `velocidadVoz: 1.1`.
- `musica`: pista `stupy_doo_audio_1_original` (permitida; alternativa `stupy_doo_audio_2_original` si quieres diferenciar del proyecto olla), `loop: true`, **`volumenDb: -8`** (objetivo de `limites_duros.json`; la olla usó -10), ducking `threshold 0.04 · ratio 3.8 · attack 15 · release 220`, fades `0.25 / 0.45` (dentro de rango).
- `pausaPreSeg: 0.08` y `pausaPostSeg: 0.34` en todos los beats.
- 5–6 SFX por beat (objetivo 41–46 SFX/min; rango 36.8–66.4 y 3.5–6.5 por beat). Curva crescendo: pocos en 0–20 %, pico en 80–90 %, aterrizaje en el beat 20.
- Sin CTA intermedio (igual que la olla).

### 1.5 SFX temáticos (un golpe distinto por beat en `tBomba`)

Reutiliza lo que ya existe en `libreria/audio/sfx/` (`pop_texto_stupy`, `whoosh_camara_stupy`, `apriete_tuerca`, `clank_metal`, `impacto_suave`, `alerta_ping`, `latido_grave`, `odometro_rodar`, `tictac_reloj`, `glitch_error`, `sello_goma`, `cierre_feliz`). Los marcados **(nuevo)** van en `proyectos/guitarra_electrica_por_dentro/audio/sfx/`, igual que los 14 WAV de `olla_express_por_dentro/audio/sfx/` (confirmar el método con `scripts/generar_sfx_base.mjs`; si un nombre no resuelve, `pre:vuelo` lo marca).

| # | Golpe principal (`tBomba`) | Apoyos |
|---|---|---|
| 01 | `cuerda_tiende_tensa` (nuevo) | `pop_texto_stupy`, `whoosh_camara_stupy` |
| 02 | `clavo_se_dobla` (nuevo) | `odometro_rodar` (contador de kilos), `alerta_ping` |
| 03 | `apriete_tuerca` | `clank_metal`, `sello_goma` |
| 04 | `cuerda_regresa_sola` (nuevo) | `glitch_error` |
| 05 | `engrane_sinfin_clic` (nuevo) | `whoosh_camara_stupy` |
| 06 | `perilla_catraca_vueltas` (nuevo) | `odometro_rodar`, `clank_metal` (traba) |
| 07 | `mastil_arranque_crujido` (nuevo) | `latido_grave`, `impacto_suave` (encaje) |
| 08 | `tornillos_cuatro_apriete` (nuevo, 4 golpes paneados) | `apriete_tuerca` |
| 09 | `madera_arco_crujido` (nuevo) | `alerta_ping` |
| 10 | `varilla_desliza_clank` (nuevo) | `clank_metal`, `cierre_feliz` suave al enderezar |
| 11 | `iman_clack_bobina` (nuevo) | `tictac_reloj` (conteo de vueltas) |
| 12 | `cuerda_vibra_pastilla` (nuevo) | `whoosh_camara_stupy` |
| 13 | `zumbido_60hz_riser` (nuevo) | `glitch_error` |
| 14 | `cancelacion_silencio_pop` (nuevo) | `alerta_ping`, `impacto_suave` |
| 15 | `guitarra_cae_picada` (nuevo) | `latido_grave` |
| 16 | `corte_cuerno_sierra` (nuevo) | `apriete_tuerca` (botón), `impacto_suave` |
| 17 | `lluvia_techo_gotas` (nuevo) | `madera_arco_crujido` (reuso) |
| 18 | `llave_allen_clic` (nuevo) | `apriete_tuerca`, `clank_metal` |
| 19 | `tictac_reloj` (cuarto de vuelta) | `alerta_ping` (check) |
| 20 | `acorde_limpio_final` (nuevo) | `cierre_feliz` |

### 1.6 Cierre de Compuerta 1

```powershell
npm run pre:vuelo -- --proyecto=guitarra_electrica_por_dentro
npm run audio -- --proyecto=guitarra_electrica_por_dentro
npm run anclas:palabras -- --proyecto=guitarra_electrica_por_dentro
node scripts/auditoria_qa.mjs --proyecto=guitarra_electrica_por_dentro --solo-guion-audio
```

Verde = `qa_guion_audio.json` con `resumen.estado_general === "aprobado"`. Si `npm run audio` falla, lee el error y reintenta **una sola vez** (la caché por SHA-256 conserva los beats ya sintetizados).

---

## 2. Compuerta 2 — Producción Visual en Papel 2D (4 tandas de 5)

### 2.1 Estilo a mantener (heredado de la olla)

- **Lienzo:** negro carbón limpio `#0C0E13` sin cuadrículas ni cajas con sombra; motas tenues que derivan con la cámara.
- **Héroe:** corte transversal 2D con tramas *halftone*, contornos finos de 1.5 px, cotas y lupas minimalistas integradas al diagrama.
- **Cámara:** plano secuencia continuo (`camaraContinua.js`: `camaraGuitarra(n, t, duracion, { tBomba })`, `ponerGuitarra`, `ponerEnMundo`, mapa `PIEZAS`), sin cortinillas opacas.
- **Titular:** `titularStupy(texto, { palabraAcento, colorAcento })` en MAYÚSCULAS dentro de la zona `y 64–236`; `bomba: false`, `subtitulos: false`, `transicion: false`, `camara: false` en `componerBeatPapel2D`, como en `beat_08` de la olla.
- **Cada beat:** 4 capas (`fondo`, `medio`, `heroe`, `frente`), Fase A (entrada de pieza) → Fase B (golpe en `tBomba` con `anillo` + `rayas`) → Fase C viva hasta el final. Determinismo total (`hash01`, `tramo`, `ease`, `mezcla`, `lim`); prohibido `Math.random`, `Date.now`, `performance.now`, `requestAnimationFrame`.

### 2.2 Paleta

Se reutiliza `PALETA` de `ollaExpress.js` (`pizarra #0C0E13`, `crema #EAE5D9`, `acero #D6D0C4`, `aceroOscuro #767E8A`, `cobre #E85D3F`, `petroleo #2292A4`, `aguaClara #56C9DB`, `laton #E2C93B`, `tinta #090B0F`) y se añade solo lo necesario para madera y polaridad:

| Token nuevo | Hex | Uso |
|---|---|---|
| `madera` | `#8A5A3B` | cuerpo y mástil (con trama halftone, nunca degradado) |
| `maderaClara` | `#C79A63` | diapasón y vetas |
| `polNorte` / `polSur` | `#E85D3F` / `#2292A4` | imanes de las pastillas (reutilizan cobre y petróleo) |

**Código de color con significado:** cobre = tensión, falla, zumbido · petróleo = campo magnético y señal · latón = cotas, tuerca y acento de titular · marfil = piezas protagonistas.

### 2.3 Qué se mejora respecto a la olla

La olla es casi 100 % "corte transversal sobre fondo carbón". El análisis visual del dataset (20 TOP vs 20 BOTTOM, `FORMULA_STUPY_DOO.md`, dirección de arte) pide más variedad y más acción física. Mejoras concretas:

1. **Mezcla de planos** (objetivo del corpus ≈ isométrico 35 % · detalle 24 % · corte 20 % · diagrama 21 %). Aquí: 5 generales/isométricos, 4 detalles, 6 cortes, 5 diagramas 2D (tabla 2.4). La olla repite el mismo héroe en los 20 beats.
2. **Ensamblaje pieza a pieza (≈40 % de los TOP):** cada "Ese es el X" es una pieza que entra, encaja y recibe su etiqueta; la guitarra **se va armando** a lo largo del video en vez de aparecer completa.
3. **Cero órbitas pasivas:** cada beat tiene acción mecánica real (giro, empuje, encaje). Nada de rotar alrededor de un objeto quieto.
4. **Fotograma 0 legible** y primer prop héroe visible desde `t = 0` (sin `X6_INICIAL` tapándolo).
5. **Texto:** ≥ 20–24 px dentro de props, ≥ 44 px en cifras y titulares; etiquetas 3D solo dentro de `y 340–856`; flechas, cotas y círculos de énfasis **nacen y mueren dentro de su beat**.
6. **Brillo/contraste medidos:** el proyecto vive en **Modo B (diagrama)**, brillo objetivo 0.12–0.20 y contraste ≤ 0.25. Se evita la banda muerta 0.40–0.50. Verificar con el frame medio de cada tanda.
7. **Zonas seguras** de `limites_duros.json`: titular `y 64–236`, héroe `x 36–674 / y 340–856`, subtítulos `y 872–960`, prohibido `y > 980` o `x > 674`; testigo de progreso fijo en `(618, 276)`.
8. **Revisión con visión** contra las referencias ya analizadas (`referencias/analisis/ref3_hd_*.png`) y contra el último MP4 de la olla.

### 2.4 Plan visual beat por beat

| # | Plano | Acción física (lo que se ve) | Pieza SVG nueva | Acento |
|---|---|---|---|---|
| 01 | General isométrico | El palo entra deslizando en la tabla; las seis cuerdas se tienden una por una | `tablaYPalo`, `cuerdas6` | latón en "GUITARRA" |
| 02 | Diagrama 2D de fuerzas | Contador 0 → 46 kg sobre un dinamómetro; los clavos se doblan hacia las cuerdas | `dinamometro`, `clavosDoblados` | cobre |
| 03 | Corte del cuerpo | La placa baja y recibe cuatro pijas; cada cuerda cruza su agujero desde atrás | `puentePlaca` | latón |
| 04 | Detalle | La cuerda amarrada al clavo se gira y regresa sola (flecha circular de vuelta) | `clavoConCuerda` | cobre |
| 05 | Detalle en corte | Poste con tornillo sin fin y dientes de engrane girando acoplados | `posteSinFin` | latón |
| 06 | Detalle en corte | Perilla da 10+ vueltas (contador) y el poste una; la cuerda intenta girar la perilla y un candado latón la frena | `perillaClavija` | latón |
| 07 | General isométrico | La cabeza del mástil cabecea hacia adelante y arranca; después se talla el nicho y el mástil encaja | `mastilSuelto`, `nichoCuerpo` | cobre → marfil |
| 08 | Corte posterior | Vista explotada: placa de acero y cuatro tornillos largos que giran y aprietan | `placaMastil` | latón |
| 09 | Diagrama 2D lateral | El mástil recto se curva en arco exagerado; la cota cuerda–traste crece | `mastilArco`, `cotaAccion` | cobre |
| 10 | Corte longitudinal (**beat héroe**) | Se abre el canal, entra la varilla, flechas petróleo empujan contra el arco y el mástil se endereza | `canalYVarilla` | latón en "ALMA" |
| 11 | General 3/4 | La guitarra queda muda (ondas apagadas); aparecen imanes y bobinas de cobre con contador de vueltas | `imanesBobina` | petróleo |
| 12 | Corte de pastilla | La cuerda vibra, las líneas de campo se deforman, un osciloscopio dibuja la señal hacia el amplificador | `pastillaCorte`, `osciloscopio` | petróleo |
| 13 | Diagrama 2D | Onda de 60 Hz entra por la bobina; aparece la segunda bobina volteada con polos invertidos | `ondaRuido`, `bobinaInvertida` | cobre → petróleo |
| 14 | Diagrama 2D | Dos ondas de ruido en espejo se restan a línea plana; la señal de la cuerda se suma al doble | `sumaResta` | latón |
| 15 | General isométrico | Guitarra colgada de la correa: la cabeza cae, flecha de peso sobre el cuello | `correaColgada` | cobre |
| 16 | Corte de contorno | El cuerpo estira el cuerno, el botón de correa se atornilla y la guitarra se endereza (cota del punto de apoyo) | `cuernoYBoton` | latón |
| 17 | Diagrama 2D | Gotas de lluvia; la madera se hincha (trama halftone se expande), el mástil se dobla y la cota de acción sube | `lluviaGotas`, `fibrasHinchadas` | cobre |
| 18 | Corte de cabeza | La tapita se abre, la llave Allen entra, la tuerca gira y la varilla empuja; el mástil se endereza | `tapitaCabeza`, `llaveAllen` | latón en "ALMA" |
| 19 | Detalle | Dial con **un cuarto de vuelta** a la derecha, guitarra afinada con check, calendario +1 día; recuadro de precaución | `dialCuartoVuelta` | latón |
| 20 | General (zoom-out) | La guitarra completa y todas las etiquetas ya ganadas aparecen en secuencia relámpago; acorde final | `guitarraCompleta`, reutiliza todas | latón |

**Distribución:** generales/isométricos 5 · detalles 4 · cortes 6 · diagramas 2D 5. Es ajustable en la tanda 2 si `ver:beats` marca repetición.

### 2.5 Módulos de proyecto (qué se copia y qué se crea)

- `utileria/guitarra.js` (equivalente a `ollaExpress.js`): copiar de la olla **solo** `PALETA` (con los 3 tokens nuevos), `limpiarDecorPapel2D`, `poblarFondoTecnico`, `poblarMedioTecnico`, `titularStupy` y el helper de frente (vapor → chispas/vibración). Crear `crearGuitarraCorte2D` con las piezas de la tabla 2.4 como grupos SVG activables por parámetro (`puente`, `clavijas`, `placa`, `alma`, `pastilla`, `pastillaDoble`, `cuerno`, `tuerca`), de modo que la guitarra se ensamble sin duplicar el SVG en cada beat.
- `utileria/camaraContinua.js`: mismo patrón que la olla, con `PIEZAS` en coordenadas de mundo vertical (cabeza arriba) y `camaraGuitarra(n, t, duracion, { tBomba })`.
- `utileria/anclasPalabras.js`: **generado** por `anclas:palabras`; no leerlo completo (consultar solo `ANCLAS.beat_NN`).
- Reglas de `lint_beats`: 4 capas activas, `crearFXPantalla` en ≥ 25 % de los beats, ningún `crear*` (salvo `crearParticulas`/`crearAnillo`) repetido en más de `max(3, floor(N × 0.45))` = 9 beats.

### 2.6 Producción por tandas

```bash
npm run esqueleto:beat -- --proyecto=guitarra_electrica_por_dentro --modo=papel2d --todos
```

Tandas reales (20 beats → tandas de 5; leer `SIGUIENTE PASO` de `estado_plan.mjs` y usar la clave exacta):

| Tanda | Beats | Contenido |
|---|---|---|
| `1-5` | 01–05 | Gancho, tensión, puente, regreso de cuerda, sin fin |
| `6-10` | 06–10 | Clavijas, mástil, placa, arco, **alma** (beat héroe) |
| `11-15` | 11–15 | Pastilla, zumbido, pastilla doble, picada |
| `16-20` | 16–20 | Cuerno, lluvias, tuerca, cuarto de vuelta, cierre |

Por cada tanda:

```bash
npm run pre:vuelo -- --proyecto=guitarra_electrica_por_dentro && npm run ver:beats -- --proyecto=guitarra_electrica_por_dentro --beats=A..B
```

Abrir `salida/guitarra_electrica_por_dentro/ver_beats.png` **con visión** y comprobar: cero solapes, cero beats congelados, texto dentro de props ≥ 20 px, héroe fuera de la zona del titular y del testigo `(618, 276)`, `closeup` con `orig` cercano a `[360, 595]` y `zoom ≤ 1.12`, sin `fxImpacto` si `tBomba > 0.85 × duración`. Después: `node scripts/estado_plan.mjs --proyecto=guitarra_electrica_por_dentro --visto=A-B`. Respaldo antes de cambios grandes: `node scripts/snapshots.mjs crear --proyecto=guitarra_electrica_por_dentro --etiqueta=<motivo>`.

### 2.7 Presupuesto de tokens

La olla terminó en **1,253,576 tokens estimados (+130 % sobre `cuenta_congelada`, 545,827)** con tres snapshots de rehacer estilo. Meta aquí: **≤ 600k**. Palancas: copiar la utilería base en vez de reescribirla, definir las piezas SVG una sola vez, editar beats con `npm run contexto -- guitarra_electrica_por_dentro beat_NN`, un solo reintento por fallo y `ver:beats` por tanda (no por beat). Al final: `npm run tokens:runs` y `npm run aprendizajes`.

---

## 3. Cierre, Auditoría de Audio, Mezcla Pro y Render Final

```bash
npm run pre:vuelo -- --proyecto=guitarra_electrica_por_dentro && npm run qa -- --proyecto=guitarra_electrica_por_dentro && npm run auditar:audio -- --proyecto=guitarra_electrica_por_dentro && npm run mezcla:pro -- --proyecto=guitarra_electrica_por_dentro --publicar && npm run render:rapido -- --proyecto=guitarra_electrica_por_dentro && npm run tokens:runs && npm run aprendizajes
```

- [ ] Reproducir completo `salida/guitarra_electrica_por_dentro/mezcla_pro.wav` (dicción frase por frase, balance con música a `-8 dB`, SFX estéreo, el zumbido del beat 13 no debe tapar la voz).
- [ ] Revisar fotogramas clave del MP4 (hoja de contacto, beat 10 y beat 18, que son los dos que muestran el alma).
- [ ] Verificar `LUFS −14`, true peak ≤ −1.5 dBTP.
- [ ] Al confirmar el MP4: `node scripts/estado_plan.mjs --proyecto=guitarra_electrica_por_dentro --visto=mp4`.

---

## 4. Fuentes y verificación (`fuentes.md` del proyecto)

| Afirmación del guion | Estado | Detalle |
|---|---|---|
| Las seis cuerdas jalan "casi cincuenta kilos" | **Verificado** | Juego de cuerdas eléctricas calibre 10–46, escala 25.5": 7.36 + 6.98 + 7.52 + 8.34 + 8.64 + 7.67 = **46.5 kg** según la tabla de tensiones del fabricante (D'Addario EXL110, copiada en la ficha de producto de Yamaha Music London). Depende del calibre y de la escala: el guion dice "casi" y no cita marca. |
| Clavijas: "más de diez vueltas de perilla = una vuelta del poste" | `[VERIFICAR]` | Las razones típicas rondan 14:1–18:1 según modelo; la frase "más de diez" es segura. |
| El alma se aprieta a la derecha para enderezar | `[VERIFICAR]` | Práctica común (sentido horario aprieta y reduce el arqueo hacia adelante); confirmar con un luthier. Algunos modelos se ajustan por el talón del mástil y no por la cabeza: los beats 19 y 20 asumen acceso por la cabeza (tapita), así que conviene aclarar la variante en el comentario fijado. |
| "Un cuarto de vuelta, afinada, y esperar un día" | `[VERIFICAR]` | Es la recomendación habitual de cautela; añadir en pantalla "no fuerces la tuerca". |
| Humedad curva el mástil | `[VERIFICAR]` | La madera cambia con la humedad; el efecto exacto varía. El guion lo plantea como causa de las cuerdas altas, no como regla. |
| Pastilla doble cancela el zumbido y suma la señal | `[VERIFICAR]` | Principio estándar del humbucker (bobinas en sentido contrario e imanes invertidos); confirmar redacción con una fuente de electrónica. |

---

## 5. Decisiones abiertas

1. **Misma guitarra del video fuente o instrumento distinto** (§1.1, nota de originalidad). Recomendado: si el canal original es competencia directa, cambiar a bajo o ukelele; el plan visual casi no cambia.
2. **Modo visual:** se mantiene el Modo B (carbón) por coherencia con la olla. El corpus muestra que el modo claro (pastel, brillo > 0.55) tuvo mayor tasa de TOP (72 % vs 38 %). Si quieres probarlo, sería un segundo proyecto, no una mezcla (la banda intermedia 0.40–0.50 es la peor).
3. **Beats 14 y 19 (> 10 s):** dejarlos así con triple representación visual o recortar texto.
4. **Música:** `audio_1` (igual que la olla) o `audio_2` (para diferenciar).

---

## 6. Primer paso siguiente

Crear `proyecto.json` (20 beats con las duraciones de §1.2) y `guion.json` (§1.4 y §1.5), correr `npm run pre:vuelo`, y entonces `npm run audio`. No se ha ejecutado ningún comando del pipeline ni generado ningún archivo salvo este plan.
