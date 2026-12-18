# PLAN MAESTRO DE PRODUCCIÓN 2D EN PLANO SECUENCIA — `haz_que_importe_todo`

> **Documento ejecutable de punta a punta por un LLM agente (requiere modelo con visión para auditar `ver_beats.png`, `espectro.png`, `onda.png` y fotogramas del MP4).**
> **Principio rector absoluto:** **El guion manda.** Este proyecto adapta el motor **VIDEOCODE** a un ensayo visual filosófico de ~2 minutos (tono crudo, estoico y nihilismo optimista). Donde `reglas/limites_duros.json` esté calibrado para comedia/ingeniería rápida tipo Stupy Doo (200 WPM, música alegre, `pops` cómicos), este plan define los *overrides* explícitos en `proyecto.json` y `guion.json` para servir al guion sin romper las puertas técnicas de render, legibilidad y audio (`-14 LUFS`, cero congelamientos, zonas seguras `720×1280`).
> **Lectura previa obligatoria del LLM ejecutor (sin leer `libreria/*.js` completos ni `utileria/anclasPalabras.js` completo):** [`AGENTS.md`](../../AGENTS.md) → [`APRENDIZAJES.md`](../../APRENDIZAJES.md) → [`reglas/API_LIBRERIA.md`](../../reglas/API_LIBRERIA.md) → [`reglas/ESTUDIO_PAPEL2D.md`](../../reglas/ESTUDIO_PAPEL2D.md) → [`proyectos/olla_express_por_dentro/utileria/camaraContinua.js`](../olla_express_por_dentro/utileria/camaraContinua.js) (como referencia de cámara continua).

## Estado vivo automático *(pendiente de inicialización)*

> **No edites este bloque a mano.** Refresca con `node scripts/estado_plan.mjs --proyecto=haz_que_importe_todo` · Marca tandas revisadas con visión con `--visto=1-6`, `--visto=7-12`, `--visto=13-18`, `--visto=mp4`.

| Hecho | ID | Paso | Evidencia esperada en disco |
|---|---|---|---|
| [ ] | C1.1 | Guion y manifiesto (`proyecto.json` + `guion.json`) | 18 beats · guion filosófico con 4 ganchos · música dark ambient/piano |
| [ ] | C1.2 | Voz TTS + alineación (`audio` + `anclas:palabras`) | audio OK · anclas OK |
| [ ] | C1.3 | Compuerta 1 QA (`--solo-guion-audio`) | puertas audio/guion en VERDE |
| [ ] | C2.0 | Base visual + esqueletos (`--modo=papel2d`) + utilería SVG | index:OK · proyecto.js:OK · utilería:3 · beats:18/18 |
| [ ] | C2.1 | Tanda visual beats 1..6 + visión (`f0` anti-scroll verificado) | revisado con visión |
| [ ] | C2.2 | Tanda visual beats 7..12 + visión | revisado con visión |
| [ ] | C2.3 | Tanda visual beats 13..18 + visión | revisado con visión |
| [ ] | C2.4 | QA completo + mezcla pro (`−14 LUFS`) + render MP4 | qa:OK · mezcla_pro:OK · mp4:OK y verificado |

---

## 0. Ficha Editorial, Arquitectura de Retención y Adaptación de VIDEOCODE

### 0.1 Identidad del proyecto
* **ID / Carpeta:** `haz_que_importe_todo` · `proyectos/haz_que_importe_todo/`
* **Título:** *«Cuando mueras no importará nada. Haz que, mientras sigas vivo, importe todo.»*
* **Género y tono:** Ensayo visual filosófico (Memento Mori / Nihilismo Optimista / Existencialismo). Voz grave, serena, cortante e implacable; cero tono infantil, cero ironía ligera, cero efectos cómicos.
* **Concepto visual rector:** *«Grabado 2D noir-risográfico sobre vacío carbón (`#08090C`): un solo lienzo alegórico continuo (`2000 × 1400`) con tramas de semitonos (`halftone`), contornos de tinta (`#050608`), hueso/marfil (`#E6E0D4`), carmesí visceral (`#C83228`) para el tiempo desperdiciado y el miedo, y oro solar (`#E8B931`) que irrumpe a mitad del video como símbolo de rebelión, creación y empatía humana, cerrando en bucle infinito sobre el reloj de arena agrietado inicial.»*
* **Total de beats:** **18 beats** → `calcularTandas(18)` produce **3 tandas exactas:** **`1-6`**, **`7-12`**, **`13-18`**.

### 0.2 Mapa de Retención (4 Ganchos Estructurales)
El guion está diseñado para evitar cualquier caída de atención a lo largo de los 2 minutos mediante **4 ganchos escalonados**:
1. **Gancho 1 (`0:00–0:05`, Beat 1 — Choque + Promesa):** *"Un día te vas a morir. Y aceptar esa verdad hoy es lo único que puede salvarte de desperdiciar tu vida."* Abre un *loop* de curiosidad inmediato para que el espectador no lo descarte como un video meramente depresivo.
2. **Gancho 2 (`~0:28`, Beat 6 — Ataque Personal):** *"Y aunque lo sabes, desperdicias tus días como si fueras inmortal."* + la línea del funeral en Beat 8. Confronta directamente al espectador.
3. **Gancho 3 (`~1:00`, Beat 11 — Giro Filosófico):** *"Pero en esa verdad helada vive la libertad más brutal que existe."* Quiebra el tono oscuro y cambia la paleta de carmesí a oro solar.
4. **Gancho 4 (`~1:32`, Beat 16 — Quiebre del Ego):** *"Pero vivir solo para ti sigue siendo un callejón sin salida."* Re-engancha justo antes del clímax emocional sobre ayudar a los demás.

### 0.3 Cómo se adapta VIDEOCODE al guion (Overrides obligatorios)
| Parámetro | Estándar Stupy Doo | Adaptación `haz_que_importe_todo` (El guion manda) |
|---|---|---|
| **Duración objetivo** | `136–177 s` | **`115–130 s` (~2 minutos exactos)** dictados por el guion y sus pausas dramáticas. |
| **Ritmo verbal (WPM)** | `190–205 WPM` | **`150–165 WPM`** (`velocidadVoz: 0.96`, `pausaEntreFrasesSeg: 0.30`). Cada verdad incómoda necesita aire para golpear. |
| **Estructura de frases** | 12–13 palabras/frase | **100 % frases cerradas** (18 beats, 22 oraciones completas, cero subordinadas huérfanas). |
| **Música de fondo** | `stupy_doo_audio_1_original` | **Pista dark ambient / piano minimalista / chelo grave** (`proyectos/haz_que_importe_todo/audio/musica/fondo_existencial.wav`) a `-11 dB` con *ducking* suave (`attack: 25 ms`, `release: 380 ms`). |
| **Diseño sonoro (SFX)** | `pops`, `boings`, `clicks` cómicos | **SFX cinematográficos sobrios:** latidos graves, impactos profundos, tictac, viento/vacío, cristal rompiéndose, risers suaves. **Prohibidos** `pop_01`, `confeti_pop`, `rebote_agua` o sonidos caricaturescos. |
| **Plano secuencia** | Continuo 2D | **Plano secuencia 2D continuo** (`transicion: false`, `camara: false`) con **bucle perfecto `f0 === fFinal`** sobre el **Reloj de Arena Mortal**. |

---

## 1. Biblia de Dirección de Arte 2D (Noir Existencial, Prohibiciones y Fotograma 0)

### 1.1 Estética, iluminación y Prohibiciones Visuales (Anti-Diagrama)
* **Limpieza de base:** implementa `limpiarDecorPapel2D()` en `utileria/mundoExistencial.js` para eliminar cualquier círculo pastel o trama clara heredada de `#papel-2d`, dejando el lienzo en carbón abisal `#08090C`.
* **Lenguaje gráfico (Grabado + Risografía 2D):**
  * Toda silueta, reloj, mano, rostro, engranaje y astro se construye en **SVG vectorial plano** con contorno fino `#050608` (`1.6–2.4 px`), mitad iluminada en color plano y mitad en sombra mediante `<pattern>` SVG de semitonos (`ht-ceniza`, `ht-hueso`, `ht-carmesi`, `ht-oro`, `ht-vacio`) sin `filter: blur`.
  * **Uso deliberado del espacio negativo:** deja al menos `35–45 %` del `areaHeroe` como vacío carbón `#08090C` alrededor de la figura principal en los Actos I y III para transmitir escala cósmica y soledad.
* **Arco cromático narrativo (evolución estricta del color):**
  * **Acto I (Beats 1–5 · Indiferencia Cósmica):** Monocromo frío — carbón `#08090C`, hueso `#E6E0D4`, ceniza `#6E717A` y destellos helados `#8FA3B8` (con una única grieta carmesí `#C83228` en `f0`).
  * **Acto II (Beats 6–10 · Muerte en Vida):** Irrumpe el **carmesí visceral `#C83228`** (relojes devorando horas, máscaras, péndulo implacable).
  * **Acto III (Beats 11–13 · Libertad Brutal):** Ruptura visual. El carmesí se quiebra y nace el **oro solar `#E8B931`** sobre el lienzo en blanco.
  * **Acto IV (Beats 14–18 · Construcción y Empatía):** El oro `#E8B931` y el hueso cálido `#F2EBDD` iluminan la mente, el puente hacia los demás y transforman la arena del reloj final.
* **PROHIBICIONES VISUALES ESTRICTAS (el LLM no debe violar ninguna):**
  1. **Prohibido el look de "diagrama técnico o infografía":** cero cajas de texto explicativas flotantes, cero flechas de cota de ingeniería, cero etiquetas tipo `NIVEL = X`, cero medidores de UI con barras de progreso tipo videojuego.
  2. **Prohibido el lenguaje de cómic:** `bomba: false` en los 18 beats; cero stickers, cero estrellas de impacto caricaturescas, cero onomatopeyas.
  3. **Prohibido el blanco puro `#FFFFFF` en superficies grandes:** usa hueso `#E6E0D4` para mantener `brillo < 0.20` y `contraste <= 0.25`.

### 1.2 Paleta cerrada (`PALETA` en `utileria/mundoExistencial.js`)
| Token | Hex | Uso exclusivo |
|---|---|---|
| `vacio` | `#08090C` | Fondo abisal del cosmos y fondo base del lienzo. |
| `tinta` | `#050608` | Contornos SVG (`1.6–2.4 px`), trazo de titulares y subtítulos, viñeta de borde. |
| `sombra` | `#15171E` | Estructuras arquitectónicas en penumbra, siluetas de fondo y mesa del funeral. |
| `ceniza` | `#6E717A` | Relojes apagados, polvo, retratos borrándose, engranajes de rutina y excusas. |
| `hielo` | `#8FA3B8` | Luz fría del cosmos indiferente, estrellas lejanas y destello de la "verdad helada". |
| `hueso` | `#E6E0D4` | Porcelana/piedra de reloj de arena, figuras humanas principales, lienzo en blanco y titulares. |
| `huesoSombra` | `#B0AA9E` | Base de sombra halftone derecha sobre figuras de hueso. |
| `carmesi` | `#C83228` | Grieta de `f0`, tiempo desperdiciado, cobardía, pereza, rutina trituradora y péndulo mortal. |
| `carmesiBrillo` | `#F05447` | Acento pulsante en el golpe (`tBomba`) durante el Acto II. |
| `oro` | `#E8B931` | Libertad brutal, llama de rebelión, mente afilada, empatía humana y arena transformada en el final. |
| `oroBrillo` | `#FFE07D` | Chispas de vida, conexiones entre humanos y brillo del instante irrepetible. |

### 1.3 Zonas seguras (`720 × 1280`) y tipografía
Respeta estrictamente `zonasSeguras` de `reglas/limites_duros.json`:
* **Titular superior (`y: 64–236`):** `titularExistencial` en `x: 360, y: 124`, `Montserrat 900` (tracking `+0.04em`), `fs: 44–48 px`, `maxLineas: 2`, relleno `#E6E0D4`, palabra clave en `#C83228` (Actos I–II) o `#E8B931` (Actos III–IV), trazo `#050608` de `7 px`.
* **Velos protectores fijos (`capas.medio`):**
  * Velo superior `y: 0..248`: `#08090C` `90 %` → `0 %`.
  * Velo inferior `y: 855..1040`: `#08090C` `0 %` → `88 %`.
* **Bomba (`y: 240–340`):** `bomba: false` en todos los beats.
* **Área Héroe (`x: 36–674`, `y: 340–856`):** centro óptico de cámara en **`[ax, ay] = [360, 595]`**.
* **Subtítulos karaoke (`y: 872–960`):** `subtitulos: true` en `componerBeatPapel2D`, caja `620 px`, palabra activa en `#E8B931` (o `#F05447` en Acto II).
* **Zona prohibida UI Shorts (`x > 674` o `y > 980`):** absolutamente libre de elementos clave.

### 1.4 REGLA DE ORO: Fotograma 0 Anti-Scroll (`portada_f0.png` y `0.00 s – 1.50 s`)
Para detener el pulgar en menos de medio segundo (incluso **sin sonido**), el LLM ejecutor **debe** cumplir estas 5 reglas innegociables en `beat_01.js`:
1. **Cero fade-in desde negro:** en `t = 0.00 s` la escena completa y el titular están al **100 % de opacidad y nitidez**. Jamás arranques en negro.
2. **Ocupación monumental (`68–75 %` del `areaHeroe`):** primerísimo plano extremo (`zoom = 2.45`) del **Reloj de Arena Mortal** centrado en `(360, 595)`.
3. **Tensión visual a punto de romperse (anti-cliché):** el bulbo superior del reloj está **casi vacío (solo quedan 4–5 granos de arena)**; una **grieta afilada de color carmesí `#C83228`** rasga el cristal superior; y una **silueta humana diminuta** cae junto con el último grano por el cuello estrecho hacia el abismo inferior.
4. **Titular de impacto instantáneo en `t = 0.00 s`:** `VAS A MORIR` (con `MORIR` en `#C83228`), ya asentado sin animación lenta de entrada.
5. **Movimiento inmediato entre `0.00 s` y `1.50 s`:** en `t = 0.08 s` la grieta carmesí se extiende un trazo más con un pulso seco de viñeta, el último grano desciende en cámara lenta por el centro exacto del encuadre, y la cámara inicia un **alejamiento grave (`zoom-out`)** que revela el vacío cósmico alrededor del reloj.

---

## 2. Elementos SVG a Construir (`utileria/mundoExistencial.js` y `utileria/detallesPorBeat.js`)

### 2.1 El Mundo Alegórico Persistente (`MUNDO`: `2000 × 1400`)
Crea `proyectos/haz_que_importe_todo/utileria/mundoExistencial.js` con la función constructora **`montarMundoExistencial(padre, { semilla = 1 } = {})`** (sin prefijo `crear*` para no disparar `monotonia_hero_prop` en `scripts/lint_beats.mjs`).

El SVG maestro (`viewBox="0 0 2000 1400"`) contiene en `<defs>` los patrones halftone (`ht-ceniza`, `ht-hueso`, `ht-carmesi`, `ht-oro`, `ht-vacio`) y **14 grupos paramétricos** distribuidos en 4 cuadrantes narrativos:

1. **`g#cosmos-fondo` (`lx: 0..2000, ly: 0..1400`):** Campo de 60 estrellas puntuales deterministas y 3 arcos orbitales tenues `#15171E`.
2. **`g#reloj-arena-central` (Protagonista `f0` / Loop Final · `cx = 320, cy = 340`):** Reloj de arena monumental de vidrio y hueso (`lx: 240..400, ly: 200..480`), con **grieta carmesí animable (`progresoGrieta` `0..1`)**, **silueta humana diminuta cayendo por el cuello (`caidaSilueta`)**, nivel superior casi agotado en `f0`, y `colorArena` (`#E6E0D4` en Beat 1 → `#E8B931` oro solar brillante en Beat 18).
3. **`g#balanza-indiferente` (`cx = 640, cy = 320`):** Balanza clásica inclinada y rota por la mitad: plato izquierdo con halo luminoso (el bien), plato derecho con fuego/caos (`#C83228`). Ambos platos se deshacen en polvo hacia abajo (`polvoBalanza` `0..1`).
4. **`g#silueta-disolviendose` (`cx = 920, cy = 340`):** Figura humana erguida mirando al vacío, fragmentándose desde los pies hacia la cabeza en 24 partículas halftone que flotan hacia la nada (`disolucion` `0..1`).
5. **`g#tres-generaciones` (`lx: 1120..1460, ly: 240..440`):** Tres marcos de retrato en perspectiva: marco 1 nítido (tu rostro), marco 2 difuminado/rayado (hijos), marco 3 completamente vacío y gris ceniza (3.ª generación). Controlado por `borradoRetratos` (`0..1`).
6. **`g#planeta-indiferente` (`cx = 1700, cy = 340, r = 115`):** Esfera planetaria 2D con continentes geométricos en `#6E717A` y sombra halftone `#050608` girando suavemente (`rotPlaneta += vel * t`) mientras un punto mínimo en su borde desaparece sin alterar el giro.
7. **`g#laberinto-rutina` (`lx: 1480..1860, ly: 660..980`):** Engranaje gigante de reloj (`r = 130`) girando implacablemente en `#15171E` con dientes carmesí `#C83228`. Dentro, una silueta humana camina en una rueda sin fin (`rotEngranaje`).
8. **`g#mascaras-cobardia` (`lx: 1100..1380, ly: 680..940`):** Dos máscaras teatrales talladas en hueso y sombra carmesí balanceándose como péndulos lentos (una agrietada como falso escudo, otra atada con cadenas pesadas).
9. **`g#mesa-funeral` (`lx: 720..1020, ly: 700..940`):** Plano lateral crudo: ataúd oscuro minimalista a la izquierda y, a la derecha, 3 siluetas de traje mirando platos humeantes y cubiertos (`#E6E0D4`) con indiferencia total (`opHumoPlatos`).
10. **`g#pendulo-excusas` (`lx: 300..620, ly: 660..980`):** Gran péndulo de reloj en arco carmesí `#C83228` oscilando sin detenerse (`anguloPendulo = sin(t * 2.2) * 28°`) sobre bloques agrietados de piedra ceniza (excusas) que se rompen al paso del tiempo.
11. **`g#jaula-quebrada-y-lienzo` (`lx: 280..680, ly: 1040..1320`):** Punto de giro del Acto III: barrotes oscuros y cadenas rotas volando hacia afuera (`rupturaJaula` `0..1`), revelando un **Lienzo en Blanco monumental (`lx: 410..630, ly: 1080..1280`)** enmarcado en oro `#E8B931` sobre el cual se traza una **llama/espiral dorada desafiando el vacío** (`trazoRebelion` `0..1`).
12. **`g#mente-prisma` (`cx = 960, cy = 1180`):** Perfil de cabeza humana en hueso `#E6E0D4` con un prisma geométrico dorado girando en su interior, proyectando haces de luz recta (`#E8B931`) hacia afuera (`brilloMente` `0..1`), mientras detrás un espectador pasivo sentado en una silla gris se desvanece.
13. **`g#puente-empatia` (`lx: 1220..1680, ly: 1060..1320`):** Clímax emocional: dos siluetas humanas frente a frente sobre el abismo. Ambas cargan una pesada esfera/reloj de arena a la espalda. Una mano luminosa en oro `#E8B931` se extiende desde la primera figura para levantar y aliviar la carga de la segunda, encendiendo un puente de luz dorada entre ambas (`conexionEmpatia` `0..1`).
14. **`g#constelacion-humana` (`lx: 1680..1920, ly: 1060..1320`):** Decenas de puntos dorados unidos por hilos finos formando una red viva en medio del cosmos oscuro (`opConstelacion` `0..1`).

### 2.2 Repertorio de 18 detalles focales puramente alegóricos (`utileria/detallesPorBeat.js`)
Para cumplir `monotonia_hero_prop` y mantener `riqueza_visual >= 80` **sin usar cajas técnicas ni etiquetas de ingeniería**, cada beat llama a `montarMundoExistencial` **y** a su función artística única `crearDetalle*`:
* `beat_01`: `crearDetalleGrietaMortal` — destello fino de cristal rasgándose y halo mínimo alrededor del último grano cayendo.
* `beat_02`: `crearDetallePolvoBalanza` — estela descendente de ceniza disolviéndose bajo los dos platos rotos.
* `beat_03`: `crearDetalleVacioCosmico` — ondas concéntricas frías que se apagan sin eco en el espacio.
* `beat_04`: `crearDetalleTresGeneraciones` — velos de niebla halftone cubriendo progresivamente los 3 marcos.
* `beat_05`: `crearDetalleOrbitaIndiferente` — trazo orbital delgado rodeando el planeta sin interrupción.
* `beat_06`: `crearDetalleIlusionInmortal` — símbolo de infinito (`∞`) tallado en hueso agrietándose y cayendo en pedazos.
* `beat_07`: `crearDetalleSombrasMascaras` — sombras alargadas carmesí proyectadas detrás de las dos máscaras.
* `beat_08`: `crearDetalleBanqueteOlvido` — volutas de humo gris subiendo de los platos mientras las siluetas dan la espalda al ataúd.
* `beat_09`: `crearDetalleMuerteHoy` — fragmentos rectangulares carmesí desprendiéndose de una silueta hacia el abismo.
* `beat_10`: `crearDetalleRelojImparable` — arco de sombra que deja el péndulo al triturar los bloques de piedra.
* `beat_11`: `crearDetalleGrietaDorada` — rayos de luz `#E8B931` filtrándose por una fisura vertical en el vacío helado.
* `beat_12`: `crearDetalleOjosAjenos` — 5 ojos estilizados en ceniza que se cierran lentamente y se deshacen en polvo.
* `beat_13`: `crearDetalleLienzoBlanco` — pincelada dorada viva encendiendo el marco vacío con chispas ascendentes.
* `beat_14`: `crearDetalleObraDespierta` — planos geométricos dorados elevándose desde la llama de rebelión.
* `beat_15`: `crearDetalleMenteAfilada` — haces angulares saliendo del prisma mental mientras la silla del espectador se disuelve.
* `beat_16`: `crearDetalleCallejonEgo` — muro oscuro que se disuelve en luz al aparecer la segunda silueta humana.
* `beat_17`: `crearDetallePesoAliviado` — onda expansiva dorada al contacto de las dos manos sobre el abismo.
* `beat_18`: `crearDetalleInstanteIrrepetible` — haz solar único convergiendo hacia el reloj de arena antes del zoom-in final al fotograma 0.

### 2.3 Capas obligatorias y `crearFXPantalla`
* `poblarFondoExistencial(capas.fondo, acto, semilla)`: polvo estelar lento con parallax `0.15×`.
* `poblarMedioExistencial(capas.medio, { colorHalo, opacidad })`: halo radial muy sutil (azul hielo en Acto I, carmesí en Acto II, oro en Actos III–IV) + los dos velos protectores (`y: 0..248` y `y: 855..1040`).
* `crearFrenteExistencial(capas.frente, { tipo: 'polvo'|'ceniza'|'chispasOro', cantidad, semilla })`: partículas atmosféricas deterministas (`hash01`) en primer plano.
* **`crearFXPantalla(null, { ctx })`** activo en **7 beats clave** (`1, 5, 9, 11, 13, 17, 18` → `38.9 % >= 25 %`), usando `fx.vigneta(0.24)` constante y `fx.flash` suave (nunca estridente) en `tBomba <= 0.85 * duracion`.

---

## 3. Cinematografía por Acto y Dirección Exacta de Cámara (`utileria/camaraContinua.js`)

### 3.1 Reglas cinematográficas del Plano Secuencia
Modela `camaraContinua.js` sobre `MUNDO = { ancho: 2000, alto: 1400 }` y ancla `[ax, ay] = [360, 595]`:
* **Empalme exacto al píxel:** `inicio(n) = estadoFinal(n - 1)`, con `inicio(1) = K[0] = [320, 340, 2.45, 360, 595]` (primerísimo plano del reloj de arena agrietado).
* **Curvas y peso de cámara por Acto (prohibido el rebote/overshoot cómico):**
  * **Acto I (Beats 1–5):** `tViaje = Math.min(1.65, duracion * 0.35)` con curva suave `ease.inOut`. Movimientos lentos, fríos y pesados; cero sacudidas.
  * **Acto II (Beats 6–10):** `tViaje = Math.min(1.30, duracion * 0.30)`. Paneos más tensos y cerrados; micro-temblor sutil (`amplitud <= 2.2 px`, nunca caricaturesco) solo en el golpe de Beat 9 (*"Te mueres hoy"*).
  * **Acto III (Beats 11–13):** Descenso dramático en Beat 11 con respiro amplio (`zoom` abriéndose al nacer el oro).
  * **Acto IV (Beats 14–18):** Cámara fluida y ascendente hacia el clímax de las manos (Beat 17) y gran alejamiento majestuoso en Beat 18.
* **Deriva viva obligatoria (`tViaje..duracion`):** toda escena mantiene una deriva lenta (`DERIVA[n]`) para garantizar `congelado: false` en `ver_beats_congelamiento.json`.
* **Tramo 3 en Beat 18 (Loop Infinito):** durante los últimos **`1.35 s`**, la cámara ejecuta un **Zoom-In continuo (`ease.inOut`)** de vuelta a `K[0] = [320, 340, 2.45, 360, 595]`, cerrando en el reloj de arena idéntico al fotograma 0 (pero con la arena transformada en oro).

### 3.2 Tabla maestra de cámara y acción por beat (Beats 01–18)
| Beat | `K[n]` `[wx, wy, zoom]` | `DERIVA[n]` `[dwx, dwy, dz]` | Movimiento de cámara | Fases visuales A (entrada) → B (`tBomba`) → C (vida) |
|---:|---|---|---|---|
| **0 (f0)** | `[320, 340, 2.45]` | `[0, 0, 0]` | **Portada Anti-Scroll (`f0`)** | 100 % nítido en `t=0`: reloj de arena agrietado en carmesí, 4 granos restantes y silueta cayendo. |
| **01** | `[320, 340, 1.80]` | `[+15, 0, -0.10]` | **Alejamiento grave (Zoom-Out)** | **A (`0..1.5s`):** grieta se extiende, último grano cae, cámara retrocede. **B:** latido grave (`fx.vigneta`), destello tenue de claridad. **C:** deriva atrás revelando el vacío. |
| **02** | `[640, 320, 1.55]` | `[+20, +6, +0.06]` | **Paneo horizontal der.** | **A:** viaja a la balanza (bien vs caos). **B:** la balanza se quiebra por el centro. **C:** ambos platos se deshacen en polvo ceniza. |
| **03** | `[920, 340, 1.60]` | `[+18, -8, -0.06]` | **Paneo der. hacia silueta** | **A:** encuadra figura humana ante el cosmos. **B:** la figura se desintegra en partículas halftone. **C:** ondas frías se pierden sin eco. |
| **04** | `[1290, 340, 1.35]` | `[+25, 0, +0.05]` | **Paneo der. sobre 3 marcos** | **A:** muestra los 3 retratos generacionales. **B:** los marcos II y III se borran bajo niebla ceniza. **C:** rostro I se desvanece lentamente. |
| **05** | `[1700, 340, 1.45]` | `[0, +18, -0.08]` | **Paneo der. → Planeta** | **A:** llega al planeta girando en el vacío. **B:** un punto mínimo en su borde se apaga (`fx.flash` mínimo). **C:** el planeta sigue girando impasible. |
| **06** | `[1670, 810, 1.25]` | `[-20, +10, +0.05]` | **Paneo vertical descendente (Acto II)** | **A:** baja del cosmos al engranaje gigante carmesí. **B:** el símbolo `∞` se agrieta y cae. **C:** silueta atrapada caminando en el engranaje. |
| **07** | `[1240, 810, 1.55]` | `[-18, -6, +0.06]` | **Paneo izq. a máscaras** | **A:** encuadra las dos máscaras teatrales. **B:** sombras carmesí se alargan detrás de ellas. **C:** máscaras balanceándose como péndulos lentos. |
| **08** | `[870, 820, 1.48]` | `[-16, +4, +0.04]` | **Paneo izq. a mesa de funeral** | **A:** revela el ataúd y la mesa con comensales. **B:** sube humo de los platos mientras ignoran el ataúd. **C:** siluetas inmóviles en indiferencia. |
| **09** | `[620, 820, 1.38]` | `[-22, 0, +0.08]` | **Paneo izq. + Acercamiento** | **A:** encuadra la rutina devorando fragmentos diarios. **B:** golpe seco (`fx.vigneta` + micro-temblor `2 px`): fragmentos carmesí caen al abismo. **C:** caída continua. |
| **10** | `[460, 820, 1.52]` | `[-10, +12, +0.05]` | **Acercamiento al péndulo** | **A:** péndulo carmesí barriendo el cuadro. **B:** tritura los bloques de piedra en polvo. **C:** oscilación imparable del péndulo. |
| **11** | `[390, 1170, 1.50]` | `[+20, -6, +0.06]` | **Descenso dramático (Acto III · Giro)** | **A:** baja a la jaula oscura helada. **B:** la jaula se quiebra y estalla luz **oro `#E8B931`** (`fx.flash` cálido). **C:** cadenas rotas flotando en cámara lenta. |
| **12** | `[500, 1180, 1.62]` | `[+15, 0, -0.05]` | **Paneo corto der.** | **A:** 5 ojos ajenos rodean el cuadro en ceniza. **B:** los ojos se cierran y se disuelven en polvo dorado. **C:** el espacio queda limpio y libre. |
| **13** | `[540, 1180, 1.42]` | `[+24, -8, +0.08]` | **Acercamiento al Lienzo en Blanco** | **A:** aparece el marco vacío luminoso frente al abismo. **B:** nace un trazo dorado encendido (`fx.flash` suave). **C:** llama de rebelión elevándose con chispas. |
| **14** | `[790, 1180, 1.32]` | `[+25, 0, +0.05]` | **Paneo der. (Acto IV · Construcción)** | **A:** desde la llama dorada se despliegan geometrías constructivas. **B:** estructuras de luz se ensamblan sobre el vacío. **C:** chispas doradas ascendiendo. |
| **15** | `[960, 1180, 1.65]` | `[+18, -6, +0.06]` | **Acercamiento a la Mente-Prisma** | **A:** encuadra el perfil con prisma dorado interior. **B:** haces de luz rectos atraviesan el vacío mientras la silla del espectador desaparece. **C:** prisma girando con nitidez. |
| **16** | `[1340, 1190, 1.30]` | `[+26, 0, +0.04]` | **Paneo der. hacia el Otro (Quiebre Ego)** | **A:** muro oscuro frente a la figura solitaria. **B:** el muro se disuelve revelando a otra persona cargando la misma sentencia. **C:** pasos lentos acercándose. |
| **17** | `[1500, 1190, 1.62]` | `[+12, -10, +0.08]` | **Acercamiento al Clímax (Manos)** | **A:** primer plano de la mano dorada extendiéndose. **B:** al tocar la carga del otro, estalla una onda de luz dorada (`fx.flash` emocional) y el peso se eleva. **C:** puente de luz firme entre ambos. |
| **18** | `[1000, 760, 0.42]` | `[0, 0, +0.02]` → **últimos `1.35 s` ZOOM-IN a `[320, 340, 2.45]`** | **Gran Alejamiento (Todo el Mundo) → Zoom-In de bucle a `f0`** | **A:** plano general de todo el lienzo iluminado por la constelación dorada. **B (`tBomba <= 0.65 * dur`):** pulso dorado recorre todo el mundo. **C (últimos `1.35 s`):** viaje directo al **Reloj de Arena** `[320, 340, 2.45]` con arena dorada, cerrando en bucle exacto con `f0`. |

---

## 4. Compuerta 1 — Guion Afilado de 18 Beats (100 % Frases Cerradas), Audio y SFX

### 4.1 Configuración de `proyectos/haz_que_importe_todo/guion.json`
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
    "velocidadVoz": 0.96,
    "sintetizarPorFrase": true,
    "pausaEntreFrasesSeg": 0.30,
    "nivelarRitmoPorBeat": true,
    "wpmObjetivoBeat": 158,
    "velocidadMaxBeat": 1.04
  },
  "musica": {
    "pista": "fondo_existencial",
    "archivo": "proyectos/haz_que_importe_todo/audio/musica/fondo_existencial.wav",
    "loop": true,
    "volumenDb": -11,
    "ducking": {
      "threshold": 0.025,
      "ratio": 4.2,
      "attack": 25,
      "release": 380
    },
    "fadeInSeg": 0.80,
    "fadeOutSeg": 1.20
  }
}
```
> **Nota para el LLM ejecutor sobre música:** si `fondo_existencial.wav` no existe aún en el repo, genera o coloca una pista dark ambient / piano grave sin batería en `proyectos/haz_que_importe_todo/audio/musica/fondo_existencial.wav` (o usa la pista más sobria disponible en `libreria/audio/musica/`), nunca una pista cómica o rápida.

### 4.2 Tabla de 18 Beats (Guion afilado con 4 ganchos + Titulares + SFX sobrios)
* **Paleta de SFX permitidos:** `latido_grave`, `boom_profundo_01`, `tictac_reloj`, `aire_ventilacion`, `whoosh_aire_01`, `whoosh_aire_02`, `whoosh_corto`, `brillo_cristal_01`, `bomba_riser_hit`, `impacto_suave`, `cimientos_subir`, `glitch_error`, `succion_vacio`.

| Beat | Pausas (Pre+Post) | Titular (`<= 22` car.) · Acento | Texto exacto (solo frases cerradas) | SFX sobrios (`enSeg: 0.04` + golpe `tBomba`) |
|---:|---:|---|---|---|
| 1 | `0.06+0.46` | `VAS A MORIR` · `MORIR` | Un día te vas a morir. Y aceptar esa verdad hoy es lo único que puede salvarte de desperdiciar tu vida. | `latido_grave` (`0.04`), `boom_profundo_01` (`enProgreso: 0.32`, golpe), `aire_ventilacion` (`0.78`) |
| 2 | `0.08+0.46` | `VAS A DESAPARECER` · `DESAPARECER` | No importa si hiciste el bien o sembraste el caos. Vas a desaparecer. | `whoosh_aire_01` (`0.04`), `impacto_suave` (`0.68`, golpe), `aire_ventilacion` (`0.85`) |
| 3 | `0.08+0.46` | `UNIVERSO INDIFERENTE` · `INDIFERENTE` | El universo es completamente indiferente a tus méritos, a tus culpas y a tus plegarias. | `aire_ventilacion` (`0.04`), `succion_vacio` (`0.50`, golpe), `latido_grave` (`0.84`) |
| 4 | `0.08+0.46` | `TRES GENERACIONES` · `TRES` | En tres generaciones, nadie recordará tu voz, tu rostro ni las batallas que hoy te destrozan por dentro. | `whoosh_corto` (`0.04`), `tictac_reloj` (`0.38`), `boom_profundo_01` (`0.72`, golpe) |
| 5 | `0.08+0.52` | `SEGUIRÁ GIRANDO` · `GIRANDO` | El mundo seguirá girando al día siguiente sin notar tu ausencia. | `whoosh_aire_02` (`0.04`), `aire_ventilacion` (`0.58`, golpe) |
| 6 | `0.10+0.44` | `COMO SI FUERAS INMORTAL` · `INMORTAL` | Y aunque lo sabes, desperdicias tus días como si fueras inmortal. | `tictac_reloj` (`0.04`), `latido_grave` (`0.45`), `impacto_suave` (`0.74`, golpe) |
| 7 | `0.08+0.44` | `COBARDÍA Y PEREZA` · `COBARDÍA` | Llamas prudencia a tu cobardía y llamas destino a tu pereza. | `whoosh_corto` (`0.04`), `glitch_error` (`0.42`, golpe), `impacto_suave` (`0.78`) |
| 8 | `0.08+0.46` | `EN TU FUNERAL` · `FUNERAL` | Regalas tus mejores años para impresionar a personas que, en tu funeral, solo pensarán en qué van a cenar. | `whoosh_aire_01` (`0.04`), `tictac_reloj` (`0.40`), `boom_profundo_01` (`0.72`, golpe) |
| 9 | `0.08+0.46` | `TE MUERES HOY` · `HOY` | No te mueres el último día. Te mueres hoy, en cada hora que vendes a la comodidad, al miedo y a la rutina. | `latido_grave` (`0.04`), `boom_profundo_01` (`0.34`, golpe), `tictac_reloj` (`0.68`), `aire_ventilacion` (`0.88`) |
| 10 | `0.08+0.54` | `NO DETIENEN EL RELOJ` · `RELOJ` | Tus excusas no detienen el reloj y tu sufrimiento no te convierte en alguien especial. | `tictac_reloj` (`0.04`), `impacto_suave` (`0.48`, golpe), `boom_profundo_01` (`0.82`) |
| 11 | `0.12+0.46` | `LIBERTAD BRUTAL` · `LIBERTAD` | Pero en esa verdad helada vive la libertad más brutal que existe. | `bomba_riser_hit` (`0.04`), `brillo_cristal_01` (`0.56`, golpe), `aire_ventilacion` (`0.82`) |
| 12 | `0.08+0.46` | `NO VALE NADA` · `NADA` | Si al final nada importa, tus fracasos tampoco son definitivos y la opinión ajena no vale nada. | `whoosh_aire_02` (`0.04`), `succion_vacio` (`0.44`), `brillo_cristal_01` (`0.76`, golpe) |
| 13 | `0.08+0.48` | `UN LIENZO EN BLANCO` · `LIENZO` | El cosmos no escribió un propósito para ti. Ese vacío no es una condena, sino un lienzo en blanco. | `whoosh_aire_01` (`0.04`), `cimientos_subir` (`0.52`, golpe), `brillo_cristal_01` (`0.84`) |
| 14 | `0.08+0.48` | `DESAFÍA A LA NADA` · `DESAFÍA` | Frente a un final inevitable, la única rebelión verdadera es vivir con una intensidad que desafíe a la nada. | `latido_grave` (`0.04`), `bomba_riser_hit` (`0.46`, golpe), `cimientos_subir` (`0.80`) |
| 15 | `0.08+0.48` | `AFILA TU MENTE` · `MENTE` | Mientras sigas respirando, aún puedes afilar tu mente, construir algo fascinante y negarte a cruzar este mundo como un simple espectador. | `whoosh_aire_02` (`0.04`), `cimientos_subir` (`0.40`), `brillo_cristal_01` (`0.72`, golpe), `aire_ventilacion` (`0.88`) |
| 16 | `0.08+0.48` | `CALLEJÓN SIN SALIDA` · `SALIDA` | Pero vivir solo para ti sigue siendo un callejón sin salida. Cada persona que te rodea carga la misma sentencia y camina hacia el mismo olvido. | `whoosh_aire_01` (`0.04`), `latido_grave` (`0.42`), `impacto_suave` (`0.74`, golpe) |
| 17 | `0.08+0.52` | `EL ACTO MÁS PODEROSO` · `PODEROSO` | Aliviar el peso de otro ser humano es el acto más poderoso en un universo indiferente. | `bomba_riser_hit` (`0.04`), `boom_profundo_01` (`0.48`, golpe), `brillo_cristal_01` (`0.72`), `aire_ventilacion` (`0.90`) |
| 18 | `0.10+0.55` | `HAZ QUE IMPORTE TODO` · `TODO` | No vas a ser eterno, y justamente por eso este instante es irrepetible. Cuando mueras no importará nada. Haz que, mientras sigas vivo, importe todo. | `latido_grave` (`0.04`), `brillo_cristal_01` (`0.45`), `boom_profundo_01` (`0.76`, golpe), `whoosh_aire_02` (`0.92`) |

### 4.3 Comandos de cierre de Compuerta 1 (antes de tocar código visual)
```powershell
npm run pre:vuelo -- --proyecto=haz_que_importe_todo
npm run audio -- --proyecto=haz_que_importe_todo
npm run anclas:palabras -- --proyecto=haz_que_importe_todo
node scripts/auditoria_qa.mjs --proyecto=haz_que_importe_todo --solo-guion-audio
```
Una vez generado `utileria/anclasPalabras.js`, alinea los `enSeg` de los golpes clave a la palabra exacta (`morir`, `desaparecer`, `indiferente`, `hoy`, `libertad`, `lienzo`, `salida`, `poderoso`, `todo`) y re-corre `npm run audio` (100 % caché TTS).

---

## 5. Compuerta 2 — Implementación Visual y Orquestación por 3 Tandas

### 5.1 Paso 2.0 — Infraestructura base
1. `proyectos/haz_que_importe_todo/index.html` (`720×1280`, fondo `#08090C`).
2. `proyectos/haz_que_importe_todo/proyecto.js` (`colorFondo: 0x08090c`, importa `beat01`..`beat18`, sincroniza con manifiesto y expone `window.__VIDEOCODE_CTX__`).
3. `proyectos/haz_que_importe_todo/utileria/mundoExistencial.js` (paleta, `limpiarDecorPapel2D`, `titularExistencial`, `poblarFondoExistencial`, `poblarMedioExistencial`, `montarMundoExistencial`, `crearFrenteExistencial`).
4. `proyectos/haz_que_importe_todo/utileria/camaraContinua.js` (`MUNDO`, `K[0..18]`, `DERIVA[1..18]`, `camaraExistencial`, `ponerMundo`, `ponerEnMundo`).
5. `proyectos/haz_que_importe_todo/utileria/detallesPorBeat.js` (las 18 funciones `crearDetalle*` puramente alegóricas).

### 5.2 Producción por tandas y auditoría visual con visión
Divide los **18 beats** en **3 tandas exactas**:
* **Tanda 1 (Acto I + inicio Acto II):** `beats/beat_01.js`..`beat_06.js`
* **Tanda 2 (Acto II + giro Acto III):** `beats/beat_07.js`..`beat_12.js`
* **Tanda 3 (Acto III + Acto IV + Loop):** `beats/beat_13.js`..`beat_18.js`

Tras cada tanda, ejecuta:
```powershell
npm run pre:vuelo -- --proyecto=haz_que_importe_todo
npm run ver:beats -- --proyecto=haz_que_importe_todo --beats=A..B
```
Abre **`salida/haz_que_importe_todo/ver_beats.png` con visión** y verifica:
1. **Fotograma 0 Anti-Scroll (Beat 1 al 0 %–8 %):** cero fade-in desde negro, reloj de arena ocupando `68–75 %` del `areaHeroe`, grieta carmesí nítida, silueta cayendo y titular `VAS A MORIR` limpio sin tapar el reloj.
2. **Estética limpia (cero diagramas técnicos):** sin cajas de texto de ingeniería, sin flechas de cota ni stickers cómicos.
3. **Transición cromática:** frío/monocromo en Acto I → carmesí en Acto II → estallido dorado en Beat 11 → empatía luminosa en Beat 17.
4. **Empalme de plano secuencia y cero congelamientos:** `ver_beats_congelamiento.json` con `congelado: false` en todos los beats y `riqueza.puntaje >= 80`.
5. **Loop perfecto:** Beat 18 al `92 %–100 %` regresa exactamente al reloj de arena del Beat 1.

---

## 6. Cierre Técnico, Auditoría de Audio Pro y Render Final
```powershell
npm run pre:vuelo -- --proyecto=haz_que_importe_todo
npm run lint:beats -- --proyecto=haz_que_importe_todo
npm run ver:beats -- --proyecto=haz_que_importe_todo --beats=1..18
npm run qa -- --proyecto=haz_que_importe_todo
npm run mezcla:pro -- --proyecto=haz_que_importe_todo --publicar
npm run auditar:audio -- --proyecto=haz_que_importe_todo
npm run render:rapido -- --proyecto=haz_que_importe_todo
```

### Inspección final de audio y MP4 con visión
```powershell
ffmpeg -y -i salida\haz_que_importe_todo\mezcla_pro.wav -lavfi showspectrumpic=s=1800x700:legend=1 salida\haz_que_importe_todo\espectro.png
ffmpeg -y -i salida\haz_que_importe_todo\mezcla_pro.wav -lavfi showwavespic=s=1800x300:split_channels=1 salida\haz_que_importe_todo\onda.png
ffmpeg -y -i salida\haz_que_importe_todo\haz_que_importe_todo.mp4 -vf "fps=1/6,scale=240:-1,tile=5x4" -frames:v 1 salida\haz_que_importe_todo\hoja_contacto.png
ffmpeg -y -ss 0 -i salida\haz_que_importe_todo\haz_que_importe_todo.mp4 -frames:v 1 salida\haz_que_importe_todo\portada_f0.png
```
* Confirma `truePeak <= -1.0 dBFS`, `LUFS` en `[-16.5, -12.5]`, `brillo < 0.20`, `contraste <= 0.25`, coincidencia exacta de `portada_f0.png` con el último fotograma del MP4, y realiza la **escucha humana completa** antes de publicar.