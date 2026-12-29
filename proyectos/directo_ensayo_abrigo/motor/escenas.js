const SOLO_CINE = false;
// Pruebas del abrigo y los pliegues: sentarse, correr, agarrar, un hombre y otros cuerpos.
import { crearPersona } from '../../../piezas_directo/utileria/persona.js';
import { crearConPliegues, crearConAbrigo } from '../../../piezas_directo/utileria/abrigo.js';
const VIDEO = { fondo: 0xbfd3df, ambiente: [0xbfd8f0, 0x6a5240], principal: 0xfff0d8, contraluz: [0x9fc4ff, 0xffb070], ella: {}, el: {} };
let ella, hombre, hombreActual, banco, banco2, mesa, caja, piso, otros;
const GRIS = { color: '#46566b', forro: '#8d2f36' };
function escenario() {
  piso = pieza(mesh(new T.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), mat({ color: 0xb9b2a6, roughness: .9 }), null, null));
  ella = persona('madre', { crear: crearConAbrigo }); hombre = persona('hermano', { crear: crearConAbrigo, abrigo: GRIS }); hombreActual = persona('hermano', { crear: crearPersona, ropa: 'camisa' });
  const asiento = () => { const g = new T.Group(), m = pz.madera('#8a5a34'); const t = pz.caja(.62, .06, .46, m); t.position.y = .42; g.add(t); for (const x of [-.26, .26]) for (const z of [-.18, .18]) { const q = pz.caja(.05, .39, .05, m); q.position.set(x, .195, z); g.add(q); } return pieza(g); };
  banco = asiento(); banco2 = asiento();
  mesa = pieza((() => { const g = new T.Group(), m = pz.madera('#a06a3c'); const t = pz.caja(.9, .05, .5, m); t.position.y = .72; g.add(t); for (const x of [-.4, .4]) for (const z of [-.2, .2]) { const q = pz.caja(.05, .70, .05, m); q.position.set(x, .35, z); g.add(q); } return g; })());
  caja = pieza((() => { const g = new T.Group(), c = pz.caja(.34, .22, .24, pz.mate('#c98f55')); c.position.y = .11; g.add(c); const f = pz.caja(.345, .222, .05, pz.mate('#e8dcc0')); f.position.y = .11; g.add(f); return g; })());
  otros = [['hija', { color: '#8c3b4a', forro: '#3a2430' }], ['novio', { color: '#5a4a3c', forro: '#c09a5a' }], ['suegra', { color: '#5f7a62', forro: '#d8c9a4' }], ['nina', { color: '#c4553d', forro: '#f0dcb8' }]].map(([n, abrigo]) => persona(n, { crear: crearConAbrigo, abrigo }));
}
function ocultar() { globalThis.GENTE_ABRIGO = [ella, hombre, ...otros]; }
const rotulo = (s) => { AL.f = () => tx(s, 540, 230, 54, '#ffffff'); };
const mira = (x, y, z, d, az = 0, el = 3) => ({ mira: [x, y, z], d, az, el, rollo: 0, fov: 30 });
function planos({ add }) {
  const luz = (ver) => mundo({ luz: 'manana', ver: [...ver, piso] });
  add(0, (t, u) => { luz([ella, banco]); sienta(ella, u, { en: [0, 0], alto: .45, t: .5, dura: 1.1, levanta: 2.9, cara: CARA.feliz }); toma(u, mira(0, .72, .15, 4.6, 38, 6), mira(0, .72, .15, 4.6, 24, 6), 4.5); rotulo('SENTARSE'); });
  add(4.5, (t, u) => { luz([ella]); camina(ella, u, { de: [-5.5, 0], a: [6, 0], ritmo: 'corre' }, CARA.feliz); const x = ella.grupo.position.x; toma(u, mira(x, .84, 0, 5, 14), mira(x, .84, 0, 5, 14), 3); rotulo('CORRER'); });
  add(7.5, (t, u) => { luz([ella]); camina(ella, u, { de: [0, -9], a: [0, 1.5], ritmo: 'corre' }, CARA.feliz); const z = ella.grupo.position.z; toma(u, mira(0, .84, z, 5, -18), mira(0, .84, z, 5, -18), 2.5); rotulo('CORRER'); });
  add(10, (t, u) => {
    luz([ella, mesa, caja]); mesa.position.set(0, 0, .56); const k = ss(1.1, 2.1, u), c = [0, .86 + .20 * k, .46 - .06 * k], W = .34;
    if (u < 1.1) { gente(ella, u, [{ en: [0, 0], giro: 0, cara: cara('calma') }, { t: .25, d: .7, inclina: .12, ...(({ manoI, manoD }) => ({ manoI, manoD }))(palmas(ella, [0, .86, .46], W, 0)) }]); caja.position.set(0, .75, .46); }
    else { caja.rotation.set(0, 0, 0); lleva(ella, u, caja, c, W, [{ en: [0, 0], giro: 0, inclina: .12 * (1 - k), cara: cara('feliz') }]); }
    toma(u, mira(0, .92, .2, 3.9, 40, 8), mira(0, .92, .2, 3.9, 28, 8), 3.5); rotulo('AGARRAR'); });
  add(13.5, (t, u) => { luz([hombreActual, hombre]); camina(hombreActual, u, { de: [-.40, -4], a: [-.40, 1.2], ritmo: 'normal' }, CARA.feliz); camina(hombre, u, { de: [.40, -4], a: [.40, 1.2], ritmo: 'normal' }, CARA.feliz); const z = hombre.grupo.position.z; toma(u, mira(0, .9, z, 6), mira(0, .9, z, 6), 3.5); AL.f = () => { tx('ACTUAL', 285, 230, 50, '#ffffff'); tx('NUEVO', 795, 230, 50, '#ffffff'); }; });
  add(17, (t, u) => { luz([hombre]); camina(hombre, u, { de: [-5.5, 0], a: [6, 0], ritmo: 'corre' }, CARA.feliz); const x = hombre.grupo.position.x; toma(u, mira(x, .9, 0, 5.2, -160), mira(x, .9, 0, 5.2, -160), 2.5); rotulo('HOMBRE, CORRIENDO'); });
  add(19.5, (t, u) => { luz([hombre, banco2]); sienta(hombre, u, { en: [0, 0], alto: .45, t: .3, dura: 1.1, cara: CARA.feliz }); toma(u, mira(0, .76, .15, 4.8, -38, 6), mira(0, .76, .15, 4.8, -60, 6), 3.5); rotulo('HOMBRE, SENTADO'); });
  add(23, (t, u) => { luz(otros); otros.forEach((p, i) => gente(p, u, [{ en: [(i - 1.5) * .74, 0], giro: 0, cara: cara('feliz') }])); toma(u, mira(0, .82, 0, 11), mira(0, .82, 0, 10.4), 4); rotulo('OTROS CUERPOS'); });
}
