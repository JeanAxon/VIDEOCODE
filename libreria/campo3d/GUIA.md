# Campo agrícola 3D (`@libreria/campo3d`)

Un valle entero por ficha, en metros: parcelas, tierra arada, lomas, montañas, piedras, río, canal, acequias con compuerta, camino, pasto, árboles, **corte del suelo con raíces**, **zanjas y franjas que abre una retroexcavadora, con sus huellas y el riego que entra**, y **cultivos que crecen** (maíz, tomate y frijol). **No leas el código**; esta guía basta.

```js
import { crearCampo, crearAmbienteCampo, crearPiedra, crearCompuerta, crearCultivo, sitiosDeSurco, crearEstela } from '@libreria/campo3d/index.js';

const campo = crearCampo({ foco: ['surcos', 'canal'], parcelas: ['arada', 'regada'], tierra: 'parda' }); escena.add(campo.grupo);
const amb = crearAmbienteCampo(escena, R, { acabado: true });   // R: WebGLRenderer con ACESFilmicToneMapping y sombras activadas
amb.hora('amanecer', campo);                                    // amanecer · dia · atardecer · nublado · noche
const { camara, mira } = campo.lugar('surcos'); cam.position.set(...camara); cam.lookAt(...mira);

// en cada fotograma, después de mover la cámara y antes de dibujar:
amb.seguir(cam, { alcance: 30, t }); campo.poner(t, 1);         // metros de sombra; segundo y fuerza del viento
```

- **`foco` es obligatorio en la práctica:** el detalle (surcos, terrones, pasto) se construye alrededor. Pasa los lugares o puntos `[x, z]` por donde irá la cámara; lejos de ellos el suelo es sencillo.
- **De noche** sale la Vía Láctea; se ajusta con `{ noche: { rumbo, contaminacion, fugaces } }`: `libreria/cielo3d/GUIA.md`.
- **Cámara:** `near` 0.1, `far` 12000. No añadas otro cielo, sol ni niebla. Úsalo con el acabado de cámara (`crearAcabado`), como en `proyectos/_pruebas/campo_3d/banco/banco.js`.
- **`alcance` de la sombra:** detalle 8, a pie 30–45, lomas 140, aérea 170.

## Ficha de `crearCampo`

| Opción | Valores |
|---|---|
| `parcelas` | lista de estados, de la más cercana a la más lejana: `arada`, `humeda`, `regada` (agua entre surcos), `camas` (bancales anchos), `lisa`, `agrietada` (sequía), `verde` y `trigo` (solo para verse de lejos) |
| `tierra` | `parda`, `negra`, `roja`, `arenosa`, `arcilla` |
| `verdor` | 0 seco – 1 lluvioso (pasto y lomas) |
| `rio`, `anchoRio` | `true`/`false`, metros |
| `canal` | `'tierra'`, `'concreto'` o `false` (sin canal ni acequias) |
| `relieve` | 0 llano – 1 valle – 1.4 sierra |
| `piedras`, `arboles`, `pasto` | cantidad, 0–1 |
| `corte` | `true` abre una zanja en la parcela arada y enseña las capas del suelo |
| `excava` | `true`, una obra o una lista. Zanja: `{ x, z, rumbo, lado, zanja: { x: [atrás, delante], ancho, hondo }, monton: { en, radio, alto } }`. Cucharón delantero: `{ tipo: 'raspado', x, z, rumbo, largo, hondo }` |
| `ruta` | puntos `[x, z]` por donde anda una máquina y deja huella; vale el nombre de una obra (`['excava', 'excava2']`). Varias rutas: lista de listas |
| `parcela`, `camino`, `semilla` | `[ancho, largo]` en metros, `true`/`false`, otro valle |

## Lugares ya encuadrados (`campo.lugar(nombre)`)
`surcos`, `tierra` (a ras del suelo), `regada` (pide `parcelas` con `regada` en segundo lugar, como viene de serie), `canal`, `compuerta`, `rio`, `lomas`, `camino`, `aerea`. Con `corte: true`: `corte` (planta entera y suelo), `corte_cerca` (mata y raíz), `raices` (solo bajo tierra). Para `aerea`, crea un campo solo con ese foco.

## Corte del suelo y cultivos
```js
const campo = crearCampo({ foco: 'corte', corte: true }), s = campo.corte.sitio();   // sitio(1), sitio(-1): lomos vecinos
const mata = crearCultivo('maiz', { raiz: 'corte', viento: campo.viento });           // maiz · tomate · frijol
mata.grupo.position.set(s.x, s.y, s.z);
const filas = crearCultivo('maiz', { sitios: sitiosDeSurco(campo, { separa: 0.25 }), viento: campo.viento });
escena.add(mata.grupo, filas.grupo);
// en cada fotograma:
mata.poner(t, { crece: 0.4 }); filas.poner(t, { crece: 0.4 }); campo.corte.riego(0.5);
```
- **`crece` va de 0 a 1:** 0,05–0,1 brote (se ve la semilla) · 0,4 mata joven · 0,55 flor · 0,7 espiga o fruto verde · 0,9 cosecha. `riego`: 0 seco – 1 el agua llegó al fondo.
- Más opciones de `poner`: `fuerza` (viento), `pela` 0–1 (abre la mazorca), `madura` 0–1 (color del fruto), `tutor: false` (tomate sin estaca).
- `raiz`: `'corte'` pega la raíz a la pared, `'aire'` la deja suelta (planta arrancada), `false` no la dibuja.
- `sitiosDeSurco(campo, { centro, ancho, fondo, separa, libre: (x, z) => … })` siembra sobre los lomos y se salta la zanja, el camino y las acequias. Usa `libre` para no sembrar encima de la mata protagonista.
- **Luz del corte: `dia`.** Al amanecer y al atardecer la pared queda a oscuras.
- Es una ilustración: las etapas y las raíces siguen la forma general de cada planta. Si el guion da días, medidas o distancias, compruébalos con fuentes.
- Ejemplo completo, 9 s de semilla a mazorca: `proyectos/_pruebas/campo_3d/proyecto.js`.

## Excavar con la retroexcavadora
```js
import { crearRetroexcavadora } from '@libreria/piezas3d/retroexcavadora.js'; import { operarBrazo, conducir } from '@libreria/piezas3d/montar.js';
const campo = crearCampo({ foco: ['excava', 'excava_cerca'], excava: true, tierra: 'parda' });
const r = crearRetroexcavadora({ tierra: campo.excava.color }); escena.add(campo.grupo, r.grupo);
// en cada fotograma, en este orden:
campo.asentar(r); campo.excava.trabajo(r, t / 9, { paladas: 4, segundos: 9 }); operarBrazo(leo, r, t);
// o andando por el campo, sin cavar (x en el fondo de un surco: x0 + (n + 0.5) × 0.8):
campo.asentar(r, { x: 3.2, z: 8 - m, rumbo: Math.PI / 2 }); r.poner({ avance: m }); conducir(leo, r, t);
```
- `trabajo(r, ciclo)` lo coordina todo: brazo, zanja que se ahonda por donde pasa la cuchara, tierra que cae y montón que crece. `ciclo` = paladas dadas, con decimales; `segundos` = lo que dura cada una en el video. Admite además `faros trabajo baliza puertas`.
- `asentar` es para la máquina quieta (si anda, `ruta.andar`): apoya cualquier máquina que traiga `ruedas` sobre los surcos, con su cabeceo, y baja los apoyos hasta la tierra.
- `rumbo` en radianes: `Math.PI / 2` a lo largo de los surcos (mira hacia −Z y cava hacia la cámara); otro valor los cruza. `lado: -1` echa la tierra a su izquierda.
- Lugares: `excava` (general), `excava_cerca` (zanja), `excava_lado` (perfil). `campo.altura` ya cuenta la zanja y el montón. `sitiosDeSurco` no siembra donde trabaja la máquina.
- `campo.excava.poner({ avance: 0..1 })` enseña el suelo ya abierto, sin máquina.
- **Orden en cada fotograma:** primero todas las obras (`poner` o `trabajo`), luego la ruta o `asentar`, al final la persona. Di siempre el estado de todas: lo que no nombras se queda como estaba.

**Varias obras.** `excava: [{ z: 0 }, { z: -2.2, lado: -1 }]` → `campo.obras[0]`, `campo.obras[1]` (`campo.excava` es la primera); lugares `excava2`, `excava2_cerca`, `excava2_lado`. La zanja va de 3,7 a 6,1 m detrás de la máquina: con 2,2 m entre sitios, la segunda continúa la primera.
```js
const campo = crearCampo({ foco: ['excava', 'excava2'], excava: [{ z: 0 }, { z: -2.2, lado: -1 }], ruta: ['excava', 'excava2'] }), [una, dos] = campo.obras;
una.poner({ avance: 1 }); dos.poner(); campo.ruta.andar(r, metros); conducir(leo, r, t);                               // de un sitio a otro
una.poner({ avance: 1 }); campo.ruta.marcar(r); campo.asentar(r, dos.lugar); dos.trabajo(r, ciclo); operarBrazo(leo, r, t); // cava la segunda; la huella sigue ahí
```
**Huellas.** `ruta.andar(maquina, metros, estado)` la mueve, la apoya, gira las ruedas y marca los tacos; `ruta.largo` da los metros. Sirve cualquier máquina que traiga `ruedas`. La huella sigue el suelo, no aplasta los lomos: queda mejor a lo largo de los surcos, en tierra lisa o en pasto (ahí el pasto falta en toda la rodada desde el principio).
**Andar y rodar por lo irregular.** Nada anda por los surcos como por una banqueta:
```js
const p = andar(ana, t, { de: [0, 5], a: [8, 4.4], suelo: campo.altura }); ana.posar(p);      // en Flash y actuación: camina(p, u, { …, suelo: campo.altura })
campo.ruta.andar(r, (q) => 1.5 * q, { faros: 1 }, { t }); conducir(leo, r, t);                 // metros como función del segundo: el rebote sigue la marcha
```
- **Persona:** pisa donde el suelo es más llano, ladea la suela, dobla las rodillas, libra los lomos, va más despacio y se equilibra con tronco y brazos. `firme`: 0 a 1, qué tan acostumbrada está; `semilla`: otros traspiés. `p.via.en(p.via.s)` da el suelo bajo ella, para la cámara. Que cruce los surcos: a lo largo casi no se nota.
- **Máquina:** cada rueda sube lo que le toca y el cuerpo cabecea y rebota; el brazo y quien conduce lo acusan. De través cabecea, en diagonal se ladea. Traen `ruedas` la retroexcavadora, el carro, el autobús y la bicicleta; sin campo, `rodar(altura, maquina, en, metros, { t })` de `piezas3d/rodar.js`. Muestra: `_pruebas/terreno_irregular`.

**Cucharón delantero.** `campo.excava.trabajo(r, ciclo, { pasadas: 3, segundos: 16 }); conducir(leo, r, t);` raspa la franja, sube, vacía al final y vuelve; mueve también la máquina (sin `asentar`) y deja sus huellas.
**Riego.** En `regada` el agua baja por el surco y llena la zanja: hasta 0,4 mientras se cava. Para llenarla después: `campo.excava.poner({ avance: 1, agua: 0..1 })`; también `trabajo(r, ciclo, { agua })`. En tierra sin riego pide `excava: { agua: 0 }` y dale el nivel igual.
**Junto al corte de raíces.** `corte: true, excava: true`: la máquina se coloca sola a la izquierda; lugar `excava_corte`. Si los mueves y se pisan, avisa con las medidas.

- Banco: `--proyecto=_pruebas/retroexcavadora_3d --pagina=campo --fotos="v:clava,v:fin,v:larga_cerca,v:raspa2,v:raspa4,v:junto,v:riega2,v:vuelta1,v:pasto"`.

## Poner cosas encima
- **`campo.altura(x, z)`** da el suelo exacto, con surco incluido: úsalo para personas, plantas y objetos. `campo.punto(x, z)` dice además si hay `parcela`, `tierra`, `camino`, `grava` o `moja`.
- `campo.medidas`: `x0` y `x1` (borde izquierdo de cada columna de parcelas), `xCam` (camino), `xCanal`, `fila` (metros entre parcelas). El lomo de cada surco está en `x0 + n × 0.8` (en `camas`, `n × 1.6`): ahí van las plantas.
- `crearPiedra({ tipo: 'roca' | 'canto', radio, musgo, semilla })`: piedra suelta de primer plano. `crearCompuerta({ ancho, alto, hondo })`: `.poner(0..1)` la abre y gira el volante.
- Árboles, flores y animales: `libreria/piezas3d/naturaleza/GUIA.md`, con `viento: campo.viento`.

## Peso
Construir: 4–11 s, una vez y antes del primer fotograma. Unos 3 millones de triángulos de terreno; en la T4, 0,1 s por fotograma. Una mata de cerca pesa 48–70 mil triángulos y una de fondo 3–10 mil. Cambiar `crece` vuelve a coser la planta; si no cambia, no cuesta.

## Límites
- `verde` y `trigo` son color, no plantas: de cerca hace falta sembrar matas de verdad.
- El agua no refleja las cosas cercanas, solo el cielo. Las copas de las lomas son sencillas: no las pongas en primer plano.
- Aún no hay lluvia ni otros cultivos (café, papa, trigo, arroz), plagas ni hojas enfermas.
- Las matas de fondo son sencillas: en primer plano usa siempre `crearCultivo` sin `sitios`.
- Tras cambiar algo: `npm run fotos -- --proyecto=_pruebas/campo_3d --pagina=banco --fotos="v:surcos,v:rio,v:canal,v:aerea,v:maiz_3,v:tomate_3,v:frijol_2,v:mazorca"`.
