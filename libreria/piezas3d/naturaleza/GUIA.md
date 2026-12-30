# Naturaleza detallada y ligera (`@libreria/piezas3d/naturaleza`)

Árboles, flores, pasto, animales con pelo e insectos, en 3D. Medidas reales (1 = 1 m), apoyan en y = 0 y los animales miran hacia +Z. **No leas el código**; con esta guía basta.
Todo es determinista: el movimiento sale solo de `poner(t)`.

```js
import { crearViento, crearArbol, crearFlor, crearPasto, siembra, crearAnimal } from '@libreria/piezas3d/naturaleza/index.js';
const viento = crearViento(); // uno para toda la escena
const pasto = crearPasto({ ancho: 14, fondo: 16, densidad: 900, alto: 0.12, viento });
const cerezos = crearArbol('cerezo', { viento, sitios: [{ x: -2.6, z: -5 }, { x: 3.4, z: -8, giro: 2 }] });
const flores = crearFlor('margarita', { viento, sitios: siembra({ ancho: 6, fondo: 5, cuantos: 60 }) });
const perro = crearAnimal('perro', { raza: 'dorado' });
escena.add(pasto.grupo, cerezos.grupo, flores.grupo, perro.grupo);
// en cada fotograma: pasto.poner(t); cerezos.poner(t, 1); flores.poner(t, { fuerza: 1 }); perro.poner(t, { sentado: 1, boca: 0.8 });
```

## Plantas
- **`crearArbol(especie, { semilla, alto, estacion, sitios, viento, sombra })`**: `roble`, `abedul`, `cerezo`, `sauce`, `pino`, `palmera`, `arbusto`. `estacion`: `verano`, `otono`, `invierno`. Otra `semilla` = otro árbol. `poner(t, fuerza)`: 0 quieto, 1 brisa, 2 ventarrón.
- **`crearFlor(tipo, { semilla, color, escala, sitios, viento })`**: `rosa`, `girasol`, `margarita`, `tulipan`, `amapola`, `lavanda`. `poner(t, { abre, fuerza })`: `abre` de 0 (cerrada) a 1 (abierta) se puede animar.
- **`crearPasto({ ancho, fondo, densidad, alto, colores, centro, altura, libre, viento })`**: `densidad` en briznas por m², desde 640; con menos se ve el suelo. `altura(x, z)` sigue el terreno y `libre(x, z)` deja caminos.
- **`siembra({ ancho, fondo, cuantos, separa, centro, libre })`** da los `sitios`. Muchos iguales van siempre en `sitios` (un solo dibujo), nunca en un bucle de `crearArbol`.

## Animales
`crearAnimal(especie, { raza, colores, detalle, estilo, escala, semilla, largoPelo })`

`estilo`: `cine` (el normal: ojos grandes, cejas y gestos, a juego con los personajes de `cabeza: 'cine'`) o `natural` (proporciones reales, sin cejas). No mezcles los dos en un video.

| Especie | Razas |
|---|---|
| `perro` | `dorado`, `negro`, `chocolate`, `crema` |
| `gato` | `gris`, `naranja`, `negro`, `blanco` |
| `zorro` | `rojo`, `artico` |
| `conejo` | `pardo`, `blanco`, `gris` |
| `oso` | `pardo`, `polar`, `negro` |

`poner(t, pose)`; lo que no se nombra vuelve a su reposo:
- `avance` (metros recorridos) y `trote` (0 a 1) mueven las patas sin patinar. Mueve el grupo lo mismo: `perro.grupo.position.z = d; perro.poner(t, { avance: d / escala })`.
- `sentado`, `boca`, `olfatea`: 0 a 1. `orejas`: −1 atrás, 1 alerta. `cola`: cuánto la mueve; `alzaCola`: grados.
- **Cara:** `gesto`: `neutro`, `alegre`, `tierno`, `triste`, `enojado`, `sorpresa`, `sueno`; `fuerzaGesto` de 0 a 1 para que entre poco a poco. Sueltos: `cejas`, `pena`, `enojo`, `sonrisa`, `achina`, `entorna`, `abre`. `ojos: [lado, arriba]` mueve solo la mirada, en grados.
- **`tumbado`** de 0 a 1, y **`dormido`** de 0 a 1: se tumba, baja la cabeza y cierra los ojos.
- **`salto`** de 0 a 1: se agacha, despega, vuela y amortigua. `altoSalto` y `largoSalto` en metros; avanza solo, y al terminar mueve el grupo `largoSalto × escala` y quita `salto` en el mismo fotograma. Dura `perro.tiempoSalto(altoSalto)` segundos; más lento parece flotar.
- **Tocar el pelo:** `toca: [{ p: [x, y, z], r }]`, hasta 6 esferas en metros del mundo; el pelo se aplasta y se aparta. `dondeTocar('lomo' | 'hombros' | 'grupa' | 'cabeza', alza)` da dónde apoyar la mano: llama a `poner`, pide el punto y vuelve a llamar a `poner` con `toca`.
- `mira: [lado, arriba]` en grados: lado positivo, hacia su izquierda (+x cuando mira a +z). `parpado`: 1 cerrado; sin valor, parpadea solo. `viento: [x, y, z]` empuja el pelo.
- `cabezaEn()` da la cabeza en el mundo, para la cámara. `huesos` permite colgarle objetos (collar en `huesos.cuello`).
- **Levantar una pata** (empujar, pedir): después de `poner`, `gato.huesos.brazoD.rotation.x -= 0.9 * k` la adelanta y `antebrazoD.rotation.x` dobla el codo; `D` derecha, `I` izquierda. El gato llega 0,24 m por delante de su centro, a 0,1 m de alto. Lo que empuja va donde diga `gato.huesos.manoD.getWorldPosition(v)`.

`detalle`, lo que más pesa en los animales: `cerca` solo para el protagonista en primer plano; `medio` para cuerpo entero; `lejos` para el fondo.
Pelo sobre otra pieza: `vestir(geometria, { capas, hilos, densidad })`, con color y el atributo `aPelo` (peinado x, y, z y largo en metros).

## Insectos, arañas y gusanos
`crearInsecto(especie, { raza, colores, estilo, detalle, largo, escala, semilla })`. Misma cara, mismos gestos (`gesto`, `fuerzaGesto`, `mira`, `ojos`, `parpado`, `boca`) y mismo `estilo` (`cine` o `natural`) que los animales.

| Especie (largo real) | Razas |
|---|---|
| `hormiga` (6 mm) | `roja negra dorada` |
| `cucaracha` (38 mm) | `americana oriental alemana` |
| `mariquita` (8 mm) | `roja amarilla naranja` |
| `escarabajo` (22 mm) | `esmeralda negro cobre` |
| `arana` (16 mm) | `jardin tarantula viuda` |
| `mariposa` (30 mm) | `monarca azul amarilla blanca rosa` |
| `abeja` (14 mm) | `miel abejorro` |
| `mosca` (8 mm) | `casera verde azul` |
| `mosquito` (6 mm) | `tigre comun` |
| `gusano` (12 cm) | `tierra manzana palido` |
| `oruga` (45 mm) | `verde monarca peluda` |

- **Tamaño:** nacen en su medida real, casi invisibles en una escena de personas. `largo` (metros) o `escala` los agrandan. Para un primer plano, agranda el insecto y lo que pisa (1 cm → 1 m): con milímetros la sombra y la cámara fallan.
- **Andar:** `avance` son metros del mundo ya recorridos, sin dividir por la escala: `x.grupo.position.z = d; x.poner(t, { avance: d })`. No patinan en línea recta.
- **Volar:** `vuela` 0..1 recoge las patas, abre las cubiertas y bate las alas; la altura la pone quien lo usa (`grupo.position.y`). Mariposa posada: `alas` 0 cerradas, 1 abiertas; sin valor, las abre y cierra despacio.
- **Otras poses, 0..1:** `muerto` (patas arriba) con `patalea`; `dormido`; `antenas`. Araña: `cuelga` cabeza abajo y `hilo` en metros. Mosquito: `pica` lleva el pico al suelo del grupo y `lleno` lo hincha de sangre. Mariposa: `bebe` estira la trompa. Gusano y oruga: `erguido` levanta medio cuerpo para hablar.
- **Muchos en fila:** `crearFilaInsectos('hormiga', { cuantos: 16, camino: [[x, y, z], ...], separa })` y `fila.poner(t, { avance })`; salen y llegan solos.
- `detalle`: `medio` es lo normal; `cerca`, primer plano; `lejos`, para muchos o el fondo (la cara queda fija, sin gestos).
- Un insecto nuevo es una ficha en `insectos_fichas.js`, nunca código aparte. Banco: `npm run fotos -- --proyecto=_pruebas/insectos3d --pagina=banco --fotos="v:hormiga,v:hormiga_cara"`.
- No hay: saltos, tela de araña, capullo, nido ni panal. La cara de cine no es anatómica: para enseñar cómo es de verdad, `estilo: 'natural'`.

## Peso
| Pieza | Dibujos (con sombra) | Triángulos | Construir |
|---|---|---|---|
| Árbol | 4 | 50 000–92 000 | menos de 1 s |
| Flor | 2 | 6 000–69 000 | 0,3 s |
| Animal `cerca` / `medio` / `lejos` | unos 16 | 3,4–5,8 M / 1 M / 0,18 M | 3–6 s / 1,3 s / 1,2 s |
| Insecto `medio` | 15–45 | 24 000–140 000; con pelo, hasta 0,6 M | 0,4–1 s |

Se construye una vez, antes del primer fotograma; nunca dentro del bucle. Dos animales iguales comparten la piel.

## Límites
- El pelo cede solo donde se le dice con `toca`; la carne de debajo no se hunde.
- No hay galope ni panza arriba. El acabado `comic` no está probado sobre pelo.
- Luz: un sol con sombra y otra luz por detrás; a contraluz es donde más se nota el pelo y las hojas.
- Banco para ver cada pieza: `npm run fotos -- --proyecto=_pruebas/naturaleza3d --pagina=banco --fotos="v:perro_cara,v:bosque"`.
