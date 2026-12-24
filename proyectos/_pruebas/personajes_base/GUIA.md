# Crear un personaje (molde por fichas)

No se dibuja: se copia la ficha más parecida y se cambian 3 o 4 valores. **No leas `persona.js` ni `animal.js`**; con esta guía basta.

```js
import { crear, caminar, DEFS_PERSONA } from '../personajes_base/indice.js';
const vecina = crear({ base: 'mujer', peinado: 'mono', lentes: true, colores: { ropa: '#3FD08A', ropaOsc: '#1F9A60', puno: '#2FB576' } });
svg += vecina.dibuja({ ...caminar(fase, { guinada: 30 }), cabeza: { ceja: -1, boca: 'dientes' } }); // pies en (0,0)
```
`DEFS_PERSONA` va una vez dentro del `<svg>`. Bases: `hombre mujer nino nina bebe abuelo abuela encapuchado perro gato pajaro`.

## Ficha de persona
| Campo | Valores (1 = adulto) |
|---|---|
| `cabeza` (0.84) · `redondez` 0–1 | tamaño y cara redonda (infancia) |
| `tronco` `piernas` `brazos` `hombros` `cintura` `grosor` `mano` | proporciones |
| `barriga` 0–1 · `encorva` grados | volumen y postura |
| `ojos` `nariz` · `mejillas` color · `pestanas` `arrugas` `bigote` `lentes` | rasgos |
| `peinado` | `corto` `largo` `mono` `rizado` `coletas` `calvo` `pelusa` `capucha` |
| `prenda` | `chaqueta` `camiseta` `vestido` `enterizo` |
| `accesorio` | `baston` (mano del lado +1) |
| `colores` | `piel pielOsc pielMed pielLuz pelo peloLuz ceja ropa ropaOsc puno pantalon pantalonOsc zapato zapatoOsc suela` |

## Ficha de animal
Cuadrúpedo: `escala cuerpo patas grosor cuello craneo ojos`, `hocico` 0.3–1, `cola` largo, `orejas` `caidas|punta`, `bigotes`, `rayas`; colores `pelo peloOsc claro oreja nariz collar iris`. Ave: `escala craneo ojos`; colores `pelo peloOsc claro ala pico`.

## Poses
- `guinada`: 0 mira a cámara, 90 a la derecha, −90 a la izquierda, 180 de espaldas. `incl`, `ladeo`, `torsion` en grados.
- `brazos: [lado −1, lado +1]`: por ángulos `{ flex, abd, giro, dobla }` o por alcance `{ meta: [x,y,z], polo, mundo }`. `mano: { cierre, abre, dir, pulgar, senala, dedos }`.
- **Agarrar:** `objeto: { svg, agarre, rot, plano }` en un brazo. El origen (0,0) del svg es el punto que se agarra. `agarre`: `pinza` (celular, tarjeta, billete, hoja: pulgar delante, dedos detrás), `puno` (mango, tapa) o `pluma` (bolígrafo con la punta en 0,0 y el cuerpo hacia −X). El objeto gira y se escorza con la mano; `plano: 'camara'` lo deja de frente. Nunca dibujes un objeto encima o debajo de la mano por separado.
- Objeto más grande que la mano: dibuja la mano con `capa: 'atras'`, luego el objeto y luego `capa: 'delante'`.
- Escribir: `punto(q)` da dónde cae la punta del bolígrafo; `tinta: trazos` escribe sobre la piel (mejor en el dorso). Ejemplos: `escribe`, `manoBorde` y plano 25 de `../cajero_actuado/animacion2.js`.
- `cabeza`: `gira cabecea ladea mx my ojo ceja(−1 enojo, 1 pena) boca(calma|seria|abierta|dientes) sudor parpado(0–1, mirada dura)`.
- Boca que cambia sin saltos: `boca: ['calma', 'abierta', p]` (también `sonrisa` y `media`).
- Plano detalle de una mano: `antebrazo({ lado, codo, muneca, dir, pulgar, cierre, abre, dedos })`.
- Al subir los brazos, desvía la `meta` hacia fuera y adelante a mitad del gesto; en línea recta cruzan el pecho. Ejemplo de 10 planos animados con voz: `../cajero_actuado/animacion.js`.
- La cabeza es un volumen: `gira` hasta ±70 y `cabecea` hasta ±35 (positivo = mira abajo) se ven bien. Un rasgo nuevo se dibuja con `raya`/`forma` sobre la piel, nunca como imagen movida a mano.
- Ciclos: `caminar(fase, { guinada, enojo })`, `gatear`, `trotar(fase, { brio })`, `volar`. Entre dos poses: `mezclar(a, b, p)`.
- Animales: `sentado` 0–1, `cola` −1..1, `cabeza: { gira cabecea ojo boca mira }`; ave: `picotea`, `vuelo`, `aleteo`. `volar` devuelve `sube`: súmalo a la altura en la escena.

## Reglas
1. Los huesos y límites viven en `esqueleto.js`. Nunca se dibuja un brazo suelto en un plano.
2. Tras tocar una ficha o el motor: `npm run probar:personajes`.
3. Mirar siempre de frente, tres cuartos, perfil y espalda antes de componer planos.

## Límites actuales
Sin sentarse en silla y sin boca sincronizada con la voz. Vive en `_pruebas`: pasarlo a `libreria/` exige regresión visual y aprobación del dueño.
