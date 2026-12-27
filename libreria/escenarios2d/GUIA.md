# Escenarios 2D (`@libreria/escenarios2d`)

No se dibuja: se elige un lugar hecho y se cambian la hora, el clima o las cosas. **No leas el motor** (`base cielo construcciones objetos index`); con esta guía basta.

```js
import { escenario } from '@libreria/escenarios2d/index.js';
import { crear, caminar } from '@libreria/personajes2d/index.js';
const nina = crear('nina');
svg += escenario({ lugar: 'parque', hora: 'atardecer', mas: [{ tipo: 'bicicleta', x: 0.8, z: 6 }],
  personas: [{ svg: nina.dibuja(caminar(t, { guinada: 60 })), x: -1 + t * 0.4, z: 5 }] }, t); // cuadro de 720 × 1280
```

**Todo va en metros:** `x` a la derecha (0 = centro), `z` = distancia a la cámara. Tamaño, perspectiva, orden y sombra salen solos. Nunca escales una persona a mano para que "quepa": acércala con `z`. A 4–5 m se ve de cuerpo entero.

## Ficha del escenario
| Campo | Valores |
|---|---|
| `lugar` | `calle avenida barrio parque plaza playa campo sala cocina dormitorio oficina` |
| `hora` | `amanecer dia atardecer noche` (tiñe todo y enciende ventanas y farolas) |
| `clima` | `despejado nublado lluvia tormenta nieve niebla` |
| `cielo` | `nubes` 0–1 · `estrellas` 0–1 · `auroras: true` o `[colorBajo, colorAlto]` · `luna: { fase, x, y, r }` (`llena gibosa media creciente`, o `false`) · `sol: { x, y, r }` · `viento` · `semilla` (cambia las nubes) |
| `camara` | `x` `z` (mover = paralaje real) · `alto` (1,5 = ojos) · `horizonte` (altura en pantalla) · `foco` (mayor = más cerca) |
| `suelo` | `calle avenida pasto plaza arena cuarto`; opciones: `{ tipo: 'pasto', color, sendero: x }`, `{ tipo: 'avenida', cebra: z }`, `{ tipo: 'cuarto', pared, piso, alfombra, ventana: { x, w, cortina } }` |
| `ciudad` | `{ z, alto, cantidad, semilla }`: perfil lejano completo · `montanas: true` |
| `cosas` | reemplaza las del lugar · `mas` las conserva y añade |

## Edificio: `{ tipo: 'edificio', x, z, … }`
`ancho fondo plantas color semilla` · `ventana`: `cuadrada franja vidrio balcon arco` · `techo`: `cornisa antena tanque escalon liso` · planta baja: `local: 'toldo'|'liso'`, `letrero: 'CAFÉ'`, `toldo: color`. Cambia `semilla` para otras luces encendidas.

## Casa: `{ tipo: 'casa', x, z, … }`
`ancho plantas color colorTecho puerta contraventanas` (color) · `techo`: `dosaguas frontal cuatroaguas plano` · `porche garaje chimenea`: `true` (la chimenea humea).

## Objetos: `{ tipo, x, z, escala?, espejo? }`
- **Naturaleza:** `arbol` (`especie`: `frondoso pino cipres palmera florido otono frutal seco`; `alto` en cm, `semilla`), `arbusto flores roca`.
- **Calle:** `banca farola semaforo(luz) basurero hidrante buzon senal(especie: alto|calle|aviso, texto) poste parada cerca(ancho) carro(color, taxi, avanza) bus(letrero) bicicleta puesto(letrero) fuente maceta bolsas`.
- **Interior:** `mesa silla sofa cama lampara colgante televisor nevera estante escritorio cuadro reloj(hora, minuto)`.
- **Hábitos y oficina:** `escalera_elevador(abierto, piso, colorPared, colorEscalon)` · `espejo_cuerpo(ancho, alto, color, capa: 'todo'|'fondo'|'frente')` · `silla_oficina(reclinada, color, lado)` · `colchoneta_ejercicio(enrollada, color, largo)` · `mancuerna(color, centrada)` · `cama_lateral(colorManta, colorMadera, colorSabana, capa: 'todo'|'fondo'|'manta', bulto)` · `mesita_noche(luz, color, colorPantalla, conLampara)` · `barra_cocina(ancho, conEstufa, colorTablero, colorAzulejo)` · `papelera_interior(color, papeles)` · `bateria_metabolica(nivel, encendida, etiqueta)`.
- **Nutrición y gasto:** `vaso_cafe_dulce(variante: 'cafe'|'refresco', colorLiquido, popote, centrada)` · `vaso_agua_hielo(nivel, centrada)` · `taza_cafe_negro(color, vapor, centrada)` · `plato_vacio(color, diametro)` · `plato_huevos(color, diametro)` · `lata_atun(colorEtiqueta, tenedor)` · `plato_pollo_legumbres(color, diametro)` · `bolsa_botana(color, acento, migas)` · `ticket_caro(arrugado, tacha, total)` · `tarjeta_gym(tacha, texto, precio, centrada)`.
- **Uso directo (macro / mano / primer plano):** `import { objeto } from '@libreria/escenarios2d/index.js';` → `objeto(tipo, opciones, t, { hora, clima, z, A })` devuelve el SVG en cm con apoyo en `(0,0)`. (`centrada: true` en mano/agarre.)

## Reglas
1. Varía lugar, hora y clima entre videos y dentro de un video: el clima también cuenta la emoción.
2. Con acción delante, baja el fondo: menos `estrellas` y `nubes`, o un velo oscuro: `fondoFijo(ficha, 0.4)` de `../personajes2d`.
3. Un fondo que no se mueve se calcula una vez: `fondoFijo` y `calleNoche` ya lo guardan.
4. Falta un objeto: agrégalo a `objetos.js` en centímetros, con el apoyo en (0,0), y anótalo aquí. No lo dibujes suelto en un plano.
5. Tras tocar el molde: `npm run probar:escenarios` debe dar 0 fallos.

## Límites actuales
Muebles, vehículos y árboles se ven siempre de frente o de lado: se acercan y se tapan bien, pero no giran. Edificios, casas, suelo y cuartos sí tienen volumen. Para sentar una persona usa `sentar({ guinada, brazos: 'mesa'|'regazo' })` de `@libreria/personajes2d`. En `sala` y `oficina` la lámpara `colgante` puede quedar a la altura de las cabezas: quítala de `cosas`. En un video se usa dentro de un plano (ver «Usarlos en un video» en `../personajes2d/GUIA.md`).
