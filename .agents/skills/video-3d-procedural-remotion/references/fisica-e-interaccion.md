# Física, Cinemática Inversa (IK) y Cambio de Llanta Real (v5)

Referencia técnica obligatoria que elimina: manos recortadas en el aire (`reach > max`), **brazos cruzados en X atravesando el pecho**, teletransportaciones, objetos que desaparecen por arte de magia y secuencias mecánicas incorrectas.

## 1. Solver analítico de IK de 2 huesos (Ley de los Cosenos)

```js
import * as THREE from 'three';

const EJE_ABAJO = new THREE.Vector3(0, -1, 0);

export function resolverIK2Huesos(origen, objetivo, L1, L2, poleDir) {
  const vec = objetivo.clone().sub(origen);
  const distCruda = vec.length();
  const minDist = Math.abs(L1 - L2) + 0.015;
  const maxDist = (L1 + L2) * 0.992;
  const d = THREE.MathUtils.clamp(distCruda, minDist, maxDist);

  const dir = distCruda > 1e-5 ? vec.normalize() : new THREE.Vector3(0, -1, 0);
  const extremoFinal = origen.clone().addScaledVector(dir, d);

  const cosAlpha = THREE.MathUtils.clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1);
  const sinAlpha = Math.sqrt(Math.max(0, 1 - cosAlpha * cosAlpha));

  const ejeFlexion = poleDir.clone().addScaledVector(dir, -poleDir.dot(dir));
  if (ejeFlexion.lengthSq() < 1e-5) ejeFlexion.set(0, 0, 1);
  ejeFlexion.normalize();

  const articulacionMedia = origen
    .clone()
    .addScaledVector(dir, L1 * cosAlpha)
    .addScaledVector(ejeFlexion, L1 * sinAlpha);

  return { articulacionMedia, extremoFinal, clamped: distCruda > maxDist, errorM: Math.max(0, distCruda - maxDist) };
}

export function orientarHuesoHacia(pivote, origenLocal, destinoLocal) {
  const dir = destinoLocal.clone().sub(origenLocal);
  if (dir.lengthSq() < 1e-8) return;
  pivote.quaternion.setFromUnitVectors(EJE_ABAJO, dir.normalize());
}
```

## 2. Dos guardias OBLIGATORIOS anti-bugs (nunca los omitas)

### Guardia 1: Verificación de alcance (`validarAlcanceIK`)
**Por qué existe:** en la auditoría v4, el personaje estaba a `0.98 m` de la rueda con un brazo de `0.52 m`; el solver hacía clamping en silencio y dejaba **`40 cm` de aire** entre manos y llave/llanta!

```js
export function validarAlcanceIK(etiqueta, origenHombroMundo, objetivoMundo, L1, L2) {
  const d = origenHombroMundo.distanceTo(objetivoMundo);
  const maxSeguro = (L1 + L2) * 0.96;
  if (d > maxSeguro) {
    console.warn(`[IK-ALCANCE] ${etiqueta}: dist=${d.toFixed(3)}m > max=${maxSeguro.toFixed(3)}m (sobran ${(d - maxSeguro).toFixed(3)}m). Acerca rootGroup o inclina torso.`);
    return false;
  }
  return true;
}
```
> **Regla práctica probada:** en `kneel_right` (`pelvisY = 0.42 m`, `torsoPitch = 0.62..0.70 rad`), sitúa la rodilla delantera a `0.36..0.48 m` de la cara de la rueda (no a `0.98 m`!). Ejecuta `validarAlcanceIK` en las pruebas y corrige cualquier aviso hasta que **todos** los contactos tengan `errorM <= 0.02 m`.

### Guardia 2: Asignación de manos SIN cruce (`asignarManosSinCruce`)
**Por qué existe:** cuando el personaje mira hacia `-Z` (`rotacionY = Math.PI`), su brazo **izquierdo** (`local +X`) está en **`-X` del mundo** y su brazo **derecho** (`local -X`) está en **`+X` del mundo**. Asignar a mano fija (`manoIzq = anclaDer`) cruza los brazos en **X** atravesando el torso y crea aspecto de **muñón amputado**.

```js
/**
 * Asigna dos puntos de agarre (pA, pB) a manoIzq y manoDer respetando el lado REAL del personaje.
 */
export function asignarManosSinCruce(rootGroup, pA, pB) {
  rootGroup.updateMatrixWorld(true);
  const qMundo = new THREE.Quaternion();
  rootGroup.getWorldQuaternion(qMundo);
  const dirIzqPersonaje = new THREE.Vector3(1, 0, 0).applyQuaternion(qMundo); // local +X = izquierda
  const delta = pA.clone().sub(pB);
  return delta.dot(dirIzqPersonaje) >= 0
    ? { manoIzq: pA, manoDer: pB }
    : { manoIzq: pB, manoDer: pA };
}
```
> *Opcional para la llave cruz girando `> 120°`:* nunca retuerzas las muñecas ni cruces los brazos al dar media vuelta. Haz **impulsos cortos de `60°–90°`**, suelta (`release`), reposiciona las manos usando `asignarManosSinCruce` y vuelve a girar.

## 3. Contrato de Anclas Mundo (`obtenerAnclasMundo`)

| Objeto | Anclas obligatorias | Notas |
|---|---|---|
| **Vehículo** | `puntoApoyoGato` (`pinch-weld` detrás de rueda delantera), `centroEjeDelDer`, `esparragos[0..4]`, `tuercas[0..4]` | El cubo/disco y espárragos heredan la transformación del chasis |
| **Gato hidráulico** | `platillo` (arriba del brazo), `puntaPalanca` (en empuñadura negra) | El platillo sigue exactamente a `puntoApoyoGato` con `asin` |
| **Llave cruz** | `boca` (eje Z=0 sobre tuerca), `agarres[0..3]` (los 4 extremos) | Usa los 2 extremos más horizontales y pásalos por `asignarManosSinCruce` |
| **Rueda / Repuesto** | `centro`, `bordeIzq` (`-r`), `bordeDer` (`+r`), `bordeSup` (`+r` en Y) | Para sacar/montar usa `bordeIzq` y `bordeDer` con `asignarManosSinCruce` |
| **Tuercas sueltas** | `bandejaMagnetica` en el suelo (`y = 0.02`) | Las 5 tuercas retiradas descansan visibles en el suelo/bandeja, nunca desaparecen |

## 4. Secuencia Mecánica VERÍDICA de Cambio de Llanta (8 pasos reales)

Si el video muestra un cambio de llanta, **prohibido** levantar primero y aflojar en el aire, y **prohibido** hacer desaparecer la rueda pinchada, el gato o las tuercas al final.

1. **Diagnóstico y seguridad:** persona de pie junto a la rueda delantera derecha mirando la llanta aplastada (`cargaContacto = 1.0`), triángulo de emergencia y calzo (`wheel chock`) en la rueda trasera opuesta.
2. **Aflojar tuercas `1/4` de vuelta CON LA LLANTA EN EL SUELO:** postura `kneel_right`, `boca` de la llave cruz encajada exactamente en la tuerca superior (y luego en patrón de estrella), ambas manos agarrando los 2 extremos opuestos **sin cruce**.
3. **Colocar gato en `pinch-weld` y elevar:** el gato se desliza perpendicularmente (`+Z → -Z`) bajo el estribo lateral **detrás** de la rueda delantera. La mano derecha agarra `puntaPalanca` (`error < 2 cm`) y realiza `3–4` bombeos escalonados (`curvaBombeoHidraulico`); el auto sube **solo al bajar la palanca**, las rueditas del gato compensan en horizontal, el platillo mantiene contacto de `0 mm` y la deformación de la llanta pinchada cede suave (`cargaContacto: 1 → 0`) al despegar del asfalto.
4. **Retirar las 5 tuercas:** con la rueda ya en el aire, desenroscar y **depositar las tuercas en una pequeña bandeja o juntas sobre el suelo** a un costado (siguen visibles!).
5. **Sacar la llanta pinchada (ciclo de 4 fases `reach → grasp → pull → set down`):** con `asignarManosSinCruce` en los bordes opuestos a las 9 y las 3 en punto, tirar **recto hacia afuera (`+Z`)** despejando los 5 espárragos (que quedan visibles con el disco ventilado y la mordaza roja!). Llevarla lateralmente con el torso y apoyarla en el suelo (tumbada plana en `y = 0.125 m` o recargada en ángulo contra el borde del auto — **NO desaparece**).
6. **Montar el repuesto:** girar/caminar `0.5 s` hacia la rueda de repuesto (que ya estaba visible desde el Acto 1 en posición lógica a un costado o junto al maletero), agarrarla con **ambas manos** en los bordes opuestos, levantarla, alinear el centro con los 5 espárragos y empujar recto hacia adentro (`-Z`).
7. **Colocar tuercas y aproximar:** volver a poner las 5 tuercas visibles en los espárragos y apretar ligeramente en estrella.
8. **Bajar gato, apriete final y cierre real:** abrir válvula (auto baja suavemente hasta que la rueda nueva toca `y = 0` y recibe `~0.015 m` de compresión leve por el peso), retirar el gato hacia afuera, dar el apretón final en el suelo y celebrar — **con el gato, la llave cruz y la llanta pinchada apoyados ordenadamente junto al auto** (cero desaparición mágica!).

## 5. Cámara 3/4, UI y Auditoría Fotograma a Fotograma

- **Línea de visión limpia:** sitúa la cámara en 3/4 lateral-frontal (lado donde están las manos y la herramienta, **nunca** detrás de la espalda bloqueando la interacción).
- **Zona segura de UI:** los rótulos inferiores **jamás** deben cubrir los zapatos, la rodilla apoyada ni la mano trabajando (`paddingBottom` limpio o ubicar los textos solo en el tercio superior para escenas de mecánica a ras de suelo!).
- **Verificación de frames reales (`>= 1` por subfase):** comprueba visualmente en resolución completa (no miniaturas pequeñas):
  - [ ] Ninguna mano con `errorM > 0.02 m` ni brazos cruzados en X.
  - [ ] Ambos pies (o rodilla + pie en `kneel_right`) tocan `y = 0`.
  - [ ] Llave cruz centrada exactamente en la **tuerca real** (no en medio del aire ni en el aro).
  - [ ] Al quitar la llanta pinchada se ven **5 espárragos + disco ventilado + mordaza** dentro del **hueco de rueda oscuro** (sin chapa roja cruzando el disco).
  - [ ] Al final, la llanta vieja y las herramientas siguen presentes en un lugar físico coherente.
