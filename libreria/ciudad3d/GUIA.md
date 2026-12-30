# Ciudad 3D (`@libreria/ciudad3d`)

Edificios, rascacielos, puentes y una ciudad entera por ficha, en metros. **No leas el código**; esta guía basta. Solo se construye y se dibuja lo que sale en cámara (y lo que da sombra dentro del cuadro).

```js
import { crearCiudad, crearAmbienteCiudad, crearEdificio, crearRascacielos, crearPuente } from '@libreria/ciudad3d/index.js';

const ciudad = crearCiudad({ manzanas: [6, 6], rio: true, centro: 0.6, semilla: 4 }); escena.add(ciudad.grupo);
const amb = crearAmbienteCiudad(escena, R, { acabado: false });   // R: WebGLRenderer con ACESFilmicToneMapping y sombras activadas
amb.hora('atardecer', ciudad);                                    // dia · atardecer · noche (enciende ventanas y farolas)
ciudad.toma([inicio, medio, final]);                              // una vez por toma: posiciones de la cámara; fija el detalle y nada cambia de golpe

// en cada fotograma, después de mover la cámara y antes de dibujar:
amb.seguir(camara, { alcance: 90, t });                           // metros de sombra: calle 90, puente 130, aérea 350
ciudad.ver(camara, amb.sol).actualizar(t);
```

- **De noche** sale la Vía Láctea; se ajusta con `{ noche: { rumbo, contaminacion, fugaces } }`: `libreria/cielo3d/GUIA.md`.
- **Cámara:** `near` 0.5 y `far` 12000 (con menos, sale una línea en el horizonte). No añadas otro cielo, sol ni niebla: los pone `crearAmbienteCiudad`.
- **Úsala siempre con el acabado de cámara** (`crearAcabado`, el del modo directo): es media diferencia entre «videojuego» y cine. Crea el ambiente con `{ acabado: true }` y dibuja con `sol: amb.sol, hemi: amb.hemi, lugar: { clave: hora, centro: [135, 8, 30], soloLugar: () => () => {} }, radio: 1.6, contactoK: 1, separa: 1.2, rebote: 0.5, desde: 1e6` (`desde` en metros si quieres desenfocar el fondo).
- **Una toma larga** (la cámara recorre la ciudad): da a `toma` un punto cada 60 m.

## Fichas

| Pieza | Opciones |
|---|---|
| `crearCiudad` | `manzanas [ancho, largo]` (pares), `rio`, `anchoRio`, `tipoPuente`, `centro` 0–1 (cuántos rascacielos), `alrededores` (anillos sencillos hasta el horizonte), `casas` (`true`: una manzana de casas con un solar libre; o cuáles: `[[col, fila]]`), `semilla`, `realce` |
| `crearEdificio` | `ancho`, `fondo`, `plantas`, `estilo` (`ladrillo` `estuco` `oficinas` `piedra` `vidrio`), `color`, `local` (tiendas abajo), `techo` (`plano` `cornisa`), `lados` `[frente, derecha, atrás, izquierda]` (0 = medianera), `semilla` |
| `crearRascacielos` | `tipo` (`escalonado` `cristal` `redondo`), `ancho`, `fondo`, `plantas`, `color`, `semilla` |
| `crearPuente` | `tipo` (`colgante` `vigas`), `largo`, `ancho`, `flecha`, `torre`, `agua` (altura del agua), `color`; va a lo largo del eje x |

Las tres piezas sueltas devuelven `{ grupo, luces(0..1), actualizar(t) }`, con la base en `y = 0` y el frente hacia +z.

## Detalle sin peso (`realce`, activado siempre)
Suciedad, chorreo bajo las repisas, juntas, grietas, sombra de rincón y un cuarto con muebles tras cada vidrio se calculan en el material (`realce.js`): ni un triángulo más. Si una superficie se ve plana, mejora ese archivo, que sirve para toda la ciudad; no añadas piezas sueltas.

## Dónde poner la cámara
Con `rio` y `anchoRio` 120: el río va de x −60 a 60; el puente colgante cruza en z = 0; las calles largas están en x = ±(135 + 62·n) y las que cruzan, en z = 62·n; el malecón, en x = ±63. El centro alto queda a la derecha. La cámara a pie de calle va cerca del eje de la calle, nunca en la fila de autos estacionados (a 5 m del eje).

## Límites
- Autos, árboles y farolas son de fondo: no los pongas en primer plano.
- Los edificios no tienen interior. Para entrar en una casa y usar sus cuartos: `crearCiudad({ casas: true })` y `ciudad.solar.poner(crearCasa())`; guía: `libreria/casa3d/GUIA.md`.
- Tras cambiar algo: `npm run fotos -- --proyecto=_pruebas/ciudad_3d --pagina=banco --fotos="v:calle,v:aerea"`; en ese banco, `compararCiudad(vista)` comprueba que el recorte no cambia la imagen, `ordenCiudad(vista)` que sale igual sin importar qué se vio antes, y `medirCiudad(vista)` mide el ahorro.

## Cámara en movimiento

Con la cámara en movimiento usa siempre `crearEstela(R, camara)`: promedia 8 instantes por fotograma, quita el chispeo de ventanas y cables lejanos y da desenfoque de cine.
`window.irAFrame = (f, fps) => estela.dibujar(f / fps, fps, dibujar)`, donde `dibujar(t)` coloca la cámara y pinta. Ejemplo entero: `proyectos/_pruebas/ciudad_3d/proyecto.js`.

## Con personas, animales y carros

Todo está en metros y encaja sin escalar, salvo las personas: `p.grupo.scale.setScalar(1.66 / alturaDeLaCabeza)`. Ejemplo entero: `proyectos/_pruebas/ciudad_viva/proyecto.js`.
- `crearCiudad({ libre: [[x0, z0, x1, z1]] })` quita autos y árboles de ese tramo; ahí van los `crearCarro`, `crearAutobus` y `crearBicicleta` de verdad, y sus pasajeros (`../piezas3d/GUIA.md`, «Personas en autobús y bicicleta»). Acera a 0,16 m de alto; `andar({ suelo })` sube el bordillo.
- Con `crearEstela`, coloca personas y animales una vez por fotograma (cuesta 0,15 s cada persona) y mueve en cada instante solo cámara y vehículos. A quien siga la cámara, desplázalo también dentro del fotograma o sale con doble borde.
- Sombra `alcance: 62` para que las caras y patas tengan sombra nítida. Construir cada persona tarda unos 7 s y la escena ocupa 3 GB de gráfica: abre la página primero (`setTimeout`) y renderiza con `--workers=1` en la PC.
