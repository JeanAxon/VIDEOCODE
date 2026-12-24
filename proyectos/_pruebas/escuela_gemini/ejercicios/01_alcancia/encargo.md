# Ejercicio 01: alcancía de cerdito

`referencia.png` muestra dos objetos de un video aprobado. Es la referencia de **estilo** (formas llenas, bordes redondos, color liso con brillo suave), no de forma: ahí no hay cerdito.

**Qué construir:** una alcancía de cerámica con forma de cerdito, de unos 0.4 de largo. Debe leerse como cerdito y como alcancía desde los tres cuartos, el frente y el lado.

**Entrega:** `pieza.js` con
```js
import { mate, bola, cilindro, caja, tubo, malla, V3 } from '../../material/malla.js';
export function crear() { /* devuelve un THREE.Group */ }
```
- Apoya en y = 0 y mira hacia +Z. Puedes importar `* as THREE from 'three'`.
- Sin azar, sin tiempo, sin texto y sin archivos externos.
- Menos de 80 líneas.
