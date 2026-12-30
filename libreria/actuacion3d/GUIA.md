# Actuación 3D para cualquier modo (`@libreria/actuacion3d`)

Los mismos movimientos, gestos, agarres y planos de cámara de Flash 3D, sobre la escena de cualquier video en Three.js. Todo en metros, suelo en y = 0, y el mismo segundo da siempre la misma imagen. **No leas `index.js`** (se genera solo); con esto basta. Las opciones de cada llamada están en `.agents/skills/vc-directo/SKILL.md`, «Actuar», «Gestos», «Con peso», «Sujetar» y «Cámara».

```js
import { crearActuacion } from '@libreria/actuacion3d/index.js';
import { crearSalaHogar } from '../utileria/_reuso/piezas_directo/utileria/estudio.js'; // npm run piezas:reutilizar

// una vez, al construir la escena
const A = crearActuacion({ escena, camara, renderizador, luces: true }); // luces: false si el video ya pone las suyas
const ana = A.persona('madre', { ropa: 'sueter' }); // elenco y fichas nuevas: ../personajes3d/GUIA.md
const sala = crearSalaHogar(); A.pieza(sala);                            // A.pieza(objeto, [x, y, z], giro, escala)

// en cada fotograma: número de plano, segundo en que empieza, qué pasa y segundo actual
A.plano(3, 7.2, (t, u) => {
  A.mundo({ luz: 'manana', ver: [ana, sala] });                          // primero: solo se ve lo que nombras
  A.gente(ana, u, [{ en: [0, 0], cara: A.cara('calma') }, { t: 0.4, gesto: 'señalar', lado: 'D', dura: 1.6 }]);
  A.acercar(u, A.enc(ana, 'medio', { az: 15 }));                         // la cámara, al final
}, t);
```

- **Personas:** `persona gente camina sienta acostado cara`. **Peso:** `pisa levanta carga empuja empujon`. **Deportes y caídas:** `lanza atrapa patea batea cae` (cómo se usan: `../personajes3d/GUIA.md`). **Manos:** `asir empuña alOido lleva cuelga pellizca pende aprieta toca`. **Cámara:** `enc toma acercar alejar golpe orbitar grua travelling barrido temblor hombro`; plano secuencia: `recorrido contrapicado seguir ojos entraEnOjos saleDeOjos`. **Fondos:** `fondo2d lamina` (espera `await A.listo()`).
- Crea personas y piezas **antes** del primer `plano`: lo que se añade después no vuelve a su sitio entre fotogramas.
- Las telas (`telas.js`, `falda_viva.js`) solo recuerdan su peso dentro de `A.plano`.
- Si el video ya mide a sus personas en otra escala (3 unidades), no mezcles: usa las de aquí para toda la escena.
- Se corrige en la base de Flash y se regenera con `npm run actuacion:generar`.
