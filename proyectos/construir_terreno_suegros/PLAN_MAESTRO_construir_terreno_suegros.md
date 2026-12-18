# PLAN MAESTRO VIRAL — `construir_terreno_suegros`
> **«Lo que pasa el día que construyes en el terreno de tus suegros (o de tus padres)»**
>
> **Motor:** VIDEOCODE · Papel 2D Cinético de Estudio (`@libreria/papel2d/index.js`)
> **Formato:** `720×1280` (render maestro `1080×1920` @ 30 fps) · Vertical `9:16` · Duración objetivo: **2:18 – 2:26 (138–146 s · 22 beats)**
> **Idioma y audiencia:** Español neutro panhispánico · Optimizado para **EE. UU. hispano (migrantes que envían remesas) + México** (~60 % de la audiencia comprobada de la cuenta) y extensible a toda Latinoamérica.
> **Aviso editorial obligatorio:** Contenido informativo y educativo; no constituye asesoría legal ni notarial.

<!-- AUTO:ESTADO_PLAN:INICIO -->
## Estado vivo automático *(0 tokens · actualizado: 4/12/2026, 23:55:23)*
> **No edites este bloque a mano.** Refresca con `node scripts/estado_plan.mjs --proyecto=construir_terreno_suegros` · Marca tandas revisadas con visión con `--visto=1-6`, `--visto=7-12`, `--visto=13-17`, `--visto=mp4`.

**Progreso:** **8/8 pasos listos** · **Gasto:** 828,888 tokens (estimados) · 52% más vs. `cuenta_congelada` (545,827)

### ✅ PROYECTO COMPLETO — Listo para publicar en Facebook Reels *(pendiente escucha humana final de `mezcla_pro.wav`)* .

| Hecho | ID | Paso | Evidencia real en disco |
|---|---|---|---|
| [x] | C1.1 | Guion y manifiesto (`proyecto.json` + `guion.json`) | 17 beats · música: fondo_ladrillo_v1 |
| [x] | C1.2 | Voz TTS + alineación (`audio` + `anclas:palabras`) | audio OK · anclas OK |
| [x] | C1.3 | Compuerta 1 QA (`--solo-guion-audio`) | puertas 6/6 · Stupy Doo 36/100 (VERDE) |
| [x] | C2.0 | Base visual + esqueletos (`--modo=papel2d`) + utilería SVG | index:OK · proyecto.js:OK · utilería:4 · beats:17/17 |
| [x] | C2.1 | Tanda visual beats 1..6 + visión | revisado con visión (hash ea603dcc0789) |
| [x] | C2.2 | Tanda visual beats 7..12 + visión | revisado con visión (hash 0bff98dba76a) |
| [x] | C2.3 | Tanda visual beats 13..17 + visión | revisado con visión (hash 88f822331e65) |
| [x] | C2.5 | QA completo + mezcla pro (`−14 LUFS`) + render MP4 | qa:puertas 8/11 (36/100) · mezcla_pro:OK · mp4:OK y verificado |
<!-- AUTO:ESTADO_PLAN:FIN -->

---

## 0. Por qué este tema es una bomba viral (y qué heredamos de los ganadores)

1. **El conflicto patrimonial #1 en familias hispanas:** millones de parejas jóvenes y migrantes en EE. UU. envían dinero durante años para levantar un segundo piso o una casa en el terreno de sus suegros o padres creyendo que *"si yo pagué los ladrillos, la casa es mía"*.
2. **Choque legal real y verificable (principio de accesión):** en el Código Civil Federal de México, códigos civiles de Latinoamérica y la regla de *fixtures / title* en EE. UU., **lo que se construye de forma fija sobre un terreno pertenece legalmente al dueño del terreno**, salvo documento notarial previo. Cero cifras inventadas, cero marcas reales.
3. **Máxima densidad de señales de Meta (sin cebos penalizados):**
   - **Comentarios:** desata 2 bandos inmediatos (*"¿Construirías ahí o prefieres rentar?"*) y cientos de historias personales reales (los espectadores leen comentarios mientras el video corre en bucle detrás).
   - **Compartidos por WhatsApp / Messenger:** casi todos conocen a una pareja, hermano o amigo a punto de empezar una obra en casa de sus papás o suegros.
   - **Guardados:** entrega los **3 papeles legales concretos** antes de construir + qué hacer si ya construiste.
   - **Alto CPM:** bienes raíces, escrituras, notarías, remesas y finanzas familiares.
4. **Huella 100 % original frente a `cuenta_congelada` y `buffett_como_respirar_v2`:** concepto visual propio (**«Los ladrillos sin nombre»**: plano arquitectónico azul `#102033` + ladrillo terracota + escritura notarial), música nueva (`fondo_ladrillo_v1.wav` en Re menor, 120 BPM) y guion nuevo.

---

## 1. Estrategia especializada de viralidad (Ganchos, Retención, Comentarios y Compartidas)

### 1.1 Ingeniería del Gancho (0.0 s – 4.8 s) — Meta: retención a 3 s ≥ 65 %
- **Frame 0 = Portada sin fundido (`X6_INICIAL`):** Fondo azul plano arquitectónico oscuro `#102033` con cuadrícula blanca sutil. Al centro, una casita de ladrillo terracota recién levantada sobre un terreno crema; una **escritura notarial dorada** se despega desde la base con el sello rojo `PROPIEDAD DEL TERRENO`. Titular gigante arriba: **`TERRENO DE TUS SUEGROS`** (`SUEGROS` en amarillo `#FFD23F`).
- **Frase 1 (choque + inversión de creencia, sin saludos):** *"El día que construyes en el terreno de tus suegros, aunque tú pagues cada ladrillo, la ley dice que esa casa no es tuya."*
- **Ganchos alternativos A/B (solo si vistas 3 s < 55 % a las 2 h, en pieza nueva):**
  - **Gancho B (remesas/migrantes):** *"Si mandas dinero para construir arriba de la casa de tus padres o suegros, detente: mira a nombre de quién queda cada pared."*
  - **Gancho C (pérdida directa):** *"Puedes gastar diez años de ahorros construyendo tu casa... y salir con las manos vacías si no firmaste un solo papel."*

### 1.2 Arquitectura de Retención (> 2 min · 1 bucle abierto + 4 re-ganchos cada ~22 s)

| Minuto | Beat | Mecanismo de retención | Línea exacta |
|---|---|---|---|
| `0:00` | B01 | **Gancho de choque** | *"Aunque tú pagues cada ladrillo, la ley dice que esa casa no es tuya."* |
| `0:12` | B03 | **Bucle abierto maestro** | *"Antes de poner el primer bloque hay tres papeles que protegen tu esfuerzo, y el tercero casi nadie sabe que existe."* (Papel #3 cerrado con candado y `???` hasta B18). |
| `0:24` | B04→B05 | **Re-gancho 1 (mito roto)** | *"Muchos responden: tengo todos los recibos del cemento. Mala noticia: una factura no te hace dueño."* |
| `0:50` | B08→B09 | **Re-gancho 2 (escalada inesperada)** | *"Ni siquiera hace falta pelearse con tus suegros para perderlo todo. Basta con que ellos falten."* |
| `1:14` | B12 | **Espejo emocional (compartidos)** | Silencio táctico `0.30 s` + 3 siluetas con casco: *"¿Conoces a alguien construyendo en terreno prestado?"* |
| `1:21` | B13→B14 | **Re-gancho 3 (geográfico MX/EE. UU./Latam)** | *"Ahora mira cómo funciona esto en tu país..."* |
| `1:45` | B17→B18 | **Pago del bucle abierto** | Se destraba el **Papel #3**: `DERECHO DE SUPERFICIE / USUFRUCTO NOTARIAL`. |
| `1:58` | B19 | **Re-gancho 4 (alivio si ya pasó)** | *"¿Y si ya construiste hace años sin papeles?"* |

### 1.3 Matriz «Una Señal, Un Disparador» (cero cebos penalizados por Meta)

| Señal de Meta | Disparador psicológico | Implementación exacta en el video |
|---|---|---|
| **COMPARTIDOS / DM** | «Pienso en alguien concreto» | **Beat 12 (Espejo familiar):** 3 siluetas en papel con casco (`PAREJA`, `HERMANO`, `AMIGO`) con `?`; la central se ilumina en amarillo `#FFD23F` con cartel `¿QUIÉN CONSTRUYE EN TERRENO PRESTADO?` + silencio musical `0.30 s`. |
| **COMENTARIOS** | 2 bandos polarizados + historias reales | **Beat 22:** *"¿Tú construirías en el terreno de tus suegros o prefieres rentar?"* + **Primer comentario fijado del autor:** *"¿Conoces a alguien que construyó en terreno de sus suegros o padres y terminó en pleito? Cuenta qué pasó (sin nombres)."* |
| **GUARDADOS** | Checklist legal accionable | **Tarjeta final guardable (Beat 22, visible ≥ 2.5 s):** Los **3 papeles antes de construir** (1. Subdivisión / Prop. horizontal · 2. Donación / Compraventa · 3. Derecho de superficie) en bloques grandes y legibles. |
| **REPETICIONES / LOOP** | Empalme Beat 22 → Frame 0 | En los últimos 6 frames, la casita de ladrillo vuelve al fondo azul plano `#102033` en la posición exacta de Frame 0 + `tictac_reloj` que enlaza con `latido_grave` de `0.02 s`. |

---

## 2. Guion maestro completo (22 beats · 476 palabras · ~198 WPM · ~2:22)

> **Regla crítica verificada:** cada palabra en la columna **Bomba** aparece **textualmente** dentro de la locución de su beat, para que `utileria/definir_bombas.mjs` ancle `tBomba` al milisegundo real con `faster_whisper`.
> **Calibración QA (Fórmula Stupy Doo ≥ 90/100):** `pausaPreSeg: 0.05`, `pausaPostSeg: 0.22` (y `0.34` solo en el silencio táctico de B12 y B21). Conectores de giro explícitos en 12/22 beats (55 %).

| # | Acto | Dur. est. | Pal. | Titular (`TITULO`) | Acento titular | Bomba literal (`BOMBAS`) | Dirección de voz / énfasis | Locución exacta (`guion.json`) |
|---|---|---:|---:|---|---|---|---|---|
| **01** | Gancho | 5.4 s | 21 | `TERRENO DE TUS SUEGROS` | `SUEGROS` | `TUYA` | Firme, directo; golpe seco en *no es TUYA* | *"El día que construyes en el terreno de tus suegros, aunque tú pagues cada ladrillo, la ley dice que esa casa no es tuya."* |
| **02** | Gancho | 5.8 s | 21 | `LO QUE DICE LA LEY` | `LEY` | `TERRENO` | Contraste cálido → frío en *PERO* | *"Te dicen con cariño: construye aquí arriba, esto es tuyo. Pero en el registro público, todo lo pegado al suelo es del dueño del terreno."* |
| **03** | Gancho *(Bucle)* | 6.0 s | 21 | `TRES PAPELES CLAVE` | `TRES` | `TERCERO` | Voz baja e intrigante en *y el TERCERO...* | *"Antes de poner el primer bloque hay tres papeles que protegen tu esfuerzo, y el tercero casi nadie sabe que existe."* |
| **04** | Gancho | 5.8 s | 20 | `GUARDO LAS FACTURAS` | `FACTURAS` | `DUEÑO` | Seco en *Mala noticia* | *"Muchos responden tranquilos: yo tengo todos los recibos del cemento y los albañiles. Mala noticia: una factura no te hace dueño."* |
| **05** | La Trampa | 6.4 s | 22 | `REGLA DE ACCESIÓN` | `ACCESIÓN` | `ACCESIÓN` | Didáctico y claro en *ACCESIÓN* | *"Existe una regla muy antigua llamada accesión. Significa que cualquier pared, techo o piso que levantes se vuelve parte automática del terreno original."* |
| **06** | La Trampa | 6.0 s | 21 | `RECIBOS NO BASTAN` | `BASTAN` | `JUICIO` | Énfasis en *JUICIO largo, caro* | *"Si algún día hay un conflicto, tus recibos solo sirven para pelear una compensación en un juicio largo, caro y sin garantía."* |
| **07** | La Trampa | 6.2 s | 22 | `SI SE SEPARAN` | `SEPARAN` | `AFUERA` | Golpe grave en *AFUERA* | *"El primer golpe llega si la pareja se separa. Sin escritura a tu nombre, puedes quedarte afuera de la casa que pagaste durante años."* |
| **08** | La Trampa | 6.2 s | 22 | `NO HACE FALTA PELEAR` | `PELEAR` | `FALTEN` | Pausa breve antes de *Basta con que ellos FALTEN* | *"Y aquí está lo más duro: ni siquiera hace falta pelearse con tus suegros para perderlo todo. Basta con que ellos falten."* |
| **09** | Daño Oculto | 6.4 s | 22 | `ENTRA A LA HERENCIA` | `HERENCIA` | `HERENCIA` | Tensión creciente hacia *todos los hermanos* | *"Cuando el dueño del terreno fallece, toda la propiedad entra a la herencia. Eso incluye tu segundo piso, y se reparte entre todos los hermanos."* |
| **10** | Daño Oculto | 6.2 s | 21 | `CUÑADOS CON DERECHO` | `DERECHO` | `PARTE` | Irónico y nítido en *su PARTE* | *"De pronto un cuñado que nunca puso un ladrillo tiene derecho legal a exigir su parte o pedir que la casa completa se venda."* |
| **11** | Daño Oculto | 6.2 s | 21 | `DEUDAS DEL DUEÑO` | `DEUDAS` | `EMBARGO` | Serio y rápido en *EMBARGO judicial* | *"Peor aún: si el dueño del terreno tiene una deuda grande o un embargo judicial, el acreedor puede ir tras toda la propiedad construida."* |
| **12** | Daño Oculto *(Espejo)* | 6.8 s | 22 | `TERRENO PRESTADO` | `PRESTADO` | `PRESTADO` | **Silencio 0.30 s** tras *Dime algo...*, tono cercano | *"Por no incomodar a la familia al principio, miles pierden los ahorros de su vida. Dime algo... ¿conoces a alguien construyendo en terreno prestado?"* |
| **13** | Por País | 5.6 s | 19 | `EN TU PAÍS` | `PAÍS` | `REGLA` | Giro de energía, ágil | *"Ahora mira cómo funciona esto en tu país, porque la palabra cambia, pero la regla del suelo es casi idéntica."* |
| **14** | Por País *(MX)* | 6.8 s | 23 | `MÉXICO: ANTE NOTARIO` | `MÉXICO` | `NOTARIO` | Claro en *escritura pública* y *NOTARIO* | *"En México, sin escritura pública ante notario o régimen en condominio, el segundo piso sigue siendo legalmente del dueño del predio en el registro."* |
| **15** | Por País *(EE. UU.)* | 6.8 s | 24 | `EE. UU.: TITLE Y DEED` | `DEED` | `DEED` | Pronunciación limpia de *deed* | *"En Estados Unidos manda el deed o título de propiedad. Si mandas remesas a tu país para construir, sin poder o escritura a tu nombre quedas desprotegido."* |
| **16** | Por País *(Latam)* | 6.2 s | 21 | `LATAM: INSCRITO` | `INSCRITO` | `INSCRITO` | Firme en *INSCRITO a tu nombre* | *"En Colombia, Perú, Ecuador y el resto de Latinoamérica aplica la misma regla: solo eres dueño de lo que figura inscrito a tu nombre."* |
| **17** | Solución | 6.4 s | 22 | `PAPEL 1 Y PAPEL 2` | `PAPEL` | `DONACIÓN` | Positivo y resolutivo | *"¿Cómo te proteges antes de empezar? Papel uno: subdividir el lote o crear propiedad horizontal. Papel dos: donación o compraventa ante notario."* |
| **18** | Solución *(Pago #3)* | 6.8 s | 24 | `EL PAPEL 3 SECRETO` | `SUPERFICIE` | `SUPERFICIE` | Clímax luminoso en *derecho de SUPERFICIE* | *"Y aquí está el papel tres que casi nadie conoce: el derecho de superficie o usufructo notarial, donde el terreno sigue siendo suyo pero la construcción es tuya."* |
| **19** | Solución | 6.4 s | 22 | `¿Y SI YA CONSTRUISTE?` | `CONSTRUISTE` | `REGULARIZAR` | Empático, práctico | *"¿Y si ya construiste hace años sin papeles? No esperes a un problema: habla hoy con calma, reúne comprobantes y consulta a un notario para regularizar."* |
| **20** | Solución | 6.2 s | 21 | `CUENTAS CLARAS` | `CLARAS` | `PAZ` | Cálido, conciliador | *"Poner todo por escrito no es desconfiar de tus suegros ni de tus padres. Al contrario: es proteger la paz de toda la familia."* |
| **21** | Cierre Práctico | 6.6 s | 23 | `ANTES DEL PRIMER BLOQUE` | `FIRMA` | `FIRMA` | Contundente + **silencio 0.35 s** al final | *"Grábate esta regla de oro: nunca pongas un solo ladrillo donde no puedas poner tu firma en una escritura o en un acuerdo notarial."* |
| **22** | Cierre + Loop | 9.5 s | 31 | `PROTEGE TU ESFUERZO` | `PLEITO` | `PLEITO` | Calmo y directo en la pregunta final | *"Una conversación incómoda hoy evita un pleito de diez años mañana. Guarda estos tres papeles. Y dime: ¿tú construirías en el terreno de tus suegros o prefieres rentar?"* |

---

## 3. Dirección de Arte, Paleta, Transiciones y Zonas Seguras

### 3.1 Paleta oficial `C` (`utileria/ladrillos.js`)
| Token | HEX | Uso |
|---|---|---|
| `planoOscuro` | `#102033` | Fondo B01 (portada), B12 (espejo) y B22 (cierre-loop) |
| `cremaPlano` | `#F5EFE4` | Fondo Acto 1 (B02–B04) y B21 |
| `arenaTrampa` | `#FBE7DE` | Fondo B05–B06 |
| `salmonAlerta` | `#F7CFC5` | Fondo B07–B08 |
| `grisCemento` | `#E4E8EE` | Fondo Acto 3 (B09–B11) |
| `celesteMapa` | `#DDF0FB` | Fondo Acto 4 Por País (B13–B16) |
| `mentaSolucion` | `#D6F5E3` | Fondo B17–B18 |
| `cremaDorado` | `#FFF3D1` | Fondo B19–B20 |
| `terracota` | `#D95338` | Ladrillos, paredes, techo |
| `rojo` | `#E5372B` | Peligro, X de tachón, embargo, cuñado |
| `amarillo` | `#FFD23F` | Acento portada, foco espejo, palabra activa karaoke |
| `verde` | `#12B45C` | Solución, 3 papeles, checks SVG |
| `azulLey` | `#1D4E89` | Ley, notaría, registro público |
| `dorado` | `#E0A43B` | Escritura notarial, sello Papel #3 |
| `tinta` | `#14161A` | Contornos (`3.5–4.5px`), sombras duras (`4px 6px 0`), texto |
| `blanco` | `#FFFFFF` | Subtítulos, cuadrícula de plano, hojas |

### 3.2 Tabla única de `TRANSICIONES` (frontera `n → n+1`, `X5` prohibida, sin repetir tipo)
```js
export const TRANSICIONES = {
  1: { tipo: 'X1', color: C.terracota, dir: 'der' },
  2: { tipo: 'X2', color: C.blanco },
  3: { tipo: 'X3', color: C.amarillo },
  4: { tipo: 'X4', color: C.rojo },
  5: { tipo: 'X1', color: C.tinta, dir: 'izq' },
  6: { tipo: 'X2', color: C.rojo },
  7: { tipo: 'X3', color: C.tinta },
  8: { tipo: 'X4', color: C.blanco },
  9: { tipo: 'X1', color: C.azulLey, dir: 'der' },
  10: { tipo: 'X2', color: C.rojo },
  11: { tipo: 'X3', color: C.planoOscuro },
  12: { tipo: 'X1', color: C.celesteMapa, dir: 'izq' },
  13: { tipo: 'X2', color: C.blanco },
  14: { tipo: 'X3', color: C.azulLey },
  15: { tipo: 'X4', color: C.verde },
  16: { tipo: 'X1', color: C.mentaSolucion, dir: 'der' },
  17: { tipo: 'X2', color: C.dorado },
  18: { tipo: 'X3', color: C.verde },
  19: { tipo: 'X1', color: C.cremaDorado, dir: 'izq' },
  20: { tipo: 'X4', color: C.blanco },
  21: { tipo: 'X2', color: C.planoOscuro },
};
// Beat 1 entra con { tipo: 'X6_INICIAL', foco: [360, 540] } (Frame 0 descubierto).
```

### 3.3 Zonas seguras estrictas (720×1280 — Facebook Reels)
- **Titular:** `y: 64–236`, centrado en `x: 36–660`, asentado en `≤ 0.35 s`.
- **Palabra Bomba:** `y: 240–340` (`x: 360, y: 292`, `extrusion: true`).
- **Héroe (ilustraciones SVG):** `x: 36–660`, `y: 345–845`. **Prohibido colocar objetos debajo de `y = 855`.**
- **Subtítulos karaoke:** `y: 868–958`, `52 px`, trazo negro `8 px`, palabra activa `#FFD23F`.
- **Zona UI prohibida:** `y > 975` y `x > 664`. **Cero emojis Unicode** (solo SVG).

---

### 3.4 Reglas Duras de Dirección Gráfica Cinematográfica *(ANTI-LETREROS / ANTI-POWERPOINT)*

> **Lección crítica aprendida en `firma_de_aval`:** un video donde cada beat es un rectángulo blanco con 3 líneas de texto que entra en `0.5 s` y queda congelado los `5.5 s` restantes aburre al espectador. En este proyecto queda **STRICTAMENTE PROHIBIDO** hacer diapositivas de texto.

1. **PROHIBIDO «cajas-con-texto» como héroe:** ningún beat (ni siquiera México / EE. UU. / Latam ni la solución) puede ser una tarjeta rectangular con párrafos. Cada beat es una **escena física ilustrada en SVG** (ladrillos cayendo, grúa llevándose un techo, sierra partiendo una casa en 4 rebanadas, imán jalando paredes al suelo, remesa volando en avión/billete, llave abriendo un candado metálico). Máximo **2–4 palabras cortas** en etiquetas dentro de un objeto; el texto completo ya vive en la voz y los subtítulos karaoke.
2. **ADVERTENCIA CRÍTICA DE TIEMPO (`t` está en SEGUNDOS, NO en `0..1`):** en `render(o, t, ctx)`, `t` corre de `0` hasta `ctx.duracion` (`~5.5–9.5 s`). **NUNCA** escribas `tramo(t, 0.04, 0.28)` porque toda la escena se congelará en el primer medio segundo. Reparte SIEMPRE **3 fases reales a lo largo de TODO el beat**:
   - **Fase A (`0.0 s → tBomba - 0.25 s`):** planteamiento físico vivo (objetos construyéndose, entrando en cascada o interactuando).
   - **Fase B (`tBomba - 0.10 s → tBomba + 0.90 s`):** **transformación física dramática** (romper, cortar, levantar con grúa, tachar con brochazo animado, abrir candado) + `fxPantalla.flash()` o `fxPantalla.lineasImpacto()` + sacudida de cámara.
   - **Fase C (`tBomba + 0.90 s → dur`):** **vida continua hasta el último frame** (oscilación `Math.sin(t * 2.5)`, partículas cayendo en `capas.frente`, nubes/polvo moviéndose, reloj girando, personaje temblando o asintiendo). **Jamás 2 segundos quietos.**
3. **4 capas con parallax OBLIGATORIAS en cada beat (`fondo`, `medio`, `heroe`, `frente`):**
   - `capas.fondo`: cuadrícula de plano arquitectónico desplazándose lento, rayos radiales o textura de ladrillo sutil (nunca color liso vacío).
   - `capas.medio`: silueta de barrio/casas, terreno con capa de tierra y raíces, ondas de impacto o líneas de perspectiva.
   - `capas.heroe`: escena principal grande (**`440–580 px` de ancho × `360–440 px` de alto**, nunca mini-íconos perdidos en medio).
   - `capas.frente`: **partículas físicas deterministas** con `hash01` (polvo de ladrillo, monedas, chispas doradas, fragmentos de papel, gotas de sudor/alerta, confeti) + efectos de `crearFXPantalla`.
4. **Variedad visual garantizada (cero layouts repetidos seguidos):** nunca repetir la misma composición en dos beats consecutivos (especialmente en B14–B16 por país: cada país tiene su propia **escena icónica ilustrada**, no la misma tarjeta con otro texto).
5. **Puerta de Rechazo en `ver_beats.png`:** al abrir `ver_beats.png` con visión (5 fotogramas: `8%, 25%, 50%, 75%, 92%`), si los fotogramas `50%`, `75%` y `92%` se ven prácticamente iguales, o si el héroe parece un letrero de texto → **RECHAZAR el beat y re-animarlo antes de seguir**.

---

## 4. Biblioteca Ilustrada `utileria/ladrillos.js` (12 props SVG con sub-piezas animables)

> **PROHIBIDO leer archivos fuente de `libreria/` o `utileria/` de proyectos viejos.** Lee únicamente `reglas/API_LIBRERIA.md` (78 líneas). Usa `componerBeatPapel2D`, `secuenciaTransiciones`, `crearSincronizadorAnclas`, `aplicarEntrada2D`, `ZONA_SEGURA` y `crearFXPantalla` directamente desde `@libreria/*` sobre los esqueletos generados por `npm run esqueleto:beat -- --proyecto=construir_terreno_suegros --modo=papel2d --todos`.

Exportar en `utileria/ladrillos.js`: `C`, `FONDO_BEAT`, `BOMBAS`, `TITULO`, `TRANSICIONES`, un helper `poblarFondoObra(capas, estilo)` (genera cuadrícula animable en `fondo`, horizonte/suelo en `medio` y partículas con `hash01` en `frente`) y los siguientes **12 props SVG ilustrados con sub-partes animables** (tamaño heroico `420–580 px`, contornos negros `4px`, sombra dura):

| Componente | Ilustración física (NO caja de texto) | Sub-partes animables que expone | Uso |
|---|---|---|---|
| `crearCasaLadrillos` | Terreno con césped/tierra, planta baja gris (`SUEGROS`) y **2º piso de 8 ladrillos terracota individuales** + techo a dos aguas + ventanas con luz | `.apilarLadrillos(q)` (cae ladrillo por ladrillo con rebote), `.levantarSegundoPiso(q)` (se despega), `.teñirRojo(q)`, `.partirEnCuatro(q)` | B01, B02, B05, B07, B09, B22 |
| `crearGruaEscritura` | Brazo de grúa amarillo con cable, gancho metálico y pergamino/escritura enrollada con sello dorado | `.bajarGancho(q)`, `.jalarArriba(q)` (engancha y levanta la casa o un piso entero), `.balancear(t)` | B01, B11, B21 |
| `crearPersonajeObra` | Personaje ilustrado expresivo (cabeza, casco amarillo/sin casco, torso, **2 brazos articulados**, ojos y boca cambiantes) | `.gesto(tipo)` (`'construye'|'feliz'|'asustado'|'rechaza'|'toma'`), `.moverBrazo(t)`, `.empujar(q)` | B04, B07, B10, B12, B19, B20 |
| `crearCandadosPapel` | 3 pergaminos notariales gruesos con cintas y **candados metálicos 3D-flat** (arco que se levanta y llave dorada separada) | `.entrar(idx, q)`, `.vibrar3(t)`, `.girarLlaveYAbrir3(q)` (arco salta, brilla en oro y despliega `SUPERFICIE`) | B03, B17, B18 |
| `crearRecibosVolando` | Abanico de 5 recibos arrugados con dibujo de saco de cemento, ladrillo y paleta + **brochazo X rojo animado** | `.entrar(q)`, `.tacharTrazo(q)` (dibuja la X trazo 1 y trazo 2), `.volarFuera(q)` | B04, B06 |
| `crearImanSuelo` | Imán rojo de herradura enorme enterrado bajo el terreno con **líneas de campo magnético animadas** que jalan los ladrillos hacia abajo | `.pulsarCampo(t)`, `.absorber(q)` | B05 |
| `crearMazoYReloj` | Mazo de juez de madera que golpea un bloque + calendario de hojas volando (`AÑO 1 → 2 → 3 → 4`) + reloj de arena | `.golpearMazo(q)`, `.volarHojas(t)` | B06 |
| `crearFotoYTestamento` | Marco de foto familiar cálido con dos casas/corazones que se agrieta y cae una sombra de nubes + sobre lacrado `HERENCIA` | `.nublar(q)`, `.abrirSobre(q)` | B08 |
| `crearSierraHerencia` | Casa cortada físicamente en **4 porciones tipo pastel/rebanadas** separándose hacia 4 manos estiradas (una mano con etiqueta `0 LADRILLOS`) | `.cortar(q)`, `.separarRebanadas(q)`, `.manoRoba(q)` | B09, B10 |
| `crearCadenaEmbargo` | Cadena metálica gruesa eslabón-por-eslabón que envuelve la casa + candado rojo `EMBARGO` + billete rojo de deuda | `.envolver(q)`, `.tensar(t)`, `.sellar(q)` | B11 |
| `crearEscenaPais` | **3 escenas icónicas distintas (NO 3 tarjetas iguales):** `'mx'` = templo/columna + edificio Notaría + bandera ondeante; `'us'` = avión con billetes de remesa volando sobre el mapa hacia una casa + título `DEED`; `'latam'` = silueta mapa Latam con pines 3D-flat y libro Registro con lupa real que se mueve | `.animar(t, qGolpe)` (bandera ondea, avión/billetes vuelan en arco, lupa recorre el libro) | B13, B14, B15, B16 |
| `crearEscudoFinal` | Escudo notarial + 2 manos estrechándose + tarjeta guardable ilustrada con 3 íconos (mapa dividido, escritura, casa-sobre-terreno) + banner pregunta | `.estrecharManos(q)`, `.mostrarChecklist(idx, q)`, `.mostrarPregunta(q)` | B19, B20, B21, B22 |

---

## 5. Storyboard Cinematográfico Beat por Beat (22 beats · 3 Fases Temporales reales + 4 Capas)

> **Regla de oro:** cada beat se programa sobre su esqueleto `--modo=papel2d` usando `t` en **SEGUNDOS reales (`0 → dur`)**, poblando `fondo`, `medio`, `heroe` y `frente`, con **3 momentos visuales claros (Fase A / Fase B en `tBomba` / Fase C viva hasta `dur`)** y `crearFXPantalla` en impactos.

- **B01 — `TERRENO DE TUS SUEGROS` ★ ESTRELLA (`#102033` · Portada Frame 0):**
  - *[Fondo+Medio]* Cuadrícula azul arquitectónica deslizándose (`0.2×`) + línea de terreno con raíces y silueta de barrio oscuro.
  - *[Fase A · 0→tBomba]* Frame 0 ya muestra `crearCasaLadrillos` gigante (`500 px`) al centro + los últimos 4 ladrillos terracota cayendo con polvo en `frente`.
  - *[Fase B · tBomba=`TUYA`]* `crearGruaEscritura` baja el gancho, **engancha físicamente toda la casa** y la levanta `65 px` del suelo mientras cae una etiqueta roja `PROPIEDAD DEL TERRENO` + `fxPantalla.flash` + sacudida.
  - *[Fase C · tBomba→dur]* La casa se balancea colgada de la grúa (`Math.sin(t*3)`) mientras flotan partículas de plano y chispas. Cámara: `pullBack: true`, `zoom: [1.0, 1.08]`.
- **B02 — `LO QUE DICE LA LEY` (`#F5EFE4`):**
  - *[Fondo+Medio]* Papel plano cálido con marcas de escuadra + línea divisoria entre cielo y subsuelo.
  - *[Fase A]* Dos personajes sonrientes arriba señalando el 2º piso verde; aparecen llaves flotando entre ellos.
  - *[Fase B · `TERRENO`]* Desde el subsuelo suben **raíces rojas de tinta** que rodean el 2º piso y lo tiñen de gris `TERRENO`, cayendo el sello `REGISTRO PÚBLICO` en la base.
  - *[Fase C]* Las raíces pulsan suavemente y una lupa recorre el registro en la base hasta `dur`. Cámara: `pan: [[-20,0],[20,0]]`.
- **B03 — `TRES PAPELES CLAVE` (`#F5EFE4` · Bucle abierto):**
  - *[Fondo+Medio]* Rayos radiales tenues girando lento + mesa notarial en `medio`.
  - *[Fase A]* `crearCandadosPapel` hace caer en cascada 3 pergaminos gruesos (`0.3s`, `1.1s`, `1.9s`) con polvo al aterrizar; el 1 y 2 muestran miniatura de mapa/escritura, el 3º cae encadenado en negro con `???` rojo.
  - *[Fase B · `TERCERO`]* El candado #3 crece `1.22×`, vibra violentamente (`Math.sin(t*45)`) con aro de ondas rojas + `fxPantalla.lineasImpacto`.
  - *[Fase C]* Los candados 1 y 2 se atenúan mientras el #3 sigue latiendo y soltando chispas `?` hasta `dur`. Cámara: `punch` en `tBomba`.
- **B04 — `GUARDO LAS FACTURAS` (`#F5EFE4`):**
  - *[Fondo+Medio]* Patrón de tickets/recibos en marca de agua + mostrador de ferretería en `medio`.
  - *[Fase A]* `crearPersonajeObra` (gesto `'feliz'`) levanta orgulloso `crearRecibosVolando` (saco de cemento, pila de ladrillos, factura) que rebotan con monedas.
  - *[Fase B · `DUEÑO`]* Un **brochazo rojo gigante** dibuja una X en 2 trazos reales sobre las facturas, el personaje cambia a gesto `'asustado'` y los recibos se inclinan `-12°`.
  - *[Fase C]* Los recibos empiezan a volar fuera por el viento hacia la derecha uno tras otro hasta `dur`. Cámara: `roll: { deg: -3 }`, sacudida en `tBomba`.
- **B05 — `REGLA DE ACCESIÓN` (`#FBE7DE`):**
  - *[Fondo+Medio]* Subsuelo en corte transversal (tierra, piedras, cimientos) ocupando la mitad inferior.
  - *[Fase A]* `crearImanSuelo` enorme emerge bajo la tierra emitiendo arcos magnéticos animados; encima flotan paredes, techo y ventanas sueltas.
  - *[Fase B · `ACCESIÓN`]* El imán se enciende en rojo vivo y **succiona violentamente** todas las paredes y el techo pegándolos de golpe contra la losa `TERRENO ORIGINAL` + chispas + `fxPantalla.flash`.
  - *[Fase C]* Los arcos magnéticos siguen circulando mientras una placa `ACCESIÓN` vibra clavada al suelo. Cámara: `closeup` al imán.
- **B06 — `RECIBOS NO BASTAN` (`#FBE7DE`):**
  - *[Fondo+Medio]* Columnas de juzgado en `medio` + billetes grises flotando lento en `fondo`.
  - *[Fase A]* Escena dividida: a la izquierda una torre chiquita de facturas; a la derecha `crearMazoYReloj` gigante.
  - *[Fase B · `JUICIO`]* El mazo golpea el bloque con onda expansiva + sacudida, y un reloj/calendario dispara hojas volando (`AÑO 1 → 2 → 3 → 4`) por toda `capas.frente`.
  - *[Fase C]* Monedas salen volando del bolsillo hacia el juzgado mientras siguen cayendo hojas del calendario hasta `dur`. Cámara: `pan: [[25,0],[-20,0]]`.
- **B07 — `SI SE SEPARAN` (`#F7CFC5`):**
  - *[Fondo+Medio]* Cielo tormentoso con rayo diagonal en `medio`.
  - *[Fase A]* `crearCasaLadrillos` al centro con dos personajes (pareja) felices junto a la puerta.
  - *[Fase B · `AFUERA`]* Un rayo/grieta roja parte el fondo en dos; la puerta se cierra con candado metálico y **empuja físicamente** al personaje sin escritura hacia fuera del patio con maleta en mano + `whip`.
  - *[Fase C]* El personaje afuera mira hacia atrás con gesto `'asustado'` mientras llueven gotas diagonales en `capas.frente`.
- **B08 — `NO HACE FALTA PELEAR` (`#F7CFC5`):**
  - *[Fondo+Medio]* Papel cálido que se oscurece progresivamente + silueta de reloj de pared gigante en `fondo`.
  - *[Fase A]* `crearFotoYTestamento`: marco cálido con familia abrazada y corazones verdes flotando (cero pleitos).
  - *[Fase B · `FALTEN`]* Una nube oscura cruza la escena, las manecillas del reloj giran rápido, la foto se desatura (`fxPantalla.desaturarCanvas`) y cae un sobre negro lacrado `HERENCIA` al frente.
  - *[Fase C]* El lacre rojo del sobre se rompe lentamente dejando salir sombras de documentos hasta `dur`. Cámara: `foco` al sobre.
- **B09 — `ENTRA A LA HERENCIA` (`#E4E8EE`):**
  - *[Fondo+Medio]* Cuadrícula fría gris con líneas de corte punteadas (tijeras).
  - *[Fase A]* `crearCasaLadrillos` completa (2º piso terracota brillando) entra intacta al centro.
  - *[Fase B · `HERENCIA`]* Una **sierra/tijera gigante** cruza la casa vertical y horizontalmente, **partiéndola físicamente en 4 rebanadas separadas** (`crearSierraHerencia`) con virutas de papel volando en `frente` + sacudida.
  - *[Fase C]* Las 4 porciones flotan separándose lentamente hacia las 4 esquinas mientras gira el sello `4 HEREDEROS`. Cámara: `zoom: [1.0, 1.09]`.
- **B10 — `CUÑADOS CON DERECHO` (`#E4E8EE`):**
  - *[Fondo+Medio]* Fila de 4 pedestales de reparto en `medio`.
  - *[Fase A]* 3 personajes con casco/ladrillos vs 1 personaje relajado con brazos cruzados y gorra `0 LADRILLOS` a la derecha.
  - *[Fase B · `PARTE`]* El brazo articulado del personaje `0 LADRILLOS` **se estira hacia el centro y jala una rebanada entera de la casa** hacia él, al tiempo que se clava un letrero físico de jardín `SE VENDE` sobre el césped.
  - *[Fase C]* El letrero `SE VENDE` oscila con el viento y el personaje levanta una moneda gigante hasta `dur`. Cámara: `pan: [[-24,0],[24,0]]`.
- **B11 — `DEUDAS DEL DUEÑO` (`#E4E8EE`):**
  - *[Fondo+Medio]* Líneas de alerta diagonales en `fondo` + edificio banco oscuro en `medio`.
  - *[Fase A]* Un pagaré rojo ardiente del suegro aparece arriba a la izquierda, conectado a `crearCasaLadrillos` abajo.
  - *[Fase B · `EMBARGO`]* `crearCadenaEmbargo` **desciende eslabón por eslabón**, envuelve toda la casa en X y cierra un candado gigante `EMBARGO` con chispas metálicas + `fxPantalla.flash` + sacudida `amp: 10`.
  - *[Fase C]* La cadena se tensa y vibra en rojo mientras una sirena de luz gira arriba hasta `dur`.
- **B12 — `TERRENO PRESTADO` ★ ESTRELLA (`#102033` · Espejo para COMPARTIDOS):**
  - *[Fondo+Medio]* Escenario teatral oscuro `#102033` con **3 conos de reflector** desde arriba (`fondo/medio`) y polvo flotando.
  - *[Fase A]* 3 `crearPersonajeObra` con casco amarillo (`PAREJA`, `HERMANO`, `AMIGO`) en sombra tenue, cada uno cargando un ladrillo y con `?` flotando arriba.
  - *[Fase B · `PRESTADO` + silencio `0.30 s`]* Los reflectores laterales se apagan y un **foco dorado `#FFD23F` se enciende de golpe sobre el personaje central**, que gira mirando directo a cámara con aro brillante + cartel `¿QUIÉN CONSTRUYE EN TERRENO PRESTADO?`.
  - *[Fase C]* El haz de luz respira suave y el personaje central parpadea/asiente con partículas doradas flotando hasta `dur`. Cámara: `zoom: [1.0, 1.07]`.
- **B13 — `EN TU PAÍS` (`#DDF0FB`):**
  - *[Fondo+Medio]* Mapa estilizado de todo el continente americano en relieve de papel (`480 px` alto) con paralelos y meridianos suaves.
  - *[Fase A]* Caen 3 pines rojos 3D-flat con rebote sobre **EE. UU.**, **México** y **Sudamérica** (`0.5s`, `1.2s`, `1.9s`).
  - *[Fase B · `REGLA`]* Un trazo azul animado conecta los 3 pines formando un circuito y despliega una casita mini sobre cada pin.
  - *[Fase C]* Ondas concéntricas pulsan alrededor de los 3 pines hasta `dur`. Cámara: `zoom: [1.02, 1.08]`.
- **B14 — `MÉXICO: ANTE NOTARIO` (`#DDF0FB` · Escena propia, NO tarjeta):**
  - *[Fondo+Medio]* Bandera estilizada de México ondeando suavemente en cinta superior + silueta de edificio clásico `NOTARÍA` en `medio`.
  - *[Fase A]* Casa de 2 pisos mexicana (fachada colorida + tinaco/azotea reconocible) al centro; el 2º piso parpadea en línea punteada sin dueño.
  - *[Fase B · `NOTARIO`]* Entra un sello de latón dorado gigante desde arriba y **estampa el escudo notarial** uniendo escritura y 2º piso + chispas doradas.
  - *[Fase C]* El sello brilla y la cinta tricolor sigue ondeando suave hasta `dur`. Cámara: `pan: [[-18,0],[18,0]]`.
- **B15 — `EE. UU.: TITLE Y DEED` (`#DDF0FB` · Escena propia, NO tarjeta):**
  - *[Fondo+Medio]* Arco de ruta aérea punteada desde EE. UU. hacia Latam + silueta de rascacielos a la izquierda y casa en construcción a la derecha.
  - *[Fase A]* Un **avión de papel verde hecho con un billete de dólar** vuela siguiendo la curva llevando remesas hacia la casa en obra.
  - *[Fase B · `DEED`]* Un pergamino grande con cinta azul `TITLE / DEED` cae sobre la casa y un candado dorado se cierra sobre la firma `A TU NOMBRE`.
  - *[Fase C]* Siguen volando 2 billetes pequeños hacia la casa ya protegida por un halo dorado hasta `dur`. Cámara: `closeup` al `DEED`.
- **B16 — `LATAM: INSCRITO` (`#DDF0FB` · Escena propia, NO tarjeta):**
  - *[Fondo+Medio]* Silueta grande de Centro y Sudamérica en papel verde-azul con pines en Colombia, Perú y Ecuador.
  - *[Fase A]* Se abre físicamente un **libro gigante de Registro Público** de pasta gruesa azul con páginas pasando.
  - *[Fase B · `INSCRITO`]* Una **lupa metálica grande** se desliza sobre la página, amplía la línea `INSCRITO A TU NOMBRE` y un marcador verde la subraya en vivo.
  - *[Fase C]* La lupa hace un ligero vaivén brillante sobre el registro hasta `dur`. Cámara: `zoom: [1.0, 1.06]`.
- **B17 — `PAPEL 1 Y PAPEL 2` (`#D6F5E3`):**
  - *[Fondo+Medio]* Rayos luminosos menta + mesa arquitectónica limpia.
  - *[Fase A]* Dos escenas miniaturas físicas lado a lado: a la izquierda un **terreno verde dividido limpiamente con tijera/línea en 2 lotes independientes** (`1. SUBDIVISIÓN`); a la derecha una llave pasando de una mano a otra sobre escritura (`2. DONACIÓN`).
  - *[Fase B · `DONACIÓN`]* Dos sellos circulares verdes con check SVG explotan sobre ambos bloques con confeti discreto en `frente`.
  - *[Fase C]* Los dos lotes independientes flotan ligeramente separados y estables hasta `dur`. Cámara: `pullBack: true`.
- **B18 — `EL PAPEL 3 SECRETO` ★ ESTRELLA (`#D6F5E3` · Pago del bucle abierto):**
  - *[Fondo+Medio]* Destello radial dorado girando detrás + partículas doradas ascendentes en `frente`.
  - *[Fase A]* Regresa el **Candado #3 negro con `???`** del Beat 03 creciendo al centro (`420 px`). Entra una **llave dorada gigante** girando hacia la cerradura.
  - *[Fase B · `SUPERFICIE`]* La llave gira, el arco del candado **salta físicamente abierto**, una explosión de luz (`fxPantalla.flash` + `lineasImpacto`) transforma el candado en una casa de 2 capas separadas con escudo dorado: base azul `TERRENO: SUYO` + casa dorada flotando encima `CONSTRUCCIÓN: TUYA` (`DERECHO DE SUPERFICIE`).
  - *[Fase C]* Las dos capas flotan en armonía con halo dorado y lluvia suave de chispas hasta `dur`. Cámara: `punch` fuerte + sacudida.
- **B19 — `¿Y SI YA CONSTRUISTE?` (`#FFF3D1`):**
  - *[Fondo+Medio]* Escalera ascendente de 3 peldaños físicos en perspectiva en `medio`.
  - *[Fase A]* `crearPersonajeObra` sube escalón por escalón: Peldaño 1 (globo de diálogo cálido `HABLA`), Peldaño 2 (carpeta con recibos `COMPROBANTES`).
  - *[Fase B · `REGULARIZAR`]* El personaje llega al Peldaño 3 (edificio Notaría con bandera verde) y levanta ambos brazos celebrando mientras cae el check verde `REGULARIZAR`.
  - *[Fase C]* Chispas verdes suben alrededor del peldaño 3 y el personaje asiente hasta `dur`. Cámara: `pan: [[20,0],[-15,0]]`.
- **B20 — `CUENTAS CLARAS` (`#FFF3D1`):**
  - *[Fondo+Medio]* Sol cálido naciente detrás de una casa entera intacta.
  - *[Fase A]* Dos personajes frente a frente (suegro/padre y pareja) acercan sus manos sobre una escritura verde.
  - *[Fase B · `PAZ`]* Las manos **se estrechan al centro** y brota un escudo-corazón verde `PAZ FAMILIAR` envolviendo la casa completa.
  - *[Fase C]* El escudo pulsa cálido y las ventanas de la casa se encienden en amarillo hogareño hasta `dur`. Cámara: `zoom: [1.0, 1.05]`.
- **B21 — `ANTES DEL PRIMER BLOQUE` (`#F5EFE4`):**
  - *[Fondo+Medio]* Obra limpia con cinta de seguridad verde-dorada.
  - *[Fase A]* Un ladrillo terracota gigante baja desde arriba a punto de caer al terreno, pero **una mano con pluma estilográfica dorada lo detiene en el aire**.
  - *[Fase B · `FIRMA`]* La pluma traza una **firma animada real (`stroke-dashoffset`)** sobre la escritura en la base; al terminar el trazo, el ladrillo cae suavemente con check verde + **silencio táctico `0.35 s`** al cierre.
  - *[Fase C]* Destello dorado recorre la firma terminada hasta `dur`. Cámara: `closeup` a la firma.
- **B22 — `PROTEGE TU ESFUERZO` ★ ESTRELLA (`#102033` · Cierre Guardable + Debate + Loop):**
  - *[Fondo+Medio]* Regresa el plano azul oscuro `#102033` del Frame 0 con cuadrícula animada y partículas doradas.
  - *[Fase A · 0.0→3.0 s]* Contraste visual rápido: reloj pequeño verde `1 CHARLA HOY` vs calendario roto rojo `10 AÑOS DE PLEITO` (golpe en `tBomba` `PLEITO`).
  - *[Fase B · 3.0→6.8 s]* `crearEscudoFinal`: tarjeta guardable ilustrada (con los **3 mini-íconos SVG** de Subdivisión, Donación y Derecho de Superficie, legible ≥ 2.5 s) + aviso `Informativo, no es asesoría legal`.
  - *[Fase C · 6.8→9.5 s]* Banner amarillo `#FFD23F` con 2 íconos enfrentados (casa en obra vs llave de renta): **`¿CONSTRUIRÍAS AHÍ O PREFIERES RENTAR?`** → últimos 6 frames regresan a `crearCasaLadrillos` en el encuadre exacto de Frame 0 (loop).

---

## 6. Ingeniería de audio y tabla exacta de SFX (22 beats · ~114 SFX · ~49 SFX/min)

### 6.1 Música de fondo (reutilizar pista existente — 0 scripts nuevos)
- **Pista preferida del canal:** `fondo_adictivo_v1` (`libreria/audio/musica/fondo_adictivo_v1.wav`, ya existe en el repo; **NO crear scripts de música nuevos**).
- **Ducking en `guion.json`:** `pista: "fondo_adictivo_v1"`, `loop: true`, `volumenDb: -12`, `ducking: { threshold: 0.04, ratio: 4.5, attack: 15, release: 220 }`. Silencios tácticos de voz en B12 (`0.30 s`) y cierre de B21 (`0.35 s`).

### 6.2 Tabla exacta de SFX por beat (solo nombres verificados de `libreria/audio/sfx/`)
*(Calibrada para pasar `densidad_sfx_minuto` y `formula_curva_sfx_crescendo` en `auditoria_qa.mjs`: 4–5 SFX en Actos 1–3, crescendo a 6–7 SFX en Actos 4–5 [60–90 %] y aterrizaje limpio en Acto 6).*

| Beat | SFX exactos (`nombre @ enSeg / enProgreso`, `volumenDb`) | Cant. |
|---|---|---:|
| **01** | `latido_grave` (0.02s, -6), `pop_titulo` (0.04s, -7), `encaje_pvc` (p 0.35, -9), `bomba_riser_hit` (p 0.78, -6), `whoosh_entrada` (p 0.96, -9) | 5 |
| **02** | `pop_titulo` (0.04s, -7), `impacto_suave` (p 0.30, -8), `bomba_riser_hit` (p 0.76, -7), `sello_goma` (p 0.80, -8), `barrido_papel` (p 0.96, -9) | 5 |
| **03** | `pop_titulo` (0.04s, -7), `pagina_voltea` (p 0.22, -9), `pagina_voltea` (p 0.36, -9), `clank_metal` (p 0.65, -8), `bomba_riser_hit` (p 0.68, -6), `alerta_ping` (p 0.95, -9) | 6 |
| **04** | `pop_titulo` (0.04s, -7), `rasgado_ticket` (p 0.30, -9), `tachon_marcador` (p 0.72, -7), `bomba_riser_hit` (p 0.75, -7), `whoosh_corto` (p 0.96, -9) | 5 |
| **05** | `pop_titulo` (0.04s, -7), `encaje_pvc` (p 0.35, -9), `bomba_riser_hit` (p 0.44, -7), `succion_boveda` (p 0.68, -9), `whoosh_entrada` (p 0.96, -9) | 5 |
| **06** | `pop_titulo` (0.04s, -7), `pagina_voltea` (p 0.32, -9), `odometro_rodar` (p 0.52, -9), `bomba_riser_hit` (p 0.68, -7), `barrido_papel` (p 0.96, -9) | 5 |
| **07** | `pop_titulo` (0.04s, -7), `hielo_crujir` (p 0.34, -8), `clank_metal` (p 0.56, -8), `bomba_riser_hit` (p 0.68, -7), `whoosh_corto` (p 0.96, -9) | 5 |
| **08** | `pop_titulo` (0.04s, -7), `latido_grave` (p 0.36, -9), `tictac_reloj` (p 0.62, -10), `bomba_riser_hit` (p 0.80, -6), `succion_vacio` (p 0.95, -9) | 5 |
| **09** | `pop_titulo` (0.04s, -7), `puerta_boveda` (p 0.32, -8), `bomba_riser_hit` (p 0.52, -7), `rasgado_ticket` (p 0.74, -8), `whoosh_entrada` (p 0.96, -9) | 5 |
| **10** | `pop_titulo` (0.04s, -7), `moneda_cae` (p 0.30, -9), `bomba_riser_hit` (p 0.58, -7), `sello_goma` (p 0.76, -8), `barrido_papel` (p 0.96, -9) | 5 |
| **11** | `pop_titulo` (0.04s, -7), `alerta_ping` (p 0.30, -8), `bomba_riser_hit` (p 0.52, -6), `impacto_suave` (p 0.56, -7), `clank_metal` (p 0.78, -8), `whoosh_corto` (p 0.96, -9) | 6 |
| **12** | `pop_titulo` (0.04s, -7), `tictac_reloj` (p 0.54, -11), `alerta_ping` (p 0.74, -9), `bomba_riser_hit` (p 0.84, -7), `whoosh_entrada` (p 0.96, -9) | 5 |
| **13** | `pop_titulo` (0.04s, -7), `click_ui` (p 0.25, -10), `click_ui` (p 0.38, -10), `bomba_riser_hit` (p 0.66, -7), `solari_flip` (p 0.72, -8), `barrido_papel` (p 0.96, -9) | 6 |
| **14** | `pop_titulo` (0.04s, -7), `pagina_voltea` (p 0.28, -9), `bomba_riser_hit` (p 0.44, -7), `sello_goma` (p 0.48, -8), `tecla_maquina` (p 0.72, -10), `whoosh_corto` (p 0.96, -9) | 6 |
| **15** | `pop_titulo` (0.04s, -7), `moneda_cae` (p 0.26, -9), `bomba_riser_hit` (p 0.38, -7), `click_ui` (p 0.58, -10), `alerta_ping` (p 0.76, -9), `barrido_papel` (p 0.96, -9) | 6 |
| **16** | `pop_titulo` (0.04s, -7), `tecla_maquina` (p 0.26, -10), `solari_flip` (p 0.48, -8), `bomba_riser_hit` (p 0.74, -7), `sello_llenado` (p 0.78, -8), `whoosh_entrada` (p 0.96, -9) | 6 |
| **17** | `pop_titulo` (0.04s, -7), `click_ui` (p 0.28, -9), `sello_llenado` (p 0.45, -8), `bomba_riser_hit` (p 0.68, -6), `anillo_tintineo` (p 0.74, -8), `confeti_pop` (p 0.84, -8), `whoosh_corto` (p 0.96, -9) | 7 |
| **18** | `pop_titulo` (0.04s, -7), `llave_abrir` (p 0.38, -6), `bomba_riser_hit` (p 0.44, -5), `confeti_pop` (p 0.50, -8), `anillo_tintineo` (p 0.68, -8), `cierre_feliz` (p 0.86, -8), `barrido_papel` (p 0.96, -9) | 7 |
| **19** | `pop_titulo` (0.04s, -7), `click_ui` (p 0.28, -10), `pagina_voltea` (p 0.48, -9), `sello_llenado` (p 0.68, -8), `bomba_riser_hit` (p 0.82, -7), `cierre_feliz` (p 0.88, -9), `whoosh_entrada` (p 0.96, -9) | 7 |
| **20** | `pop_titulo` (0.04s, -7), `impacto_suave` (p 0.32, -8), `sello_goma` (p 0.54, -8), `bomba_riser_hit` (p 0.72, -7), `anillo_tintineo` (p 0.78, -8), `whoosh_corto` (p 0.96, -9) | 6 |
| **21** | `pop_titulo` (0.04s, -7), `encaje_pvc` (p 0.32, -9), `bomba_riser_hit` (p 0.66, -7), `sello_llenado` (p 0.70, -8), `barrido_papel` (p 0.95, -9) | 5 |
| **22** | `pop_titulo` (0.04s, -7), `bomba_riser_hit` (p 0.28, -7), `click_ui` (p 0.48, -9), `cierre_feliz` (p 0.64, -8), `tictac_reloj` (p 0.95, -11) | 5 |

**Total SFX:** `123 SFX` en `~142 s` = **`~51.9 SFX/min`** (zona óptima Stupy Doo: 44–56 SFX/min, con pico crescendo en 60–90 % [beats 14–19] y aterrizaje en 90–100 % [beats 21–22]).

---

## 7. Publicación en Facebook Reels (Copy, Portada y Primer Comentario)

### 7.1 Portada manual (`salida/construir_terreno_suegros/portada_frame_0.png`, 1080×1920)
- Frame 0 exacto: fondo azul plano `#102033`, casita terracota + escritura despegándose + titular `TERRENO DE TUS SUEGROS` (`SUEGROS` en `#FFD23F`). Legible a 120 px de ancho.

### 7.2 Copy principal (lista para pegar)
```text
El día que construyes en el terreno de tus suegros, aunque tú pagues cada ladrillo, la ley dice que esa casa no es tuya 🧱⚖️

Antes de poner el primer bloque, revisa estos 3 papeles (el 3º casi nadie sabe que existe) 👇

📄 1. Subdivisión o propiedad horizontal
📄 2. Donación o compraventa ante notario
📄 3. Derecho de superficie o usufructo notarial

¿Tú construirías en el terreno de tus suegros si te lo dan gratis, o prefieres rentar?

Contenido educativo e informativo, no es asesoría legal ni notarial.

#BienesRaices #FinanzasFamiliares #EducacionFinanciera
```

### 7.3 Primer comentario fijado (publicar a los 1–2 min)
> `¿Conoces a alguien que construyó en terreno de sus suegros o padres y terminó en pleito? Cuenta qué pasó (sin nombres) 👇`

---

## 8. Flujo obligatorio de 2 Compuertas (ahorro 60–70 % de tokens · medición exacta)

> **Reglas duras:** (1) Lee **solo** `reglas/API_LIBRERIA.md` + esqueletos `--modo=papel2d`; **PROHIBIDO** leer `libreria/*.js` o `utileria/` de proyectos viejos. (2) **No escribas beats ni archivos visuales hasta pasar Compuerta 1 (`--solo-guion-audio`) en verde.** (3) Programa en **tandas de 5–6 beats continuando la MISMA sesión** (caché de contexto, < 8 min/tanda). (4) Corre **`npm run tokens:runs` al cerrar CADA fase** para medir gasto exacto vs. **`545,827` tokens de `cuenta_congelada`**.

### COMPUERTA 1 — Guion, Voz y QA sin navegador *(0 tokens visuales)*
- **Fase 1A (< 3 min):** correr `npm run pre:vuelo` → crear solo `proyectos/construir_terreno_suegros/proyecto.json` y `guion.json` usando `fondo_adictivo_v1` (**NO crear scripts de música ni archivos visuales**) → `npm run pre:vuelo -- --proyecto=construir_terreno_suegros --solo-sintaxis` → `node scripts/estado_plan.mjs --proyecto=construir_terreno_suegros` → `npm run tokens:runs`.
- **Paso Local en Terminal (0 tokens · sin agente):**
  ```bash
  npm run audio -- --proyecto=construir_terreno_suegros
  npm run anclas:palabras -- --proyecto=construir_terreno_suegros
  node scripts/auditoria_qa.mjs --proyecto=construir_terreno_suegros --solo-guion-audio
  node scripts/estado_plan.mjs --proyecto=construir_terreno_suegros
  ```
- **Fase 1B (solo si `salida/construir_terreno_suegros/qa_guion_audio.json` no está en verde):** ajustar pausas/SFX en `guion.json` hasta Stupy Doo `≥ 88/100` (sin fallos en `ritmo_wpm`, `beat_duracion_extrema`, `densidad_sfx_minuto` ni `formula_curva_sfx_crescendo`). Cerrar con `npm run tokens:runs`.

### COMPUERTA 2 — Esqueletos, 4 Tandas de 5–6 Beats + Visión + Render *(misma sesión)*
- **Fase 2.0 (Base visual):** leer **solo** `reglas/API_LIBRERIA.md` → `npm run esqueleto:beat -- --proyecto=construir_terreno_suegros --modo=papel2d --todos` → crear `utileria/ladrillos.js`, `index.html` y `proyecto.js` → `npm run pre:vuelo -- --proyecto=construir_terreno_suegros --solo-sintaxis` → `npm run tokens:runs`.
- **4 tandas cortas en la MISMA sesión (`Gemini 4 Hydrogen` o `nemotron-3.5-super-vl-free`; prohibido `deepseek-v4.1-flash-free`):**
  - **Tanda 2.1 (`1..6` · estrella B01):** implementar → `npm run pre:vuelo -- --proyecto=construir_terreno_suegros --solo-sintaxis` → `npm run ver:beats -- --proyecto=construir_terreno_suegros --beats=1..6` → **abrir `ver_beats.png` con visión** → corregir → `npm run tokens:runs`.
  - **Tanda 2.2 (`7..12` · estrella B12):** mismo ciclo con `--beats=7..12` → `npm run tokens:runs`.
  - **Tanda 2.3 (`13..18` · estrella B18):** mismo ciclo con `--beats=13..18` → `npm run tokens:runs`.
  - **Tanda 2.4 (`19..22` · estrella B22):** mismo ciclo con `--beats=19..22` → `npm run tokens:runs`.
- **Fase 2.5 (Cierre, Render y Benchmark real):**
  ```bash
  npm run pre:vuelo
  npm run qa -- --proyecto=construir_terreno_suegros
  npm run mezcla:pro -- --proyecto=construir_terreno_suegros --publicar
  npm run render:rapido -- --proyecto=construir_terreno_suegros
  npm run tokens:runs && npm run aprendizajes && node scripts/actualizar_mapa.mjs
  ```
  Reportar consumo exacto acumulado vs. **`545,827` tokens de `cuenta_congelada`**.

### Prompts listos para pegar (Compuerta 1 y Compuerta 2)
- **Compuerta 1 (Fase 1A):** *"Lee `proyectos/construir_terreno_suegros/PLAN_MAESTRO_construir_terreno_suegros.md` (secciones 2, 6 y 8). PROHIBIDO leer `libreria/` o `utileria/` de proyectos viejos y PROHIBIDO crear archivos visuales o beats todavía. Crea solo `scripts/generar_fondo_ladrillo.py`, `proyecto.json` y `guion.json`, corre `npm run pre:vuelo -- --proyecto=construir_terreno_suegros --solo-sintaxis` y cierra con `npm run tokens:runs`."*
- **Compuerta 2 (por tanda, misma sesión — CON PUERTA ANTI-POWERPOINT):** *"Lee ÚNICAMENTE `reglas/API_LIBRERIA.md` y `proyectos/construir_terreno_suegros/PLAN_MAESTRO_construir_terreno_suegros.md` (secciones 3.4, 4, 5 y 8). PROHIBIDO leer archivos fuente de `libreria/` o `utileria/` de proyectos viejos. Confirma que `salida/construir_terreno_suegros/qa_guion_audio.json` está en verde. Implementa SOLO la tanda de beats `X..Y` sobre los esqueletos `--modo=papel2d` respetando las 5 Reglas Duras de Dirección Gráfica (3.4): (a) CERO cajas-con-texto como héroe, solo escenas ilustradas animables de `utileria/ladrillos.js` a escala `440–580 px`; (b) puebla SIEMPRE las 4 capas `fondo`, `medio`, `heroe` y `frente`; (c) recuerda que `t` en `render(o, t, ctx)` está en SEGUNDOS reales (`0 → dur`), repartiendo Fase A, transformación física en `tBomba` (Fase B) y vida continua hasta `dur` (Fase C). Corre `npm run ver:beats -- --proyecto=construir_terreno_suegros --beats=X..Y`, ABRE `salida/construir_terreno_suegros/ver_beats.png` con visión y RECHAZA/re-anima cualquier beat donde los frames 50%/75%/92% se vean congelados o parezcan un letrero. Cierra la tanda con `npm run tokens:runs` comparando contra los 545,827 tokens de `cuenta_congelada`."*

---

## 9. Checklist de aceptación final
- [ ] Frame 0 descubierto (`X6_INICIAL`), portada limpia `TERRENO DE TUS SUEGROS`, gancho completo en `≤ 5.4 s`.
- [ ] 22/22 bombas ancladas literalmente en `utileria/anclasPalabras.js`.
- [ ] Bucle abierto en B03 (Papel #3 `???`) y pago en B18 (`DERECHO DE SUPERFICIE`).
- [ ] Espejo de 3 siluetas en B12 + silencio táctico `0.30 s`; tarjeta guardable ≥ 2.5 s + pregunta de 2 bandos en B22.
- [ ] Todos los actos revisados en `ver_beats.png` con visión (`--visto=todo`), cero emojis tofu, zona segura respetada.
- [ ] QA Stupy Doo `≥ 88/100`, mezcla `−14.0 ± 1.0 LUFS` / `≤ −1.5 dBTP`, `ffprobe` video = audio, prueba sin sonido superada.
