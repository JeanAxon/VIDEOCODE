# ANEXO GRÁFICO — `cuenta_embargada` (para modelo LLM con visión)

> **Qué es:** especificación visual, de audio y de ejecución para producir `cuenta_embargada` con el mismo motor y la misma calidad que `bancos_llaman_v2`. Complementa a `PLAN_MAESTRO_cuenta_embargada.md` (estrategia y guion). **No cambia el guion**, salvo las 3 correcciones de §1.
> **Cómo leerlo:** §2 y §3 fijan el sistema; §4-§5 son tablas que se pegan en el código; §6 es la especificación beat por beat; §8 es el orden de trabajo.

---

## 0. Fuentes: qué leí y qué no

**Leído para este anexo:** `bancos_llaman_original/BIBLIA_GRAFICA.md`; de `bancos_llaman_v2`: `plan_grafico.md`, `plan_v3.md`, `PLAN_MAESTRO_bancos_llaman_v2.md`, `utileria/bancos.js`, `utileria/componentesBanco.js`, `utileria/fuentes.js`, `beats/beat_02.js`, `beats/beat_11.js`; de `cuenta_congelada`: `guion.json` y `TRASPASO_cuenta_congelada.md`; de `rentar_vs_comprar_casa`: `PLAN_MAESTRO_VIRAL_v3.md`.

**NO leído (el modelo que ejecute debe leerlos antes de escribir código):** `reglas/API_LIBRERIA.md`, `@libreria/papel2d/index.js`, `libreria/fxPantalla.js`, `cuenta_congelada/utileria/hielada.js`, `proyecto.js`, `proyecto.json`, `index.html`, los scripts de `scripts/`, `bancos_llaman_v2/guion.json` y los beats 1, 3-10 y 12-15 de v2.

**Consecuencia:** las firmas de `crearTitular`, `crearBomba`, `camaraCapas`, `crearPlanoSecuencia2D`, etc. las deduzco de cómo las usa `bancos.js`. Todo el código de este anexo sigue ese patrón; si la librería dice otra cosa, manda la librería.

---

## 1. Correcciones al guion que este anexo necesita

Al contar palabras y anclas aparecieron tres errores en `PLAN_MAESTRO_cuenta_embargada.md`. Ya están corregidos allí; se repiten aquí porque afectan lo visual.

| # | Problema | Corrección |
|---|---|---|
| 1 | El gancho A tenía 24 palabras ≈ 7 s (no ≈ 5 s). El del ganador tenía 16 palabras y duraba 4,7 s. | Gancho A nuevo (19 palabras ≈ 5,6 s): «Si pierdes un juicio por una deuda, el banco puede congelar tu cuenta, y nadie te avisa ese día.» |
| 2 | El beat 3 se titula «SE LLAMA EMBARGO» pero la locución nunca dice «embargo»: no hay palabra a la que anclar bomba ni sello. | Beat 3 nuevo: «No es un error del banco. Se llama embargo: es una orden de un juez, y el banco está obligado a cumplirla.» |
| 3 | El plan decía 110-130 s. El guion actual suma ≈ 295 palabras ≈ **90 s** con pausas (a ~3,4 palabras/s, medido en `cuenta_congelada`). | Duración esperada ≈ 90 s. Es **más corto** que tu ganador (166 s). Si quieres más, agrégalo en contenido verificado, no en relleno. |

Estimación por beat (palabras ÷ 3,4 s): B1 5,6 · B2 5,9 · B3 6,5 · B4 5,9 · B5 6,2 · B6 5,6 · B7 5,6 · B8 5,0 · B9 4,4 · B10 5,6 · B11 4,1 · B12 5,0 (forzar a 7,0, §6) · B13 4,7 · B14 4,4 · B15 5,9 · B16 6,8. Se confirman con la voz real (`audio_tiempos.json`).

---

## 2. Herencia obligatoria (reglas que no se discuten)

Tomadas de `BIBLIA_GRAFICA.md` y de `TRASPASO_cuenta_congelada.md`.

- Vertical **720×1280, 30 fps**, motor `@libreria/papel2d`, 4 capas por beat (`fondo`, `medio`, `heroe`, `frente`) + UI (`titular`, `bomba`, `subtitulos`).
- **Plano secuencia sin cortinillas:** `TRANSICIONES = {}`. (`X5` está prohibida en `cuenta_congelada`; aquí no se usan cortinillas.) El fotograma 0 del video nunca va cubierto.
- **Determinismo:** prohibido `Math.random`, `Date.now`, `performance.now`, `requestAnimationFrame` y `transition` CSS. Aleatoriedad solo con `hash01(semilla)`.
- **Trazo tinta `#1A1A1A` de 4-6,5 px**, esquinas redondeadas, sombras por `objeto(..., { sombra })`. Sin emojis ni glifos raros (salen en tofu en el Chromium de render): checks, cruces, candados y cadenas se dibujan en SVG.
- **Paleta cerrada `C`** (la de `bancos.js`). Ningún hex fuera de `C` salvo los fondos y la pintura por acto (§3).
- **Tipografía:** Poppins 800/900 registrada también como «Montserrat» + JetBrains Mono 700/800 para cifras, con el mismo `fuentes.js` que v2 (solo estos archivos están confirmados en `/libreria/fuentes`: `poppins-900.woff2`, `poppins-800.woff2`, `jetbrains-mono-800.woff2`, `jetbrains-mono-700.woff2`). La diferenciación respecto a v2 la dan metáfora, paleta por acto, música y guion, no la fuente.
- **1 beat = 1 idea = 1 héroe = 1 bomba.** Evento visual nuevo cada ≤ 1,2 s, atado a una palabra de la voz. Titular ≤ 4 palabras. Bomba ≤ 12 caracteres.
- **Jerarquía de escala:** héroe `s ≥ 1.0` y ≥ 55 % del ancho (≥ 396 px) o una cifra gigante; apoyo 0,6-0,85; ambiente ≤ 0,5.
- **Texto en pantalla ≥ 22 px** (a 720 de ancho). Excepciones: el aviso legal pequeño, que va en el beat 16.
- **Cifras ficticias con sello `EJEMPLO`.** Sin logos ni marcas reales: «TU BANCO», «JUZGADO», «ACREEDOR».
- **No repetir plantilla en dos beats seguidos** (ver §6; v2 lo incumplió en 10-11 y 12-13).
- **Máximo 1 `sacudidaFuerte` cada 3 beats**; resto `punch` suave. Un `closeup` por beat, solo si revela algo.
- **Cada beat se revisa a 120 px de ancho y sin sonido.**

---

## 3. Sistema visual propio

### 3.1 Metáfora: «EL SELLO»

Una **tarjeta bancaria genérica «TU BANCO»** recorre todo el video y es el testigo. Cambia por el **sello rojo `EMBARGO`**, la **cadena** y el **candado**, y por una **orden** (documento con sello azul) que viaja de un juez a un banco. La solución se cuenta como un candado que se abre poco a poco (pasos 1-3).

- Diferenciación visual: `cuenta_congelada` = hielo y congelador; `bancos_llaman_v2` = lista y carpeta; aquí = **sellos, cadenas, mazo y orden judicial**.
- Materiales: papel, tinta, sello de goma, cadena de eslabones de papel, candado dorado.
- Semántica de color (de `C`): **rojo** embargo/bloqueo/«NO»; **azul** ley e instituciones (juez, banco, orden); **ámbar** advertencia/urgencia/«sin aviso»; **verde** protegido/acción correcta/«SÍ»; **oro** tu dinero y tu información; **gris** inactivo.
- No usar `C.violeta` en este video.

### 3.2 Actos, fondos y testigo

6 actos. Fondos propuestos (hex fuera de `C`, solo para los fondos; **validar a ojo** con `ver_beats.png`).

| Acto | Beats | Función | Fondo | Acento | `etiqueta` / testigo |
|---|---|---|---|---|---|
| 1 | 1-3 | Gancho | `#FFE1D6` | `C.rojo` | `EMBARGO` / `CONGELADA` · candado cerrado + cadena |
| 2 | 4-6 | Cómo llegas | `#D6E4F5` | `C.azul` | `CÓMO LLEGAS` / `EN JUICIO` · mazo, sin cadena |
| 3 | 7-9 | Qué se congela | `#FDEBC8` | `C.ambar` | `QUÉ SE CONGELA` / `ORDEN ACTIVA` · candado cerrado |
| 4 | 10-13 | Qué hacer | `#CFF1DC` | `C.verde` | `QUÉ HACER` / `RECLAMANDO` · candado se abre de 0 a 70 % entre B10 y B13 |
| 5 | 14-15 | País | `#C6E4FF` | `C.azul` | `TU PAÍS` / `DEPENDE` · candado entreabierto |
| 6 | 16 | Cierre | `#B9F2D4` | `C.verde` | `GUARDA` / `PREPARADO` · candado abierto |

**Testigo:** mini-tarjeta «TU BANCO» en `(618, 276)`, 102×114, `s: 0.84`, mismo mecanismo que el testigo de `bancos.js` (`mp.testigo` con clases `.mp-…` para cabecera, candado, cadena y píldora de estado). Se actualiza en `actualizarMundoPersistente`.

### 3.3 Pintura de fondo por acto (`ACTOS[i].pintura`)

4 colores `rgba` por acto, mismo formato que `bancos.js`:

| Acto | Pintura |
|---|---|
| 1 | `rgba(196,59,46,0.30)`, `rgba(224,123,46,0.28)`, `rgba(56,189,248,0.30)`, `rgba(232,169,44,0.28)` |
| 2 | `rgba(29,78,137,0.42)`, `rgba(56,189,248,0.40)`, `rgba(14,165,164,0.30)`, `rgba(96,165,250,0.40)` |
| 3 | `rgba(224,123,46,0.40)`, `rgba(232,169,44,0.34)`, `rgba(196,59,46,0.22)`, `rgba(56,189,248,0.30)` |
| 4 | `rgba(5,150,105,0.46)`, `rgba(46,139,87,0.36)`, `rgba(59,130,246,0.30)`, `rgba(110,231,183,0.44)` |
| 5 | `rgba(29,78,137,0.40)`, `rgba(6,182,212,0.40)`, `rgba(46,139,87,0.26)`, `rgba(96,165,250,0.40)` |
| 6 | `rgba(5,150,105,0.48)`, `rgba(46,139,87,0.38)`, `rgba(59,130,246,0.32)`, `rgba(110,231,183,0.46)` |

### 3.4 Avatar (5 cambios de costado, el máximo permitido)

`COREOGRAFIA_AVATAR` (`focoX/focoY` = centro del héroe; `s: 1.04` salvo indicación):

| Beat | Lado | `focoX` | Modo | Beat | Lado | `focoX` | Modo |
|---|---|---|---|---|---|---|---|
| 1 | izq | 380 | alerta (`s` 1.06) | 9 | izq | 380 | explica |
| 2 | izq | 380 | duda | 10 | der | 350 | explica |
| 3 | izq | 380 | alerta | 11 | der | 350 | explica |
| 4 | der | 350 | explica | 12 | der | 350 | feliz |
| 5 | der | 350 | duda | 13 | der | 350 | alerta |
| 6 | der | 350 | explica | 14 | izq | 380 | explica |
| 7 | izq | 380 | alerta | 15 | izq | 380 | explica |
| 8 | izq | 380 | duda | 16 | der | 350 | saludo (`s` 1.14) |

Cambios de costado: 3→4, 6→7, 9→10, 13→14, 15→16 (= 5). `focoY: 540` en todos.

### 3.5 Cámara por actos (`NODOS_CAMARA_ACTO`, `[zoom, rot, panX, panY]`, N+1 nodos por acto de N beats)

```js
const NODOS_CAMARA_ACTO = {
  1: [[1.00,-0.20,-8,4],[1.03,0.14,4,-2],[1.05,-0.10,8,3],[1.02,0.12,-4,-2]],
  2: [[1.00,0.18,8,-4],[1.04,-0.16,-4,4],[1.06,0.12,-8,-2],[1.03,-0.10,4,2]],
  3: [[1.00,-0.16,-8,3],[1.04,0.14,6,-3],[1.05,-0.10,2,3],[1.02,0.08,-2,0]],
  4: [[1.00,0.16,8,2],[1.03,-0.12,-6,-2],[1.04,0.10,4,3],[1.03,-0.08,-4,-2],[1.01,0.00,0,0]],
  5: [[1.00,-0.14,-6,2],[1.04,0.12,6,-2],[1.02,-0.06,0,0]],
  6: [[1.00,0.10,4,-2],[1.00,0.00,0,0]],
};
```

---

## 4. Tablas de código (para `utileria/embargo.js`)

```js
export const BOMBAS = {
  1:  { texto: 'CONGELADA',   fondo: C.rojo,  color: C.blanco, fs: 62, palabra: 'congelar',    occ: 0 },
  2:  { texto: 'RECHAZADA',   fondo: C.ambar, color: C.tinta,  fs: 60, palabra: 'disponibles', occ: 0 },
  3:  { texto: 'EMBARGO',     fondo: C.rojo,  color: C.blanco, fs: 72, palabra: 'embargo',     occ: 0 },
  4:  { texto: 'SENTENCIA',   fondo: C.azul,  color: C.blanco, fs: 62, palabra: 'sentencia',   occ: 0 },
  5:  { texto: 'NO CONTESTÓ', fondo: C.ambar, color: C.tinta,  fs: 52, palabra: 'contesto',    occ: 0 },
  6:  { texto: 'CONGELA',     fondo: C.rojo,  color: C.blanco, fs: 72, palabra: 'congela',     occ: 0 },
  7:  { texto: 'LO QUE HAY',  fondo: C.ambar, color: C.tinta,  fs: 54, palabra: 'hay',         occ: 0 },
  8:  { texto: 'ATRAPADO',    fondo: C.rojo,  color: C.blanco, fs: 64, palabra: 'atrapado',    occ: 0 },
  9:  { texto: 'PROTEGIDO',   fondo: C.verde, color: C.blanco, fs: 62, palabra: 'proteccion',  occ: 0 },
  10: { texto: 'PIDE COPIA',  fondo: C.verde, color: C.blanco, fs: 56, palabra: 'copia',       occ: 0 },
  11: { texto: 'RECLAMA',     fondo: C.azul,  color: C.blanco, fs: 66, palabra: 'reclamo',     occ: 0 },
  12: { texto: 'ABOGADO',     fondo: C.azul,  color: C.blanco, fs: 66, palabra: 'abogado',     occ: 0 },
  13: { texto: 'NO LO HAGAS', fondo: C.rojo,  color: C.blanco, fs: 54, palabra: 'retires',     occ: 0 },
  14: { texto: 'EE. UU.',     fondo: C.azul,  color: C.blanco, fs: 70, palabra: 'unidos',      occ: 0 },
  15: { texto: 'MÉXICO',      fondo: C.verde, color: C.blanco, fs: 70, palabra: 'mexico',      occ: 0 },
  16: { texto: 'GUÁRDALO',    fondo: C.oro,   color: C.tinta,  fs: 64, palabra: 'guarda',      occ: 0 },
};

export const TITULO = {
  1:  { texto: 'CUENTA EMBARGADA',      acento: 'EMBARGADA',     color: C.rojo },
  2:  { texto: 'FONDOS NO DISPONIBLES', acento: 'NO DISPONIBLES',color: C.ambar },
  3:  { texto: 'SE LLAMA EMBARGO',      acento: 'EMBARGO',       color: C.rojo },
  4:  { texto: 'NO EMPIEZA AHÍ',        acento: 'AHÍ',           color: C.azul },
  5:  { texto: 'DEMANDA SIN RESPONDER', acento: 'SIN RESPONDER', color: C.ambar },
  6:  { texto: 'LA ORDEN AL BANCO',     acento: 'ORDEN',         color: C.azul },
  7:  { texto: 'SOLO LO QUE HAY',       acento: 'HAY',           color: C.ambar },
  8:  { texto: 'CUENTA CONJUNTA',       acento: 'CONJUNTA',      color: C.rojo },
  9:  { texto: 'LO PROTEGIDO',          acento: 'PROTEGIDO',     color: C.verde },
  10: { texto: 'PASO 1: PIDE COPIA',    acento: 'PIDE COPIA',    color: C.verde },
  11: { texto: 'PASO 2: RECLAMA',       acento: 'RECLAMA',       color: C.azul },
  12: { texto: 'PASO 3: ABOGADO',       acento: 'ABOGADO',       color: C.azul },
  13: { texto: 'NO RETIRES TODO',       acento: 'NO',            color: C.rojo },
  14: { texto: 'EN ESTADOS UNIDOS',     acento: 'ESTADOS UNIDOS',color: C.azul },
  15: { texto: 'EN MÉXICO',             acento: 'MÉXICO',        color: C.verde },
  16: { texto: 'GUÁRDALO Y MÁNDALO',    acento: 'MÁNDALO',       color: C.oroBorde },
};
```

- Los titulares y bombas **deben coincidir con las palabras de la locución**. Las anclas son las de §6; tras generar el audio, abrir `anclasPalabras.js` y comprobar que cada `palabra:` existe (acentos sin tilde: `contesto`, `proteccion`, `mexico`). Si no existe, `buscarPalabra` cae a `duracion × 0,42` y la bomba sale desfasada.
- Una bomba nunca antes de 0,52 s (el código lo fuerza). El gancho del beat 1 ancla en `congelar` (≈ 3,2 s).

---

## 5. Componentes nuevos (`utileria/componentesEmbargo.js`)

Mismo patrón que `componentesBanco.js`: función `crearX(padre, opts)` que construye un SVG con `objeto(padre, html, w, h, { sombra })`, clases CSS con prefijo propio para los elementos animables, y un método **`actualizar({ qAlgo, t })`** que fija atributos con `lim()` y `mezcla()` (sin tweens propios). La posición se hace con `.poner({ x, y, s, r, op })`.

**Reutilizar sin tocar** (de `componentesBanco.js` / librería): `crearBannerNotificacion`, `crearBocadilloNota`, `crearSello`, `crearParticulas`, `crearAnillo`, `crearCajaComentario` (con la corrección del beat 16), `SVG_CHECK`, `SVG_X`, `SVG_MONEDA`, `poblarFondoPapel`, `crearAvatarAutorEstilizado`.

| Componente | Tamaño | Qué dibuja | `actualizar({…})` | Beats |
|---|---|---|---|---|
| `crearTarjetaBanco` | 520×330 | Tarjeta «TU BANCO» con chip, saldo `$1.200` + `EJEMPLO`, cadena y candado | `qCadena`, `qSello` (sello `EMBARGO` estampado), `qCandado` (0 abierto → 1 cerrado), `saldo` (texto) | 1, 3, 7, 8 |
| `crearMazo` | 240×260 | Mazo de juez con base | `qGolpe` (cae y rebota), `t` | 1, 5 |
| `crearTerminalPago` | 440×520 | Terminal de cobro con pantalla; tarjeta que se inserta | `qInsertar`, `qRechazo` (pantalla roja `FONDOS NO DISPONIBLES` + parpadeo), `t` | 2 |
| `crearOrdenJudicial` | 400×480 | Documento `ORDEN` con renglones, sello azul y firma | `qSello`, `qCopia` (aparece duplicado), `qResaltar` | 3, 6, 10 |
| `crearLineaCausal` | 600×300 | 3 tarjetas `DEUDA → DEMANDA → SENTENCIA` con flechas | `q1`, `q2`, `q3`, `qSello` | 4 |
| `crearBalanzaJuicio` | 560×420 | Balanza: plato `PRESENTE` (verde) vs plato `AUSENTE` (gris, vacío) | `qAusente`, `qJuez`, `qInclinar` (hacia el que apareció), `qPresente` | 5 |
| `crearCadenaOrden` | 600×460 | Zigzag 2×2: `SENTENCIA → ACREEDOR → BANCO → TU CUENTA`; pulso que viaja por las flechas | `qNodos[4]`, `qViaje` (0-1 a lo largo), `qCandado`, `t` | 6 (plano héroe) |
| `crearDueloCuenta` | 600×420 | Mitad izq. «AL LLEGAR LA ORDEN» (tarjeta con cadena) vs. mitad der. «DESPUÉS» (tarjeta con `?`) | `qIzq`, `qDer`, `qChip` | 7 |
| `crearCuentaConjunta` | 560×420 | 2 tarjetas (`TÚ`, `PAREJA`) y una 3.ª silueta (`FAMILIAR`) unidas por un saldo compartido | `qDinero`, `qPareja`, `qFamiliar`, `qCadena` | 8 |
| `crearEscudoProtegido` | 520×440 | Documento de ingreso (`INGRESO · EJEMPLO`) bajo un escudo verde; chip `TÚ LO RECLAMAS` | `qIngreso`, `qEscudo`, `qChip` | 9 |
| `crearTarjetaPaso` | 560×440 | Tarjeta quieta «PASO n» con ícono grande y texto, + chip final `GUÁRDALO` | `n`, `qIcono`, `qTexto`, `qGuarda`, `t` | 10, 11 |
| `crearResumenPasos` | 560×440 | Recap `3 PASOS` con 3 filas y checks | `q1`, `q2`, `q3`, `qGuarda` | 12 (final) |
| `crearIconoAbogado` | 460×420 | Balanza de justicia + maletín + chip `CLÍNICA LEGAL GRATUITA` | `qIcono`, `qChip`, `qGratis` | 12 |
| `crearDueloAcciones` | 600×420 | Izq. `NO` (retirar todo, pasar a un familiar) vs. der. `SÍ` (hablar con abogado) | `qNo1`, `qNo2`, `qSi`, `qSello` | 13 |
| `crearTarjetaPais` | 560×420 | Documento con chip del país y 2-3 nodos | `qChip`, `qNodos[3]`, `qNota` | 14, 15 |
| (ajuste) `crearCajaComentario` | 580×440 | La de v2, **sin porcentajes inventados** (ver beat 16) | `qShare`, `qVotos`, `qCursor`, `t` | 16 |

**Notas de implementación**
- La cadena es un trazo con `stroke-dasharray` de eslabones o una fila de elipses con borde tinta; debe leerse a 120 px. Se dibuja **encima** de la tarjeta y se «cierra» con `qCadena` de 0 a 1.
- El candado: cuerpo `C.oro` con borde tinta, ojo de cerradura; arco que se levanta con `qCandado`.
- El mazo golpea contra una base: `qGolpe` va de 0 a 1 con rebote corto; en 1 se activa un `crearAnillo`.
- `crearCadenaOrden` es el componente más complejo; construir primero con nodos estáticos y luego animar el pulso.
- Ningún componente debe contener fechas, montos ni nombres reales. Todo monto con `EJEMPLO`.

---

## 6. Especificación por beat

Formato: **Plantilla** · **Héroe** · **Entra por palabra** · **Cámara** · **SFX** · **Testigo / cierre**. Las palabras entre comillas deben existir en `ANCLAS` (comprobar tras el audio). Las plantillas no se repiten en dos beats seguidos.

> Reglas de SFX: los nombres vienen de `cuenta_congelada/guion.json` (`pop_titulo`, `bomba_riser_hit`, `whoosh_corto`, `whoosh_entrada`, `sello_goma`, `clank_metal`, `impacto_suave`, `alerta_ping`, `tecla_maquina`, `click_ui`, `moneda_cae`, `barrido_papel`, `pagina_voltea`, `rasgado_ticket`, `tictac_reloj`, `anillo_tintineo`, `confeti_pop`, `cierre_feliz`, `latido_grave`, `sello_llenado`). **Confirmar que existen en la librería de audio.** Todo beat lleva `pop_titulo` en `enSeg: 0.04` y `bomba_riser_hit` en la palabra bomba.

### Acto 1 · Gancho (fondo `#FFE1D6`)

**B1 · «Si pierdes un juicio por una deuda, el banco puede congelar tu cuenta, y nadie te avisa ese día.»** · Plantilla **B** (corte seco)
- **Fotograma 0 (legible a 120 px):** `crearTarjetaBanco` gigante (`s` ≈ 1.1, ~570 px de ancho) con saldo **`$1.200`** (sello `EJEMPLO`), titular `CUENTA EMBARGADA` ya asentado en ≤ 0,35 s. Nada cubre el fotograma 0.
- **Entra por palabra:** `juicio` → el **mazo** cae a la izquierda (`qGolpe`, anillo); `deuda` → hoja `DEUDA · EJEMPLO` entra desde la derecha; `congelar` → **la cadena cae y se cierra** sobre la tarjeta, el candado hace clic, bomba `CONGELADA`, `fxImpacto` + `sacudidaFuerte`; `nadie` → bocadillo `SIN AVISO` (rojo) con campana tachada; `dia` → chip ámbar `ESE DÍA` con reloj.
- **Cámara:** `punch` fuerte en `congelar`; sin `closeup`.
- **SFX:** `impacto_suave` en `juicio`; `clank_metal` + `bomba_riser_hit` en `congelar`; `alerta_ping` en `nadie`; `whoosh_entrada` al final.
- **Testigo:** `CONGELADA`, candado cerrado + cadena. Avatar izq, alerta.

**B2 · «Un lunes pagas el súper, la tarjeta dice fondos no disponibles, y tu sueldo está ahí pero no puedes tocarlo.»** · Plantilla **F** (panel UI)
- **Héroe:** `crearTerminalPago` (≥ 420 px de alto) con la tarjeta del B1 entrando.
- **Entra por palabra:** `lunes` → bocadillo `LUNES`; `pagas` → la tarjeta se inserta (`qInsertar`); `fondos` → la pantalla parpadea y se vuelve roja con `FONDOS NO DISPONIBLES`; `disponibles` → bomba `RECHAZADA`; `sueldo` → `crearBannerNotificacion` `+$1.200 SUELDO` (con `EJEMPLO`) aparece encima del terminal; `tocarlo` → la cadena del B1 cae sobre el banner.
- **Cámara:** `closeup` suave (1.10) a la pantalla del terminal en `fondos`.
- **SFX:** `tecla_maquina` en `pagas`; `alerta_ping` en `fondos`; `clank_metal` en `tocarlo`.

**B3 · «No es un error del banco. Se llama embargo: es una orden de un juez, y el banco está obligado a cumplirla.»** · Plantilla **A** (héroe solo)
- **Héroe:** `crearTarjetaBanco` con el **sello `EMBARGO` gigante** estampándose (≥ 400 px de ancho, `s` ≥ 1.1). Es el fotograma «capturable» del acto 1.
- **Entra por palabra:** `error` → bocadillo `¿ERROR?` tachado en rojo; `embargo` → **sello `EMBARGO` cae** (bomba `EMBARGO`, `fxImpacto`); `orden` → `crearOrdenJudicial` (`s` ~ 0.55) baja desde arriba con sello azul; `juez` → mazo pequeño golpea (apoyo); `obligado` → chip azul `EL BANCO OBEDECE`.
- **Cámara:** `closeup` 1.14 al sello en `embargo`. Sin `sacudidaFuerte` (ya hubo una en B1).
- **SFX:** `sello_goma` + `bomba_riser_hit` en `embargo`; `barrido_papel` en `orden`.
- **Testigo:** `CONGELADA` (sello). Avatar izq, alerta.

### Acto 2 · Cómo llegas (fondo `#D6E4F5`)

**B4 · «Esto no pasa de un día para otro: primero hay una deuda, luego una demanda y luego una sentencia.»** · Plantilla **C** (cascada de 3)
- **Héroe:** `crearLineaCausal`, 3 tarjetas en fila con flechas.
- **Entra por palabra:** `primero` → badge `1`; `deuda` → tarjeta 1 `DEUDA`; `demanda` → tarjeta 2 `DEMANDA`; `sentencia` → tarjeta 3 `SENTENCIA` con sello azul (bomba `SENTENCIA`).
- **Cámara:** paneo horizontal de izquierda a derecha siguiendo la cascada.
- **SFX:** `pagina_voltea` en cada tarjeta; `sello_goma` + `bomba_riser_hit` en `sentencia`.
- **Testigo:** `EN JUICIO`. Avatar der, explica.

**B5 · «Muchas sentencias salen porque la persona nunca contestó la demanda, y el juez da la razón al que sí apareció.»** · Plantilla **E** (zoom a detalle)
- **Héroe:** `crearBalanzaJuicio` (≥ 460 px de ancho).
- **Entra por palabra:** `sentencias` → pila de hojas `SENTENCIA` al fondo (ambiente); `contesto` → el plato `AUSENTE` queda vacío con `?` y sello ámbar `NO CONTESTÓ` (bomba); `juez` → mazo pequeño; `razon` → la balanza **se inclina** hacia el que apareció; `aparecio` → chip verde `SÍ APARECIÓ` con check.
- **Cámara:** `closeup` 1.30-1.35 al plato vacío en `contesto` (zoom con propósito), vuelta suave.
- **SFX:** `alerta_ping` en `contesto`; `impacto_suave` en `razon`.
- **`[VERIFICAR]`** que «sentencia por no contestar» sea una afirmación válida en el país del público antes de grabar; si no, cambiar el texto (no el visual).

**B6 · «Con la sentencia, el acreedor manda la orden al banco, y el banco congela lo que haya en ese momento.»** · Plantilla **D** (red de nodos) · **PLANO HÉROE DEL VIDEO**
- **Héroe:** `crearCadenaOrden`, zigzag 2×2 (≥ 560 px de ancho): `SENTENCIA` (azul) → `ACREEDOR` (gris) → `BANCO` (azul) → `TU CUENTA` (tarjeta con candado).
- **Entra por palabra:** `sentencia` → nodo 1 se enciende; `acreedor` → nodo 2; `orden` → una **orden** (documento mini) **viaja** por la flecha; `banco` → nodo 3 se enciende; `congela` → el candado de TU CUENTA **se cierra** (bomba `CONGELA`, `fxImpacto`); `momento` → chip ámbar `AHORA`.
- **Cámara:** el **`closeup` más lento del video** hacia `TU CUENTA` (zoom 1.07, `vuelta: false`).
- **Cierre:** **fotograma quieto ≥ 2,5 s** con la cadena completa (captura = guardado).
- **SFX:** `barrido_papel` en `orden`; `clank_metal` + `bomba_riser_hit` en `congela`; `latido_grave` suave bajo la última frase.
- **Testigo:** `EN JUICIO`. Avatar der, explica.

### Acto 3 · Qué se congela (fondo `#FDEBC8`)

**B7 · «Se congela lo que hay en la cuenta cuando llega la orden, no lo que entre después sin límite.»** · Plantilla **B** (duelo dividido)
- **Héroe:** `crearDueloCuenta` (≥ 560 px). Izquierda `AL LLEGAR LA ORDEN`: tarjeta con `$1.200` y cadena. Derecha `DESPUÉS`: tarjeta con un `?` grande y el chip `DEPENDE` (**no mostrarla como «libre»** hasta verificar).
- **Entra por palabra:** `congela` → cadena cae a la izquierda; `hay` → el `$1.200` late (bomba `LO QUE HAY`); `llega` → sello `ORDEN` en la esquina; `despues` → entra la mitad derecha con `?`; `limite` → chip `DEPENDE DE TU CASO`.
- **Cámara:** movimiento lateral entre mitades; `punch` en `hay`.
- **SFX:** `clank_metal` en `congela`; `whoosh_corto` en `despues`.
- **`[VERIFICAR]`** antes de cambiar el chip de `DEPENDE` por una afirmación.

**B8 · «Si la cuenta es conjunta, el dinero de tu pareja o tu familiar también puede quedar atrapado.»** · Plantilla **A** (héroe solo)
- **Héroe:** `crearCuentaConjunta` (≥ 480 px): dos tarjetas `TÚ` y `PAREJA` sobre un saldo compartido; una tercera silueta `FAMILIAR`.
- **Entra por palabra:** `conjunta` → las dos tarjetas se unen; `dinero` → saldo compartido `$1.200 · EJEMPLO` en medio; `pareja` → silueta resaltada (oro); `familiar` → tercera silueta; `atrapado` → **cadena cae sobre las dos** (bomba `ATRAPADO`).
- **Cámara:** `punch` en `atrapado`; sin `sacudidaFuerte` (B6 ya usó el golpe; recuerda 1 cada 3).
- **SFX:** `moneda_cae` en `dinero`; `clank_metal` en `atrapado`.
- **Testigo:** `ORDEN ACTIVA`. Avatar izq, duda.

**B9 · «Algunos ingresos, como ciertos beneficios del gobierno, suelen tener protección especial; pero tienes que reclamarla.»** · Plantilla **E** (zoom a detalle)
- **Héroe:** `crearEscudoProtegido`: documento genérico `INGRESO · EJEMPLO` bajo un **escudo verde**.
- **Entra por palabra:** `ingresos` → el documento entra; `beneficios` → etiqueta `BENEFICIO`; `gobierno` → icono de edificio azul genérico; `proteccion` → **escudo verde se cierra** sobre el documento (bomba `PROTEGIDO`); `reclamarla` → chip ámbar `TÚ LO RECLAMAS`.
- **Cámara:** `closeup` 1.25 al escudo en `proteccion`.
- **No dibujar:** ninguna lista de beneficios concretos ni cifras de protección hasta tener la verificación de §9 del plan.
- **SFX:** `cierre_feliz` suave en `proteccion`.

### Acto 4 · Qué hacer (fondo `#CFF1DC`)

**B10 · «Primero: pide a tu banco y al juzgado una copia de la orden. Sin papel, no hay forma de discutirla.»** · Plantilla **F** (panel UI) · tarjeta quieta
- **Héroe:** `crearTarjetaPaso` n=1: `crearOrdenJudicial` con **lupa** y dos chips `BANCO` y `JUZGADO`.
- **Entra por palabra:** `primero` → badge `PASO 1`; `banco` → chip `BANCO`; `juzgado` → chip `JUZGADO`; `copia` → la orden **se duplica** (bomba `PIDE COPIA`); `papel` → sello verde `TENGO COPIA`; `discutirla` → globo `¿QUÉ DICE LA ORDEN?`.
- **Cierre:** tarjeta **quieta ≥ 2 s** con `PASO 1 · GUÁRDALO` (chip dorado).
- **Testigo:** `RECLAMANDO`, candado empieza a abrirse (≈ 15 %). Avatar der, explica.
- **SFX:** `click_ui` en los chips; `sello_goma` en `papel`.

**B11 · «Segundo: revisa si tu dinero entra en lo protegido y presenta ese reclamo por escrito.»** · Plantilla **C** (cascada de 3)
- **Héroe:** `crearTarjetaPaso` n=2 con 3 tarjetas: `MI INGRESO` → `¿PROTEGIDO?` → `RECLAMO POR ESCRITO`.
- **Entra por palabra:** `segundo` → badge `PASO 2`; `protegido` → tarjeta 2 con el escudo del B9 en pequeño; `reclamo` → tarjeta 3 (bomba `RECLAMA`); `escrito` → pluma/hoja con sello `POR ESCRITO`.
- **Cierre:** tarjeta quieta ≥ 2 s con `PASO 2 · GUÁRDALO`.
- **Testigo:** candado ≈ 35 %. Avatar der, explica.
- **SFX:** `pagina_voltea` entre tarjetas; `sello_goma` en `escrito`.

**B12 · «Tercero: habla con un abogado o una clínica legal gratuita antes de mover dinero a otra cuenta.»** · Plantilla **A** (héroe solo) · **recap quieto**
- **Héroe (primera mitad):** `crearIconoAbogado` gigante (≥ 440 px) con chip `CLÍNICA LEGAL GRATUITA`.
- **Entra por palabra:** `tercero` → badge `PASO 3`; `abogado` → icono entra (bomba `ABOGADO`); `clinica` → chip azul `CLÍNICA LEGAL`; `gratuita` → sello verde `GRATIS`; `mover` → flecha de dinero con X roja pequeña (apoyo).
- **Segunda mitad (≥ 3 s):** `crearResumenPasos` **quieto** con los 3 pasos y checks; chip `GUÁRDALO`. **Este es el fotograma de captura del video.**
- **Guion:** forzar `duracionMinSeg: 7.0` y `pausaPostSeg: 1.2` (la locución dura ≈ 5 s; el recap necesita ≥ 3 s sin voz).
- **Testigo:** candado ≈ 55 %. Avatar der, feliz.
- **SFX:** `anillo_tintineo` en `abogado`; `cierre_feliz` al abrir el recap.

**B13 · «Y no retires todo corriendo ni lo pases a un familiar: eso puede empeorar tu caso.»** · Plantilla **B** (duelo dividido)
- **Héroe:** `crearDueloAcciones`: izquierda `NO` (rojo) con dos tarjetas `RETIRAR TODO` y `PASARLO A UN FAMILIAR`; derecha `SÍ` (verde) con `HABLAR CON UN ABOGADO`.
- **Entra por palabra:** `retires` → tarjeta `RETIRAR TODO` con X roja (bomba `NO LO HAGAS`); `corriendo` → líneas de velocidad; `familiar` → segunda tarjeta tachada; `empeorar` → sello ámbar `PUEDE EMPEORAR`; el lado `SÍ` entra al final con check.
- **Cámara:** `punch` suave; sin `sacudidaFuerte`.
- **No dibujar** la palabra «fraude» ni afirmaciones legales fuertes: queda `[VERIFICAR]` en el plan.
- **SFX:** `rasgado_ticket` en `retires`; `alerta_ping` en `empeorar`.
- **Testigo:** candado ≈ 70 %. Avatar der, alerta.

### Acto 5 · País (fondo `#C6E4FF`)

**B14 · «En Estados Unidos, el acreedor normalmente necesita una sentencia antes de embargar tu cuenta bancaria.»** · Plantilla **E** (zoom a detalle)
- **Héroe:** `crearTarjetaPais('EE. UU.')`: documento `SENTENCIA` con el chip `NORMALMENTE`.
- **Entra por palabra:** `estados`/`unidos` → chip `EE. UU.` en azul (bomba `EE. UU.` en `unidos`); `acreedor` → silueta gris; `normalmente` → chip ámbar `NORMALMENTE`; `sentencia` → documento con sello; `embargar` → cadena parcial (solo se insinúa).
- **Texto en pantalla (≥ 22 px):** `Varía según el estado` (nota que acompaña a la voz).
- **Cámara:** `closeup` 1.20 al chip `NORMALMENTE`.
- **SFX:** `sello_goma` en `sentencia`.
- **`[VERIFICAR]`** con fuente oficial antes de grabar.

**B15 · «En México el embargo también pasa por un juez; revisa qué pide tu entidad y qué tipo de deuda es.»** · Plantilla **D** (red de nodos)
- **Héroe:** `crearTarjetaPais('MÉXICO')`: nodos `JUEZ` → `BANCO` → `TÚ`, con chip `TIPO DE DEUDA`.
- **Entra por palabra:** `mexico` → chip verde `MÉXICO` (bomba); `embargo` → sello pequeño `EMBARGO`; `juez` → nodo `JUEZ`; `entidad` → chip `TU ENTIDAD`; `deuda` → chip `TIPO DE DEUDA`.
- **Texto en pantalla:** `Varía según tu entidad y tu deuda`.
- **Cámara:** paneo suave de nodo a nodo.
- **SFX:** `click_ui` en cada nodo.
- **Testigo:** `DEPENDE`. Avatar izq, explica.
- **`[VERIFICAR]`** con fuente oficial.

### Acto 6 · Cierre (fondo `#B9F2D4`)

**B16 · «Guarda este video y mándaselo a quien tenga una deuda sin pagar. Y dime en comentarios: ¿te congelaron una cuenta alguna vez?»** · Plantilla **F** (panel UI) · **tarjeta quieta ≥ 3 s**
- **Héroe:** `crearCajaComentario` adaptada: rótulo superior `MÁNDASELO A QUIEN TENGA UNA DEUDA` con icono de compartir; input con el texto `¿TE CONGELARON UNA CUENTA ALGUNA VEZ?`; **dos chips sin porcentajes**: `SÍ, A MÍ` y `A ALGUIEN QUE CONOZCO`.
- **Corrección importante:** el componente de v2 muestra barras con **78 % / 22 %** que son inventadas. En este video **no pongas porcentajes ni barras de votos**: son datos falsos presentados como encuesta. Si quieres movimiento, usa los chips con un pulso suave.
- **Entra por palabra:** `guarda` → rótulo de compartir y bomba `GUÁRDALO`; `mandaselo` → icono de compartir pulsa; `deuda` → chip `DEUDA`; `comentarios` → cursor parpadeando; `congelaron` → candado pequeño sobre el input.
- **Aviso legal:** texto pequeño inferior `Informativo · no es asesoría legal · varía por país y estado` (≥ 22 px, ~2 líneas). Va en pantalla y en el copy, **no** como última frase de la voz.
- **Cierre:** **quieto ≥ 3 s**. Avatar der, saludo, `s` 1.14. Testigo: `PREPARADO`, candado abierto.
- **SFX:** `confeti_pop` en `guarda`; `cierre_feliz` en `congelaron`.

---

## 7. Audio y estructura del `guion.json`

Estructura copiada de `cuenta_congelada/guion.json` (leída):

```json
{
  "voz": { "motor": "qwen3tts", "modelo": "Qwen/Qwen3-TTS-12Hz-0.6B-Base",
           "referenciaWav": "libreria/audio/voces/narrador_principal.wav",
           "referenciaJson": "libreria/audio/voces/narrador_principal.json",
           "textoReferencia": null, "idioma": "es", "perfil": "narrador_principal" },
  "musica": { "pista": "fondo_aval_v1", "archivo": "libreria/audio/musica/fondo_aval_v1.wav", "loop": true,
              "volumenDb": -8,
              "ducking": { "threshold": 0.03, "ratio": 4.5, "attack": 15, "release": 220 },
              "fadeInSeg": 0.3, "fadeOutSeg": 0.6 },
  "beats": [ { "id": "beat_01", "titularSugerido": "…", "texto": "…",
               "pausaPreSeg": 0.08, "pausaPostSeg": 0.32, "duracionMinSeg": 4.7,
               "sfx": [ { "nombre": "pop_titulo", "enSeg": 0.04, "volumenDb": -6, "clase": "titulo" } ] } ]
}
```

- **Música oficial audible y con huella distinta:** `fondo_aval_v1.wav` (124 BPM, Em→G, `-15.7 dB` nativo) con `volumenDb: -8` según `reglas/limites_duros.json` (prohibidos los scripts generadores locales; distinta de `fondo_hielo_v1` y `fondo_adictivo_v1`).
- **Voz:** `narrador_principal` (única disponible).
- **SFX:** usar los de §6, con volúmenes de `cuenta_congelada` como referencia (títulos −6/−7 dB; bomba −7 dB; UI −10/−11 dB; ambiente −11/−13 dB).
- **`duracionMinSeg`:** valores de §1; el del B12 en 7.0. `pausaPostSeg`: 0.32 por defecto; 1.2 en el B12; 0.4 en el B16.

---

## 8. Cómo ejecutarlo (orden de trabajo para el modelo)

**Antes de escribir una línea de código**, leer: `reglas/API_LIBRERIA.md`, `bancos_llaman_v2/utileria/bancos.js`, `…/componentesBanco.js`, `…/beats/beat_02.js` y `beat_11.js`, `cuenta_congelada/TRASPASO_cuenta_congelada.md` y `@libreria/papel2d/index.js`.

1. **Crear la estructura:** `proyectos/cuenta_embargada/` con `guion.json`, `proyecto.json`, `proyecto.js`, `index.html` (720×1280), `utileria/` y `beats/` (16 archivos). Clonar `proyecto.js`, `index.html` y `proyecto.json` de `bancos_llaman_v2` y ajustar a 16 beats y al color de fondo del acto 1. **Snapshot** antes de cambios grandes (`.snapshots/AAAAMMDD_…`).
2. **Clonar `bancos.js` → `embargo.js`:** cambiar `TOTAL_BEATS` a 16; `ACTOS` a los 6 de §3.2/§3.3; `COREOGRAFIA_AVATAR`, `BOMBAS`, `TITULO`, `NODOS_CAMARA_ACTO` por las de §3-§4; el testigo mini-hoja por la mini-tarjeta con candado/cadena (clases `.mp-tb-…`); la rama de estados del testigo en `actualizarMundoPersistente` por la tabla de §3.2. Mantener `TRANSICIONES = {}`. Ajustar `transicionEntre` (`n === 16`). **No tocar el proyecto original.**
3. **`fuentes.js`:** copiar tal cual de v2.
4. **`componentesEmbargo.js`:** crear primero `crearTarjetaBanco`, `crearOrdenJudicial`, `crearMazo` (los usan beats 1-3 y 6), luego el resto. Verificar cada uno en un beat de prueba antes de seguir.
5. **Audio:** generar voz, anclas y bombas con los comandos de `cuenta_congelada` (§4 de su traspaso): `node scripts/generar_audio.mjs --proyecto=cuenta_embargada` y `npm run anclas:palabras -- --proyecto=cuenta_embargada`. En `bancos_llaman_v2` los títulos y bombas viven en `embargo.js`, así que **no hace falta** el post-proceso `definir_bombas.mjs` de `cuenta_congelada`; **confirmar cuál aplica en `reglas/API_LIBRERIA.md`**. Después de las anclas, **comprobar que cada `palabra:` de §4 existe** en `anclasPalabras.js`.
6. **Orden de construcción de beats:** **B6 (plano héroe)**, **B1 (gancho)**, **B12 (recap)** y **B16 (cierre)**; luego 2-5, 7-11, 13-15.
7. **Revisión visual por tandas** (1-4, 5-8, 9-12, 13-16) con `node scripts/ver_beats.mjs --proyecto=cuenta_embargada --beats=1..4` y abrir `salida/cuenta_embargada/ver_beats.png`. Corregir y repetir hasta pasar §9.
8. **QA completo:** `node scripts/auditoria_qa.mjs --proyecto=cuenta_embargada`, mezcla pro (`npm run mezcla:pro -- --proyecto=cuenta_embargada --publicar`), render (`node scripts/render_video.mjs --proyecto=cuenta_embargada --incremental`) y verificar el MP4 fotograma a fotograma.
9. **Estado:** `node scripts/estado_plan.mjs --proyecto=cuenta_embargada` (usado en v2) o el `actualizar_estado.mjs` de `cuenta_congelada`; marcar tandas con `--visto=…`. Confirmar cuál existe.
10. **Escucha humana final** de la mezcla antes de publicar.

---

## 9. QA gráfico que el modelo debe aplicar con visión (aprobar/rechazar)

**Por beat, en `ver_beats.png` (5 fotogramas por beat):**
1. A 120 px y sin sonido, ¿se entiende la idea del beat? (Si no, rechazado.)
2. ¿El héroe mide ≥ 396 px de ancho o hay una cifra/palabra gigante?
3. ¿Cada objeto entra en **su** palabra y no todos a la vez?
4. ¿Hay un evento visual nuevo al menos cada 1,2 s?
5. ¿La plantilla es distinta a la del beat anterior?
6. ¿El avatar mira al héroe?
7. ¿Los colores respetan §3.1?
8. ¿Hay cifras sin `EJEMPLO`, logos reales, porcentajes inventados, emojis o textos cortados?

**Zonas (intersección de las reglas de `BIBLIA_GRAFICA` y de `cuenta_congelada`):** titular y 64-236 · bomba y 240-340 · héroe y 380-830 (puede invadir 340-845 solo en beats de impacto) · subtítulos y 872-960 · nada importante en y > 980 ni x > 674 · testigo en (618, 276) sin chocar con la bomba.

**Específico de este video:**
- B1: el fotograma 0 muestra la tarjeta, `$1.200` y el titular, **sin nada encima**; el titular queda quieto en ≤ 0,35 s.
- B6, B12 (recap) y B16: ≥ 2,5-3 s de fotograma quieto con la tarjeta completa.
- B3: el sello `EMBARGO` cae justo en la palabra «embargo».
- B7 y B14-B15: no se muestra ninguna regla legal como verificada si en el plan sigue en `[VERIFICAR]`.
- B16: sin barras de votos ni porcentajes.
- Total de `sacudidaFuerte`: B1 y (opcional) B6 y B13; no más.

**Si algo falla:** corregir el código de ese beat, regenerar `ver_beats.png`, volver a revisar. No marcar `--visto` hasta pasar los 8 puntos.

---

## 10. Prohibiciones para el modelo

- No usar `Math.random`, `Date.now`, `performance.now`, `requestAnimationFrame` ni `transition` CSS.
- No introducir hex fuera de `C` (salvo fondos y pintura de §3).
- No dibujar logos ni marcas reales de bancos, juzgados o agencias de cobranza.
- No afirmar en pantalla nada marcado `[VERIFICAR]` en el plan hasta que esté verificado.
- No inventar porcentajes, encuestas ni montos sin `EJEMPLO`.
- No tocar otros proyectos de `proyectos/` (hay otra sesión trabajando en `buffett_como_respirar` según el traspaso de `cuenta_congelada`).
- No cambiar la locución: si una palabra ancla falta, avisar y proponer el cambio, no improvisar en código.

---

## 11. Lo que este anexo NO resuelve

- **Verificación legal:** sigue pendiente §9 del plan maestro. El anexo solo marca dónde se nota.
- **API real de la librería:** firmas deducidas del uso en `bancos.js`; si difieren, manda `API_LIBRERIA.md`.
- **Calidad final del dibujo:** los SVG de los componentes nuevos hay que iterarlos con el `ver_beats.png`; no puedo garantizar que la primera versión pase.
- **Música y SFX:** nombres tomados de `cuenta_congelada`; no verifiqué que los archivos existan ni cómo se genera la pista nueva.
- **Rendimiento:** el diseño sigue la fórmula de tu mejor video, pero no hay garantía de que explote.

---

## 12. Estado

- [ ] Elegir idea (A) y gancho; verificar datos legales
- [ ] Correcciones del guion de §1 aplicadas en `guion.json`
- [ ] Estructura del proyecto + snapshot
- [ ] `embargo.js` (actos, testigo, tablas)
- [ ] `componentesEmbargo.js` (primero los 3 base)
- [ ] Música nueva
- [ ] Voz + anclas; palabras de §4 comprobadas
- [ ] Beats 6, 1, 12, 16
- [ ] Beats 2-5 · 7-11 · 13-15
- [ ] Revisión visual por tandas (§9)
- [ ] QA, mezcla pro, render, MP4 verificado
- [ ] Escucha humana final
