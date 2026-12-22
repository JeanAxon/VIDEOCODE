# Diseño Correcto del Vehículo, Llanta de Alta Definición y Gato (v5)

Referencia técnica específica creada tras la auditoría visual v4. Elimina de raíz: carrocería maciza sin huecos de rueda, pasos de rueda invertidos colgando bajo el chasis, ventanillas con z-fighting sin pilares, espejos como cubos flotantes, neumáticos de cilindro liso, pinchazo deformado en «huevo» lateral, rin plano tipo calcomanía y gato atravesando la llanta.

## 1. Sistema de ejes del vehículo (convención única)

- **Largo:** eje **`X`** (`+X` = frente/capó, `-X` = maletero).
- **Alto:** eje **`Y`** (`y = 0` = asfalto).
- **Ancho:** eje **`Z`** (`+Z` = lado derecho/acera visto desde el frente o lado cámara principal, `-Z` = lado izquierdo).
- **Radio de rueda (`R`):** `0.34 m`, **ancho neumático:** `0.24 m`, **distancia entre ejes:** `x = ±1.30 m`, **trocha:** `z = ±0.84 m`.

## 2. Carrocería con huecos reales de rueda (`Shape.absarc` + forro en `+Y`)

**NUNCA** dibujes la base del `THREE.Shape` como una línea recta y pegues arcos encima. Recorta los dos arcos semicirculares (`rPozo = R + 0.08 = 0.42 m`) dentro del propio perfil lateral:

```js
const perfil = new THREE.Shape();
// Empezar en parachoques trasero inferior (-2.05, 0.28)
perfil.moveTo(-2.05, 0.28);
perfil.lineTo(-1.72, 0.34);
// Hueco rueda trasera (centro -1.30, 0.34, radio 0.42): clockwise = true sube por +Y hasta y=0.76
perfil.absarc(-1.30, 0.34, 0.42, Math.PI, 0, true);
// Estribo lateral (rocker panel) entre ambas ruedas — aquí va el jack point (x = +0.72)
perfil.lineTo(0.88, 0.28);
perfil.lineTo(0.88, 0.34);
// Hueco rueda delantera (centro +1.30, 0.34, radio 0.42)
perfil.absarc(1.30, 0.34, 0.42, Math.PI, 0, true);
// Parachoques delantero, parrilla, capó, cabina y maletero con proporciones sedán reales
perfil.lineTo(2.04, 0.28);
perfil.lineTo(2.12, 0.50);
perfil.lineTo(2.04, 0.78);
perfil.lineTo(1.88, 0.86);
perfil.lineTo(1.06, 0.96);  // capó ligeramente inclinado hacia parabrisas
perfil.lineTo(0.46, 1.44);  // pilar A / parabrisas
perfil.lineTo(-0.82, 1.45); // techo
perfil.lineTo(-1.46, 1.00); // medallón trasero
perfil.lineTo(-1.98, 0.94); // tapa maletero
perfil.lineTo(-2.10, 0.64);
perfil.closePath();

const geoCarroceria = new THREE.ExtrudeGeometry(perfil, {
  depth: 1.54,
  bevelEnabled: true,
  bevelThickness: 0.06,
  bevelSize: 0.035,
  bevelSegments: 4, // 4 segmentos evita facetas duras en el bisel
});
geoCarroceria.translate(0, 0, -0.77); // ancho total = 1.66 m (ruedas al ras en ±0.84 m)
```

### Forro interno oscuro de paso de rueda (ORIENTACIÓN VERIFICADA)
> **Bug típico v4:** `CylinderGeometry` + `rotation.x = +Math.PI/2` deja el medio cilindro **COLGANDO hacia `-Y` debajo del coche**! Usa **exactamente** `rotateX(-Math.PI/2)`:

```js
function crearForroPasoRueda(radio = 0.415, fondo = 0.34) {
  const geo = new THREE.CylinderGeometry(radio, radio, fondo, 28, 1, true, -Math.PI / 2, Math.PI);
  // VERIFICADO: min=[ -0.415, 0.000, -0.170 ], max=[ +0.415, +0.415, +0.170 ] (arco en +Y, eje Z)
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshStandardMaterial({
    color: '#181c22',
    roughness: 0.92,
    side: THREE.DoubleSide,
  });
  return new THREE.Mesh(geo, mat);
}
// Posicionar en cada uno de los 4 huecos: [±1.30, 0.34, ±0.76]
```
*Bonus dentro del hueco delantero derecho (visible al retirar la rueda pinchada):* añade un **amortiguador vertical (strut)** con resorte espiral (`TubeGeometry` helicoidal o anillos) y el **brazo inferior de suspensión** detrás del disco de freno.

### Carenado de cabina, ventanillas, pilares A/B/C y detalles exteriores (Cero z-fighting)
- **Ventanillas separadas con marco negro (`weatherstripping`):** NO pongas una sola caja atravesando la carrocería.
  - Dibuja el contorno **lateral trapezoidal** de las ventanillas en `THREE.Shape` (siguiendo el ángulo real del pilar A y pilar C, con `0.06 m` de margen interior respecto al techo y la línea de cintura!).
  - Extruye `0.015 m` y colócala en la cara exterior (`z = ±0.835`, **por fuera** del bisel con `0.006 m` de despeje para **cero z-fighting**).
  - Divide la ventanilla en **puerta delantera** y **puerta trasera** con un **pilar B vertical negro satinado** (`ancho = 0.09 m`).
  - Añade **moldura de marco negro** alrededor y **líneas de separación de puertas** (`0.006 m` de grosor, color `#5c221a` o `#0f172a` con baja opacidad) desde el techo hasta el estribo.
- **Parabrisas y medallón:** planos curvos o cajas finas (`0.02 m`) con marco negro y **2 limpiaparabrisas** en la base del parabrisas, alineados exactamente al ángulo entre los dos puntos del `Shape` (`Math.atan2(dy, dx)`).
- **Espejos retrovisores reales:** base triangular negra en la esquina del pilar A + vástago corto + carcasa redondeada (`CapsuleGeometry` / caja biselada) + cristal espejo atrás. Nunca un cubo rojo flotando.
- **Frente y zaga completos:** parrilla oscura hundida con rejilla + emblema central + toma inferior en parachoques; faros en **3 partes** (fondo oscuro reflectante + proyector circular + mica translúcida `clearcoat: 1.0` + direccional ámbar); calaveras traseras rojo/blanco/ámbar; placa/matrícula; **manijas con cavidad**; faldón lateral negro (`rocker panel`) y tapa de combustible.

## 3. Diseño detallado de la llanta (`LatheGeometry`, rin profundo, freno y 5 espárragos)

**PROHIBIDO** usar `CylinderGeometry` para el neumático y **PROHIBIDO** escalar un cilindro rotado para simular un pinchazo.

### A) Perfil transversal del neumático (`LatheGeometry` en eje `Z`)

```js
// VERIFICADO: eje Z, radio exterior 0.340 m, ancho total 0.250 m
export function crearGeometriaNeumatico() {
  const perfil = [
    new THREE.Vector2(0.198, -0.098), // talón interior
    new THREE.Vector2(0.240, -0.125), // panza del flanco
    new THREE.Vector2(0.302, -0.122), // parte alta del flanco
    new THREE.Vector2(0.336, -0.106), // hombro redondeado
    new THREE.Vector2(0.340, -0.072), // inicio banda rodadura
    new THREE.Vector2(0.340,  0.072), // centro banda rodadura
    new THREE.Vector2(0.336,  0.106), // hombro exterior
    new THREE.Vector2(0.302,  0.122), // flanco exterior
    new THREE.Vector2(0.240,  0.125), // panza exterior
    new THREE.Vector2(0.198,  0.098), // talón exterior
  ];
  const geo = new THREE.LatheGeometry(perfil, 48);
  geo.rotateX(Math.PI / 2); // alinea eje de giro con Z
  geo.computeVertexNormals();
  return geo;
}
```
- Guarda una copia de `posBase = geo.attributes.position.array.slice()` para poder deformar el pinchazo de forma determinista por fotograma!
- **Textura PBR de caucho en `CanvasTexture`:**
  - En `LatheGeometry`, el UV `u` recorre la circunferencia (`0..1`) y `v` recorre el perfil transversal (`0..1`: banda de rodadura en `v ∈ [0.35, 0.65]`, flancos en los extremos).
  - Dibuja **4 canales circunferenciales + tacos diagonales en chevron** en el centro de `v` (`bumpScale: 0.018`, `roughness: 0.80`) y un **anillo fino de letras/relieve en el flanco** (`color: #252a32`, `roughness: 0.88`).

### B) Pinchazo realista (achatamiento SOLO en contacto con el suelo `-Y`, NUNCA «huevo» lateral)

```js
/**
 * Deforma la parte inferior del neumático (espacio local en Y hacia abajo)
 * proporcional a la carga que soporta.
 * cargaContacto = 1.0 cuando apoya en el suelo desinflada; 0.0 cuando el gato la levanta.
 */
export function actualizarDeformacionPinchazo(geo, posBase, cargaContacto = 0) {
  const pos = geo.attributes.position;
  const c = THREE.MathUtils.clamp(cargaContacto, 0, 1);
  const yPisoPlano = -0.34 + 0.068 * c; // baja hasta 6.8 cm de aplastamiento real

  for (let i = 0; i < pos.count; i++) {
    const bx = posBase[i * 3];
    const by = posBase[i * 3 + 1];
    const bz = posBase[i * 3 + 2];

    if (c > 0.001 && by < -0.18) {
      const f = THREE.MathUtils.clamp((-0.18 - by) / 0.16, 0, 1);
      const yFinal = by < yPisoPlano ? THREE.MathUtils.lerp(by, yPisoPlano, 0.92) : by;
      // Abombamiento lateral suave del caucho en el parche de contacto (solo eje Z y un toque en X)
      const abombZ = bz * (1 + 0.22 * c * f * f);
      const abombX = bx * (1 + 0.07 * c * f * f);
      pos.setXYZ(i, abombX, yFinal, abombZ);
    } else {
      pos.setXYZ(i, bx, by, bz);
    }
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
}
```
> *Regla clave:* cuando el gato levanta la rueda y `cargaContacto → 0`, la llanta vuelve a ser redonda (`0` huevo deforme en el aire!).

### C) Rin profundo de 5 radios + freno ventilado + 5 espárragos/tuercas reales
- **Barril hueco del rin (`LatheGeometry`):** radio exterior `0.205 m`, labio escalonado hasta `0.188 m`, profundidad `0.21 m` en aluminio maquinado (`color: '#d4dce6', metalness: 0.88, roughness: 0.22`).
- **5 radios esculpidos con `ExtrudeGeometry`:** cada radio se ensancha hacia el centro y se estrecha hacia el aro, con **bisel de `0.004 m`** y ligera inclinación cónica (*concave*) hacia el cubo central.
- **Cubo central con tapa de emblema + 5 asientos de tuerca** en radio `0.062 m` (color oscuro en cavidad + tuerca hexagonal metálica real de `0.020 m` que **puede ocultarse individualmente** al desenroscarla en Acto 3!).
- **Válvula de aire** negra con tapón metálico cerca del aro (`r = 0.175 m`).
- **Conjunto de freno (fijo en el portamangueta del chasis, NO gira ni se va con la llanta!):**
  - Disco ventilado (`r = 0.165 m`) con **textura radial cepillada** y perforaciones oscuras en `<canvas>`.
  - Mordaza (*caliper*) roja/plata biselada abrazando el borde del disco (`angle = -0.3 rad`).
  - **5 espárragos roscados (`lug studs`)** en `r = 0.062 m` que quedan **sobresaliendo** cuando se retira la llanta pinchada (`longitud = 0.036 m`).

## 4. Punto de apoyo del gato (`pinch-weld`) y matemática exacta de elevación

- **Ubicación real del gato:** **NUNCA** pongas el brazo del gato atravesando el costado de la llanta. Colócalo bajo el **estribo lateral (`pinch-weld`)** a `x = xEjeDel - 0.56` (`~0.74 m`), entrando **perpendicular desde afuera (`+Z`)** con las 4 rueditas sobre `y = 0`!
- **Acoplamiento de chasis y ruedas:** las 4 mazas/discos pertenecen al grupo `pivoteElevacion` (que rota alrededor de la línea de contacto de las ruedas opuestas `z = -0.84, y = 0.34`). La rueda delantera derecha, mientras siga montada, hereda exactamente esa posición (`grupo.position.copy(anclasAuto.centroEjeDelDer)` + rotación de chasis) — **PROHIBIDO** aplicar una fórmula separada como `0.28 + alturaGato * 0.62` (causa que el disco de freno se salga por arriba de la llanta!).
- **Ángulo exacto del brazo elevador (`0 mm` de holgura):**

```js
// Dado `yPuntoApoyoMundo` del estribo del chasis, resolver el ángulo exacto del brazo:
const sinA = THREE.MathUtils.clamp((yPuntoApoyoMundo - yPivoteBrazo - espesorPlatillo) / L_brazo, 0, 0.94);
brazoPivot.rotation.z = Math.asin(sinA);
// Reposicionar el carrito en X si es necesario para que platillo.x === puntoApoyo.x (deslizamiento real de las rueditas!)
```
> *Detalle de maestro:* en la vida real, al subir un gato hidráulico de patín, **las rueditas ruedan unos centímetros hacia adentro** para mantener el platillo bajo el mismo punto del estribo!
