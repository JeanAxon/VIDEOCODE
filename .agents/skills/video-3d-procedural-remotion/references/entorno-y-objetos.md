# Catálogo Procedural de Entorno, Animales y Props con Anclas (v5)

Especificaciones modulares a escala real (`1 unidad = 1 metro`) sin assets externos. **Nota:** los detalles completos del **vehículo, huecos de rueda, llantas `LatheGeometry`, frenos y gato hidráulico** están dedicados en `references/vehiculo-y-llanta.md`.

## 1. Regla universal de anclas, texturas y superficies

- **Textura PBR procedural (`map` + `bumpMap`):** nunca dejes planos grandes sin textura (asfalto, concreto, estuco, tejas, madera, caucho, césped). Ver recetas en `references/texturas-y-modelado-fino.md`.
- **Superficies exactas:** calzada `y = 0.00 m`, acera `y = 0.15 m`, asiento `0.45 m`, mesa `0.75 m`.
- **Anclas mundo (`obtenerAnclasMundo()`):** siempre llamar `grupo.updateMatrixWorld(true)` antes de `localToWorld()`.
- **Persistencia física:** ningún prop interactivo (llanta pinchada, gato, llave cruz, bandeja de tuercas, calzo, triángulo) puede desaparecer con `visible = false` al terminar de usarse; debe reposicionarse en el suelo o guardarse.

## 2. Calle y acera (`Street`)

- **Calzada (`y = 0`):** asfalto granulado con desgaste en carriles, grietas deterministas sutiles y líneas viales pintadas (`roughness: 0.78`, altura `0.005 m` para evitar z-fighting).
- **Aceras elevadas (`y = 0.15 m`, ancho `2.2–2.5 m`):** losas de concreto con juntas de expansión (`bumpMap`), bordillo biselado, alcantarilla metálica, poste de alumbrado con base moldurada e hidrante urbano.
- **Márgenes verdes:** césped orgánico texturizado sin cortes duros.

## 3. Arquitectura (`Architecture`)

- **`ProceduralHouse`:** muros de estuco o ladrillo (`bumpMap`), zócalo de piedra (`0.45 m`), techo a dos aguas con alero, cenefa y **textura de tejas**. Ventanas empotradas con alféizar, marco exterior, vidrio reflectante (`clearcoat: 1.0`) y travesaños; puerta panelada (`2.1 m`) con manija (`ancla: manijaPuerta`).
- **`ProceduralBuilding`:** `floors * 3.0 m`, cornisa superior, cornisas intermedias y cuadrícula determinista de ventanas (`InstancedMesh`).

## 4. Naturaleza (`Nature`)

Usa siempre PRNG determinista (`crearPRNG`), nunca `Math.random()`:
- **`ProceduralTree`:** tronco ahusado con textura de corteza (`bumpMap`), ramas inferiores visibles y copa en 6–9 cúmulos orgánicos en 3 tonos armónicos de verde.
- **`BushAndGrass`:** arbustos multicapa y piedras pequeñas apoyadas en `y = 0` local.

## 5. Animales (`Animals`)

- **`ProceduralDog` / `ProceduralCat` / `ProceduralBird`:** siluetas suaves con hocico/pico, orejas/alas articuladas, ojos oscuros con micro-brillo (`catchlight`), collar con placa metálica y 4 patas con almohadillas apoyadas exactamente en `superficieY`. Cola animada de forma determinista con `frame` o `t`.

## 6. Herramientas de mecánica y props cotidianos (`EverydayProps`)

- **`car_jack` (gato hidráulico de patín):** ver geometría y matemática exacta `asin` en `references/vehiculo-y-llanta.md`.
- **`cross_wrench` (llave cruz):** acero cromado (`metalness: 0.88, roughness: 0.20`), bocas hexagonales reforzadas y 4 anclas (`agarres[0..3]`) + `boca` en `(0, 0, 0)` para encajar exacto en cada tuerca.
- **`lug_nut_tray` (bandeja magnética de tuercas):** platillo metálico pequeño en el suelo (`y = 0.015`) donde reposan las tuercas conforme se desenroscan.
- **`wheel_chock` (calzo de goma):** cuña acanalada apoyada frente/detrás de la rueda trasera opuesta para realismo de seguridad vial.
- **`warning_triangle` (triángulo de emergencia):** base desplegada sobre `y = 0` y reflector naranja-rojo detrás del vehículo.
- **`ProceduralFurniture` (`table`, `chair`, `sofa`, `sink_cabinet`, `bed`, `shelf`):** bordes biselados, textura de madera/tela, herrajes metálicos y anclas expuestas.

## 7. Iluminación de estudio y encuadre 9:16

- **Entorno IBL obligatorio:** `scene.environment = crearEntornoCieloIBL(renderer)` (ver `references/texturas-y-modelado-fino.md`).
- **3 luces exterior:** `HemisphereLight('#dff0ff', '#8b8378', 0.82)` + `DirectionalLight('#fff5e4', 1.48)` (`PCFSoftShadowMap`, `2048×2048`, `normalBias: 0.02`) + `DirectionalLight('#cfe6ff', 0.42)` (luz de contorno trasera).
- **Cámara vertical 9:16 (`fov` `46–52`):** ubica el sujeto y la interacción principal en el centro vertical; si la acción ocurre a ras de suelo (rueda/gato), **agrupa la UI de texto solo arriba** para no tapar zapatos, rodilla apoyada ni manos trabajando.
