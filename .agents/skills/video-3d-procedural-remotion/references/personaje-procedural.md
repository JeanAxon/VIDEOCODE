# Especificación del Personaje Procedural Anatómico con IK (v5)

Esta guía corrige los 6 defectos detectados en auditoría visual de personajes procedurales v4: **(1)** nuca pelada y mechones sobre las cejas («pasamontañas»), **(2)** lentes enterrados en el pelo, **(3)** camiseta interior como raya blanca plana y solapas flotantes, **(4)** torso en cilindro recto con cinturón flotante y hombros de marioneta, **(5)** postura de «silla invisible» rígida, y **(6)** zapatos de ladrillo con tobillo atravesando la capellada.

## 1. Interfaz de configuración (`PersonConfig`)

```ts
export type HairStyle = 'short' | 'side_part' | 'long' | 'curly' | 'ponytail' | 'bun' | 'bald';
export type TopStyle = 'tshirt' | 'shirt' | 'jacket' | 'hoodie' | 'sweater';
export type BottomStyle = 'jeans' | 'shorts' | 'skirt' | 'slacks';
export type FacialExpression = 'neutral' | 'happy' | 'worried' | 'surprised' | 'focused' | 'relieved';
export type StancePreset = 'stand' | 'walk' | 'kneel_right' | 'kneel_left' | 'squat_wide' | 'celebrate';

export interface PersonConfig {
  height: number; // metros, 1.45..2.00 (base 1.76)
  build: 'slim' | 'average' | 'broad';
  skinTone: string;
  hairStyle: HairStyle;
  hairColor: string;
  topStyle: TopStyle;
  topColor: string;
  shirtInnerColor?: string;
  bottomStyle: BottomStyle;
  bottomColor: string;
  shoeColor: string;
  glasses?: boolean;
  hat?: 'none' | 'cap' | 'beanie';
}
```

## 2. Proporciones anatómicas y alcance real (para IK)

```js
const sf = config.height / 1.75;
const bm = { slim: 0.88, average: 1.0, broad: 1.14 }[config.build] || 1.0;

export const MEDIDAS = {
  footHeight: 0.085 * sf,   // suelo -> centro del tobillo
  thighLen: 0.42 * sf,      // cadera -> rodilla
  shinLen: 0.39 * sf,       // rodilla -> tobillo
  legLength: (0.085 + 0.42 + 0.39) * sf, // ~0.895 m
  torsoLength: 0.52 * sf,   // base cintura -> base cuello
  shoulderHalfWidth: 0.195 * bm,
  hipHalfWidth: 0.105 * bm,
  upperArmLen: 0.295 * sf,  // hombro -> codo
  forearmLen: 0.265 * sf,   // codo -> muñeca
  handGripOffset: 0.045 * sf, // muñeca -> centro de palma cerrada
  headRadius: 0.118 * (0.86 + 0.14 * sf),
};
// Alcance máximo hombro -> palma: (0.295 + 0.265) * 0.96 + 0.045 = ~0.58 m
```

## 3. Cabeza, rostro, cabello y lentes SIN colisiones (Regla de superficie elipsoidal)

Define **un único elipsoide craneal** y coloca ojos, cejas, nariz, orejas, gafas y cabello usando su función `zSuperficie(x, y)` para que nada flote ni se entierre:

```js
const rx = headRadius * 0.92; // ~0.109 m
const ry = headRadius * 1.06; // ~0.125 m
const rz = headRadius * 0.96; // ~0.113 m

function zFrenteCabeza(x, y) {
  const inside = 1 - (x / rx) ** 2 - (y / ry) ** 2;
  return rz * Math.sqrt(Math.max(0.01, inside));
}
```

### Mapa vertical obligatorio del rostro (sobre `ry = 0.125 m`, centro cabeza `y = 0`)

| Elemento | Coordenada `y` (fracción de `ry`) | Offset `z` sobre `zFrenteCabeza` | Regla visual |
|---|---|---|---|
| **Mentón** | `-0.98 * ry` (`-0.122 m`) | — | Suavizar mandíbula (escala inferior más fina en `x`, nunca esfera de pelota) |
| **Boca** | `-0.38 * ry` (`-0.048 m`) | `+0.002 m` | `TorusGeometry` parcial o cápsula curva; nunca flotando |
| **Punta nariz** | `-0.08 * ry` (`-0.010 m`) | `+0.016 m` | Perfil redondeado (`Sphere` estirada o cono suave con base integrada) |
| **Centro ojos** | `+0.08 * ry` (`+0.010 m`) | `-0.003 m` (empotrado) | Esclerótica + iris + pupila + catchlight pequeño, `x = ±0.036` |
| **Cejas** | `+0.29 * ry` (`+0.036 m`) | `+0.005 m` | **Deben quedar 100% sobre piel libre, visibles bajo el cabello** |
| **Línea del pelo (frente `+Z`)** | **`>= +0.58 * ry` (`+0.072 m`)** | ras de cuero cabelludo | Deja **mínimo ~15% de la altura total de la cabeza (`>= 3.6 cm`) de frente de piel despejada** |
| **Patillas laterales** | `0.00..+0.45 * ry` delante de orejas (`z = +0.015`) | ras | Estrechas, nunca tapan cejas ni lentes |
| **Nuca trasera (`-Z`)** | **Cubre hasta `-0.42 * ry` (`-0.052 m`)** | ras | **Cero nuca pelada al mirar desde atrás o 3/4 lateral** |

### Cómo construir el cabello corto correctamente (sin nuca pelada ni cuernos)

**Prohibido** usar `SphereGeometry(..., 0, Math.PI * 0.58)` con `rotation.x = -0.22` (eso deja la nuca descubierta y empuja el borde delantero sobre los ojos!).
Construye el cabello **con una malla esculpida por deformación de vértices sobre el mismo elipsoide craneal** (`escala 1.045`):

```js
export function crearCabelloCortoEsculpido(rx, ry, rz, matCabello) {
  const geo = new THREE.SphereGeometry(1, 32, 24);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    // Altura mínima de la línea de corte (normalizada -1..+1):
    // En el frente (z > 0): corta alto (+0.56) -> frente despejada y cejas libres.
    // En los lados (z ≈ 0): baja ligeramente (+0.12) por arriba de las orejas.
    // En la nuca (z < 0): baja hasta (-0.42) -> cobertura completa del cuello/nuca.
    const tAtras = THREE.MathUtils.clamp((0.25 - z) / 1.15, 0, 1); // 0 frente, 1 nuca
    const yCorte = THREE.MathUtils.lerp(0.56, -0.42, tAtras * tAtras * (3 - 2 * tAtras));
    // Pequeño volumen extra arriba en la coronilla y copete suave hacia el frente
    const volumen = y > yCorte ? 1.055 + Math.max(0, y) * 0.045 + (z > 0.35 && y > 0.48 ? 0.035 : 0) : 0.94;
    if (y < yCorte) {
      // Meter dentro del cráneo los vértices bajo la línea del pelo (o descartar triángulos en un builder propio)
      pos.setXYZ(i, x * rx * 0.92, yCorte * ry * 0.99, z * rz * 0.92);
    } else {
      pos.setXYZ(i, x * rx * volumen, y * ry * volumen, z * rz * volumen);
    }
  }
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, matCabello);
}
```
> *Tip extra:* añade 2 patillas finas en `x = ±rx * 0.94, y = +0.08 * ry, z = +0.015` y, si quieres flequillo texturizado, usa **un solo mechón plano ligeramente curvado sobre la línea `yCorte`** (sin esferas/cápsulas sobresaliendo como antenas o brócoli). **Mejor aún:** si filtras los triángulos donde los 3 vértices están bajo `yCorte`, obtienes un borde limpio con volumen real de pelo (extruyendo 4 mm hacia afuera).

### Lentes finos sin «efecto antifaz»
- Sitúa aros en `x = ±0.036, y = +0.08 * ry`, `z = zFrenteCabeza(0.036, 0.010) + 0.018` (`~0.018 m` delante de la superficie del ojo/piel, apoyados en la nariz con plaquetas).
- Aro metálico fino (`tube = 0.0028 m`), puente en `+0.016`, cristal con `opacity: 0.14` (apenas un reflejo sutil).
- **Auditoría visual:** en vista frontal deben verse **claramente** piel en la frente, ambas cejas completas y la línea superior de los lentes **sin tocar el cabello**.

## 4. Torso esculpido (`LatheGeometry`), chaqueta realista y cinturón ceñido

**Prohibido** usar `CylinderGeometry` recto + franja blanca vertical + cajas flotando como solapas.

```js
// Perfil de torso desde pelvis (-0.06) hasta base de cuello (+0.52), escalado en Z = 0.68
const perfilTorso = [
  new THREE.Vector2(0.00, -0.06),
  new THREE.Vector2(0.135, -0.04), // cadera
  new THREE.Vector2(0.125,  0.04), // cintura estrecha
  new THREE.Vector2(0.138,  0.18), // costillas
  new THREE.Vector2(0.165,  0.34), // pecho
  new THREE.Vector2(0.175,  0.44), // deltoides/clavícula
  new THREE.Vector2(0.140,  0.49), // trapecio en pendiente suave
  new THREE.Vector2(0.068,  0.52), // base cuello
];
const torsoGeo = new THREE.LatheGeometry(perfilTorso, 28);
torsoGeo.scale(bm, sf, 0.68 * bm);
```

- **Cinturón ceñido:** mide el radio real del perfil en `y = 0.03` (`rCintura = 0.126`), usa `TorusGeometry`/`CylinderGeometry` de radio `rCintura + 0.006` con idéntica escala `(bm, 1, 0.68 * bm)` para que abrace la cintura sin flotar como un neumático marrón.
- **Chaqueta (`jacket`) sin franja plana:** construye la **camiseta interior en V** con una placa delgada curvada (`angle` que se abre arriba en `±0.28 rad` y se cierra en cintura `±0.08 rad`, desplazada `+0.004 m` sobre el `r(y)` real del torso) y **dos solapas triangulares/inclinadas** conformadas a `r(y) + 0.010 m` (nunca `BoxGeometry` recta despegada en perfil).
- **Cuello y hombros sin escalón:** modela un cuello continuo que sale del trapecio (`y = 0.49..0.59`) y coloca los pivotes de hombro **dentro de la pendiente clavicular** (`x = ±(0.172 * bm), y = 0.44 * sf`) con `capHombro` del mismo ancho exacto del brazo superior.

## 5. Extremidades esculpidas, manos y zapatos reales (Cero ladrillos)

- **Brazos y piernas ahusados con forma muscular:** reemplaza los cilindros delgados rectos por `LatheGeometry` (ej. pantorrilla ligeramente más llena arriba que en el tobillo; antebrazo más lleno cerca del codo que en la muñeca). Añade `joint caps` del mismo diámetro en codo/rodilla.
- **Muñeca + mano orientada:** palma redondeada (`ExtrudeGeometry` o caja biselada con 4 dedos agrupados y pulgar opuesto); el pivote `handSocket` se ubica en el centro de agarre de la palma (`-forearmLen - 0.045`), y su rotación se alinea con el eje del objeto agarrado (mango del gato, barra de la llave cruz o borde de la llanta).
- **Tenis/zapatos esculpidos (prohibido `BoxGeometry` ladrillo):**
  - Construye el **perfil lateral del tenis** en `THREE.Shape` (talón curvo atrás, empeine con pendiente, puntera redondeada adelante, ligera curva en la punta de la suela) y extruye con `bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.008, bevelSegments: 3` (`ancho = 0.095 m`, `largo = 0.255 m`).
  - Añade **entresuela blanca** extruida con el mismo contorno (`altura = 0.024 m`, ligeramente más ancha `+0.006 m`), **cuello acolchado** del tobillo (donde entra la bastilla del pantalón sin clipping) y 3 **agujetas curvas delgadas** (`TorusGeometry` parcial) pegadas al empeine.

## 6. Posturas naturales para mecánica (`kneel_fix` vs `squat_wide`)

**Prohibido** hacer que el personaje cambie una llanta en «silla invisible» rígida (pies paralelos muy juntos + trasero lejos + rodillas flotando). Usa una de estas dos posturas probadas:

| Postura | Pelvis `(y, zLocal)` | Pies y apoyo | Torso `pitch` | Alcance efectivo hacia frente (`-Z`) |
|---|---|---|---|---|
| **`kneel_right` (RECOMENDADA para cambiar llanta / bombear gato)** | `y = 0.43 * sf`, cerca del objeto | Rodilla derecha **apoyada en el suelo** (`y = 0.055`, talón atrás levantado con punta en `y = 0`); pie izquierdo plantado plano adelante (`x = +0.16`, `z = +0.28` respecto a rodilla derecha) | `0.50..0.68 rad` | `~0.58 m` delante de la rodilla delantera, **cero** aspecto de silla invisible |
| **`squat_wide`** | `y = 0.42 * sf` | Pies separados `0.36..0.42 m` y abiertos `±22°` en V, talones planos en `y = 0` | `0.55..0.72 rad` | Bueno para levantar/cargar llantas |
| **`stand`** | `y = legLength - 0.005` (NO `-0.05`!) | Pies separados `0.20 m`, rodillas casi rectas (`2°–4°` micro-flexión natural) | `0.00..0.05 rad` | — |

## 7. Auditoría rápida de 4 ángulos (obligatoria antes de animar)

Antes de construir el guion de la escena, revisa al personaje en:
1. **Frontal (`0°`):** frente de piel visible, cejas completas bajo la línea del pelo, lentes sin tocar pelo, camiseta en V natural, hombros conectados, tenis con forma redondeada.
2. **Perfil (`90°`):** solapas pegadas al pecho (no flotando), cinturón ceñido, curva natural del zapato y nariz/oreja proporcionales.
3. **Trasera / Nuca (`180°`):** **nuca 100% cubierta por cabello**, espalda lisa sin fugas de camiseta ni costuras atravesando, cinturón pegado atrás.
4. **Postura de trabajo (`kneel_right` / `squat_wide`):** rodilla/pies exactamente en `y = 0`, brazos sin cruzarse y manos llegando cómodamente a los anclas (`dist <= alcanceMax`).
