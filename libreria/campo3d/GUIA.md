# Campo agrícola 3D (`@libreria/campo3d`)

Un valle entero por ficha, en metros: parcelas, tierra arada, lomas, montañas, piedras, río, canal, acequias con compuerta, camino, pasto, árboles, **corte del suelo con raíces** y **cultivos que crecen** (maíz, tomate y frijol). **No leas el código**; esta guía basta.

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
