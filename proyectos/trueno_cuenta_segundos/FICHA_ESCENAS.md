# Ficha de escenas — trueno_cuenta_segundos

**Los seis beats están terminados y animados.** Falta lo del coordinador: `ritmo`, contraste y `cerrar`.

## Utilería (`utileria/`)
- **`planos.js`**: `PLANOS`, los 21 planos (4+3+3+3+4+4). Ayudas internas: `espera(tb)` (beat 01 plano 4 y beat 02 plano 1), `medido(t, {...})` (paisaje del 02 y 03), `losPuntos(tb)`, `radio(tb)`, `bajaManos` (de la cabeza al pecho sin tapar los ojos), `entrada(t)` (05-4), `LLEGAN` (sitio de ella y del perro en la sala, común a 05-4 y 06-1), `correaCaida`, `rafagas`, `casco`, `alPecho`, `chaqueta`.
- **`tormenta.js`**: `ella`, `perro`, `vecino`; `RELAMPAGO` 0,2 y `TRUENO` 6,2; `destello`, `rayo`, `conteo`, `cifra`, `puntos`, `aro`, `salpica`; `conCorrea`, `collarEn`, `manoEn`, `correaSuelta`; `manoCuenta(persona, n)`; `sustoPerro(u, casa, refugio)`.
- **Perro con gestos** (`tormenta.js`): `perroVivo(pose, sitio)` en vez de `cuerpo(perro, …)`, y `collarVivo` en vez de `collarEn`. `pose.gesto` (0 a 1): `sube` (orejas al vuelo), `atras`, `boca`, `pupila`, `pena`, `erizo`. `sitio` admite `sube` (altura, con la sombra en el suelo), `rota`, `sx`, `sy`. Con lengua se ve contento: con `pupila` > 0,5 se quita. En el perro, `cabecea` positivo mira hacia arriba (en las personas, hacia abajo).
- **Correr:** `correr(fase, { guinada })` para personas y `galope(fase, va)` para el perro. Los dos devuelven `sube`: réstalo a la `y` de ella (con `sombra: false` y la sombra aparte, en el suelo) o pásalo en `sitio.sube` del perro.
- `aro(…, { marco: CUADRO })` dibuja solo el arco visible: sin eso, un aro grande falla en el juez como «fuera de cuadro». Úsalo en 05 y 06.
- `cabeza.cerca: true` en primeros planos de ella: iris, párpado inferior y pecas.
- **`sitios.js`**: `noche`, `conDestello`, `mojado`, `matas`, `goteo`, `lluvia`, `bajoCopa`, `copaEnorme`, `haciaCasa`, `MEDIDA`, `paisajeMedido`, `nubeMedida`, `estaca`, `puerta`, `sala`, `salaReloj`, `ventanaLluvia`, `puertaSala(t, abre, { parte, dentro })` (`parte` 'vano' u 'hoja'; `dentro` = quien se ve afuera por el hueco), `enSitio`, `patioDia`, `patioNoche`, `fachada`, `campo()`, `nubeLejana(t)`, `viaje(u)` (avance parejo), `secano`, `cota`, `relojGrande`.
- Gestos propios de `ella` en `cabeza`: `cae` (párpado, 0 a 0,5) y `oreja: true` (recoge el mechón que tapa la oreja).

## Componer un plano
- `{ en: 'palabra', svg: (t, v) => '…' }`. `t` = segundos del plano; `v.tBeat` = del beat; `v.s('palabra')` = cuándo se dice.
- Orden: fondo → `mojado` → `goteo` → actores → `matas` → `lluvia` → número o rótulo. Cada actor de `escenas.json` va en `actor('nombre', …)`.
- Correa: primero la pose y el sitio del perro, luego `conCorrea(pose, sitioElla, collarEn(posPerro, sitioPerro), { cuelga, t })`. Con `cuelga` bajo queda tensa.

## Capturar
- Tanda: `npm run -s ver:beats -- --proyecto=trueno_cuenta_segundos --beats=1..6`. Los cuadros quedan en `salida/trueno_cuenta_segundos/_ver_beats_tmp/`.
- Cuadros sueltos o en serie: `node foto.mjs <carpeta> 4:0.5 5:4.62` (`beat:segundo`), en `C:/Users/Jean Ruiz/AppData/Local/Temp/claude/s/956575219117/scratchpad` (temporal, puede desaparecer). Usa Vite, Playwright y `window.irAFrame(fotograma, 30)`.
- Hoja: `python hoja.py salida.png <columnas> <ancho> a.png b.png`, en la misma carpeta.
- Cortos: `npm run -s pre:vuelo -- --proyecto=trueno_cuenta_segundos` y `npm run -s partitura -- --proyecto=trueno_cuenta_segundos`. `ritmo` lo frena el guardián: es del coordinador.

## Luz, cámara y subtítulo
- Un solo destello por rayo. En el 02 y el 03 el rayo es una marca, sin destello.
- Noche azul con ropa viva; sala cálida con `calido`; el patio del 04 es el único sol.
- `index.html` aclara por CSS el pie (`#p2Pie`) y la viñeta (`#p2Vineta`). Falta la prueba de contraste.
- El motor ya añade cámara en mano; el temblor es solo del trueno. Los puntos van fuera de `cam`.
- Subtítulo: letras en y ≈ 890–945 y sombra en ≈ 850–990. Caras, manos y rótulos, por encima de 850.

## Sonido
- La mezcla lee los efectos del campo `sfx` de cada beat del guion y los ambientes de `sonidos.json`. `efectos` en `sonidos.json` es la copia del diseño: lo mismo en los dos.
- Hecho del 01 al 06, con lluvia aparte en 05. No hay pájaros en la librería para el 04. El rayo del 04 no truena a propósito: a 15 km el sonido tarda unos 45 s. Tras cambiar algo: `npm run mezcla:pro -- --proyecto=trueno_cuenta_segundos`.
- `trueno_01` tarda 1,7 s en llegar a su pico; para un golpe exacto, `explosion_lejana_01` + `trueno_02` con `sinRotar`.
- El guardián registra como `audio` a quien toca el guion: haz los efectos al final, después de la crítica visual.

## Continuidad
- El beat 02 empieza con `espera(6,3 + t)`: mismo encuadre y mismo susto; la cámara baja después.
- El aro nace en 1,96 s del beat 02 y avanza 76,67 px/s: 1 KM en 4,96 s y 2 KM en 7,96 s. No cambies esa velocidad.
- La correa se cae con el susto y en el 03 ella ya la tiene otra vez. La puerta de la sala es roja; la del vecino, azul con vidrio.

## Probado y descartado
- Peinado `mono`: parece gorro. Gotas delante de la cara: parecen lágrimas.
- Letrero 2 KM a la altura del perro: queda tapado. Línea del rayo a ella por el aire: se cruza con los letreros; va por el suelo.
- `llevar` a medio camino para bajar las manos: brazos en cruz; se usa `mezclar` hacia `alPecho`. Manos muy altas en el árbol: brazos larguísimos.
- Correa con final fijo: se suelta del collar.

## Juez de dirección
- Mide la caja entera del actor: si más del 40 % queda fuera de cuadro, falla aunque se vea. Por eso la copa de 05-2 cabe casi toda en el cuadro, los aros grandes llevan `marco: CUADRO`, y `casa` es la hoja de la puerta sin el paisaje de detrás.
- La nube del 04 fallaba de verdad: llegaba tarde. Si mueves `CAMPO.nube`, el viaje debe terminar con ella dentro antes de «llueve» (2,44 s).

## Lo más flojo que queda
1. La mano no toca la puerta mientras se cierra (05-4 y 06-4).
2. El subtítulo pisa los pies en la carrera (05-3) y en la entrada (05-4); las caras quedan libres.
3. 06-4: el vecino se ve pequeño al final, dentro del vano.
