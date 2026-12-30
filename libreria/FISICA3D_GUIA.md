# Choques reales entre varios objetos (`simularEscenaFisica`)

Todo se calcula una vez, al montar la escena; en cada plano solo se lee. **No leas el código**; esta guía basta.

```js
import { simularEscenaFisica } from '@libreria/fisica3d.js';
let sim;
async function escenario() {                                  // puede ser async
  casa.centrar('silla1');                                     // primero, todo en su lugar definitivo
  sim = await simularEscenaFisica({
    piso: 0, estaticos: [casa.muebles.mesa],
    dinamicos: [
      { obj: jarra, nombre: 'jarra', de: [x, y, z], velocidad: [1, 0, 0], velocidadAngular: [0, 0, -3], masa: 0.8, material: 'metal', forma: 'convexo' },
      { obj: naranja, de: [x2, y2, z2], material: 'goma', forma: 'esfera' }],
    duracion: 4 });
}
sim.poner(t, { desde: at(3, 'cae') });                        // en el plano; `lento: 0.5` lo pasa a media velocidad
```

- **`forma`:** `esfera` (frutas, pelotas), `convexo` (jarras, botellas, zapatos), `caja`, `compuesta` (muebles; por defecto), `malla` (exacta, solo para lo quieto).
- **`material`:** `madera metal vidrio plastico goma piedra ceramica carton tela hielo`. Sueltos: `friccion`, `rebote`, `masa` (kg), `amortiguacion` y `amortiguacionAngular` (más alto, se para antes).
- **`de`** es el origen del objeto, en metros del mundo, y `rotacion` en radianes. Los objetos van sueltos en la escena (no dentro de otro grupo) y sin escala.
- **Paredes:** `paredes: [{ x: 1 }, { z: -3 }]`.
- **`sim.golpes`:** `[{ t, nombre, contra, fuerza }]`, segundos desde el arranque: ahí van el sonido y la salpicadura. `sim.poseDe('jarra', t)` dice dónde estará.
- **Empujar poco a poco:** a mano mientras el objeto se apoya en la mesa; la simulación arranca en el borde, con `de` y `velocidad` iguales a los del último instante.
- Da igual que la pieza aún no se vea. Si no tiene ninguna malla, se detiene y lo dice.
