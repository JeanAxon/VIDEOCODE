# Personajes 3D: una sola base (`@libreria/personajes3d`)

Todos los personajes salen del mismo cuerpo con huesos. **Uno nuevo es una ficha, nunca código nuevo ni una copia de `persona.js`.** Basta leer esta guía.

```js
// Flash 3D (persona, gente y cara ya están en escenas.js)
ana = persona({ nombre: 'ana', base: 'mujer', piel: '#a8704a', pelo: '#1d1310', peinado: 'mono', ropa: 'laboratorio', lentes: true });
// Cualquier otra escena 3D: actúa por nombre
import { crearActor } from '@libreria/personajes3d/actor.js';
const ana = crearActor({ base: 'mujer', ropa: 'traje' }, { altura: 1.65 }); escena.add(ana.grupo);
ana.actualizar({ animacion: 'saludando', expresion: 'feliz', t, mirada: { x: 0.3, y: 0 } });
```

## La ficha (solo se escribe lo que cambia)
| Qué | Valores |
|---|---|
| `base` | `hombre mujer mayor abuelo nina nino` |
| `complexion`, `estatura` | `0.88` delgado, `1`, `1.2` grueso · metros |
| `cadera`, `cintura`, `espalda` | `1` es lo normal de su base; de `0.75` estrecha a `1.4` ancha |
| `busto`, `barriga` | de `0` a `1`; empujan la ropa hacia delante. Las mujeres adultas ya traen busto; en niños no existe |
| `piel`, `pelo` | colores |
| `forma` (cara) | `corazon cuadrada larga redonda peque` |
| `peinado` | `corto lado melena media mono cola trenzas rizos nino`, o `null` calvo |
| Cara | `barba: 0..1.5`, `bigote`, `lentes`, `pecas`, `aretes`, `canas`, `labio`, `cubrebocas: '#8fc4dc'` |
| `gorro` | `'#3f9aa0'` (quirófano) o `{ tipo: 'gorra' \| 'casco' \| 'sombrero', color }` |
| `ropa` | `camisa sueter sudadera vestido casa bata medico laboratorio traje overol` |
| `colores` | `{ ropa, pantalon, zapatos, camisa, corbata }` |
| Pliegues | pintados en toda la ropa, sin pedirlo. Opción de `crearPersona` o `persona.plegar(k)`: `pliegues: 0` lisa, `1` normal, `1.5` muy arrugada |
| Extra | `guantes: true`, `mandil: '#b5554a'`, `flores: true` |

**Elenco hecho** (`persona('hija')`, `crearActor('hija')`): `ella el amiga vecino novio hermano hija suegra suegraRizos nina nieto carlitos madre madreTarde oyente hijo desconocido papa nino medico otra nuera cientifica mama`. Sus fichas, en `fichas.js`: una que vaya a repetirse se guarda ahí.

## Actuar por nombre (`actor.js`)
- `animacion`: `respirar hablar caminar correr sigilo saludando senalar encoger_hombros celebrar asustarse martillar sentado dormido_silla`.
- `expresion`: las de «Emociones» y los nombres de antes (`neutral panico smug confundido`).
- `mirada: { x, y }` de -1 a 1, o un punto del mundo: `mirada: camara.position` mira al público.
- Cambio suave: `animacionAnterior` + `mezclaAnimacion` (0..1), y lo mismo con `expresion`. `desfase` evita que dos respiren a la vez.
- Pose propia: `actor.persona.posar({ … })`, con manos que llegan solas al punto (`libreria/piezas3d/GUIA.md`).

## Emociones (`emociones.js`)
`calma feliz risa tierno orgulloso alivio esperanza sorpresa · triste llanto preocupado verguenza cansado decepcion · enojo determinado malvado esfuerzo asco · susto duda picaro dormido`
- Cada una pone **cara, porte, brazos libres y temblor** sin pedirlo: el triste se hunde, el enojado cierra los puños, la risa sacude los hombros y el llanto trae lágrimas y sollozo. Al llegar se pasa un poco y se asienta. Vale en `gente`, `camina`, `sienta` y `actualizar`.
- Lo escrito a mano (`cabeza`, `inclina`, `manoI`…) manda. En `gente`, `brazos: false` deja los brazos caídos.
- `ve` en un momento de `gente`: `'camara'`, otra persona, una pieza o `[x, y, z]`; `null` lo suelta. Fuera de `gente`: `persona.mirar(punto)` después de `posar`.
- Sueltos en `cara`: `rubor` y `lagrimas`, de 0 a 1.
- La fuerza de todas se sube o baja en un solo sitio: `EXAGERA`, en `emociones.js`. Ahí va también una emoción nueva o corregida, y la tienen todos.

## Deportes y caídas (`deportes.js`)
Sirven para cualquier cuerpo; `t` es el segundo exacto de soltar, tocar o caer. En Flash y en `actuacion3d` están con estos nombres; en otro código, `pz.lanza(...)`.
```js
const pelota = pieza(pz.crearPelota({ tipo: 'beisbol' }));            // futbol · tenis · basquet; niños: futbol de radio .08
const bate = pieza(pz.crearBate({ para: ana }));                      // a la medida de quien lo usa
const v = lanza(leo, u, pelota, { en: [0, -2], giro: 0, t: 1.5, a: pz.puntoDeAtrapar(ana, { en: [0, 2], giro: Math.PI }), recoge: true });
atrapa(ana, u, pelota, { en: [0, 2], giro: Math.PI, viene: v });      // siempre después de quien lanza
patea(ana, u, balon, { pelota: [0, 1], a: [0, 1.2, 9], t: 1.4 });     // empieza en `desde`: se llega con camina
batea(ana, u, bate, pelota, { en, lanzador: [1, 5], viene: v, a: [3, 6, 14] }); // quien lanza apunta a pz.puntoDeBateo(ana, { en, lanzador })
cae(leo, u, { hacia: 'atras', t: 1, levanta: 3 });                    // 'frente' · 'lado'; sin `levanta`, se queda en el suelo
```
- `lanza`: `estilo: 'abajo'` (suave), `lado: 'I'` (zurdo); lo que no cabe en una mano va con las dos. `batea`: `falla: true`.
- Devuelven el vuelo (`suelta`, `llega`, `golpes`, `fin`): ahí van los sonidos y los cortes. Que la pelota llegue después del corte, no antes.
- `choques.js` mide el cuerpo entero: consigo mismo, con otra persona, con lo que sujeta y con el suelo. `revisar` lo usa solo. Al cambiar una pose: `npm run probar:deportes` (o `QUIEN=nina npm run probar:deportes`).
- No hay: atrapar o tirarse en el aire, forcejear, ni caer por escaleras.

## Huesos y rayos X (`rayos_x.js`)
`rayosX(p, 1)` después de posar, en cada fotograma: la piel y la ropa se vuelven cristal y se ve su esqueleto, que sigue la pose y la mandíbula. Sirve para cualquier ficha y para actores; en Flash 3D es `pz.rayosX`. Se fabrica la primera vez que se pide (cerca de 1 s): quien no lo usa no paga nada.
- `0..1`: barrido desde la cabeza (`0.4` = ya pasó por el 40 %); `0` lo apaga.
- `{ x: [-0.3, 0.3], y: [0.85, 1.32] }`: ventana en metros, desde el centro del cuerpo y desde sus pies. `{ piel: 0 }`: solo los huesos.
- Fondo oscuro (`#0b1a2b`): sobre uno claro el cristal casi no se nota. Barrido y ventana piden `renderer.localClippingEnabled = true` (Flash 3D ya lo trae).
- Huesos estilizados, con el cráneo a la medida de la cara de cine: comparados con láminas de Gray y de Wikimedia (2026-12-28): 24 vértebras, 12 pares de costillas (7 al esternón, 3 al cartílago de arriba, 2 flotantes), 16 dientes por fila, 27 huesos por mano, 26 por pie; el niño lleva los mismos, sin dientes de leche ni cartílagos de crecimiento. Valen para explicar, no para un diagnóstico: carpo simplificado y sin suturas del cráneo. Un hueso nuevo o corregido va en `esqueleto.js`. Órganos, venas y músculos: aún no existen.

### Corazón, pulmones y circulación (`organos.js`)
- Dentro del cuerpo: `rayosX(p, { organos: true, t })` en cada fotograma, después de posar. **Sin `t` (segundos) el corazón no late.** `organos` acepta una lista: `['corazon', 'pulmones', 'vasos']`. Se combina con `barrido` (0..1), ventana `x`/`y`, `piel: 0`, `huesos` (0..1; con órganos salen transparentes a 0.35), `lpm` (70) y `rpm` (14). Ventana del pecho: `{ x: [-.3, .3], y: [.85, 1.32] }` en un adulto; no la cortes en el borde de la camisa.
- Acercamientos con la luz de la escena: `crearCorazon()` y su `latir(t, lpm)`; `crearPulmones({ alfa })` y su `respirar(t, rpm)`. En Flash 3D, `pz.crearCorazon` y `pz.crearPulmones`. Llevan sus medidas de personaje; para tamaño real, `escala: 0.65`.
- **Corazón por dentro** (`corazon_abierto.js`): `const c = crearCorazonAbierto()` (`pz.crearCorazonAbierto`) y `c.latir(t, lpm)` en cada fotograma: cuatro cavidades, cuatro válvulas con el orden real (nunca abren las cuatro a la vez) y sangre que cruza solo cuando toca (`sangre: false` la quita). `c.abrir(k)`: 0 cerrado por fuera, 1 abierto. Tiene el mismo origen y medida que `crearCorazon()`. `c.sitios` da los puntos para rótulos y cámara (`valvulaMitral`, `tabique`, `punta`…). Las válvulas abren en 2 fotogramas a 70 lpm: para explicarlas, `lpm` de 20 a 30. Tarda unos 5 s en fabricarse la primera vez: créalo al preparar, no a mitad de un plano. Es para acercamientos: dentro del cuerpo se usa `rayosX` y se corta a este.
- Rojo lleva oxígeno y azul no: las arterias pulmonares son azules y las venas pulmonares rojas, y está bien así. El brillo que corre marca el sentido de la sangre (un pulso por latido); su velocidad es ilustrativa, no la real.
- Comparado con láminas de Gray (490, 492) y de Wikimedia (2026-12-28). No hay: diafragma, cerebro y sus vasos, ni ramas a riñones, hígado e intestino. No lo prometas en un guion sin construirlo antes.

## Mejorar a todos a la vez
Cuerpo y ropa: `persona.js` · hombros: `hombros.js` · busto y barriga: `molde.js` (una prenda nueva sobre el torso llama a `p.moldear()`) · prendas encima: `prendas.js` · pliegues pintados: `pliegues.js` (prenda nueva: `plegar(material, mapaManga())`, sin geometría) · cara, boca y labios: `../piezas3d/cabeza_cine.js` · peinados: `../piezas3d/pelo_cine.js` · gorros: `../piezas3d/gorros_cine.js`. Una prenda o un peinado nuevo se añade ahí con su nombre, y lo tienen todos.
