// Ensayo: el personaje actual junto al mismo con pliegues pintados y con abrigo largo.
import { crearPersona } from '../../../piezas_directo/utileria/persona.js';
import { crearConPliegues, crearConAbrigo } from '../../../piezas_directo/utileria/abrigo.js';
const VIDEO = { fondo: 0xbfd3df, ambiente: [0xbfd8f0, 0x6a5240], principal: 0xfff0d8, contraluz: [0x9fc4ff, 0xffb070], ella: {}, el: {} };
let actual, pintada, abrigada, piso;
function escenario() {
  piso = pieza(mesh(new T.PlaneGeometry(40, 40).rotateX(-Math.PI / 2), mat({ color: 0xb9b2a6, roughness: .9 }), null, null));
  actual = persona('madre', { crear: crearPersona, ropa: 'camisa' }); pintada = persona('madre', { crear: crearConPliegues }); abrigada = persona('madre', { crear: crearConAbrigo });
}
function ocultar() {}
const nombres = (nuevo = 'NUEVO', cambia = false) => { AL.f = () => { tx(cambia ? nuevo : 'ACTUAL', 285, 260, 50, '#ffffff'); tx(cambia ? 'ACTUAL' : nuevo, 795, 260, 50, '#ffffff'); }; };
function planos({ add }) {
  const luz = (ver) => mundo({ luz: 'manana', ver: [...ver, piso] }), quieta = (p, u, x, giro = 0) => gente(p, u, [{ en: [x, 0], giro, cara: cara('feliz') }]);
  const mira = (x, y, z, d, az = 0, el = 3) => ({ mira: [x, y, z], d, az, el, rollo: 0, fov: 30 });
  // 1 · quietas, de frente: actual y nueva
  add(0, (t, u) => { luz([actual, abrigada]); quieta(actual, u, -.37); quieta(abrigada, u, .37); toma(u, mira(0, .84, 0, 5.9), mira(0, .84, 0, 5.4), 3); nombres(); });
  // 2 · la ropa de cerca: actual y con pliegues
  add(3, (t, u) => { luz([actual, pintada]); quieta(actual, u, -.31, .2); quieta(pintada, u, .31, -.2); toma(u, mira(0, 1.0, 0, 4.4), mira(0, 1.0, 0, 4.0), 3); nombres('CON PLIEGUES'); });
  // 3 · andando hacia la cámara
  add(6, (t, u) => { luz([actual, abrigada]); camina(actual, u, { de: [-.37, -4], a: [-.37, 1.2], ritmo: 'normal' }, CARA.feliz); camina(abrigada, u, { de: [.37, -4], a: [.37, 1.2], ritmo: 'normal' }, CARA.feliz); const z = abrigada.grupo.position.z; toma(u, mira(0, .84, z, 5.7), mira(0, .84, z, 5.7), 4); nombres(); });
  // 4 · de lado, la cámara las acompaña
  add(10, (t, u) => { luz([actual, abrigada]); camina(actual, u, { de: [-3.2, 0], a: [2.6, 0], ritmo: 'normal' }, CARA.feliz); camina(abrigada, u, { de: [-4.25, 0], a: [1.55, 0], ritmo: 'normal' }, CARA.feliz); const x = abrigada.grupo.position.x + .52; toma(u, mira(x, .84, 0, 7.4, 4), mira(x, .84, 0, 7.4, 4), 4); nombres('NUEVO', true); });
  // 5 · el abrigo solo: se para y la tela sigue; vuelta completa
  add(14, (t, u) => { luz([abrigada]); camina(abrigada, u, { de: [0, -2.4], a: [0, 0], ritmo: 'normal' }, CARA.feliz); const z = abrigada.grupo.position.z; toma(u, mira(0, .84, z, 4.2, -30), mira(0, .84, z, 4.2, 330), 6); });
}
