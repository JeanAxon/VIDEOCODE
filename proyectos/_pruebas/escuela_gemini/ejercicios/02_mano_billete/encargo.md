# Ejercicio 02: mano que sostiene un billete

`referencia.png` muestra dos agarres de un video aprobado: una mano que sujeta un avión y otras que sostienen y tocan un celular. Es la referencia de **contacto y estilo** (piel lisa, dedos llenos que se doblan alrededor de lo que tocan), no de pose exacta.

**Qué construir:** un antebrazo con manga que sube desde la mesa y una mano adulta que sostiene un billete, como quien lo muestra. El conjunto mide unos 0.45 de alto.

**Debe verse a primera vista:**
- que la mano **sujeta** el billete: el pulgar por un lado y los dedos por el otro, tocándolo, sin atravesarlo y sin aire entre ellos;
- que es un billete: papel fino con una curva suave, borde claro, un óvalo y adornos sencillos dibujados, **sin letras ni números**. La mano no tapa más de un tercio;
- que la mano sale de la manga sin corte visible.

**Material extra que debes leer:** `material/mano.js` (`crearMano`, sus poses y `orientar`). Úsala; no modeles otra mano. Puedes pasarle a `poner` una pose propia `{ d, p }`.

**Entrega:** `pieza.js` con
```js
import { mate, paño, tubo, malla, lienzo, V3 } from '../../material/malla.js';
import { crearMano } from '../../material/mano.js';
export function crear() { /* devuelve un THREE.Group */ }
```
- La manga apoya en y = 0 y el billete da su cara hacia +Z. Puedes importar `* as THREE from 'three'`.
- Sin azar, sin tiempo y sin archivos externos.
- Menos de 80 líneas.
