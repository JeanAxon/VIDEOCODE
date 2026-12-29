# FICHA_ESCENAS — luna_se_va (Planetas 3D)

**Hecho:** beats 01 a 14, integrados en `proyecto.js` y `proyecto.json` (el video carga; 05→06 continuo, 10→11 corte limpio).
`proyecto.json` va sin `modo`: el perfil es `corto_dinamico`, igual que en `guion.json`.
Fotos: `npm run fotos -- --proyecto=luna_se_va --fotos="05:3.6,05:4.75"`. El dueño revisa las imágenes: sin juez ni rondas.

## Cómo se arma un beat (`utileria/montaje.js`)
`armarBeat({ id, construir(grupo) → { nombre: pieza }, planos, rotulos, globos })`
- `planos: [{ tipo, en: 'palabra' | segundo, antes, cielo, ver: ['luna', ...], montar(e, camara, t) }]`. `ver` apaga todo lo que no nombra (las luces `l` no hace falta nombrarlas). `cielo`: 0.5 espacio, 0.24 noche, 0.16 suelo lunar.
- `camara(V pos, V objetivo, fov = 36, giro)`. A 1 unidad de distancia se ven 0,65 de alto y 0,365 de ancho.
- Rótulo: `{ texto: 'A|B', de, a, y, x, px, color, fondo }`. Globo: además `a_quien: (e) => e.luna.boca()`; la cola apunta sola.
- Subtítulo automático en y 884–932: caras y números por encima de esa franja.
- `tiempo.js`: `palabras(beat)('uña')`, `paso`, `rebote`, `pulso`, `parp`, `mez`, `mzv`, `V`.

## Piezas
| Pieza | Archivo | Uso |
|---|---|---|
| Tierra, Luna | `planeta.js` | `crearPlaneta(tipo, radio)` → `actualizar({ gesto, mira: [derecha, abajo], ladeo, gira })`, `boca()`, `punto(px, py)` |
| Gestos | `rasgos.js` | ojo, ojoD, cae, abajo, ceja, cejaD, pena, rubor, `llora`, `sudor`, boca { curva, abre, ancho, dientes, x } |
| Cielo, estrellas, luces, puntos | `planeta.js` | `crearEstrellas`, `crearLuces`, `crearMarcas().unir(cam, a, ra, b, rb, avance)` |
| Brazo de mar y bulto | `brazo_mar.js` | `crearBrazoMar().actualizar({ t, centro, radio, base, contacto, normal, arriba, curva, estira, bulto, mano, sol })` |
| Casa, árbol, barrio | `casa.js` | `crearCasa`, `crearArbol`, `crearBarrio` (beat 14) |
| Regla, dedo, puerta, cinta | `medir.js` | `crearDedo().crecer(cm)`, `crearCinta().subir(cm)` |
| Suelo lunar, astronauta, espejo | `lunar.js` | `posar({ brazos, paso })`, `destello(k)` |
| Sólido con contorno, rayo, sombra | `malla.js` | `solido(geo, mat, borde)`, `caja`, `en`, `crearRayo`, `sombra`, `halo` |

### Piezas por beat (`utileria/prop_bXX.js`)
| Archivo | Exporta | Beats |
|---|---|---|
| `prop_b06.js` | `rumbo`, `girarPolar`, `haloAtras`, `marea`, `doblar`, `crearTrazo`, `crearVuelta`, `crearOrbitaVieja` (vista polar) | 06–09 |
| `prop_b08.js` | `placa`, `crearRelojDia`, `crearRendija`, `crearLunes` | 08, 09 |
| `prop_b09.js` | `crearDinosaurio`, `crearValleAntiguo`, `crearFondoMar`, `crearRudista` | 09 |
| `prop_b10.js` | `crearSol` (mismos métodos que un planeta), `crearCorona`, `crearColina` | 10 |
| `prop_b11.js` | `crearEje`, `crearHilo`, `crearEstrella`, `crearNube`, `encuadreNube`, `NUBE`, `PIENSA` | 11, 12 |
| `prop_b13.js` | `SITIO_TIERRA`, `SITIO_LUNA`, `crearSolRojo`, `crearTelas` | 12, 13 |
| `prop_b14.js` | `crearDosCasas` (`unir(avance, cima)`) | 14 |

## Brazo de mar: lo aprendido
- Se dibuja en la tarjeta gráfica y se funde con la esfera de la Tierra; `estira: 0` sin `contacto` y `bulto: 1` da la marea del beat 06 (una segunda pieza con `bulto` menor para el lado opuesto; sin probar aún).
- Parece agua por la espuma de la orilla, los anillos, las hebras claras, los brillos y las gotas. La espuma ancha lo volvía leche: no subirla.
- `base` a unos 80° de la cara, o la espuma le tapa los ojos. `contacto` por debajo de la Luna, o los dedos le tapan la cara.
- La Tierra gira con su cabeza: ajustar `gira` para que en `base` haya océano y no continente.

## Continuidad para el beat 06
- El 05 acaba con la cámara en órbita (ángulo 1,92, distancia 15,7), la Tierra mirando su brazo y el globo «No soy yo. Eres tú.», que solo dura 1,1 s. Puede seguir unas décimas al abrir el 06.
- «¿Me estás midiendo?» (03) entra en «y mide», antes de «distancia», para que dé tiempo a leerlo.

## Efectos de sonido propuestos (los conecta `vc-audio`; `guion.json` no se ha tocado)
| Beat | Palabra → sonido |
|---|---|
| 01 | espacio → desinfle · ya → barrido que se aleja · Tú → grillos · no → chirrido de freno |
| 02 | Cada → golpe en madera · cuatro → tope · mismo → deslizamiento · crecen → crujido que estira |
| 03 | espejos → destello · láser → zumbido · rebota → rebote agudo · milímetros → clic |
| 04 | edad → lápiz · cuatro → golpe seco · centímetros → cinta que se desenrolla · naciste → asomo |
| 05 | quede → gota · nadie → barrido grave · ella → agua que crece · empuja → ola |

## Controles que faltan
`ritmo`, `auditar:visual` (01–14), `auditar:estetica` y `cerrar`. `piezas.json` no se hizo: el dueño revisa él mismo, sin juez.
