# Objetos de uso diario en 3D (`@libreria/objetos3d`)

Computadora, tele, mesas, sillas, luces, baño y cocina, sueltos y a medida real. Sirven en cualquier modo 3D. **No leas el código**; esta guía basta. ¿Una casa entera donde se vive? `libreria/casa3d/GUIA.md`.

```js
import { crearObjeto, crearPuestoPC } from '@libreria/objetos3d/index.js';

const lap = pieza(crearObjeto('laptop', { pantalla: 'documento' })), mesa = pieza(crearObjeto('mesa', { ancho: 1.2 })); // Flash 3D o `A.pieza`; en otro modo, escena.add(lap.grupo)
mesa.encima(lap, 0, 0.1);                       // la apoya en la mesa y la lleva con ella: x, z, giro
lap.poner({ abre: 1, encendido: 1, teclea: 1, t }); // estado completo, de 0 a 1: lo que no nombras vuelve a su reposo
lap.punto('f');                                 // un lugar en el mundo, para `asir`, la cámara o el sonido
sienta(ana, u, { ...silla.sitio() });           // silla, sillaOficina, taburete, sofa, sillon, inodoro
```

Metros, frente hacia +z. `o.apoya` dice dónde va: `piso` o `mesa` (y = 0 es su base), `techo` (cuelga desde y = 0) y `pared` (la pared está en z = 0). Además: `o.medidas`, `o.mueve`, `o.puntos`. Colores: `tema` (`calida moderna barrio`) y `colores: { aparato, teclas, letras, luz, lampara, asiento, madera, acento… }`. No repitas los mismos en dos videos.

## Aparatos
| Nombre | Al crear | `poner` | `punto` |
|---|---|---|---|
| `pc` | `vidrio: 'izquierda'` o `'derecha'` | `encendido` (giran ventiladores) `abre` (cristal) | `boton tapa` |
| `monitor` | `pulgadas: 27, pantalla` | `encendido` | `pantalla boton` |
| `teclado` | `completo: false` (sin números) `cable: false` | `teclea` (al azar), `tecla: 'a'` | cada tecla: `a f espacio enter` |
| `raton` | `cable: false` | `rueda` | `izquierdo derecho lomo` |
| `laptop` | `pantalla` | `abre` (sola está abierta) `encendido teclea tecla` | `tapa panel pantalla` y teclas |
| `celular` | `pantalla`: `llamada mensaje deposito` o las de abajo | `encendido` | `pantalla` |
| `tableta` | `acostada, pantalla` | `encendido` | |
| `tv` | `pulgadas: 50, montaje: 'pared', pantalla` | `encendido` | `pantalla borde` |
| `control` · `bocina` | | bocina: `encendido` | control: `boton centro` |
| `impresora` · `microondas` | | `imprime encendido` · `abre encendido` | `boton hoja` · `tirador plato` |

**Pantallas:** `escritorio codigo documento navegador noticias paisaje estatica error`, o tu función `(g, ancho, alto, t) => {}`, que dibuja en un lienzo 2D (con `t`, se mueve). Sin marcas reales.

**Puesto completo:** `crearPuestoPC({ pantalla, flexo: true, silla: true })` → `poner({ encendido, teclea, luz, gira, t })`, `sitio()`, `punto('teclado.f')`, `punto('raton.lomo')`. Ella escribe: `manoI: asir(ana, 'I', p.punto('teclado.f'))` y `manoD` en `teclado.j`.

## Para contar la historia
Con tu texto, de pie y algo grandes para que se lean en el teléfono (`tamano: 1.4` los cambia). `billete` (`texto: '$900', color: 'verde dorado azul morado rojo'`) · `tarjeta` (`texto: 'OTRA CUENTA', color`; `poner({ bloquea: 1 })` le cierra un candado) · `placa` (`texto: 'TÚ', rotulo: 'NOMBRE', color`) · `carpeta` (`texto: 'INVESTIGACIÓN', nombre, foto: { pelo, piel, ropa, largo }` o `false`, `sello: 'EN CURSO'`; `poner({ sella: 1 })` lo estampa) · `hoja` (`texto: 'DENUNCIA', lineas: ['…'], firma: true`) · `frasco` de ahorros (`texto: 'TUYO', color, billetes`).

## Muebles
`mesa` (`ancho fondo alto`), `mesaRedonda`, `mesaCentro`, `escritorio`, `silla` (`aparta`), `sillaOficina` (`gira`), `taburete` (`alto`), `sofa`, `sillon`, `cama` (`cobija`), `buro`, `closet` y `tocador` (`abre`), `librero`, `muebleTv` (con su tele). `encima()` vale en `mesa`, `mesaRedonda` y `escritorio`.

## Luces y electricidad
- **Techo:** `foco` (`largo` del cable; `suelto: true` es el foco en la mano), `lamparaColgante`, `plafon`, `tuboLuz`. **Mesa o piso:** `lamparaMesa flexo lamparaPie tiraLed`. **Pared:** `apagador`, `enchufe` (`conecta` 0 a 1; `tipo: 'redondo'`).
- `encendido` alumbra lo que tiene cerca (salvo `lamparaPie`), sin sombra. `color` cambia el tono y `fuerza` la intensidad. Con más de 6 en escena, `luz: false` en las que no importan.

## Baño y cocina
- `lavaboPedestal` y `tina`: `agua` y `llena`. `lavabo` (con mueble): `agua`. `inodoro`: `abre`. `ducha`: `agua` y `abre`; trae su muro de azulejo (`muro: false` si ya hay pared). `toallero`. El agua necesita `t`.
- `refri` (`abre congelador`), `estufa` (`hornilla abre alacena`; trae muro), `fregadero` (`agua cajon`), `lavadora` (`abre gira`).

También entiende `computadora mouse tele nevera regadera lavamanos retrete bañera bombilla interruptor tomacorriente`…

## Límites
- El lavabo suelto va sin espejo: el que refleja está en la casa. El agua de `lavabo` no se acumula.
- Objeto nuevo: su dibujo en `electronica.js`, `luces.js` o `mobiliario.js`, su ficha en `index.js` y su línea en `proyectos/piezas_directo/utileria/hogar.js`. Después, `npm run probar:objetos` (0 fallos) y `npm run fotos -- --proyecto=_pruebas/objetos_3d --pagina=banco --fotos="v:puesto"`.
