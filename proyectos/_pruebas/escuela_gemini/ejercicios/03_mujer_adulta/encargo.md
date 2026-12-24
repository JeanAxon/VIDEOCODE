# Ejercicio 03: mujer adulta de unos 60 años

`referencia.png` muestra dos personajes de un video aprobado. Es la referencia de **estilo y construcción**: cráneo que se estrecha en la barbilla, párpados que cortan el ojo, boca que sigue la curva de la piel, pelo en mechones con volumen, cabeza grande sobre un cuerpo menudo. No copies a esas personas ni la pupila doble del niño.

**Qué construir:** una señora de unos 60 años, de la cadera hacia arriba, unos 0.95 de alto (la cabeza, un tercio). Mira al frente con atención y media sonrisa amable. Brazos caídos a los lados, relajados y algo separados del cuerpo.

**Debe verse a primera vista:**
- que es una **mujer** y que es **mayor**: decide tú con qué rasgos de cara, pelo y ropa, sin caricatura;
- una cara viva: ojos enfocados al frente, con párpado y pestañas; cejas, nariz, boca y orejas que nacen de la piel;
- pelo con forma y mechones, bien asentado en el cráneo desde el frente, el lado y la espalda;
- cuello, hombros, blusa con cuello o escote, mangas y manos unidos sin cortes ni huecos.

**Material extra que debes leer:** `material/mano.js` (`crearMano`, `orientar`). **No leas** `material/ojo.js`, es largo; se usa así:
```js
import { crearGlobo } from '../../material/ojo.js';
const ojo = crearGlobo({ radio: R, rIris: 0.60, venas: 0, suave: 0.5, esclera: '#f4f1ee', ext: '#3b2414', med: '#8a5a2b', int: '#c98f3c', anchoAnillo: 0.075, fuerzaAnillo: 0.45 });
ojo.u.uP1.value.set(0, 0, 0.36, 0); ojo.u.uP2.value.set(0, 0, 0.36, 0); // una sola pupila, centrada
cabeza.add(ojo.malla); // mira hacia +Z; hunde el globo en la cara y ponle párpados de piel encima
```

**Entrega:** `pieza.js` con `export function crear()` que devuelve un `THREE.Group`.
- La cadera termina en un corte plano apoyado en y = 0. La señora mira hacia +Z.
- Pon `grupo.userData.foco = { centro: [x, y, z], radio }` con el centro y el radio de la cabeza: así recibes también su primer plano.
- Importa de `../../material/malla.js` y `../../material/mano.js`. Puedes importar `* as THREE from 'three'`.
- Sin azar, sin tiempo, sin texto y sin archivos externos.
- Menos de 200 líneas.
