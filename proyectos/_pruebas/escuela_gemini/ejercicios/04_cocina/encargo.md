# Ejercicio 04: cocina de una casa sencilla

`referencia.png` muestra una sala de un video aprobado, en dos cuadros. Mira el lugar; ignora a las personas y los subtítulos. Es la referencia de **estilo**: pocos muebles grandes y bien redondeados, colores claros que combinan, paredes con zócalo y cuadros, luz de ventana cálida con sombras suaves. No copies los muebles de esa sala.

**Qué construir:** el rincón de una cocina familiar de día, en metros reales. Debe sentirse **habitada**: alguien desayunó ahí hace poco.

**Debe verse a primera vista:**
- que es una **cocina** y no otra habitación: decide tú qué 3 o 4 cosas grandes lo dicen;
- que todo tiene el **tamaño correcto** entre sí y para una persona de 1.65 (mesón cerca de 0.90, mesa cerca de 0.75, silla con asiento cerca de 0.45);
- de dónde viene la **luz**: una ventana con sol que entra y deja su mancha y sus sombras;
- que cada objeto **apoya** en algo: nada flota ni atraviesa a otra cosa;
- un espacio libre donde quepa una persona de pie, junto a la mesa o al mesón, sin tapar lo importante.

**Cámara:** el video es vertical (9:16). Tú eliges las tomas y las luces:
```js
grupo.userData.lugar = {
  tomas: [ // la 0 es la principal; el cuadro vertical debe quedar lleno y sin bordes del decorado a la vista
    { desde: [x, y, z], hacia: [x, y, z], fov: 40 }, // general
    { desde: [...], hacia: [...], fov: 40 },          // otro ángulo del cuarto
    { desde: [...], hacia: [...], fov: 30 },          // cerca de la mesa
  ],
  persona: [x, 0, z], // dónde se pararía alguien; el visor pone ahí un maniquí gris
};
```
El visor solo da una luz ambiente tenue. Añade tú las luces al grupo, con sombras en la del sol (`castShadow`, mapa de 2048, `shadow.bias = -0.0005`, `shadow.normalBias = 0.02` y una cámara de sombra ajustada al cuarto; añade también su `target`). Una luz principal, y a lo sumo dos de relleno sin sombra.

**Entrega:** `pieza.js` con `export function crear()` que devuelve un `THREE.Group`.
- El piso está en y = 0. Importa de `../../material/malla.js` y puedes importar `* as THREE from 'three'`.
- Sin azar, sin tiempo, sin letras ni números y sin archivos externos.
- Menos de 200 líneas.
