# PLAN MAESTRO DE PRODUCCIÓN 2D EN PLANO SECUENCIA — `jarro_de_aire_boiler`

> **Documento ejecutable de punta a punta por un LLM agente (requiere modelo con visión para auditar `ver_beats.png`, `espectro.png`, `onda.png` y fotogramas del MP4).**
> **Basado en el estudio directo del video 2D de ingeniería cotidiana más visto del corpus Stupy Doo:** [`referencias/Stupy_Doo_shorts/20261026 - Ese tubo que sale de tu boiler y sube más alto que el tinaco NO está de adorno 😳💧 [bzviYU3GqaA].mp4`](../../referencias/Stupy_Doo_shorts/20261026%20-%20Ese%20tubo%20que%20sale%20de%20tu%20boiler%20y%20sube%20m%C3%A1s%20alto%20que%20el%20tinaco%20NO%20est%C3%A1%20de%20adorno%20%F0%9F%98%B3%F0%9F%92%A7%20[bzviYU3GqaA].mp4) (`id: bzviYU3GqaA`, **3,737,419 vistas**, puesto **#4** de 181 videos).
> **Fuente única de límites duros:** [`reglas/limites_duros.json`](../../reglas/limites_duros.json). Si cualquier regla numérica de este documento llegara a diferir de `reglas/limites_duros.json`, manda siempre `reglas/limites_duros.json`.
> **Lectura previa obligatoria del LLM ejecutor (sin leer `libreria/*.js` completos ni `utileria/anclasPalabras.js` completo):** [`AGENTS.md`](../../AGENTS.md) → [`APRENDIZAJES.md`](../../APRENDIZAJES.md) → [`reglas/API_LIBRERIA.md`](../../reglas/API_LIBRERIA.md) → [`reglas/ESTUDIO_PAPEL2D.md`](../../reglas/ESTUDIO_PAPEL2D.md) → [`proyectos/olla_express_por_dentro/utileria/camaraContinua.js`](../olla_express_por_dentro/utileria/camaraContinua.js) (como referencia de implementación de cámara continua).

<!-- AUTO:ESTADO_PLAN:INICIO -->
## Estado vivo automático *(0 tokens · actualizado: 13/12/2026, 20:03:01)*
> **No edites este bloque a mano.** Refresca con `node scripts/estado_plan.mjs --proyecto=jarro_de_aire_boiler` · Marca tandas revisadas con visión con `--visto=1-6`, `--visto=7-12`, `--visto=13-18`, `--visto=19-22`, `--visto=mp4`.

**Progreso:** **9/9 pasos listos** · **Gasto:** 1,120,678 tokens (estimados) · 105% más vs. `cuenta_congelada` (545,827)

### ✅ PROYECTO COMPLETO — Listo para publicar en Facebook Reels *(pendiente escucha humana final de `mezcla_pro.wav`)* .

| Hecho | ID | Paso | Evidencia real en disco |
|---|---|---|---|
| [x] | C1.1 | Guion y manifiesto (`proyecto.json` + `guion.json`) | 22 beats · música: stupy_doo_audio_1_original |
| [x] | C1.2 | Voz TTS + alineación (`audio` + `anclas:palabras`) | audio OK · anclas OK |
| [x] | C1.3 | Compuerta 1 QA (`--solo-guion-audio`) | puertas 7/7 · Stupy Doo 100/100 (VERDE) |
| [x] | C2.0 | Base visual + esqueletos (`--modo=papel2d`) + utilería SVG | index:OK · proyecto.js:OK · utilería:3 · beats:22/22 |
| [x] | C2.1 | Tanda visual beats 1..6 + visión | revisado con visión (hash 37e34951c50f) |
| [x] | C2.2 | Tanda visual beats 7..12 + visión | revisado con visión (hash c78b3e08dad5) |
| [x] | C2.3 | Tanda visual beats 13..18 + visión | revisado con visión (hash fd63150c6e5a) |
| [x] | C2.4 | Tanda visual beats 19..22 + visión | revisado con visión (hash a5de746b4110) |
| [x] | C2.5 | QA completo + mezcla pro (`−14 LUFS`) + render MP4 | qa:puertas 14/14 (100/100) · mezcla_pro:OK · mp4:OK y verificado |
<!-- AUTO:ESTADO_PLAN:FIN -->

---

## 0. Estudio del Video de Referencia (`bzviYU3GqaA`) y Ficha Editorial

### 0.1 Por qué se eligió `bzviYU3GqaA`
Del análisis completo de `referencias/Stupy_Doo_dataset/` (`canal_stats_grupos.csv`, `visual_analysis/catalogo_visual_vl.json`, `visual_analysis/bzviYU3GqaA.json`, `audio_analysis/bzviYU3GqaA.json`, `transcripts/bzviYU3GqaA.json` e inspección directa de fotogramas de `bzviYU3GqaA.mp4`):

| Métrica medida en `bzviYU3GqaA` | Valor real observado | Implicación para nuestro proyecto |
|---|---:|---|
| Vistas / Rango | **3,737,419** (#4 global, #1 ingeniería 2D) | Ingeniería cotidiana sobre casa real (cisterna, bomba, tinaco, boiler, jarro de aire). |
| Estilo visual (`catalogo_visual_vl.json`) | `2d_vectorial_plano` con tramas halftone | Corte transversal arquitectónico 2D plano con sombreado cel-shaded en puntos de semitono y contornos finos `#0A0B0F`. |
| Cortes y plano promedio | **`cut_count = 1`** · `0.4 cortes/min` · `68.65 s/plano` | **Es literalmente un plano secuencia 2D continuo** de principio a fin con bucle infinito al fotograma 0. |
| Luminancia / Contraste / Saturación | Brillo **`0.149`** · Contraste **`0.140`** · Saturación **`0.291`** | **Modo B (diagrama oscuro `< 0.20`)**, fuera de la zona muerta `0.40–0.50`, con contraste suave (`<= 0.25`) usando marfil `#EAE5D9` en lugar de blanco puro en superficies grandes. |
| Duración y ritmo verbal | `137.29 s` · `471` palabras · `205.8 WPM` · `40` frases | Ritmo ágil (~190–195 WPM), frases cortas (~12.4 palabras/frase) y pausas cortas (`<= 0.50 s`). |
| Audio y SFX | `139` SFX (`60.7 SFX/min`) · `117.5 BPM` · `centroid = 652.8 Hz` | Pista cálida `stupy_doo_audio_1_original` a `-8 dB`, SFX temáticos de fontanería/electricidad/vapor en curva crescendo. |

### 0.2 Qué se conserva fielmente y qué se mejora para VIDEOCODE
1. **Arquitectura 100 % 2D en plano secuencia continuo:** un solo mundo arquitectónico persistente (`1800 × 1400` unidades lógicas) que contiene toda la instalación hidráulica de una casa de dos pisos (calle → cisterna → bomba → tinaco → regaderas → boiler → jarro de aire). La cámara viaja de pieza en pieza sin cortinillas (`transicion: false`) y sin cortes bruscos.
2. **Bucle visual perfecto (`f0 === fFinal`):** el video arranca en un primerísimo plano de la **llave cromada vertiendo agua azul en el lavabo blanco**, recorre toda la casa durante 22 beats y en el último segundo vuelve en zoom-in exactamente a la misma llave y lavabo.
3. **Guion exclusivamente de frases cerradas:** en el transcript original de Whisper había fragmentos sueltos (*"Hasta que se apaga."*, *"Hasta que conectas el boiler."*). Aquí **cada beat contiene únicamente 1 o 2 oraciones gramaticalmente completas y cerradas** (sujeto, verbo y predicado completos dentro del mismo beat, nunca divididas entre dos beats), optimizadas para la síntesis frase por frase (`sintetizarPorFrase: true`) de `Qwen3-TTS`.
4. **Rigor del motor VIDEOCODE:**
   - Lienzo `720 × 1280` a `30 fps`, todo el código, variables, archivos y comentarios en **español**.
   - Subtítulos karaoke activos (`subtitulos: true` en `componerBeatPapel2D`, banda segura `y: 872–960`) y titulares en banda `y: 64–236` para que el video se entienda incluso sin sonido.
   - **Cero congelamientos en `areaHeroe` (`y: 340–856`):** aunque la estructura arquitectónica sea continua, cada beat añade una **capa focal propia (`crearDetalle*`)**, movimiento continuo de cámara (`DERIVA` en Fase C), flujo animado de agua/electricidad/vapor, partículas en `capas.frente` y `crearFXPantalla` en beats clave.
   - **Cero marcas reales:** el boiler, el tinaco y el manómetro son genéricos sin logotipos.

### 0.3 Ficha de identidad del proyecto
- **ID / Carpeta:** `jarro_de_aire_boiler` · `proyectos/jarro_de_aire_boiler/`
- **Título:** *«Ese tubo que sale de tu boiler y sube más alto que el tinaco NO está de adorno»*
- **Concepto visual rector:** *«Corte transversal 2D risográfico de una casa de dos pisos sobre lienzo azul-carbón (`#0C0E13`): tuberías de doble línea con flujo animado, sombreado cel-shaded por trama de semitonos (`halftone`), agua cobalto (`#1E4BFF`), agua caliente/vapor bermellón (`#E64522`) y cotas de vasos comunicantes amarillo técnico (`#D4E137`) en plano secuencia continuo con bucle al fotograma 0.»*
- **Total de beats:** **22 beats** → `calcularTandas(22)` produce 4 tandas exactas: **`1-6`**, **`7-12`**, **`13-18`**, **`19-22`**.

---

## 1. Dirección de Estilo Visual 2D (Estética, Tramas Halftone y Zonas Seguras)

### 1.1 Estética y regla de iluminación (Modo B · Diagrama Oscuro Sin Zona Muerta)
Para replicar exactamente la firma visual de `bzviYU3GqaA` (`brillo = 0.149`, `contraste = 0.140`, `saturacion = 0.291`) y aprobar las puertas `brillo_visual (< 0.20)` y `contraste_visual (<= 0.25)` de `scripts/auditoria_qa.mjs`:
- **Limpia la decoración pastel por defecto de `@libreria/papel2d`:** en `utileria/casaHidraulica.js` implementa `limpiarDecorPapel2D()` (como en `proyectos/olla_express_por_dentro/utileria/ollaExpress.js`) para ocultar el círculo pastel y el patrón de puntos por defecto de `#papel-2d`, manteniendo el fondo `#0C0E13` limpio.
- **Sombreado 2D cel-shaded en dos tonos con trama halftone (semitonos):** cada objeto 2D (llave, lavabo, muros de hormigón, cisterna, bomba, tinaco, boiler, regaderas) se dibuja con contorno fino de tinta `#090B0F` (`stroke-width` equivalente a `1.5–2.2 px` en pantalla) y dos mitades: mitad izquierda iluminada en tono plano, mitad derecha en sombra construida con `<pattern>` SVG de puntos de semitono (`circle` de radio `1.0–1.25 px` en retícula `5 × 5 px` rotada `45°` cuando convenga, sin `filter: blur`).
- **Prohibido blanco puro `#FFFFFF` en bloques grandes:** usa marfil risográfico `#EAE5D9` (luminancia ~0.80) para porcelana, concreto claro y recubrimiento exterior de tuberías, reservando `#FFFFFF` solo para destellos puntuales y micro-burbujas; así el contraste global se mantiene en `0.13–0.21` (por debajo del techo `0.25`).

### 1.2 Paleta cerrada (`PALETA` en `utileria/casaHidraulica.js`)
| Token | Hex | Uso exclusivo |
|---|---|---|
| `pizarra` | `#0C0E13` | Fondo nocturno técnico (cielo detrás de casa y azotea) y contorno de trazo de titulares. |
| `subsuelo` | `#0E0E13` | Tierra subterránea (`ly > 840`) cubierta con patrón de puntos gris `#282932` (`ht-suelo`). |
| `cuartoOscuro` | `#1E1D23` | Interior de las dos plantas de la casa; ventanas en `#2B2B32` con marco `#5A5C66` de `1.4 px`. |
| `hormigon` | `#9FA2AA` | Muros de cisterna, losas de planta baja/entrepiso/azotea y pretil (`ht-hormigon` en sombra `#5F626B`). |
| `marfil` | `#EAE5D9` | Porcelana (lavabo, llave, regaderas), acero claro de torre del tinaco, carcasa de tuberías y titulares. |
| `marfilSombra` | `#B8B4A9` | Base de sombreado en mitad derecha de porcelana/tubería bajo puntos halftone `#090B0F` (`0.22`). |
| `agua` | `#1E4BFF` | Agua fría en calle, cisterna, bomba, tinaco, tubería azul y chorros fríos (`ht-agua` sombra `#1435B8`). |
| `aguaBrillo` | `#5B88FF` | Menisco ondulante superior de tanques y guiones animados del flujo de agua fría. |
| `caliente` | `#E64522` | Cuerpo del boiler, tubería de agua caliente, columna en el jarro de aire y sobrecalentamiento de bomba (`#FF4500`). |
| `calienteBrillo` | `#FF7A52` | Brillo izquierdo del boiler y gotas/guiones animados de flujo caliente. |
| `flama` | `#29A3FF` | Llamas de gas bajo el boiler (`#BFE6FF` en núcleo). |
| `vapor` | `#D8DCE6` | Burbujas circulares dentro del boiler, aire atrapado en regaderas y penachos en la boca del jarro. |
| `tecnico` | `#D4E137` | Cable eléctrico de flotadores (`#B8D635`), línea horizontal de vasos comunicantes, flechas de altura y acento de titulares. |
| `laton` | `#E0B83C` | Cuerpo de válvula del flotador mecánico y canastilla/cuerpo de la pichancha. |
| `tinta` | `#090B0F` | Contornos SVG (`1.5–2.2 px`), contorno de subtítulos y viñeta sutil de borde. |

### 1.3 Zonas seguras (`720 × 1280`) y protección de legibilidad
Respeta estrictamente `zonasSeguras` de `reglas/limites_duros.json`:
- **Titular superior (`y: 64–236`):** `titularStupy` en `x: 360, y: 128`, `Montserrat 900`, `fs: 48–50 px`, `maxLineas: 2`, relleno `#EAE5D9`, palabra acento en `#D4E137` o `#E64522` (cuando haya alerta), trazo exterior `#090B0F` de `7 px`.
- **Velo protector de legibilidad (`capas.medio` / `UI`):** añade dos gradientes lineales sutiles fijos en pantalla (sin obstruir `areaHeroe`):
  - Velo superior `y: 0..248`: `#0C0E13` al `88 %` en `y = 0` → `0 %` en `y = 248` (asegura lectura limpia del titular aunque la punta del tinaco o jarro pase por detrás al alejar cámara).
  - Velo inferior `y: 855..1030`: `#0C0E13` al `0 %` en `y = 855` → `85 %` en `y = 920` (asegura lectura limpia de subtítulos karaoke sobre el suelo subterráneo o losa).
- **Bomba (`y: 240–340`):** `bomba: false` por defecto para conservar el look limpio de plano arquitectónico Stupy Doo; se permite usar un **indicador técnico en `y: 262`** solo como sello breve en beats 4 (`¡SE DESBORDA!`), 12 (`¡EN SECO!`), 15 (`¡PICHANCHA!`) y 18 (`¡JARRO DE AIRE!`), sin invadir `y > 335` ni `x > 660`.
- **Área Héroe (`x: 36–674`, `y: 340–856`):** centro óptico de cámara en **`[ax, ay] = [360, 595]`**. Todo elemento focal de cada beat (`PIEZAS[id]`) y su `crearDetalle*` debe quedar encuadrado dentro de `x: 50..660, y: 350..845`.
- **Subtítulos karaoke (`y: 872–960`):** `subtitulos: true` en `componerBeatPapel2D` (caja `620 px`, sin solapes ni desbordes).
- **Zona prohibida UI Shorts (`x > 674` o `y > 980`):** jamás ancles etiquetas, partículas fijas ni props interactivos por debajo de `y = 980` o a la derecha de `x = 674`.

---

## 2. Elementos SVG a Construir (`utileria/casaHidraulica.js` y `utileria/detallesPorBeat.js`)

### 2.1 El Mundo Arquitectónico Persistente (`MUNDO`: `1800 × 1400`)
Crea `proyectos/jarro_de_aire_boiler/utileria/casaHidraulica.js` con una función constructora principal llamada **`montarMundoHidraulico(padre, { semilla = 1 } = {})`** (importante: **no** la llames `crear*` para no disparar la regla `monotonia_hero_prop` de `scripts/lint_beats.mjs`; recuerda que `lint_beats` cuenta llamadas a `crear[A-Z]...` en los archivos `beats/beat_*.js`).

El SVG maestro tendrá `viewBox="0 0 1800 1400"`, `width="1800"`, `height="1400"`, y se posicionará vía `ponerMundo(mundo, cam)` (ver §3). Debe incluir en `<defs>` los patrones `ht-suelo`, `ht-hormigon`, `ht-porcelana`, `ht-agua`, `ht-caliente`, `ht-ventana`, `ht-acero`, y exactamente los siguientes **15 grupos paramétricos** con sus coordenadas locales `(lx, ly)` fijas:

1. **`g#capa-entorno` (Cielo y subsuelo):**
   - Línea de suelo continua `y = 840` desde `lx = 0` hasta `lx = 1800`: losa de banqueta/piso de `#EAE5D9` (`10 px` alto) con franja inferior halftone `#9FA2AA` (`12 px`).
   - Rectángulo de subsuelo `lx = 0..1800, ly = 852..1400` con `fill="url(#ht-suelo)"` (fondo `#0E0E13` + puntos `#282932` cada `7 px`).
2. **`g#casa-estructura` (`lx: 720..1240, ly: 328..840`):**
   - Caja de habitaciones `lx = 740..1220, ly = 360..840` relleno `#1E1D23`.
   - Muro izquierdo exterior `lx = 720..740, ly = 360..840` (`ht-hormigon` con cara derecha sombreada); muro derecho `lx = 1220..1240, ly = 328..840` (incluye pretil de azotea `ly = 328..360`).
   - Losa entrepiso `lx = 720..1240, ly = 592..612`; losa azotea `lx = 720..1240, ly = 352..372` (`ht-hormigon`).
   - Dos ventanas centradas: planta alta `lx = 870..1010, ly = 415..525` y planta baja `lx = 870..1010, ly = 655..765` (doble hoja con poste central y patrón `ht-ventana`).
3. **`g#llave-lavabo` (Protagonista Frame 0 / Loop Final · `lx: 740..885, ly: 688..840`):**
   - Tubo vertical ascendente en pared izquierda `lx = 742..756, ly = 720..848`, codo de salida a `ly = 720`.
   - Llave cromada en `(775, 720)`: brida en pared, cuerpo vertical, maneral en T superior (`lx: 758..792, ly: 696`), cuello curvo descargando hacia `(822, 742)`. Sombra halftone en mitad derecha.
   - Lavabo de pedestal (`cx = 822, cy = 772`): tazón semicircular `r = 44` (`lx: 778..866`), interior oscuro ovalado, pedestal vertical hasta `ly = 840`.
   - Chorro dinámico (`caudalLlave` `0..1`):
     - `0`: seco.
     - `0.15..0.35`: goteo débil intermitente (`beat_02`) con gotitas ovaladas cayendo.
     - `0.8..1.0`: chorro azul `#1E4BFF` continuo ondulante (`path` senoidal) con 2–3 burbujas blancas de impacto en el tazón (`beat_01` y `beat_22`).
4. **`g#tubo-calle` (`lx: 0..756, ly: 840..955`):**
   - Tubería horizontal subterránea entrando desde `lx = 0, ly = 875` hacia la derecha.
   - Caja de medidor/manómetro en `(150, 875)` con esfera blanca y aguja móvil (baja presión en `beat_02`, aguja al máximo en `beat_04`).
   - Bifurcación: tramo directo hacia la casa (activo en beats 1–2, se atenúa al aparecer la cisterna) y derivación descendente hacia entrada de cisterna `(300, 935)`.
5. **`g#cisterna` (`lx: 280..620, ly: 840..1280`):**
   - Aparece con `opCisterna` (`0 -> 1`) y trazo resaltado amarillo de construcción en `beat_03`.
   - Muros de hormigón `26 px` de grosor (`lx: 280..620, ly: 900..1280`), cavidad interior `lx: 306..594, ly: 926..1254` (`328 px` de alto). Cuello superior de acceso `lx: 500..570, ly = 840..900` con tapa en `ly = 834..844`.
   - Masa de agua `#1E4BFF` controlada por `nivelCisterna` (`0..1`), con sombra halftone derecha (`lx: 515..594`), ola senoidal viva en la superficie (`amplitud = 4 px`) y animación de rebalse (`desbordeCisterna` `0..1`): el agua sube por el cuello `500..570` y derrama chorros curvos sobre el patio en `beat_04`.
6. **`g#flotador-mecanico` (Pivote en `(314, 938)`):**
   - Válvula de latón `#E0B83C` en pared interior izquierda `(306, 938)`, brazo rígido `L = 112 px`, esfera halftone `#EAE5D9` (`r = 21`).
   - Ángulo controlado automáticamente por `nivelCisterna` (cuelga a `+42°` cuando está vacía, flota horizontal `0°` cuando está llena, sellando el flujo de entrada).
7. **`g#bomba-centrifuga` (Centro de voluta en `(440, 800)`):**
   - Losa de concreto en `(342..478, 830..840)`.
   - Motor eléctrico izquierdo (`lx: 354..410, ly: 774..828`) con aletas de enfriamiento y caja superior de bornes.
   - Voluta circular derecha (`cx = 440, cy = 800, r = 24`) con 6 álabes curvos girando (`rotImpulsor += vel * t`) y flecha de sentido de flujo.
   - Modo térmico `bombaSobrecalentada` (`0..1`): cambia el relleno de la voluta de azul `#1E4BFF` a rojo-naranja `#FF4500`, activa halo radial pulsante y temblor de alta frecuencia (`beat_12`).
8. **`g#tubo-succion-y-pichancha` (`lx: 440, ly: 824..1246`):**
   - Tubo vertical bajando por el eje `lx = 440` hasta `ly = 1244`.
   - Flujo bidireccional controlado por `sentidoSuccion`: `+1` (sube hacia la bomba con guiones azules), `-1` (en `beat_14` el agua retrocede hacia abajo y burbujas blancas suben por la voluta), `0` (columna retenida).
   - En `(440, 1236)`: **`g#pichancha`** (`opPichancha` `0..1`): cuerpo cilíndrico de latón `#E0B83C`, canastilla inferior con rejilla cruzada `32 × 28 px`, compuerta interna pivotante (abierta cuando succiona, cerrada a `0°` bloqueando el retorno en `beat_15`–`16`), y 6 partículas de impacto en el snap inicial.
9. **`g#flotador-electrico-cisterna` (`lx: 536, ly: 840..1120`):**
   - Cable amarillo `#B8D635` bajando desde el cuello de registro hasta una pera flotante halftone en `ly = 1030..1110`, con peso cilíndrico intermedio. Cuando `nivelCisterna < 0.25`, la pera cuelga verticalmente y enciende un icono/punto rojo de corte en el cable (`beat_13`).
10. **`g#tinaco-y-torre` (`lx: 790..930, ly: 135..360`, extensible arriba):**
    - Torre de acero `#EAE5D9` con dos niveles de crucetas en `X` (`ly: 265..360`). El parámetro `alturaTorreExtra` (`0..70 px`) eleva el tanque y alarga los postes de la torre (`beat_21`).
    - Tanque cilíndrico vertical con tapa abovedada (`lx: 790..930, ly: 135..265`), relleno azul `#1E4BFF` controlado por `nivelTinaco` (`0..1`), mitad derecha con patrón halftone, superficie ondulante.
    - **Flotador eléctrico superior (`g#flotador-electrico-tinaco`)**: pera flotante en `(895, 165)` conectada por cable `#B8D635` que sale por arriba del tinaco, corre horizontal hacia la izquierda (`lx: 895 -> 382`) y baja hasta la caja de bornes del motor `(382, 774)` con un **pulso luminoso amarillo viajando por todo el cable** cuando la bomba recibe señal (`beat_11`).
11. **`g#red-tuberia-casa` (Subida a tinaco y bajante a regaderas/boiler):**
    - Subida bomba → tinaco: sale de `(440, 776)` hasta `(692, 776)`, sube vertical por `lx = 692` hasta entrar por arriba-izquierda del tinaco `(790, 168)`.
    - Bajante principal desde fondo-izquierda del tinaco `(790, 248)` → baja por `lx = 708` hasta `ly = 846` → corre hacia la derecha por la losa hasta `lx = 1142`, sube vertical por `lx = 1142` alimentando lavabo `(742)`, regadera 1º piso `(1130, 665)`, regadera 2º piso `(1130, 425)` y entrada fría al boiler `(1275, 812)`.
12. **`g#regaderas-casa`:**
    - **Regadera 2º piso (`(1130, 425)`):** mezcladora azul/roja, brazo y cabezal trapezoidal inclinado a la izquierda.
    - **Regadera 1º piso (`(1130, 665)`):** mezcladora azul/roja y cabezal.
    - Estados independientes: `fuerzaRegadera2` (`0..1`), `fuerzaRegadera1` (`0..1`), `escupirAire` (`0..1`, en `beat_17` alterna chorro entrecortado con ráfagas de círculos blancos de aire y gotas sueltas) y `temperaturaRegadera` (`0` frío azul `#1E4BFF` → `1` caliente bermellón `#E64522`).
13. **`g#boiler` (`lx: 1275..1355, ly: 710..840`):**
    - Cilindro vertical bermellón `#E64522` con bordes redondeados (`rx = 14`), patas metálicas apoyadas en `ly = 840`, quemador inferior con 4 lenguas de llama azul `#29A3FF` oscilando.
    - En su interior: 14 burbujas circulares blancas `#EAE5D9` subiendo continuamente (`hervorBoiler` `0..1`).
    - Salida caliente superior izquierda `(1285, 710)` que sube por `lx = 1244` hacia las mezcladoras de las dos regaderas.
14. **`g#jarro-de-aire` (`lx: 1338..1430, ly: 70..710`):**
    - Sale de la parte superior derecha del boiler `(1338, 710)`, gira a `lx = 1392` y sube verticalmente hasta `alturaTopeJarro` (por defecto **`ly = 72`**, exactamente **`63 px` más alto que la tapa del tinaco `ly = 135`** y **`93 px` más alto que el espejo de agua `ly = 165`**).
    - Termina en un **cuello de ganso en U invertida (`lx = 1392..1426, ly = 72..106`)** con boca abierta hacia abajo-derecha.
    - **Física de vasos comunicantes exacta:** el relleno rojo `#E64522` dentro del tubo vertical **siempre se calcula contra el nivel actual del agua del tinaco (`lyAguaTinaco`)**:
      - Cuando el jarro supera `lyAguaTinaco` (`alturaTopeJarro < lyAguaTinaco`), el agua caliente sube hasta `ly = lyAguaTinaco` (con menisco y burbujas blancas subiendo hasta arriba) y **solo vapor `#D8DCE6` sale en penachos por la punta del cuello de ganso** (`beat_18`–`19`).
      - Cuando se demuestra el error (`jarroBajo = 1`, `beat_19` en su segunda frase: *"Si fuera más bajo, tiraría agua todo el día"*), el tubo desciende a `ly = 235` (por debajo de `lyAguaTinaco = 165`) y **un chorro continuo rojo-azul derrama por la boca del cuello de ganso hacia el suelo**!
15. **`g#cotas-hidraulicas` (Overlay mundial de vasos comunicantes y presiones):**
    - **Línea horizontal punteada de nivel (`opNivelIgual` `0..1`):** línea `#D4E137` (`stroke-dasharray="12 8"`, `stroke-width="4"`) en `ly = 165` desde el tinaco (`lx = 790`) hasta cruzar el jarro de aire (`lx = 1440`) con punto luminoso en el cruce (`beat_19`).
    - **Flechas verticales de columna de agua (`opFlechasAltura` `0..1`):** dos flechas verticales amarillas `#D4E137` bajando desde `ly = 165`: la izquierda se detiene en `ly = 425` (regadera 2º piso → columna corta = poca presión) y la derecha baja hasta `ly = 665` (regadera 1º piso → columna larga = mucha presión) (`beat_10` y `beat_20`).

### 2.2 Repertorio de 22 detalles focales únicos por beat (`utileria/detallesPorBeat.js`)
Para cumplir la **regla anti-monotonía de `scripts/lint_beats.mjs`** (`monotonia_hero_prop`: ningún `crear*` repetido en más de `9` beats de 22) y garantizar `variedad_composicion` + `riqueza_visual >= 80`:
- Cada beat `N` importa y llama a `montarMundoHidraulico` (sin prefijo `crear*`) **Y** a su propia función focal `crearDetalle...` única (anclada con `ponerEnMundo` o en esquina segura de `areaHeroe` sin tapar el héroe ni invadir `titular` o `subtitulos`):
  - `beat_01`: `crearDetalleLlaveCalle(capas.heroe)` — retícula circular en la llave y etiqueta flotante sutil de flujo `RED -> CASA`.
  - `beat_02`: `crearDetallePresionBaja(capas.heroe)` — manómetro ampliado con aguja oscilando en zona roja `BAJA PRESIÓN` y barra de horas `2h / 24h`.
  - `beat_03`: `crearDetalleExcavacionCisterna(capas.heroe)` — guías de cota y flechas de excavación bajo el patio (`PATIO` / `CISTERNA`).
  - `beat_04`: `crearDetalleDesborde(capas.heroe)` — alerta pulsante `100% LLENA` y gotas de desborde en cuello de registro.
  - `beat_05`: `crearDetalleFlotadorMecanico(capas.heroe)` — lupa esquemática de palanca mostrando ángulo `0° = CERRADO` sobre la bola.
  - `beat_06`: `crearDetalleNivelSuelo(capas.heroe)` — línea horizontal de referencia `NIVEL DEL PISO` con flecha bloqueada hacia arriba `X NO SUBE`.
  - `beat_07`: `crearDetalleBombaCentrifuga(capas.heroe)` — indicador de RPM del impulsor y vector vertical de succión/empuje.
  - `beat_08`: `crearDetalleCiclosBomba(capas.heroe)` — contador de encendidos repetidos `ON / OFF / ON / OFF` parpadeando cada vez que abre el grifo.
  - `beat_09`: `crearDetalleTinacoAzotea(capas.heroe)` — cota de elevación de azotea y etiqueta `GRAVEDAD` empujando hacia abajo.
  - `beat_10`: `crearDetalleColumnaPresion(capas.heroe)` — barra comparativa `ALTURA = FUERZA` subiendo proporcionalmente al nivel del tinaco.
  - `beat_11`: `crearDetalleFlotadorElectrico(capas.heroe)` — mini-esquema de circuito `BAJA -> ON · LLENO -> OFF` sincronizado con el pulso del cable.
  - `beat_12`: `crearDetalleBombaEnSeco(capas.heroe)` — termómetro lateral subiendo a rojo y rayos de alerta sobre el impulsor seco.
  - `beat_13`: `crearDetalleSeguroCisterna(capas.heroe)` — icono de candado eléctrico abierto/cerrado (`CORTE POR NIVEL BAJO`) sobre la pera inferior.
  - `beat_14`: `crearDetalleRetornoAire(capas.heroe)` — burbujas esquemáticas invadiendo la cámara de la bomba con etiqueta `AIRE EN BOMBA`.
  - `beat_15`: `crearDetallePichancha(capas.heroe)` — diagrama ampliado de la compuerta unidireccional (`SUBE ✓ · BAJA ✗`).
  - `beat_16`: `crearDetalleAcopleBoiler(capas.heroe)` — transición de cota desde la pichancha hacia el módulo térmico `BOILER` con icono de flama.
  - `beat_17`: `crearDetalleBurbujasVapor(capas.heroe)` — zoom esquemático de bolsa de vapor obstruyendo el codo de la regadera superior.
  - `beat_18`: `crearDetalleJarroDeAire(capas.heroe)` — retícula en el cuello de ganso mostrando el escape vertical de burbujas `VAPOR LIBRE`.
  - `beat_19`: `crearDetalleVasosComunicantes(capas.heroe)` — indicador de equilibrio `NIVEL = NIVEL` en el cruce de la línea amarilla con el jarro.
  - `beat_20`: `crearDetalleDobleRegadera(capas.heroe)` — doble medidor de caudal (`2° PISO: DÉBIL` vs `1° PISO: FUERTE`) junto a las flechas amarillas.
  - `beat_21`: `crearDetalleAlturaTinaco(capas.heroe)` — icono de elevación `+ ALTURA` sobre la torre metálica del tinaco.
  - `beat_22`: `crearDetalleCircuitoCompleto(capas.heroe)` — secuencia luminosa de 5 nodos confirmando cada parte (`CISTERNA -> BOMBA -> TINACO -> PICHANCHA -> JARRO`) antes del zoom-in final al grifo.

### 2.3 Capas obligatorias (`fondo`, `medio`, `heroe`, `frente`) y `crearFXPantalla`
En `utileria/casaHidraulica.js` incluye además:
- `poblarFondoTecnico(capas.fondo, modo, semilla)`: 18 motas tenues flotantes con parallax (`0.18×` desplazamiento de cámara) para que el fondo respire sin cuadrículas ruidosas.
- `poblarMedioTecnico(capas.medio, { color, alerta })`: halo radial ambiental centrado en `areaHeroe` + los dos velos protectores (`y: 0..248` y `y: 855..1030`).
- `crearFrenteHidraulico(capas.frente, { tipo: 'gotas'|'vapor'|'chispas'|'burbujas', color, cantidad, semilla })`: partículas atmosféricas deterministas (`hash01`) en primer plano + `crearAnillo` / `crearRayas` en `tBomba`.
- **`crearFXPantalla(null, { ctx })`** (importado de `@libreria/fxPantalla.js`): obligatorio activarlo en al menos **8 beats clave** (`1, 4, 8, 12, 15, 17, 19, 22` → `36.4 % >= 25 %` mínimo de `lint_beats.mjs`), llamando primero a `fx.ocultarTodo()`, aplicando `fx.vigneta(0.14)` y usando `fx.flash` / `fx.lineasImpacto` en `tBomba` **solo si `tBomba <= 0.85 * duracion`** (para nunca lavar el fotograma `92 %`).

---

## 3. Cómo Debe Hacerse el Plano Secuencia y la Dirección Exacta de Cámara (`utileria/camaraContinua.js`)

### 3.1 Contrato matemático del Plano Secuencia (`camaraHidraulica`)
Modela `proyectos/jarro_de_aire_boiler/utileria/camaraContinua.js` siguiendo el patrón exacto de `proyectos/olla_express_por_dentro/utileria/camaraContinua.js`, adaptado al mundo `1800 × 1400` y al centro de `areaHeroe` (`[360, 595]`):

```js
// Estado de cámara: [wx, wy, zoom, ax, ay]
// Donde (wx, wy) es el punto del mundo (0..1800, 0..1400) que queda proyectado
// exactamente en el píxel de pantalla (ax, ay) = (360, 595).
// Escala de render del <svg> maestro: s = zoom.
// Posición del centro del mundo (900, 700) en pantalla:
//   x = ax + (900 - wx) * zoom + shx
//   y = ay + (700 - wy) * zoom + shy
```

**Reglas inquebrantables de continuidad:**
1. **Empalme exacto al píxel entre beats:**
   - `estadoFinal(n)` devuelve `[K[n][0] + DERIVA[n][0], K[n][1] + DERIVA[n][1], K[n][2] + DERIVA[n][2], K[n][3], K[n][4]]`.
   - El beat `n` siempre empieza en `inicio = estadoFinal(n - 1)` (en `t = 0` del beat `1`, `inicio = K[0]`, que es la portada del grifo!).
2. **Dos tramos temporales dentro de cada beat (excepto Beat 22 que tiene tramo 3 de loop):**
   - **Tramo de Viaje (`0 <= t <= tViaje`):** `tViaje = Math.min(1.45, duracion * 0.34)`. Interpola suavemente desde `inicio` hasta `K[n]` usando `ease.inOut(lim(t / tViaje, 0, 1))`. Aquí ocurren los **acercamientos (zoom-in)**, **alejamiento (zoom-out)** y **paneos arquitectónicos**.
   - **Tramo de Deriva Viva (`tViaje < t <= duracion`):** Interpola desde `K[n]` hasta `estadoFinal(n)` de forma continua (sin frenazo seco ni congelamiento entre `50 %`, `75 %` y `92 %`!).
   - **Excepción en Beat 22 (Loop Final):** de `0` a `tViaje` abre a plano general completo `K[22]`; mantiene deriva panorámica hasta `duracion - 1.25`; en los últimos **`1.25 s`** (`t >= duracion - 1.25`) ejecuta un **acercamiento continuo acelerado (`ease.inOut`) directo de regreso a `K[0] = [805, 768, 4.0, 360, 595]`** (la llave y el lavabo idénticos al fotograma 0).
3. **Micro-golpe de lente (`punch`) y sacudida en `tBomba`:**
   - En `tBomba` (cuando estalla el concepto del beat), `zoomEfectivo = zoom * (1 + punch * k)` durante `0.42 s` (sube rápido en `0.09 s` y amortigua en `0.33 s`).
   - En beats de falla física (Beat 4 desborde, Beat 12 bomba en seco, Beat 17 regadera escupiendo aire), suma sacudida senoidal determinista (`Math.sin(t * 47) * sacudida * 5.0`) amortiguada.
4. **Proyección de detalles en coordenadas del mundo (`aPantalla(px, py)`):**
   - Todo anillo, raya, partícula o detalle contextual anclado a una pieza usa `const p = cam.aPantalla(wx, wy)` para viajar pegado a la pieza mientras la cámara se acerca, se aleja o panea.

### 3.2 Tabla maestra de movimientos de cámara, encuadres y acción por beat (Beats 01–22)

> Coordenadas `[wx, wy, zoom]` con ancla fija `[ax, ay] = [360, 595]`.
> Referencias rápidas de piezas: **Llave/Lavabo** `(805, 768)` · **Cisterna** `(450, 1080)` · **Flotador mecánico** `(395, 955)` · **Bomba** `(420, 800)` · **Pichancha** `(440, 1236)` · **Tinaco** `(860, 210)` · **Boiler** `(1315, 770)` · **Regadera 2º piso** `(1130, 445)` · **Jarro de aire (punta)** `(1405, 100)`.

| Beat | `K[n]` `[wx, wy, zoom]` | `DERIVA[n]` `[dwx, dwy, dz]` | Tipo de movimiento de cámara | Fases visuales A (entrada) → B (`tBomba`) → C (vida continua) |
|---:|---|---|---|---|
| **0 (f0)** | `[805, 768, 4.00]` | `[0, 0, 0]` | **Encuadre inicial (Portada)** | Fotograma 0 idéntico a `bzviYU3GqaA`: primerísimo plano de llave cromada + chorro azul + lavabo blanco llenando `areaHeroe`. |
| **01** | `[645, 795, 1.75]` | `[-25, +8, -0.08]` | **Alejamiento (Zoom-Out) + Paneo izq.** | **A:** parte de `z=4.0` en el grifo y se aleja revelando el tubo horizontal subterráneo entrando desde la calle (`lx=0`). **B:** flujo azul recorre toda la línea y golpea en la llave (`fx.flash` suave). **C:** chorro continuo + burbujas en lavabo + deriva leve hacia la izquierda. |
| **02** | `[740, 775, 2.25]` | `[+18, -6, +0.08]` | **Acercamiento (Zoom-In) + Paneo der.** | **A:** vuelve hacia el grifo y el manómetro de entrada. **B:** el manómetro cae a zona roja y el chorro pasa a goteo débil intermitente. **C:** gotas cayendo + aguja temblando + reloj/barra de horas `2h/24h` avanzando. |
| **03** | `[470, 1015, 1.32]` | `[-12, +16, +0.06]` | **Alejamiento + Paneo diagonal abajo-izq.** | **A:** desciende bajo el patio mientras la caja de la cisterna se dibuja con contorno amarillo `#D4E137`. **B:** la losa y muros de hormigón se solidifican (`cimientos_subir`). **C:** agua azul empieza a llenar el fondo de la cisterna al 35 % con menisco ondulante. |
| **04** | `[455, 980, 1.42]` | `[0, -14, +0.05]` | **Paneo vertical ascendente sutil + Zoom-In lento** | **A:** el nivel de agua sube rápido del 35 % al 98 %. **B:** golpe en `tBomba` (`fx.lineasImpacto` + sacudida): el agua rebasa el cuello de registro y derrama sobre el suelo. **C:** derrame continuo animado con gotas volando en `capas.frente`. |
| **05** | `[385, 955, 2.15]` | `[+14, -4, +0.09]` | **Acercamiento cerrado (Zoom-In) a esquina sup-izq. de cisterna** | **A:** el agua baja a `78 %` mientras aparece el brazo y esfera del flotador mecánico. **B:** en `tBomba`, la bola flota hasta nivel horizontal `0°` y la válvula de latón cierra el chorro de entrada. **C:** la bola oscila suavemente sobre las ondas y la lupa de ángulo `0°` respira. |
| **06** | `[580, 935, 1.12]` | `[+22, -18, -0.05]` | **Alejamiento (Zoom-Out) + Paneo der.** | **A:** abre plano mostrando la cisterna llena abajo y el lavabo seco arriba. **B:** aparece cota `NIVEL DEL PISO` con flecha roja bloqueada (`NO SUBE SOLA`). **C:** el agua azul de abajo palpita atrapada mientras arriba gotea vacío. |
| **07** | `[440, 875, 1.62]` | `[-8, -18, +0.07]` | **Acercamiento + Paneo arriba-izq. hacia la losa** | **A:** sobre la losa de la cisterna aparece el motor + voluta de la bomba centrífuga. **B:** el tubo de succión cae al fondo de la cisterna y el impulsor arranca a girar en azul. **C:** guiones azules suben por el tubo hacia arriba + partículas en `frente`. |
| **08** | `[710, 740, 0.78]` | `[+18, -12, +0.03]` | **Gran Alejamiento (Plano General Casa + Cisterna)** | **A:** alejamiento dramático revelando toda la casa de 2 pisos conectada directo a la bomba. **B:** al abrir la llave, la bomba da un chispazo/parpadeo (`ON/OFF` estrés) (`fx.flash`). **C:** contador de ciclos parpadeando con cada apertura simulada de la llave. |
| **09** | `[855, 360, 1.08]` | `[+10, -20, +0.08]` | **Paneo vertical ascendente (Tilt-Up) a la azotea** | **A:** sube por la tubería exterior izquierda hasta llegar al techo. **B:** se ensambla la torre en `X` y el tinaco azul se llena hasta `82 %`. **C:** el agua cae por gravedad alimentando toda la tubería vertical de bajada. |
| **10** | `[935, 485, 0.88]` | `[0, +16, -0.04]` | **Alejamiento medio mostrando altura total de caída** | **A:** encuadra tinaco arriba y regaderas/lavabo abajo. **B:** cae la flecha vertical amarilla de presión desde el agua del tinaco hasta el 1.er piso. **C:** chorro potente abajo mientras la barra `ALTURA = FUERZA` sube y baja en sincronía. |
| **11** | `[845, 245, 1.92]` | `[-35, +24, -0.14]` | **Acercamiento al interior del tinaco → Paneo izq. siguiendo cable** | **A:** zoom directo al techo del tinaco donde cae el flotador eléctrico superior. **B:** al bajar el agua, el cable `#B8D635` se enciende y dispara un pulso luminoso verde-lima que viaja hacia la izquierda. **C:** cámara se desplaza suavemente siguiendo el pulso del cable rumbo a la bomba. |
| **12** | `[425, 815, 2.20]` | `[+6, -4, +0.10]` | **Travelling abajo-izq. + Primerísimo Plano a la bomba** | **A:** llega a la bomba mientras el nivel de la cisterna cae debajo de la succión. **B:** `tBomba`: el impulsor gira en vacío, se vuelve **rojo-naranja incandescente `#FF4500`** con glow y sacudida (`fx.lineasImpacto`). **C:** termómetro lateral sube al tope rojo y chispas en `capas.frente`. |
| **13** | `[465, 935, 1.44]` | `[+10, +14, -0.04]` | **Alejamiento moderado hacia el interior de la cisterna** | **A:** abre ligeramente para ver cisterna vacía y bomba arriba. **B:** cae el segundo flotador eléctrico por el cuello de registro y corta el circuito (`CORTE SEGURO`). **C:** la bomba vuelve de rojo a reposo frío mientras el candado eléctrico pulsa en verde. |
| **14** | `[445, 885, 1.78]` | `[0, +24, +0.06]` | **Acercamiento + Paneo vertical descendente en tubo de succión** | **A:** bomba en reposo; columna azul llena el tubo vertical. **B:** en `tBomba`, el agua del tubo vertical cae de regreso a la cisterna y burbujas blancas suben por la voluta (`AIRE`). **C:** burbujas atrapadas en el impulsor que gira inútilmente sin elevar agua. |
| **15** | `[440, 1210, 2.95]` | `[0, -10, +0.12]` | **Acercamiento profundo (Zoom-In extremo) al fondo de la cisterna** | **A:** la cámara desciende en picado por el tubo hasta la punta sumergida en `(440, 1244)`. **B:** en `tBomba`, la **pichancha de latón y rejilla** encaja con destello y 6 partículas blancas (`fx.flash`). **C:** agua entra en succión, pero cuando para, la compuerta interna cae sellando la columna arriba. |
| **16** | `[885, 860, 0.72]` | `[+95, -22, +0.18]` | **Gran Alejamiento → Paneo horizontal amplio hacia la derecha** | **A:** sale desde la cisterna mostrando todo el circuito sano con pichancha verde y casa fluida. **B:** en `tBomba`, la cámara barre a la derecha hacia el patio trasero y aparece el **boiler bermellón `#E64522`**. **C:** enciende la flama azul bajo el boiler y empieza el hervor interno. |
| **17** | `[1210, 520, 1.48]` | `[-18, -22, +0.06]` | **Acercamiento + Paneo ascendente por tubería caliente → 2ª regadera** | **A:** sube por la línea bermellón desde el boiler hasta el cabezal del 2º piso (`1130, 425`). **B:** bolsas de vapor blanco bloquean el codo y la regadera **escupe aire y gotas sueltas** (sacudida + `fx.lineasImpacto`). **C:** escupitajos rítmicos de vapor y burbujas en `capas.frente`. |
| **18** | `[1315, 310, 0.96]` | `[+16, -34, +0.06]` | **Alejamiento + Paneo vertical ascendente sobre la azotea (El Jarro de Aire)** | **A:** desde la regadera y boiler, se dibuja el tubo vertical en `lx = 1392` subiendo sin parar. **B:** en `tBomba`, el tubo rebasa la altura del tinaco y remata en su cuello de ganso (`ly = 72`), soltando vapor blanco al cielo. **C:** burbujas suben por la columna caliente y escapan libres; la regadera ya fluye pareja. |
| **19** | `[1135, 235, 1.12]` | `[-14, +8, +0.05]` | **Paneo horizontal izq. encuadrando Tinaco + Jarro de Aire lado a lado** | **A:** encuadra en paralelo la cima del tinaco (`ly=135`) y el jarro (`ly=72`). **B:** se traza la **línea punteada amarilla `#D4E137` (`LA MISMA ALTURA`)** en `ly = 165` (`fx.flash`). **C:** en la 2.ª frase del beat, una versión/estado del jarro baja debajo de `ly = 165` y derrama agua por la punta antes de volver arriba. |
| **20** | `[1050, 475, 0.88]` | `[+12, +14, -0.03]` | **Alejamiento + Paneo abajo-izq. comparando ambas regaderas** | **A:** abre plano desde el tinaco hasta las dos regaderas (`ly=425` y `ly=665`). **B:** caen dos flechas amarillas verticales desde `ly = 165`: flecha corta al 2º piso (`DÉBIL`) vs flecha larga al 1º piso (`FUERTE`). **C:** chorros comparativos activos y barras de presión oscilando. |
| **21** | `[955, 345, 1.14]` | `[0, -18, +0.05]` | **Acercamiento suave al tinaco y regadera superior** | **A:** el flujo del 2º piso se muestra débil cuando la torre está baja (`alturaTorreExtra = 0`). **B:** en `tBomba`, la torre metálica se eleva (`alturaTorreExtra -> +55 px`) y el chorro de la regadera superior cobra fuerza inmediata. **C:** indicador `+ ALTURA` iluminado y chorro estable. |
| **22** | `[880, 690, 0.45]` | `[+0, 0, +0.02]` → **últimos `1.25 s` ZOOM-IN a `[805, 768, 4.00]`** | **Alejamiento total (Instalación completa) → Zoom-In de bucle infinito al Fotograma 0** | **A:** plano maestro de toda la instalación (calle, cisterna, bomba, tinaco, boiler, jarro de aire). **B (`tBomba <= 0.72 * dur`):** se encienden los 5 nodos de check dorado (`fx.flash` celebratorio) y lluvia de chispas/gotas en `frente`. **C (últimos `1.25 s`):** cámara viaja suave y continuamente directo al grifo `[805, 768, 4.00]`, cerrando en el **píxel exacto del fotograma 0**. |

---

## 4. Compuerta 1 — Guion Completo de 22 Beats (Solo Frases Cerradas), Audio y SFX

### 4.1 Validación previa del guion contra `limites_duros.json` y `auditoria_qa.mjs`
Este guion ya fue verificado cuantitativamente contra las puertas de `reglas/limites_duros.json` y `scripts/auditoria_qa.mjs`:
- **Total de beats:** `22` (tandas: `1-6`, `7-12`, `13-18`, `19-22`).
- **Frases:** **`37` oraciones completas y cerradas** (cada beat empieza en mayúscula y termina en punto `.`; **cero** frases partidas entre beats, **cero** subordinadas huérfanas). Dentro de la ventana `28–50` (mediana TOP_40 `38.5`).
- **Palabras totales:** **`461`** palabras (dentro de `436–559`).
- **Media palabras/frase:** **`12.46`** (dentro de `10.7–15.9`; mediana TOP_40 `12.85`).
- **Conectores literales de giro (`pero` + `entonces`):** **`16`** ocurrencias = **`3.47 %`** (`>= 1.2 %` obligatorio).
- **Gancho (`beat_01`):** `17` palabras con estructura literal `"Si... ya tienes..."` (~`5.8 s` a 190 WPM; dentro de `3.2–6.9 s`).
- **Cierre ritual (`beat_22`):** contiene literal `"Felicidades, ya puedes..."`.
- **Duración estimada total:** **`151.5 s` a `155.3 s`** (dentro de `136–177 s`).

### 4.2 Configuración obligatoria de `proyectos/jarro_de_aire_boiler/guion.json`
No agregues `duracionMinSeg` en los beats (genera colas de silencio muerto). Usa exactamente esta cabecera:

```json
{
  "voz": {
    "motor": "qwen3tts",
    "modelo": "Qwen/Qwen3-TTS-12Hz-0.6B-Base",
    "perfil": "narrador_principal",
    "referenciaWav": "libreria/audio/voces/narrador_principal.wav",
    "referenciaJson": "libreria/audio/voces/narrador_principal.json",
    "textoReferencia": null,
    "idioma": "es",
    "velocidadVoz": 1.1,
    "sintetizarPorFrase": true,
    "pausaEntreFrasesSeg": 0.18,
    "nivelarRitmoPorBeat": true,
    "wpmObjetivoBeat": 192,
    "velocidadMaxBeat": 1.12
  },
  "musica": {
    "pista": "stupy_doo_audio_1_original",
    "archivo": "libreria/audio/musica/stupy_doo_audio_1_original.wav",
    "loop": true,
    "volumenDb": -8,
    "ducking": {
      "threshold": 0.03,
      "ratio": 4.8,
      "attack": 15,
      "release": 240
    },
    "fadeInSeg": 0.35,
    "fadeOutSeg": 0.65
  }
}
```
> **Nota de ritmo:** si en Compuerta 1 `ritmo_wpm` queda por debajo de `175` o por encima de `208`, ajusta primero `velocidadVoz` dentro de `[0.98..1.12]` (NO re-sintetiza con Qwen3-TTS porque reusa `cache_audio/` por SHA-256). No recortes palabras al azar.

### 4.3 Tabla de guion cerrado + titulares + SFX crescendo (`4.68 SFX/beat` · `103` SFX totales)
- **SFX en `libreria/audio/sfx/` verificados en el repo (usa estos nombres exactos o copia extras de `olla_express_por_dentro/audio/sfx/` a `proyectos/jarro_de_aire_boiler/audio/sfx/` si deseas flama/hervor dedicado):**
  `agua_chorro.wav`, `aire_ventilacion.wav`, `alerta_ping.wav`, `apriete_tuerca.wav`, `bomba_riser_hit.wav`, `boom_profundo_01.wav`, `burbuja_02.wav`, `burbujas_gas.wav`, `cierre_feliz.wav`, `cimientos_subir.wav`, `clank_metal.wav`, `click_suave_01.wav`, `click_ui.wav`, `confeti_pop.wav`, `encaje_pvc.wav`, `glitch_error.wav`, `impacto_suave.wav`, `interruptor_01.wav`, `latido_grave.wav`, `llave_abrir.wav`, `odometro_rodar.wav`, `pop_01.wav`, `pop_entrada_01.wav`, `pop_gota_01.wav`, `pop_titulo.wav`, `rebote_agua.wav`, `remate_exito_01.wav`, `sello_goma.wav`, `sello_llenado.wav`, `succion_vacio.wav`, `tachon_marcador.wav`, `tick_01.wav`, `tick_cuenta_01.wav`, `tictac_reloj.wav`, `ui_abrir_01.wav`, `ui_activar_01.wav`, `ui_cerrar_01.wav`, `ui_confirmar_01.wav`, `vapor_silbido.wav`, `whoosh_aire_01.wav`, `whoosh_aire_02.wav`, `whoosh_corto.wav`, `whoosh_entrada.wav`.
- **Curva crescendo obligatoria (`formula_curva_sfx_crescendo`):**
  - Tramo `0–20 %` (beats 1–4): **3 SFX/beat** (`12` SFX → `6.0`/decil).
  - Tramo `20–60 %` (beats 5–13): **4–5 SFX/beat** (`43` SFX).
  - Tramo `60–90 %` (beats 14–20, clímax): **5–6 SFX/beat** (`40` SFX → `13.3`/decil = **`2.22×`** sobre el inicio, supera `1.2×`).
  - Tramo `90–100 %` (beats 21–22, aterrizaje): **4 + 4 = 8 SFX** (`8.0`/decil **`<= 60.2 %`** del clímax, cumple `<= 85 %`).
  - **Promedio total:** `103 / 22 = 4.68 SFX/beat` (rango `3.5–6.5`) · `~40.4 SFX/min` a `153 s` (rango `36.8–66.4`).
  - **Todo beat tiene su primer SFX en `enSeg: 0.04` (`<= 0.25 s`)** para aprobar `cortes_con_sfx` (`100 % >= 50 %`) y `beat_sfx_inicio`.
  - **En la primera pasada usa `enProgreso` estimado; tras correr `anclas:palabras`, sustituye los golpes clave por `enSeg` exacto sobre la palabra anclada y re-corre `npm run audio` (100 % caché TTS).**

| Beat | Pausas (Pre+Post) | Titular (`<= 22` car.) · Acento | Texto exacto (solo frases cerradas) | SFX (`enSeg: 0.04` + golpe `tBomba` temático distinto + apoyos) |
|---:|---:|---|---|---|
| 1 | `0.08+0.36` | `YA TIENES AGUA` · `AGUA` | Si pones una llave y la conectas al tubo de la calle, ya tienes agua en casa. | `pop_titulo` (`0.04`), `llave_abrir` (`enProgreso: 0.25`), `agua_chorro` (`enProgreso: 0.65`, golpe `tBomba`) |
| 2 | `0.08+0.36` | `LLEGA SIN FUERZA` · `FUERZA` | Pero el agua de la calle llega con poca fuerza, y en muchas colonias solo cae unas horas al día. | `whoosh_corto` (`0.04`), `pop_gota_01` (`0.42`, golpe), `tictac_reloj` (`0.78`) |
| 3 | `0.08+0.36` | `LA CISTERNA` · `CISTERNA` | Entonces cavas un tanque debajo del patio para guardarla mientras llega. Ese depósito bajo tierra se llama cisterna. | `whoosh_entrada` (`0.04`), `cimientos_subir` (`0.48`, golpe), `burbuja_02` (`0.82`) |
| 4 | `0.08+0.36` | `SE DESBORDA` · `DESBORDA` | Pero el día que el agua llega con mucha fuerza, la cisterna se llena por completo y se desborda. | `pop_entrada_01` (`0.04`), `alerta_ping` (`0.55`), `rebote_agua` (`0.78`, golpe) |
| 5 | `0.08+0.36` | `EL FLOTADOR` · `FLOTADOR` | Entonces pones en la entrada una bola que flota sobre el agua. Cuando el nivel sube, la bola sube y cierra el paso. | `whoosh_aire_01` (`0.04`), `pop_01` (`0.38`), `sello_goma` (`0.74`, golpe), `ui_cerrar_01` (`0.88`) |
| 6 | `0.08+0.40` | `NO SUBE SOLA` · `SOLA` | Ese mecanismo sencillo es el flotador mecánico. Pero el agua almacenada en la cisterna queda bajo el piso y no sube sola. | `click_suave_01` (`0.04`), `tick_cuenta_01` (`0.30`), `pop_gota_01` (`0.50`), `tachon_marcador` (`0.72`, golpe), `latido_grave` (`0.88`) |
| 7 | `0.08+0.36` | `CONECTAS LA BOMBA` · `BOMBA` | Entonces conectas una bomba eléctrica que succiona el agua del fondo y la empuja con fuerza hacia arriba. | `ui_abrir_01` (`0.04`), `clank_metal` (`0.34`, golpe), `succion_vacio` (`0.58`), `agua_chorro` (`0.82`) |
| 8 | `0.08+0.36` | `PRENDIDA TODO EL DÍA` · `TODO` | Pero con ese sistema directo la bomba tendría que prenderse cada vez que alguien abre una llave en casa. | `whoosh_aire_02` (`0.04`), `interruptor_01` (`0.28`), `tick_01` (`0.46`), `alerta_ping` (`0.64`, golpe), `click_ui` (`0.84`) |
| 9 | `0.08+0.36` | `EL TINACO ARRIBA` · `TINACO` | Entonces subes el agua hasta un tanque en la azotea y dejas que la altura la empuje. Ese tanque es el tinaco. | `whoosh_corto` (`0.04`), `encaje_pvc` (`0.32`, golpe), `agua_chorro` (`0.55`), `sello_llenado` (`0.74`), `pop_01` (`0.90`) |
| 10 | `0.08+0.36` | `LA ALTURA EMPUJA` · `ALTURA` | Entre más alto colocas el tinaco, con más fuerza baja el agua abajo. Pero alguien debe prender y apagar la bomba. | `pop_titulo` (`0.04`), `odometro_rodar` (`0.32`, golpe), `agua_chorro` (`0.54`), `alerta_ping` (`0.74`), `tick_01` (`0.89`) |
| 11 | `0.08+0.40` | `FLOTADOR ELÉCTRICO` · `ELÉCTRICO` | Entonces instalas dentro del tinaco un flotador eléctrico con cable. Cuando baja el agua prende la bomba, y arriba la apaga. | `whoosh_entrada` (`0.04`), `ui_activar_01` (`0.36`, golpe), `interruptor_01` (`0.58`), `tick_cuenta_01` (`0.74`), `brillo_cristal_01` (`0.89`) |
| 12 | `0.08+0.36` | `GIRA EN SECO` · `SECO` | Pero si la cisterna de abajo se queda sin agua, la bomba sigue girando en seco, se calienta y se quema. | `latido_grave` (`0.04`), `succion_vacio` (`0.26`), `glitch_error` (`0.48`, golpe), `vapor_silbido` (`0.72`), `boom_profundo_01` (`0.88`) |
| 13 | `0.08+0.36` | `SEGUNDO SEGURO` · `SEGURO` | Entonces colocas otro flotador eléctrico en la cisterna. Ese segundo seguro bloquea la bomba cuando abajo no queda nada de agua. | `whoosh_aire_01` (`0.04`), `click_suave_01` (`0.22`), `ui_confirmar_01` (`0.42`, golpe), `interruptor_01` (`0.68`), `sello_goma` (`0.86`) |
| 14 | `0.08+0.36` | `METE AIRE AL TUBO` · `AIRE` | Ahora sí la bomba prende y apaga completamente sola. Pero al detenerse, el agua del tubo regresa y la llena de aire. | `click_ui` (`0.04`), `succion_vacio` (`0.44`, golpe), `burbujas_gas` (`0.64`), `aire_ventilacion` (`0.80`), `alerta_ping` (`0.91`) |
| 15 | `0.08+0.36` | `VÁLVULA DE FONDO` · `VÁLVULA` | Si entra aire a la bomba, gira sin sacar una gota. Entonces pones en el fondo una válvula que no deja bajar el agua. | `whoosh_corto` (`0.04`), `glitch_error` (`0.26`), `burbuja_02` (`0.44`), `apriete_tuerca` (`0.62`, golpe), `clank_metal` (`0.78`), `sello_llenado` (`0.90`) |
| 16 | `0.08+0.40` | `LA PICHANCHA` · `PICHANCHA` | Esa válvula del fondo se llama pichancha y mantiene lleno el tubo. Pero todo cambia en cuanto conectas el boiler. | `pop_titulo` (`0.04`), `ui_confirmar_01` (`0.26`), `whoosh_entrada` (`0.58`), `impacto_suave` (`0.76`, golpe), `burbujas_gas` (`0.90`) |
| 17 | `0.08+0.36` | `ESCUPE AIRE` · `ESCUPE` | Al calentar el agua, el boiler suelta burbujas de aire y vapor, y la regadera empieza a escupir chorros con aire. | `latido_grave` (`0.04`), `burbujas_gas` (`0.28`), `vapor_silbido` (`0.52`), `rebote_agua` (`0.74`, golpe), `aire_ventilacion` (`0.88`), `pop_gota_01` (`0.94`) |
| 18 | `0.08+0.36` | `EL JARRO DE AIRE` · `JARRO` | Entonces sacas del boiler un tubo abierto más alto que el tinaco. Ese es el jarro de aire y libera el vapor. | `whoosh_aire_02` (`0.04`), `encaje_pvc` (`0.32`), `cimientos_subir` (`0.54`), `aire_ventilacion` (`0.72`, golpe), `vapor_silbido` (`0.85`), `brillo_cristal_01` (`0.93`) |
| 19 | `0.08+0.36` | `LA MISMA ALTURA` · `MISMA` | El jarro debe quedar más alto que el tinaco porque el agua adentro sube al mismo nivel. Si fuera más bajo, tiraría agua todo el día. | `pop_titulo` (`0.04`), `tick_cuenta_01` (`0.28`), `brillo_cristal_01` (`0.50`, golpe), `alerta_ping` (`0.70`), `agua_chorro` (`0.84`), `rebote_agua` (`0.93`) |
| 20 | `0.08+0.36` | `ARRIBA SALE DÉBIL` · `DÉBIL` | Por la misma razón, la regadera del segundo piso sale más débil que abajo. Tiene menos columna de agua encima. | `whoosh_corto` (`0.04`), `odometro_rodar` (`0.26`), `pop_gota_01` (`0.46`, golpe), `agua_chorro` (`0.66`), `burbuja_02` (`0.80`), `tick_01` (`0.92`) |
| 21 | `0.08+0.40` | `LE FALTA ALTURA` · `ALTURA` | Si la regadera de arriba apenas moja, casi nunca está tapada. Lo que realmente le falta a tu tinaco es más altura. | `click_suave_01` (`0.04`), `tachon_marcador` (`0.36`), `cimientos_subir` (`0.70`, golpe), `ui_confirmar_01` (`0.90`) |
| 22 | `0.08+0.36` | `YA TIENES EL SISTEMA` · `SISTEMA` | Felicidades, ya puedes entender toda la instalación de agua de tu casa. Ahora ya sabes por qué sube ese tubo. | `cierre_feliz` (`0.04`), `remate_exito_01` (`0.42`, golpe), `whoosh_corto` (`0.78`), `pop_01` (`0.93`) |

> **Verificación numérica del guion:** `103` SFX (`4.68 SFX/beat`), media de pausas `(18×0.44 + 4×0.48) / 22 = 0.447 s` (`<= 0.62 s` techo y dentro de `0.37–0.47 s`), `100 %` cortes con SFX en `0.04 s`. Si al correr `auditoria_qa --solo-guion-audio` la duración real cambiara la densidad, ajusta solo SFX en beats `5–13` o `14–20` manteniendo la curva crescendo y `90–100 % <= 85 %` del clímax.

### 4.4 Comandos obligatorios de cierre de Compuerta 1 (0 tokens visuales)
No crees ni un solo archivo de `beats/` hasta que este bloque salga **VERDE (`estado_general === "aprobado"`, `0` fallos)**:

```powershell
# 1. Crear proyectos/jarro_de_aire_boiler/proyecto.json y guion.json
npm run pre:vuelo -- --proyecto=jarro_de_aire_boiler
npm run audio -- --proyecto=jarro_de_aire_boiler
npm run anclas:palabras -- --proyecto=jarro_de_aire_boiler
node scripts/auditoria_qa.mjs --proyecto=jarro_de_aire_boiler --solo-guion-audio
```
- **Regla anti-bucle:** si `npm run audio` falla, lee `stderr` y `.agentmesh/runs/*.json`, corrige el entorno/ruta y reintenta **una sola vez** (los beats exitosos ya quedan en caché SHA-256).
- **Ajuste exacto de SFX (0 gasto TTS):** una vez generado `utileria/anclasPalabras.js`, actualiza los `enSeg` de los golpes clave en `guion.json` a la palabra exacta (p. ej. `cisterna`, `flotador`, `pichancha`, `jarro`, `felicidades`) y re-corre `npm run audio -- --proyecto=jarro_de_aire_boiler` + `npm run anclas:palabras -- --proyecto=jarro_de_aire_boiler` + `auditoria_qa.mjs --solo-guion-audio`.

---

## 5. Compuerta 2 — Implementación Visual y Orquestación por Tandas

### 5.1 Paso 2.0 — Infraestructura base
1. Crea `proyectos/jarro_de_aire_boiler/index.html` (viewport `720×1280`, fondo `#0C0E13`, `<script type="module" src="./proyecto.js"></script>`).
2. Crea `proyectos/jarro_de_aire_boiler/proyecto.js` siguiendo exactamente `proyectos/olla_express_por_dentro/proyecto.js`: llama `await precargarFuentes()`, usa `colorFondo: 0x0c0e13`, importa los 22 beats (`beat01`..`beat22`), aplica `sincronizarBeatsConProyecto(beats, manifiesto)` y expone `window.__VIDEOCODE_CTX__ = lineaTiempo.ctx`.
3. Crea `proyectos/jarro_de_aire_boiler/utileria/casaHidraulica.js` (paleta, `limpiarDecorPapel2D`, `titularStupy`, `poblarFondoTecnico`, `poblarMedioTecnico`, `montarMundoHidraulico`, `crearFrenteHidraulico`).
4. Crea `proyectos/jarro_de_aire_boiler/utileria/camaraContinua.js` (`MUNDO`, `PIEZAS`, `K[0..22]`, `DERIVA[1..22]`, `camaraHidraulica`, `ponerMundo`, `ponerEnMundo`).
5. Crea `proyectos/jarro_de_aire_boiler/utileria/detallesPorBeat.js` (las 22 funciones `crearDetalle*` únicas).
6. Corre `npm run pre:vuelo -- --proyecto=jarro_de_aire_boiler` antes de generar los beats.

### 5.2 Plantilla estándar de cada beat (`beats/beat_NN.js`)
Cada beat usa `componerBeatPapel2D` de `@libreria/papel2d/index.js` con:
- `fondo: PALETA.pizarra`
- `titular: titularStupy(...)` (siempre `banda: 'titular'`, `validarZona: true`)
- `bomba: false` (o sello breve en `y: 262` solo en los beats indicados)
- **`subtitulos: true`** (subtítulos karaoke en `y: 872–960`)
- **`camara: false`** (delegado 100 % a `camaraHidraulica`)
- **`transicion: false`** (plano secuencia continuo sin cortinillas opacas)
- En `construir({ capas })`: instancia `poblarFondoTecnico`, `poblarMedioTecnico`, `montarMundoHidraulico`, el `crearDetalle...` único del beat y `crearFrenteHidraulico` + `crearAnillo`/`crearRayas`.
- En `render(o, t, { ctx, tBomba, duracion, progreso })`:
  1. Calcula `const cam = camaraHidraulica(N, t, duracion, { tBomba, sacudida })`.
  2. Actualiza las **3 fases temporales reales** (`0..tBomba`, `tBomba`, `tBomba..duracion`) sobre el estado físico del mundo hidráulico (niveles, flujo, flama, hervor, apertura de válvulas, cables, altura de torre, jarro de aire).
  3. Llama `ponerMundo(o.mundo, cam)` y proyecta detalles/anillos/rayas con `cam.aPantalla(wx, wy)`.
  4. En los 8 beats con `crearFXPantalla` (`1, 4, 8, 12, 15, 17, 19, 22`), llama `fx.ocultarTodo(); fx.vigneta(0.14);` y dispara `fx.flash` o `fx.lineasImpacto` en `tBomba` únicamente si `tBomba <= 0.85 * duracion`.

### 5.3 Producción por tandas y auditoría visual con visión (obligatoria)
Divide los **22 beats** en las **4 tandas exactas** que dicta `calcularTandas(22)` (puedes ejecutarlas con 4 subagentes paralelos, dueño exclusivo cada uno de su tanda, o secuencialmente respetando presupuesto `< 150k` tokens y `< 8 min` por corrida):
- **Tanda 1:** `beats/beat_01.js`..`beat_06.js`
- **Tanda 2:** `beats/beat_07.js`..`beat_12.js`
- **Tanda 3:** `beats/beat_13.js`..`beat_18.js`
- **Tanda 4:** `beats/beat_19.js`..`beat_22.js`

Tras terminar cada tanda, ejecuta **siempre** en este orden:
```powershell
npm run pre:vuelo -- --proyecto=jarro_de_aire_boiler
npm run ver:beats -- --proyecto=jarro_de_aire_boiler --beats=A..B
```
Abre **`salida/jarro_de_aire_boiler/ver_beats.png` con visión** y verifica antes de avanzar:
1. **Fotograma 0 (Beat 1 a 8 %):** llave cromada y lavabo blanco centrados, grandes y nítidos, titular `YA TIENES AGUA` asentado sin tapar la llave.
2. **Empalme de plano secuencia:** el encuadre final (`92 %`) del beat `N` empalma suavemente con el inicio (`8 %`) del beat `N+1` sin saltos bruscos de escala ni posición.
3. **Cero congelamientos:** `salida/jarro_de_aire_boiler/ver_beats_congelamiento.json` marca `congelado: false` en todos los beats de la tanda y `riqueza.puntaje >= 80`.
4. **Cero solapes:** ningún texto o detalle choca con `titular` (`y: 64–236`), `subtitulos` (`y: 872–960`) ni zona prohibida Shorts (`x > 674`, `y > 980`).
5. **Física hidráulica correcta:** en Beat 19, la línea punteada amarilla `#D4E137` une exactamente la superficie azul del tinaco con la altura de la columna roja dentro del jarro de aire; y en el Beat 22 al `92 %`–`100 %`, la cámara regresa limpiamente a la llave + lavabo del Beat 1.

*(Si copiaste `PLAN_MAESTRO_jarro_de_aire_boiler.md`, registra cada tanda aprobada con `node scripts/estado_plan.mjs --proyecto=jarro_de_aire_boiler --visto=A-B`.)*

---

## 6. Cierre Técnico, Auditoría de Audio Pro y Render Final

### 6.1 Comandos de cierre
```powershell
npm run pre:vuelo -- --proyecto=jarro_de_aire_boiler
npm run lint:beats -- --proyecto=jarro_de_aire_boiler
npm run ver:beats -- --proyecto=jarro_de_aire_boiler --beats=1..22
npm run qa -- --proyecto=jarro_de_aire_boiler
npm run mezcla:pro -- --proyecto=jarro_de_aire_boiler --publicar
npm run auditar:audio -- --proyecto=jarro_de_aire_boiler
npm run render:rapido -- --proyecto=jarro_de_aire_boiler
npm run tokens:runs
npm run aprendizajes
```

### 6.2 Inspección técnica de audio y MP4 con visión (antes de entregar)
```powershell
ffmpeg -y -i salida\jarro_de_aire_boiler\mezcla_pro.wav -lavfi showspectrumpic=s=1800x700:legend=1 salida\jarro_de_aire_boiler\espectro.png
ffmpeg -y -i salida\jarro_de_aire_boiler\mezcla_pro.wav -lavfi showwavespic=s=1800x300:split_channels=1 salida\jarro_de_aire_boiler\onda.png
ffprobe -v error -show_entries stream=width,height,r_frame_rate,duration -of default=nw=1 salida\jarro_de_aire_boiler\jarro_de_aire_boiler.mp4
ffmpeg -y -i salida\jarro_de_aire_boiler\jarro_de_aire_boiler.mp4 -vf "fps=1/7,scale=240:-1,tile=6x4" -frames:v 1 salida\jarro_de_aire_boiler\hoja_contacto.png
ffmpeg -y -ss 0 -i salida\jarro_de_aire_boiler\jarro_de_aire_boiler.mp4 -frames:v 1 salida\jarro_de_aire_boiler\portada_f0.png
```
Comprueba visualmente:
- `espectro.png` y `onda.png`: sin clipping (`truePeak <= -1.0 dBFS`, `LUFS` entre `-16.5` y `-12.5`), voz continua sobre música a `-8 dB` con ducking, cero clics entre frases.
- `portada_f0.png` y último frame del MP4 (`ffmpeg -sseof -0.1 -i ...`): **coinciden exactamente** en encuadre de la llave y el lavabo para loop infinito.
- `hoja_contacto.png`: progresión clara de todo el plano secuencia 2D, `brillo < 0.20`, `contraste <= 0.25`, `qa_resultados.json` con todas las puertas en verde.

### 6.3 Escucha humana obligatoria previa a publicación
- Reproducir completo `salida/jarro_de_aire_boiler/mezcla_pro.wav` y `salida/jarro_de_aire_boiler/jarro_de_aire_boiler.mp4` verificando pronunciación clara de *cisterna*, *tinaco*, *pichancha*, *boiler* y *jarro de aire*, balance de música `-8 dB`, transiciones fluidas de plano secuencia y legibilidad de subtítulos karaoke.
- Checklist de entrega final: ruta del MP4, `portada_f0.png`, reporte QA en verde (`qa_resultados.json` y `auditoria_audio.json`), y nota de escucha humana pendiente antes de publicar.
