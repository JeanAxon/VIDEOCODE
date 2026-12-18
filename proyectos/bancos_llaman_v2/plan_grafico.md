# PLAN GRÁFICO — `bancos_llaman_v2` (12 beats)

> Base común: `..\bancos_llaman_original\BIBLIA_GRAFICA.md`. Estilo: **Papel 2D Cinético v4**, igual que `rentar_vs_comprar_casa`, con héroes grandes, revelación palabra por palabra y hilo visual propio.
> **No cambia ninguna locución** de `plan.md`. Mantiene la intención de la versión B: *otra gramática visual que el original* para que la prueba A/B compare ideas y no solo el mismo dibujo.

---

## 0. Revisión del plan actual (solo lo gráfico)

| Hallazgo | Por qué importa | Qué se hace |
|---|---|---|
| Estética «fondo oscuro + verde neón» y *prompts* de IA | No se parece a la casa y el motor no los ejecuta | Pasa a piezas de papel con componentes, palabra de entrada y cámara |
| Cada beat tiene un solo ícono | Poca riqueza y poca dirección | Héroe + apoyo + revelación por palabra |
| Beats con **dos ideas** (2: ojo *y* ofertas; 10 y 11: dos consejos cada uno) | Diluye el mensaje y el «guardable» | Una idea héroe por beat; la segunda entra como apoyo después |
| Beat 8 termina en «…un contrato…» pero el visual pide «socios comerciales» | La frase de la voz que menciona los *socios comerciales* está en el guion, pero se corta en el storyboard | Se ancla a la palabra `socios`; **confirmar** que el audio del beat 8 la incluye |
| El beat 9 (`¿de cuál salió el tuyo?`) es la grieta del debate | Es el momento más compartible y hoy es un ícono con flechas | Se convierte en el **plano héroe del video** (el más grande y quieto) |
| Beats 10–11 son lo «guardable» | Hoy no hay forma de capturarlos | Tarjetas **quietas ≥ 3 s** con `PASO 1` / `PASO 2` |
| Sin hilo visual | No se siente progresión | **Testigo-carpeta** que cambia de estado |

## 1. Gramática visual propia (la que lo distingue del original)

**Metáfora:** *expediente y pantallas*. Tu dato es una **carpeta con tu nombre** que cambia de etiqueta, se mete en listas, se vende y finalmente **tú la recuperas**. Se combina con **pantallas de teléfono reales simuladas** (llamada entrante, ajustes, comentarios), que son los dos recursos del plan original de v2.

**Materiales:** papel manila (`C.crema` / `C.arena`), sellos de oficina grandes, post-its (globos), clips. Menos red/radar que el original, más objetos de oficina.

**Hilo visual / testigo (618, 276):** **mini-carpeta** con etiqueta que cambia con la historia.

| Acto | Beats | Estado del testigo | Fondo | Acento |
|---|---|---|---|---|
| 1 · Suena | 1–3 | `CLIENTE` (gris) | `#C6E4FF` | `C.ambar` |
| 2 · Tu banco | 4–5 | `PRESTABLE` (verde) | `#C4F2E8` | `C.verde` |
| 3 · Los listados | 6–7 | `EN LISTA` (oro) → `VENDIDO` | `#BFD9FF` | `C.azul` |
| 4 · ¿De dónde? | 8–9 | `¿FUENTE?` (violeta, parpadea) | `#C2EAFF` | `C.violeta` |
| 5 · Recupera el control | 10–12 | `TUYO` (verde) | `#B9F2D4` | `C.verde` |

## 2. Coreografía del avatar (3 cambios de costado)

| Beats | Lado | Modo | Escala |
|---|---|---|---|
| 1–3 | izq | alerta / explica / duda | 1.04–1.06 |
| 4–6 | der | explica / explica / duda | 1.04 |
| 7–9 | izq | alerta / duda / duda | 1.04 |
| 10–11 | der | feliz / explica | 1.04–1.06 |
| 12 | der | saludo | 1.14 |

## 3. Tablas de código

```js
export const BOMBAS = {
  1:  { texto: 'SUENA',        fondo: C.ambar,   color: C.tinta,  fs: 72, palabra: 'suena',       occ: 0 },
  2:  { texto: 'OFERTAS',      fondo: C.verde,   color: C.blanco, fs: 66, palabra: 'ofertas',     occ: 0 },
  3:  { texto: 'NO ES EL MIC', fondo: C.rojo,    color: C.blanco, fs: 54, palabra: 'microfono',   occ: 0 },
  4:  { texto: 'RECLASIFICA',  fondo: C.verde,   color: C.blanco, fs: 56, palabra: 'reclasifica', occ: 0 },
  5:  { texto: 'PRESTABLE',    fondo: C.oro,     color: C.tinta,  fs: 64, palabra: 'prestar',     occ: 0 },
  6:  { texto: 'HISTORIAL',    fondo: C.azul,    color: C.blanco, fs: 64, palabra: 'historial',   occ: 0 },
  7:  { texto: 'VENDIDO',      fondo: C.rojo,    color: C.blanco, fs: 72, palabra: 'comprar',     occ: 0 },
  8:  { texto: 'SOCIOS',       fondo: C.violeta, color: C.blanco, fs: 70, palabra: 'socios',      occ: 0 },
  9:  { texto: '¿DE CUÁL?',    fondo: C.violeta, color: C.blanco, fs: 70, palabra: 'cual',        occ: 0 },
  10: { texto: 'NO AUTORIZO',  fondo: C.verde,   color: C.blanco, fs: 56, palabra: 'autorizas',   occ: 0 },
  11: { texto: 'PREGUNTA',     fondo: C.azul,    color: C.blanco, fs: 66, palabra: 'pregunta',    occ: 0 },
  12: { texto: '¿CASUALIDAD?', fondo: C.oro,     color: C.tinta,  fs: 52, palabra: 'casualidad',  occ: 0 },
};

export const TITULO = {
  1:  { texto: 'DÍA DE PAGO',               acento: 'PAGO',        color: C.ambar },
  2:  { texto: 'TE MANDAN OFERTAS',         acento: 'OFERTAS',     color: C.verde },
  3:  { texto: 'EL MICRÓFONO NO ES',        acento: 'NO ES',       color: C.rojo },
  4:  { texto: 'TU BANCO TE RECLASIFICA',   acento: 'RECLASIFICA', color: C.verde },
  5:  { texto: 'SE LE PUEDE PRESTAR',       acento: 'PRESTAR',     color: C.oroBorde },
  6:  { texto: 'EL BURÓ NO SABE TU SUELDO', acento: 'NO SABE',     color: C.azul },
  7:  { texto: 'TU NOMBRE SE VENDE',        acento: 'SE VENDE',    color: C.rojo },
  8:  { texto: 'LA LETRA PEQUEÑA',          acento: 'PEQUEÑA',     color: C.violeta },
  9:  { texto: '¿DE CUÁL SALIÓ EL TUYO?',   acento: 'DE CUÁL',     color: C.violeta },
  10: { texto: 'PASO 1: APAGA',             acento: 'APAGA',       color: C.verde },
  11: { texto: 'PASO 2: PREGUNTA',          acento: 'PREGUNTA',    color: C.azul },
  12: { texto: '¿MISMO DÍA O CASUALIDAD?',  acento: 'CASUALIDAD',  color: C.oroBorde },
};
```

## 4. Especificación por beat

Formato: **Plantilla** · **Héroe** (≥ 55 % ancho) · **Entra por palabra** · **Cámara** · **Cierre visual**.

### Acto 1 · Suena

**B1 — «Cae tu sueldo y ni siquiera has salido del cajero cuando suena el teléfono.»** · Plantilla **B** (corte seco)
- **Fotograma 0:** mitad superior = **notificación** `+$1.200 SUELDO` en mono gigante (con `EJEMPLO`); mitad inferior = silueta de **cajero automático** con tu avatar-chip saliendo. Texto fijo `DÍA DE PAGO`.
- **Entra por palabra:** `sueldo` → notificación cae; `cajero` → el cajero escupe la tarjeta; `suena` → **corte seco** (barrido vertical con inercia, sin cortinilla) a la **pantalla de llamada entrante** `BANCO · llamando…`, que **vibra**, con cronómetro `00:07` desde el depósito.
- **Cámara:** `punch` fuerte en `suena`; `sacudidaFuerte` (es el golpe de arranque).
- **Sin meme:** el golpe lo da el corte depósito → llamada.

**B2 — «Tu banco ve cómo llega tu dinero. Y su sistema no pierde el tiempo: te manda ofertas de crédito.»** · Plantilla **C**
- **Héroe:** **edificio-banco con ojo** sobre una barra de saldo que sube (≥ 450 px).
- **Entra por palabra:** `banco` → edificio; `ve` → ojo se abre; `llega` → barra de saldo sube; `ofertas` → **3 folletos** `PREAPROBADA` / `A TU MEDIDA` / `0 % PRIMER MES · EJEMPLO` salen volando hacia ti.
- **Cámara:** `closeup` suave al ojo; en `ofertas`, paneo a los folletos.

**B3 — «No, el micrófono no tiene nada que ver. La razón es más sencilla. Y bastante más incómoda.»** · Plantilla **A**
- **Héroe:** micrófono de papel (alto ≥ 380 px).
- **Entra por palabra:** `no` → **X roja estampada** + sello `MITO`; `sencilla` → el micrófono se agrieta; `incomoda` → la grieta deja ver **una carpeta asomando por detrás** (teaser del expediente) con post-it ámbar `MÁS INCÓMODO`.
- **Cámara:** `sacudidaFuerte` en la X; `closeup` a la grieta en `incomoda`.
- **Testigo:** carpeta gris `CLIENTE`.

### Acto 2 · Tu banco

**B4 — «Cada depósito que recibes queda a la vista de tu banco. Cuando tus ingresos crecen o llegan con regularidad, el sistema te reclasifica.»** · Plantilla **F**
- **Héroe:** **tu expediente** (carpeta manila grande, ≥ 440 px) con tu avatar-chip en la pestaña.
- **Entra por palabra:** `deposito` → una **hoja de depósito** entra a la carpeta (`meter`); `regularidad` → 3 hojas apiladas con etiqueta `REGULAR`; `reclasifica` → la etiqueta cambia **gris `CLIENTE` → verde `RECLASIFICADO`** con sello.
- **Cámara:** `closeup` a la etiqueta en `reclasifica`.

**B5 — «…dejas de ser un cliente más y pasas a ser alguien a quien se le puede prestar. Y de pronto aparecen la tarjeta preaprobada y el préstamo "a tu medida".»** · Plantilla **B**
- **Héroe:** **dos bandejas de oficina**: `CLIENTES` (gris) y `SE LE PUEDE PRESTAR` (oro, enorme). Tu carpeta se **desplaza de una a otra**.
- **Entra por palabra:** `dejas` → la carpeta sale de la bandeja gris; `prestar` → entra a la bandeja dorada y **barra de límite** se llena (`$5.000 · EJEMPLO`); `tarjeta` → tarjeta `PREAPROBADA`; `prestamo` → post-it `A TU MEDIDA`.
- **Cámara:** movimiento horizontal siguiendo la carpeta.
- **Testigo:** pasa a verde `PRESTABLE`.

### Acto 3 · Los listados

**B6 — «Ahora bien, los burós de crédito no saben cuánto ganas ni cuánto guardas. Lo que tienen es tu historial: qué debes y si pagas a tiempo.»** · Plantilla **B**
- **Héroe:** **pantalla dividida** (≥ 600 px de ancho total): izquierda verde `TIENE`, derecha roja `NO TIENE`.
- **Entra por palabra:** `ganas` → fila `SUELDO` **tachada** a la derecha; `guardas` → fila `SALDO` tachada; `historial` → título `TIENE` se ilumina; `debes` → ✔ `DEUDAS`; `pagas` → ✔ `PAGOS A TIEMPO`.
- **Cámara:** movimiento lateral entre mitades; `punch` en cada tachado.

**B7 — «Y eso ya vale oro: otras empresas pueden comprar listados de gente que paga bien. Tú eres uno de esos nombres.»** · Plantilla **C**
- **Héroe:** **lista de contactos** con etiqueta `PAGA A TIEMPO` (≥ 420 px).
- **Entra por palabra:** `oro` → lluvia de monedas; `comprar` → la lista se **empaqueta en una caja con cinta** y viaja a un edificio, **sello `VENDIDO`** estampado (anillo + `fxImpacto`); `nombres` → se abre la lista y **tu nombre** queda encerrado en círculo rojo.
- **Cámara:** `closeup` al círculo en `nombres`.
- **Testigo:** `EN LISTA` oro → `VENDIDO`.

### Acto 4 · ¿De dónde?

**B8 — «¿Y esas llamadas de bancos donde jamás has tenido cuenta? Tu número pudo salir de un formulario, una tienda, una app o un contrato…»** · Plantilla **E**
- **Héroe:** **captura de contrato** largo y ligeramente inclinado (el segundo recurso «real» del plan).
- **Entra por palabra:** `llamadas` → llamada entrante `BANCO` (reutiliza la pantalla del B1); `formulario` → chip `FORMULARIO`; `tienda` → chip `TIENDA`; `app` → chip `APP`; `contrato` → los chips se absorben en el contrato; `socios` → **zoom ultra rápido** a una línea microscópica con la frase `socios comerciales` resaltada.
- **Cámara:** **zoom 1.30–1.40** en `socios`.
- **Confirmar:** que el audio incluya «…con "socios comerciales"» (el storyboard lo corta con «…»).

**B9 — «Esos listados se compran, se venden y se combinan. ¿De cuál salió el tuyo? Casi nadie lo averigua.»** · Plantilla **D** · **PLANO HÉROE DEL VIDEO**
- **Héroe:** **tu número** en mono gigante al centro (≥ 380 px) con **4 flechas de colores** que llegan desde `TIENDA` (oro), `APP` (azul), `BANCO` (ámbar), `FORMULARIO` (verde).
- **Entra por palabra:** `compran` → flechas entran; `venden` → salen copias; `combinan` → las flechas **se cruzan y se mezclan**; `cual` → un **`?` violeta** del tamaño de la pantalla parpadea; `averigua` → todo se congela.
- **Cámara:** `closeup` lento (el más lento del video) hacia el `?`.
- **Cierre:** **fotograma quieto ≥ 2,5 s** para captura (es la grieta que invita a comentar).
- **Testigo:** carpeta violeta `¿FUENTE?` parpadeando.

### Acto 5 · Recupera el control

**B10 — «Si quieres bajarle al ruido: dile a tu banco que no autorizas el uso de tus datos para publicidad.»** · Plantilla **F**
- **Héroe:** **pantalla de ajustes** con interruptor gigante `Compartir datos con terceros`.
- **Entra por palabra:** `ruido` → ondas de ruido que se apagan; `banco` → pantalla de ajustes sube; `autorizas` → **interruptor pasa a OFF** (verde → gris, clic y anillo verde) y aparece candado; `publicidad` → folletos se caen al vacío.
- **Cierre:** tarjeta **quieta ≥ 3 s** con rótulo **`PASO 1 · GUÁRDALO`**.
- **Avatar:** der, feliz.

**B11 — «Inscríbete en el registro de no llamar y, cuando te llamen, pregunta: "¿de dónde obtuvieron mi número?".»** · Plantilla **F**
- **Héroe:** **llamada entrante** (la misma pantalla del B1/B8) con un **globo gigante** con la pregunta `¿DE DÓNDE OBTUVIERON MI NÚMERO?` (≥ 520 px de ancho).
- **Entra por palabra:** `registro` → sello `NO LLAMAR`; `llamen` → la llamada entra; `pregunta` → el globo se infla y pulsa.
- **Cierre:** tarjeta **quieta ≥ 3 s** con **`PASO 2 · GUÁRDALO`**.
- **Nota:** el registro de no llamar varía por país; usar el nombre real del país de la audiencia.

**B12 — «¿Te llamaron el mismo día que te depositaron o fue pura casualidad? Yo creo que casualidad no es.»** · Plantilla **F**
- **Héroe:** **caja de comentarios** con cursor escribiendo la pregunta y **encuesta de dos chips**: `EL MISMO DÍA` / `CASUALIDAD` con barras de votos animadas.
- **Entra por palabra:** `mismo` → chip `EL MISMO DÍA`; `casualidad` → chip `CASUALIDAD`; `no es` → sello `APUESTA` y cursor parpadeante invitando a refutar.
- **Cierre:** **tarjeta quieta ≥ 3 s**. Avatar der, saludo, escala 1.14.
- **Testigo:** carpeta verde `TUYO`.

## 5. Ejecución (orden recomendado)

1. Crear estructura del proyecto (`guion.json`, `proyecto.json`, `proyecto.js`, `utileria/`, `beats/`), igual que la casa, con `totalBeats: 12`.
2. Snapshot inicial.
3. Clonar utilería de la casa y aplicar los ajustes de la Biblia §8. Sustituir el testigo por la mini-carpeta.
4. Crear `componentesBanco.js`. Prioridad: `crearCarpeta`, `crearContrato`, `crearFlechasFuente`, `crearInterruptor`, `crearCajaComentario`; reutilizar `crearBannerNotificacion` y la pantalla de llamada entrante (se usa en B1, B8 y B11).
5. Generar audio y anclas (confirmar comandos en `reglas/API_LIBRERIA.md`) y pegar `BOMBAS` / `TITULO`.
6. Construir primero **B9 (plano héroe)**, **B1 (gancho)** y **B12 (cierre)**; luego el resto.
7. QA con la lista de la Biblia §10 y prueba de miniatura; verificar que B9, B10, B11 y B12 dejan fotograma quieto.

## 6. Estado

- [ ] Estructura del proyecto creada
- [ ] `componentesBanco.js`
- [ ] Testigo-carpeta integrado
- [ ] Beats 1–3
- [ ] Beats 4–7
- [ ] Beats 8–9 (zoom + plano héroe)
- [ ] Beats 10–12 (guardables y cierre)
- [ ] QA gráfico y escucha humana
