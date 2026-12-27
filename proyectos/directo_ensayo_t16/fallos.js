// @todos cinco fallos puestos a propósito (planos 1, 3, 5, 7, 9) y cinco planos correctos (2, 4, 6, 8, 10)
import { caer, chocar, deslizar, rodar, pendulo, flotar, aposta } from '../../utileria/_reuso/piezas_directo/utileria/fisica.js';
import { material, crearRoca, crearLadrillo } from '../../utileria/_reuso/piezas_directo/utileria/materiales.js';
import { crearPersona } from '../../utileria/_reuso/piezas_directo/utileria/persona.js';
const VIDEO = { fondo: 0xbfd3df, ambiente: [0xbfd8f0, 0x6a5240], principal: 0xfff0d8, contraluz: [0x9fc4ff, 0xffb070], ella: {}, el: {} };
const apoyada = (g, m) => { const o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = true; const q = new T.Group(); q.add(o); return q; };
const caja = (a, h, f, color = '#b07a45') => { const m = mat({ color, roughness: .6 }); m.userData.material = 'madera'; return apoyada(new T.BoxGeometry(a, h, f).translate(0, h / 2, 0), m); };

let piso, lenta, rapida, flota, cruzaA, cruzaB, mesa, meten, bien, choque, quieta, pend, pajaro, cargada, ana;
function escenario() {
  piso = pieza(apoyada(new T.BoxGeometry(14, .2, 10).translate(0, -.2, 0), material('cemento', { color: '#b9b2a6' })), [0, 0, 0]);
  lenta = pieza(caja(.2, .2, .2)); rapida = pieza(caja(.2, .2, .2, '#8a5a30')); flota = pieza(crearRoca({ tam: .22 }));
  cruzaA = pieza(deslizar(caja(.2, .2, .2, '#c8905a'), { de: [-.6, 0, 0], hacia: [1, 0], v: 2.4 })); cruzaB = pieza(deslizar(caja(.2, .2, .2, '#6a4020'), { de: [.6, 0, .03], hacia: [-1, 0], v: 2.4 }));
  mesa = pieza(caja(.7, .5, .4, '#7a5a3a')); meten = pieza(rodar(crearRoca({ tam: .18, semilla: 3 }), { de: [-.7, 0, 0], hacia: [1, 0], v: 1.6, material: 'roca' }));
  bien = pieza(caer(crearLadrillo(), { de: [0, 1, 0], material: 'ladrillo', piso: .5, nombre: 'el ladrillo' }));
  choque = pieza(chocar(caja(.16, .16, .16, '#c8905a'), caja(.24, .24, .24, '#8a5a30'), { de: [-.6, 0, 0], en: [.05, 0, 0], v: 3.2 }));
  quieta = pieza(caja(.2, .2, .2, '#c8905a'));
  pend = pieza(pendulo(crearRoca({ tam: .14 }), { punto: [0, 1.3, 0], largo: .6, angulo: 40, material: 'roca' }));
  pajaro = aposta(pieza(caja(.2, .08, .1, '#3a78c8')));
  ana = persona('madre', { crear: crearPersona, ropa: 'sueter' }); cargada = pieza(caja(.3, .2, .2, '#9a6a3a'));
}
function ocultar() {}
const ve = (lista, mira = [0, .55, 0], d = 3.8, az = 8) => { mundo({ luz: 'manana', ver: [piso, ...lista] }); acercar(0, { mira, d, az, el: 8, rollo: 0, fov: 30 }, 99); };
function planos({ add }) {
  add(0, (t, u) => { ve([lenta]); lenta.position.set(0, Math.max(0, 1.1 - .55 * u), 0); });                       // FALLO: baja parejo, como en ascensor
  add(3, (t, u) => { ve([mesa, bien]); mesa.position.set(0, 0, 0); bien.poner(t, { desde: 3.4 }); });           // bien: cae sobre la mesa
  add(6, (t, u) => { ve([flota], [0, .7, 0]); flota.position.set(0, .8, 0); });                                   // FALLO: piedra colgada en el aire
  add(9, (t, u) => { ve([choque], [-.1, .15, 0], 3.4, -20); choque.poner(t, { desde: 9.4 }); });                 // bien: dos cajas que chocan
  add(12, (t, u) => { ve([cruzaA, cruzaB], [0, .2, 0], 3, 20); cruzaA.poner(t, { desde: 12.2 }); cruzaB.poner(t, { desde: 12.2 }); }); // FALLO: se atraviesan
  add(15, (t, u) => { ve([quieta, pend, mesa], [0, .7, 0], 4.2); quieta.position.set(-.2, .5, 0); mesa.position.set(-.2, 0, 0); pend.poner(t, { desde: 15 }); pend.grupo.position.x = .45; }); // bien: apoyada y péndulo
  add(18, (t, u) => { ve([mesa, meten], [0, .4, 0], 3.4, 25); mesa.position.set(.2, 0, 0); meten.poner(t, { desde: 18.2 }); }); // FALLO: se mete en la mesa
  add(21, (t, u) => { ve([pajaro], [0, .9, 0]); pajaro.position.set(-.5 + .4 * u, 1 - .1 * u, 0); });            // bien: vuela a propósito
  add(24, (t, u) => { ve([rapida]); rapida.position.set(0, Math.max(0, 1.1 - 12 * u * u), 0); });                // FALLO: cae mucho más rápido
  add(27, (t, u) => { ve([ana, cargada], [0, .9, 0], 5.6, 25); const y = 1.05 - .2 * Math.min(1, u / 2);        // bien: la baja en las manos
    lleva(ana, u, cargada, [0, y, .08], .3, [{ en: [0, -.3], giro: 0, cara: cara('calma') }], { alto: .1 }); });
}
