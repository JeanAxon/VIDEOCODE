# FICHA_ESCENAS — orejas_crecen_edad

**Estado (2026-12-24):** cuarta versión de las 7 piezas de Julián, sin juzgar; `juicio.json` es de una versión anterior y el encargo del juez se repite tras el cambio a Estudio 3D. Sin animación ni más beats. **Parar aquí hasta que el dueño las apruebe.**

## Utilería (`utileria/`, en centímetros)

| Archivo | Para qué | Cómo se usa |
|---|---|---|
| `julian.js` | Julián completo | `await crearJulian()` → `.pon({ gesto, edad, conMano })`, `.medidaOreja()` |
| `gestos.js` | Músculos de la cara | `reposo`, `sorpresa`, `triunfo`, `susto`, `risa`, o una lista propia de valores |
| `boca.js` | Interior de la boca | Lo llama `julian.js`; se recalcula con cada gesto |
| `anatomia_cabeza.js` | Cabeza, labios, nariz, dientes, color de piel | Volúmenes; se hornean |
| `anatomia_oreja.js` | Oreja: 65 mm a los veinte, 70 hoy | `edad` de 0 a 1 |
| `anatomia_mano.js` | Mano izquierda en pinza | `SUBE` y `TIRA` la acomodan al lóbulo |
| `anatomia_ropa.js`, `pelo.js`, `materiales.js` | Suéter, pelo, piel, uñas, ojos | — |
| `lugar.js` | Baño: `luces`, `pared`, `espejo` | El espejo refleja de verdad |
| `escultor.js`, `esculpir.mjs` | Fundir volúmenes y hornear mallas | `node .../esculpir.mjs cara,oreja,mano` |

- Tras tocar una `anatomia_*.js` hay que **hornear** la pieza; si no, el cambio no se ve. La mano tarda cerca de un minuto. `gestos.js`, `boca.js`, `pelo.js` y `materiales.js` no lo necesitan.
- Si cambia `cabezaF`, hornear juntas `cara`, `nuca` y `oreja`: comparten bordes.

## Ejes, luz y cámara

- Julián mira hacia −X; su oreja izquierda está en `(0, 0, Z0)`. +Z sale de esa oreja.
- Luz principal cálida arriba, delante y a su izquierda, con sombra; contraluz cálido por detrás; relleno azul frío. ACES, exposición 0,95.
- Vistas quietas en `proyecto.js` (`VISTAS`), una cada medio segundo: beat 01, las seis primeras; beat 02, espejo, reposo, perfil y oreja a los veinte.
- `oreja_dedos`: cámara casi de frente a la oreja, en x = 0, fov 23. **Solo ahí** la luz principal va más de frente (`CLAVE_DEDOS` en vez de `CLAVE`, en `lugar.js`), con el mismo color e intensidad: con la luz normal, la sombra del índice partía el pulgar y lo hacía translúcido. Al animar, usarla en todo el plano de dedos y cambiarla en un corte, nunca a la vista. Caras: tres cuartos por su izquierda, fov 27. Espejo: detrás del hombro izquierdo, fov 52.

## Piel (lo que funcionó)

- El «cuero» venía de dos cosas: grano de 1 a 2 mm y relieve que sombreaba igual el rojo que el azul. Ahora el poro mide 1 mm o menos, la luz difusa casi no lo ve (el rojo, menos) y el brillo sí.
- `zonaPiel` y `zonaMano` dan a cada punto poro, barba, delgadez y arruga fina. Se calculan al cargar: no hay que hornear.
- Color a varias escalas en `materiales.js` (sangre, zonas frías, manchas, venitas, raíz de barba). `pelusa` (`pelo.js`) pone barba y vello sobre la malla.
- Probado y descartado: manchas fuertes (parecía enfermo), arrugas finas en toda la piel (papel arrugado), vello claro y abundante (motas blancas), oreja muy traslúcida (naranja).

## Continuidad

- Suéter azul, pelo canoso hacia atrás, ojos cafés. Mano **izquierda** en la oreja **izquierda**.
- En el espejo, esa mano y esa oreja quedan a la **izquierda** del reflejo.
- Con `conMano`, el lóbulo se aparta 0,9 cm (`TIRA`), se aplasta entre las yemas y se abomba alrededor; la piel cede bajo el pulgar y recibe sombra de contacto (`contacto` en `julian.js`).
- La mano no sigue a la cabeza si esta gira: con `conMano`, dejar `cabeza` en cero.

## Qué se probó y no funcionó

- Hueco de la boca tallado en la misma malla de la cara: al abrir, se rasgaba en dientes de sierra. Ahora la piel se corta tras los labios y sigue un saco liso.
- Dientes como piezas separadas: parecían bloques. Ahora es un solo arco con surcos finos. Una esfera en cada nudillo: dedos de esqueleto. Medio doblado hacia la cara: muñón; ahora va estirado y enseña la uña. Dedos unidos en seco: grieta roja dentada y pared a la vista (el punto blanco). Ahora hay piel blanda entre ellos (`red`).
- Cerrar los ojos bajando el párpado de arriba: bolsas y cara dormida. En la risa sube el de abajo. Ruido de piel distinto en cara y cuello: dejaba la costura vertical de la mejilla.
- Pulgar con uña y crestas hasta la punta, girado de lado: parecía cortado en recto. Ahora la yema mira al lóbulo y la uña termina antes.
- Lóbulo hecho con el cruce seco de dos formas: dejaba un escalón. Ahora ese cruce es redondeado. Pulgar pegado a la cabeza: se enterraba en el cuello; por eso se tira del lóbulo.

## Capturas

- `proyecto.js` aún usa 4 s fijos por beat; al animar, pasar a los tiempos reales de `salida/<id>/audio_tiempos.json`.
- Se captura en el procesador, sin tarjeta gráfica: unos 15 a 30 s por imagen con el equipo cargado. El espejo dibuja la escena dos veces; subir la resolución del reflejo hizo vencer el límite de 30 s. Con carga de 17 o más también vence: esperar a que baje de 10.

## Pendiente (visto en las capturas finales)

- **Lo peor:** oreja de cerca, con lóbulo liso y salmón, algo de cera, y conducto muy redondo. En el espejo, el pulgar apenas enseña el canto de la uña: con más giro la yema dejaría de mirar al lóbulo.
- Susto: la lengua aún asoma por un lado y los dientes de abajo se ven en cuña. Risa: párpados lisos y dientes de arriba muy cuadrados. Arrugas de la frente muy paralelas.
- `VISTAS.pulgar` (beat 02, segundo 2,1) enseña el pulgar de cerca; no está en `piezas.json`.
