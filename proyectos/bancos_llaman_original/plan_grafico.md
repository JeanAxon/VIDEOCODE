# PLAN GRÁFICO — `bancos_llaman_original` (16 beats)

> Base común: `BIBLIA_GRAFICA.md` (misma carpeta). Estilo: **Papel 2D Cinético v4**, igual que `rentar_vs_comprar_casa`, pero con héroes más grandes, revelación palabra por palabra y un hilo visual propio.
> **No cambia ninguna locución** de `plan.md`. Reemplaza el fondo oscuro neón y los *prompts* de IA genéricos por piezas de papel animadas por código.

---

## 0. Revisión del plan actual (solo lo gráfico)

| Hallazgo | Por qué importa | Qué se hace |
|---|---|---|
| Estética «fondo oscuro + verde neón» | No se parece a la casa (fondo pintura azul-verde, papel y trazo tinta) | Se adopta la gramática de la casa completa |
| Los *prompts* describen clips de IA («close-up of a smartphone…») | El motor `papel2d` dibuja SVG/DOM por código; esos prompts no son ejecutables | Cada beat pasa a especificación de **componentes + palabra de entrada + cámara** |
| Gancho con **meme** («Ahora toda China sabe que estás aquí») | Es parte esencial del gancho y **se conserva**; el riesgo es usar el fotograma original | **Se redibuja como caricatura propia** en estilo papel (ver B1 y Biblia §9). La multitud de siluetas queda como apoyo |
| Beats 6, 7 y 8 son tres variaciones de «ícono de perfil» | Se sienten repetidos | Una sola **tarjeta de perfil** que evoluciona (gris → verde → con límite de crédito) |
| Beats 11 y 12 repiten la letra pequeña | Dos escenas casi iguales seguidas | 11 = **zoom a la línea**, 12 = **tu dedo aceptando** y los datos saliendo |
| Sin cifras ni texto grande | Nada legible en miniatura | Cada beat tiene una cifra o palabra gigante |
| Sin hilo visual | El espectador no sabe «dónde está su dato» | **Testigo-radar** que cuenta quién ya conoce tu dato |
| Sin jerarquía de cámara ni sincronía con palabras | Beats planos | Cada beat define cámara, aparición por palabra y bomba |

## 1. Gramática visual propia (la que lo distingue del v2)

**Metáfora:** *radar y red*. Tú eres el punto central; las instituciones son nodos que se van «encendiendo» cuando conocen tu dato.

**Hilo visual / testigo (arriba derecha, 618, 276):** mini-radar de 8 puntos. Cada acto enciende más puntos = **«quién ya sabe que tienes dinero»**.

| Acto | Beats | Puntos encendidos | Fondo (`ACTOS.fondo`) | Acento |
|---|---|---|---|---|
| 1 · Te ven | 1–5 | 1 → 3 | `#C6E4FF` | `C.rojo` |
| 2 · Tu banco | 6–8 | 4 | `#C4F2E8` | `C.verde` |
| 3 · La red | 9–10 | 6 | `#BFD9FF` | `C.azul` |
| 4 · Letra pequeña | 11–13 | 7 | `#C2EAFF` | `C.violeta` |
| 5 · Tu momento | 14–16 | 8 (todos) | `#B9F2D4` | `C.oro` |

**Continuidad estrella:** el **radar grande del beat 5** se encoge y vuela a la esquina para **convertirse en el testigo**. Es el único objeto que viaja entre beats por diseño.

## 2. Coreografía del avatar (≤ 5 cambios de costado)

| Beats | Lado | Modo | Escala |
|---|---|---|---|
| 1 | izq | alerta | 1.06 |
| 2–3 | der | explica / alerta | 1.04 |
| 4 | der | duda | 1.04 |
| 5 | der | explica | 1.04 |
| 6–8 | izq | alerta / explica / alerta | 1.04 |
| 9–10 | der | explica | 1.04 |
| 11–13 | izq | duda / alerta / explica | 1.04 |
| 14–15 | der | alerta / explica | 1.04 |
| 16 | der | saludo | 1.14 |

## 3. Tablas de código (listas para `casa.js` → `bancos.js`)

```js
export const BOMBAS = {
  1:  { texto: 'LO SABEN',    fondo: C.rojo,    color: C.blanco, fs: 66, palabra: 'sabe',          occ: 0 },
  2:  { texto: '3 LO SABEN',  fondo: C.azul,    color: C.blanco, fs: 60, palabra: 'financiero',    occ: 0 },
  3:  { texto: '48 HORAS',    fondo: C.ambar,   color: C.tinta,  fs: 66, palabra: 'horas',         occ: 0 },
  4:  { texto: 'NO ES EL MIC',fondo: C.rojo,    color: C.blanco, fs: 54, palabra: 'microfono',     occ: 0 },
  5:  { texto: 'TIEMPO REAL', fondo: C.verde,   color: C.blanco, fs: 56, palabra: 'real',          occ: 0 },
  6:  { texto: 'TU BANCO',    fondo: C.azul,    color: C.blanco, fs: 66, palabra: 'banco',         occ: 0 },
  7:  { texto: 'ALGORITMO',   fondo: C.violeta, color: C.blanco, fs: 62, palabra: 'algoritmo',     occ: 0 },
  8:  { texto: 'CAPACIDAD',   fondo: C.verde,   color: C.blanco, fs: 62, palabra: 'capacidad',     occ: 0 },
  9:  { texto: 'BURÓS',       fondo: C.azul,    color: C.blanco, fs: 70, palabra: 'buros',         occ: 0 },
  10: { texto: 'VERIFICADO',  fondo: C.verde,   color: C.blanco, fs: 58, palabra: 'verificables',  occ: 0 },
  11: { texto: 'LETRA CHICA', fondo: C.violeta, color: C.blanco, fs: 58, palabra: 'pequena',       occ: 0 },
  12: { texto: 'ACEPTAR',     fondo: C.oro,     color: C.tinta,  fs: 70, palabra: 'aceptas',       occ: 0 },
  13: { texto: 'AUTOMÁTICO',  fondo: C.ambar,   color: C.tinta,  fs: 58, palabra: 'automaticos',   occ: 0 },
  14: { texto: 'EL MOMENTO',  fondo: C.rojo,    color: C.blanco, fs: 60, palabra: 'momento',       occ: 0 },
  15: { texto: 'MILLONARIO',  fondo: C.oro,     color: C.tinta,  fs: 60, palabra: 'millonario',    occ: 0 },
  16: { texto: 'COMENTA',     fondo: C.azul,    color: C.blanco, fs: 70, palabra: 'comentarios',   occ: 0 },
};

export const TITULO = {
  1:  { texto: 'CUANDO TE PAGAN',        acento: 'PAGAN',     color: C.rojo },
  2:  { texto: 'TRES QUE LO SABEN',      acento: 'TRES',      color: C.azul },
  3:  { texto: 'EN MENOS DE 48 H',       acento: '48 H',      color: C.ambar },
  4:  { texto: 'NADIE ESCUCHA TU MIC',   acento: 'MIC',       color: C.rojo },
  5:  { texto: 'RASTREAN TU LIQUIDEZ',   acento: 'LIQUIDEZ',  color: C.verde },
  6:  { texto: 'TODO EMPIEZA EN TU BANCO', acento: 'TU BANCO', color: C.azul },
  7:  { texto: 'TU PERFIL SE ACTUALIZA', acento: 'PERFIL',    color: C.violeta },
  8:  { texto: 'DE COMÚN A PRESTABLE',   acento: 'PRESTABLE', color: C.verde },
  9:  { texto: 'LOS DATOS VIAJAN',       acento: 'VIAJAN',    color: C.azul },
  10: { texto: 'DINERO CON RASTRO',      acento: 'RASTRO',    color: C.verde },
  11: { texto: 'LA LETRA PEQUEÑA',       acento: 'PEQUEÑA',   color: C.violeta },
  12: { texto: 'TÚ LO AUTORIZASTE',      acento: 'AUTORIZASTE', color: C.oroBorde },
  13: { texto: 'LISTAS AL CALL CENTER',  acento: 'CALL CENTER', color: C.ambar },
  14: { texto: 'JUSTO CUANDO TIENES',    acento: 'JUSTO',     color: C.rojo },
  15: { texto: 'NO ES COINCIDENCIA',     acento: 'COINCIDENCIA', color: C.rojo },
  16: { texto: '¿PRÁCTICA ABUSIVA?',     acento: 'ABUSIVA',   color: C.azul },
};
```

## 4. Especificación por beat

Formato: **Plantilla** · **Héroe** (≥ 55 % ancho) · **Entra por palabra** · **Cámara** · **Cierre visual**.

### Acto 1 · Te ven

**B1 — «Cuando te pagan, ¡toda China sabe que tienes dinero!»** · Plantilla **A + corte a caricatura**
- **Fotograma 0:** banner de notificación a ancho 600 px: `BANCO · DEPÓSITO RECIBIDO` + **`+$1.200`** en mono gigante (sello `EJEMPLO` pequeño). Legible a 120 px.
- **Entra por palabra:**
  - `pagan` → banner cae con vibración.
  - `toda` → **smash-cut a la caricatura del meme** (ver abajo) que ocupa el héroe: el vigía, iluminado por la hoguera, delante de la multitud.
  - `sabe` → el vigía **señala al banner** con gesto de aviso, **toda la multitud se gira** (flip escalonado con `hash01`) y un anillo rojo estalla.
  - Pie de viñeta tipo meme en `Poppins` 900: `AHORA TODOS SABEN QUE ESTÁS AQUÍ`.
- **Cámara:** `punch` en `pagan`; `closeup` zoom 1.14 a la caricatura en `sabe`; `sacudidaFuerte`.
- **Avatar:** izq, alerta, mirando al banner.

**La caricatura del meme (pieza propia `crearCaricaturaMeme`)**
- **Fuente identificada:** según Know Your Meme, el meme *Now All of China Knows You're Here* es una escena de una película de Disney (un soldado hablando frente a una llama). Es lo que entiendo como *Mulan* (1998); **verifícalo viendo la escena original antes de dibujar**.
- **Qué se conserva (lo que hace reconocible al meme):** composición de **personaje en primer plano iluminado por fuego, de pie, mirada seria**, la **idea de la frase** y el **formato de pie de viñeta**.
- **Qué se transforma (caricatura, no copia):**
  - Personaje **nuevo en estilo papel**: **vigía genérico** con casco de papel y capa, proporciones exageradas (cabeza grande, ceño fruncido), trazo tinta `#1A1A1A` y paleta `C`. **Sin rasgos, vestuario ni diseño del personaje original.**
  - Hoguera hecha de **billetes y monedas ardiendo** (el fuego es el dinero que entra), con parpadeo determinista.
  - Fondo: la multitud de siluetas del propio proyecto, en lugar del campamento original.
  - **Sin trazar sobre el fotograma**: se dibuja desde cero, a mano o por código, con el original solo como referencia de composición.
  - **Sin audio, imagen ni música de la película.** La frase se dice con la voz clonada.
- **Cuidado con el estereotipo:** la caricatura exagera el **gesto del vigía**, no rasgos étnicos de nadie. El «China» del chiste es solo la frase.
- **Por qué es defendible (no es asesoría legal):** parodia/caricatura transformadora con elementos propios. Disney protege con firmeza sus obras; para publicar con monetización, conviene validarlo con alguien de derecho de autor de tu país.

**B2 — «Lo sabe tu banco, lo sabe el gobierno y lo sabe todo el sistema financiero.»** · Plantilla **D**
- **Héroe:** radar-red con **tu perfil** (avatar-chip con moneda oro) al centro, ≥ 420 px de diámetro.
- **Entra por palabra:** `banco` → nodo BANCO (azul) + línea con pulso; `gobierno` → nodo GOBIERNO (`C.azulPapel`); `financiero` → nodo RED FINANCIERA (violeta). Contador `1 · 2 · 3` en mono sobre cada nodo.
- **Cámara:** paneo suave de nodo a nodo; en `financiero`, `punch` + anillo conjunto de los 3.
- **Testigo:** pasa a 3 puntos.

**B3 — «Por eso, en menos de 48 horas, ya te están llamando para ofrecerte tarjetas preaprobadas.»** · Plantilla **C**
- **Héroe:** reloj `48 H` (anillo 420 px, mono gigante).
- **Entra por palabra:** `horas` → manecillas giran y el anillo se llena ámbar; `llamando` → el reloj **se voltea** (flip) y es una pantalla `LLAMADA ENTRANTE · BANCO`; `tarjetas` → **5 tarjetas** `PREAPROBADA` se abren en abanico (stagger 90 ms, 5 colores de la paleta).
- **Cámara:** giro de ~4° en el flip; `closeup` suave al abanico.
- **Extra:** contador `5 OFERTAS` sube de 0 a 5.

**B4 — «Y no, nadie te espía por el micrófono de tu teléfono.»** · Plantilla **A**
- **Héroe:** micrófono de papel (alto 380 px) con ondas de sonido.
- **Entra por palabra:** `no` → **X roja estampada** con sacudida; `espia` → las ondas se cortan y el mic se vuelve gris; `microfono` → sello **`MITO`** inclinado.
- **Cámara:** `sacudidaFuerte` en la X (es el beat de impacto del acto).
- **Avatar:** der, duda (negando con la cabeza).

**B5 — «Pasa porque el sistema está diseñado para rastrear tu liquidez en tiempo real.»** · Plantilla **F**
- **Héroe:** **radar grande** barriendo sobre una tarjeta de cuenta (saldo en mono) con monedas/billetes como *blips*; insignia roja `EN VIVO` parpadeando.
- **Entra por palabra:** `sistema` → radar aparece; `rastrear` → barrido + primeros blips; `liquidez` → monedas se iluminan una a una; `real` → mini gráfica de flujo de caja que corre en vivo.
- **Cámara:** `closeup` al radar en `rastrear`.
- **Continuidad:** tras la bomba, el radar **se reduce y vuela al testigo**.

### Acto 2 · Tu banco

**B6 — «Todo empieza en tu propio banco. Ellos siempre vigilan cuándo te entra dinero.»** · Plantilla **A**
- **Héroe:** **edificio-banco** con un **ojo gigante en la fachada** (≥ 480 px de alto); barra de saldo lateral.
- **Entra por palabra:** `banco` → edificio sube; `vigilan` → el ojo se abre y recorre con la mirada; `dinero` → la barra de saldo **salta de golpe**, la pupila se dilata y llueven monedas.
- **Cámara:** `closeup` al ojo en `vigilan`.

**B7 — «En cuanto entra un depósito constante o un monto más alto de lo normal, su algoritmo actualiza tu perfil de riesgo.»** · Plantilla **F**
- **Héroe:** **tarjeta de perfil** (tu avatar-chip + insignia gris `CLIENTE COMÚN`).
- **Entra por palabra:** `constante` → 3 barras de depósito iguales con etiqueta `REGULAR`; `alto` → una 4.ª barra mucho más alta con `↑ ATÍPICO`; `algoritmo` → **engranaje** gira y el chip se calienta; `perfil` → insignia pasa **gris → verde** con ✔.
- **Cámara:** `punch` en cada barra; `closeup` en la insignia.

**B8 — «Automáticamente pasas de ser un cliente común a ser un cliente con capacidad de endeudamiento.»** · Plantilla **B**
- **Héroe:** la **misma tarjeta de perfil** dividida en `ANTES` / `DESPUÉS` (escalera de dos peldaños: `COMÚN` → `PRESTABLE`).
- **Entra por palabra:** `automaticamente` → el avatar-chip sube un peldaño; `capacidad` → **barra de límite de crédito** se llena hasta `$5.000 · EJEMPLO`; `endeudamiento` → chip `%` oro y halo de moneda.
- **Cámara:** movimiento vertical ascendente (sigue la subida).

### Acto 3 · La red

**B9 — «Pero los datos no se quedan ahí. Los bancos, las aseguradoras y las entidades financieras comparten datos… burós de crédito y centrales de riesgo.»** · Plantilla **D**
- **Héroe:** **nube/edificio BURÓ** (≥ 460 px) al centro, 4 edificios alrededor.
- **Entra por palabra:** `bancos` → edificio BANCO; `aseguradoras` → SEGUROS; `entidades` → FINANCIERA; `buros` → la nube central late; `centrales` → chip `CENTRALES DE RIESGO`. **Carpetas de datos** viajan en ambos sentidos en bucle (velocidad sube en la bomba).
- **Cámara:** plano abierto con ligera rotación (dirPaneo).
- **Testigo:** 6 puntos.
- **Nota:** nombrar el buró según el país de la audiencia.

**B10 — «Además, el movimiento formal de dinero deja rastro fiscal, lo que confirma que tienes ingresos reales y verificables.»** · Plantilla **E**
- **Héroe:** **recibo digital largo** (≥ 420 px) con líneas de ingreso.
- **Entra por palabra:** `movimiento` → líneas de dinero corren por el recibo; `rastro` → **huellas punteadas** (pisadas) salen del recibo hacia un edificio `FISCO`; `verificables` → **sello verde `VERIFICADO`** estampado con anillo y `fxImpacto`.
- **Cámara:** `closeup` al sello en la bomba.

### Acto 4 · Letra pequeña

**B11 — «¿Y cómo consiguen tu número otros bancos donde ni siquiera tienes cuenta? La respuesta está en la letra pequeña que casi nadie lee.»** · Plantilla **E**
- **Héroe:** pregunta visual: `BANCO X` con candado y etiqueta `SIN CUENTA` + línea punteada hasta tu teléfono con **`?` violeta** gigante.
- **Entra por palabra:** `numero` → tu teléfono late; `cuenta` → candado sobre BANCO X; `letra` → el `?` se convierte en **contrato largo**; `pequena` → **zoom ultra rápido** a una línea microscópica de texto sin sentido legal real (se ve «ilegible» a propósito) y lupa.
- **Cámara:** **zoom 1.30–1.40** (más fuerte que cualquier beat de la casa; es el golpe del acto).

**B12 — «Cuando abres una cuenta, pides un servicio o aceptas términos y condiciones, muchas veces autorizas que tus datos se compartan con aliados comerciales y redes financieras.»** · Plantilla **F**
- **Héroe:** **botón `ACEPTAR` gigante** (≥ 480 px) con dedo.
- **Entra por palabra:** `cuenta` → chip `CUENTA`; `servicio` → chip `SERVICIO`; `terminos` → chip `TÉRMINOS`; `aceptas` → dedo **toca** el botón (hundimiento) y salen **4 tarjetas de contacto** hacia 4 íconos `ALIADO` (`+4 SOCIOS`).
- **Cámara:** `punch` en el toque.

**B13 — «Esas listas se actualizan todo el tiempo y terminan directamente en los sistemas automáticos de los call centers.»** · Plantilla **C**
- **Héroe:** **lista de números** desplazándose + pantalla de marcador automático.
- **Entra por palabra:** `listas` → lista con etiqueta `ACTUALIZADA`; `automaticos` → filas se marcan ✔ a gran velocidad; `call centers` → fila inferior de **cubículos con auricular** que se encienden de uno en uno. Al final, **tu número** resaltado en oro sube al primer lugar.
- **Cámara:** paneo vertical rápido siguiendo la lista.
- **Testigo:** 7 puntos.

### Acto 5 · Tu momento

**B14 — «Por eso te llaman justo cuando tienes dinero. Para ellos, ese es el momento exacto en el que eres más propenso a aceptar un crédito o una tarjeta nueva.»** · Plantilla **A**
- **Héroe:** **diana** (≥ 440 px) + moneda que cae.
- **Entra por palabra:** `justo` → chip calendario `DÍA DE PAGO`; `momento` → la moneda **se clava en el centro** (anillo rojo + `fxImpacto`); `propenso` → medidor `PROPENSIÓN` con aguja que llega al 100 %.
- **Cámara:** `closeup` exacto al centro de la diana.

**B15 — «Así que no es coincidencia ni mala suerte. Es un negocio millonario basado en saber exactamente cuándo tienes liquidez.»** · Plantilla **F**
- **Héroe:** **tablero de ganancias** (barras subiendo + contador `$` en mono).
- **Entra por palabra:** `coincidencia` → sello rojo `COINCIDENCIA` que **se tacha**; `millonario` → barras se disparan y el contador sube; `liquidez` → teléfonos que suenan (ondas) alrededor del tablero.
- **Cámara:** `sacudidaFuerte` leve en la bomba.

**B16 — «Cuéntame en los comentarios: ¿crees que esta es una práctica abusiva del sistema financiero?»** · Plantilla **F**
- **Héroe:** **caja de comentarios** con cursor y la pregunta; debajo, dos chips votables `SÍ, ABUSIVA` / `NO, ES NEGOCIO` con **barras de votos animadas** (polarizan y provocan comentarios).
- **Entra por palabra:** `comentarios` → caja y cursor; `abusiva` → los dos chips y las barras.
- **Cierre:** **tarjeta quieta ≥ 3 s**. Avatar der, saludo, escala 1.14.

## 5. Ejecución (orden recomendado)

1. Crear carpeta de proyecto con `guion.json`, `proyecto.json`, `proyecto.js`, `utileria/` y `beats/` (estructura de la casa).
2. Snapshot inicial antes de tocar nada.
3. Clonar `utileria/casa.js`, `fondoCapas.js`, `fuentes.js` y aplicar los **ajustes de la Biblia §8**.
4. Crear `componentesBanco.js` (Biblia §7). Empezar por los que se reutilizan más: `crearPerfil`, `crearNodo`, `crearRadar`.
5. Generar audio y `anclas` (confirmar comandos en `reglas/API_LIBRERIA.md`) y pegar las tablas `BOMBAS` / `TITULO`.
6. Construir beats 5 → 1 → 16 primero (radar/testigo, gancho, cierre) y luego el resto.
7. QA con la lista de la Biblia §10 y prueba de miniatura.

## 6. Estado

- [ ] Estructura del proyecto creada
- [ ] `componentesBanco.js`
- [ ] Testigo-radar integrado
- [ ] Beats 1–5
- [ ] Beats 6–10
- [ ] Beats 11–16
- [ ] QA gráfico y escucha humana
