# Personajes 2D articulados (`@libreria/personajes2d`)

No se dibuja: se copia la ficha más parecida y se cambian 3 o 4 valores. **No leas `persona.js` ni `animal.js`**; con esta guía basta.

```js
import { crear, caminar } from '@libreria/personajes2d/index.js';
const vecina = crear({ base: 'mujer', peinado: 'mono', lentes: true, colores: { ropa: '#3FD08A', ropaOsc: '#1F9A60', puno: '#2FB576' } });
svg += vecina.dibuja({ ...caminar(fase, { guinada: 30 }), cabeza: { ceja: -1, boca: 'dientes' } }); // pies en (0,0)
```
Los degradados los pone el motor; fuera de él, `DEFS_ESCENA` va una vez dentro del `<svg>`. Bases: `hombre mujer nino nina bebe abuelo abuela encapuchado perro gato pajaro`.

## Usarlos en un video
`escenas.json` (`escenas/2`) sigue siendo la partitura. En `proyecto.js` se cambia una línea y los planos van en `utileria/planos.js`:
```js
import { construirBeatsPersonajes } from '@libreria/personajes2d/escenas.js';
import { PLANOS } from './utileria/planos.js';
const beats = construirBeatsPersonajes(escenas, ANCLAS, PLANOS); // en lugar de construirBeatsLaboratorio(escenas, ANCLAS)
```
```js
// utileria/planos.js
export const PLANOS = { beat_01: [
  { en: 'inicio', svg: (t) => calleNoche() + actor('senor', cuerpo(senor, caminar(t, { guinada: 40 }), { x: 360, y: 1000, t })) },
  { en: 'falso', svg: (t, v) => borroso(pared, 14) + primerPlano(senor, { ceja: 1, boca: ['seria', 'abierta', sv(t, 0, 0.3)] }, { nombre: 'senor' }) },
] };
```
- `en`: palabra de la voz donde cae el corte (`'inicio'`; `'palabra#2'` = la segunda vez que se dice). `t` = segundos desde el corte; `v.s('palabra')` = segundo del plano en que se dice; `v.dur`, `v.p`.
- Los beats sin planos los dibuja Laboratorio 2D. Subtítulos, ritmo, jueces y render son los de siempre.
- **Contrato:** cada actor que `escenas.json` nombra en un beat con planos debe verse de verdad en esa palabra, envuelto en `actor('nombre', …)`; en un primer plano, `primerPlano(…, { nombre })` (la cara), `panelRanura(…, { nombre })` (la ranura) o `sostiene(p, actor('celular', …))` (el objeto, no los brazos). Las compuertas miden la partitura y la página; mentir en la partitura es saltárselas.
- Caras, manos que actúan y todo texto van por encima de `y = 860`: debajo está la franja de subtítulos. Los pies pueden bajar hasta `y ≈ 1015`.
- Ejemplo completo: `proyectos/_pruebas/demo_personajes2d/`.

## Puesta en escena (todo en `index.js`)
| Para | Funciones |
|---|---|
| Personas | `cuerpo(persona, pose, { x, y, e, t, fase })` pies en (x, y) con sombra y respiración · `primerPlano(persona, gesto, { x, y, e, giro })` · poses `caido(l)` `alaCabeza(l)` `cruzados` `alOido(l, movil())` · `amenaza(sonrie)` |
| Manos en detalle | `dedo(persona, x, y)` la yema toca (x, y) · `manoEscribe(persona, x, y, t)` la punta escribe en (x, y) · `sostiene(persona, objeto, { x, y, medio })` agarra los bordes |
| Fondos | `calleNoche(h)` · `pared` · `fondoFijo(ficha, velo)` cualquier lugar de `../escenarios2d/GUIA.md` |
| Luz y cámara | `cam(svg, zoom, x, y)` · `borroso(svg, 2, 6 o 14)` · `farol` `brillo` `calido` `silueta` |
| Objetos | `cajeroDePie(x, y, e, { saldo, aviso })` · `cajero()` · `panelRanura(enRanura(…))` · `billete` `fajo` `tapa` `tarjeta` `celular` `movil` `hoja` `calendario` `registro` `reloj` `rodillo` `sello` `chispa` `boligrafo` |
| Tiempo | `sv(t, a, b)` suave · `golpe(t, a)` · `ida(t, a, b, c, d)` · `parpadea(t, …)` · `temblor` · `suave` |

Texto que se debe leer: `txt` (28 px reales o más). Letra de decorado: `txtDecorado`, o `cajero({ lejos: true })`.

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
- Escribir: `punto(q)` da dónde cae la punta del bolígrafo; `tinta: trazos` escribe sobre la piel (mejor en el dorso). Hecho: `manoEscribe`.
- `cabeza`: `gira cabecea ladea mx my ojo ceja(−1 enojo, 1 pena) boca(calma|seria|abierta|dientes) sudor parpado(0–1, mirada dura)`.
- Boca que cambia sin saltos: `boca: ['calma', 'abierta', p]` (también `sonrisa` y `media`).
- Plano detalle de una mano: `antebrazo({ lado, codo, muneca, dir, pulgar, cierre, abre, dedos })`.
- Subir o bajar una mano: `llevar(lado, desde, hasta, p)`; con `mezclar` a secas el brazo cruza el pecho.
- La cabeza es un volumen: `gira` hasta ±70 y `cabecea` hasta ±35 (positivo = mira abajo) se ven bien. Un rasgo nuevo se dibuja con `raya`/`forma` sobre la piel, nunca como imagen movida a mano.
- Ciclos: `caminar(fase, { guinada, enojo })`, `gatear`, `trotar(fase, { brio })`, `volar`. Entre dos poses: `mezclar(a, b, p)`.
- Animales: `sentado` 0–1, `cola` −1..1, `cabeza: { gira cabecea ojo boca mira }`; ave: `picotea`, `vuelo`, `aleteo`. `volar` devuelve `sube`: súmalo a la altura en la escena.

## Reglas
1. Los huesos y límites viven en `esqueleto.js`. Nunca se dibuja un brazo suelto en un plano.
2. Tras tocar una ficha o el motor: `npm run probar:personajes`.
3. Mirar siempre de frente, tres cuartos, perfil y espalda antes de componer planos.

## Límites actuales
- Sin sentarse en silla y sin boca sincronizada con la voz. Manos y pies no se apoyan solos en objetos: se ajusta la `meta`.
- De pie, la mano no llega a la ranura de `cajeroDePie` (queda baja): usa el lector de tarjetas o corta a `panelRanura`.
- La capucha vista de perfil exacto (85–95°) queda casi vacía: gira un poco más o un poco menos.
- Los cambios aquí pasan por `npm run regresion:visual`. Los originales de `proyectos/_pruebas/` son historia: no se editan.
