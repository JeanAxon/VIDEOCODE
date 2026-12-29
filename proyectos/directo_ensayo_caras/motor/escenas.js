// Segundos 0-23: ocho caras × frente, tres cuartos y perfil. 24-31: expresiones. 40 en adelante: movimiento.
import { crearPersona } from '../../../piezas_directo/utileria/persona.js';
import { crearPersona as crearCocinera } from '../../../piezas_directo/utileria/persona_cocina.js';
const VIDEO = { fondo: 0xbfd3df, ambiente: [0xbfd8f0, 0x6a5240], principal: 0xfff0d8, contraluz: [0x9fc4ff, 0xffb070], ella: {}, el: {} };
const QUIEN = [['novio'], ['hija', 'vestido'], ['nina', 'camisa'], ['madre'], ['desconocido'], ['hermano'], ['suegra', 'vestido', 1], ['nuera', 'camisa', 1]];
const OTROS = [['cientifica', undefined, 1], ['mama', undefined, 1], ['medico', undefined, 1], ['carlitos', 'camisa'], ['oyente', 'sueter'], ['hijo', 'sudadera'], ['suegra', 'casa'], ['nina', 'vestido']];
let OO, PP, piso, escalera, banca;
function escenario() {
  const gris = mat({ color: 0x8d9aa5, roughness: .8 }); escalera = new T.Group(); for (let i = 0; i < 5; i++) { const o = new T.Mesh(new T.BoxGeometry(i === 4 ? 1.2 : .30, .17 * (i + 1), 1.4), gris); o.position.set(-.65 + i * .30 + (i === 4 ? .45 : 0), .085 * (i + 1), 0); o.castShadow = o.receiveShadow = true; escalera.add(o); } pieza(escalera);
  banca = new T.Group(); { const o = new T.Mesh(new T.BoxGeometry(.46, .45, .46), mat({ color: 0xa8743f, roughness: .6 })); o.position.y = .225; o.castShadow = o.receiveShadow = true; banca.add(o); banca.rotation.y = .9; } pieza(banca);
  piso = pieza(mesh(new T.PlaneGeometry(30, 30).rotateX(-Math.PI / 2), mat({ color: 0xb9b2a6, roughness: .9 }), null, null));
  PP = QUIEN.map(([n, ropa = 'camisa', coc]) => persona(n, { crear: coc ? crearCocinera : crearPersona, ropa }));
  OO = OTROS.map(([n, ropa, coc]) => persona(n, { crear: coc ? crearCocinera : crearPersona, ...(ropa && { ropa }) }));
}
function ocultar() {}
const NOMBRES = ['calma', 'feliz', 'risa', 'enojo', 'triste', 'susto', 'duda', 'dormido'];
function planos({ add }) {
  PP.forEach((p, i) => [0, 35, 88].forEach((az, j) => add(i * 3 + j, (t, u) => { mundo({ luz: 'manana', ver: [p, piso] }); gente(p, .1, [{ cara: cara('calma') }]); acercar(0, enc(p, 'detalle', { az, d: 1.15 })); })));
  NOMBRES.forEach((n, i) => add(24 + i, () => { const p = PP[[0, 1, 3, 5][i % 4]]; mundo({ luz: 'manana', ver: [p, piso] }); gente(p, .1, [{ cara: cara(n) }]); acercar(0, enc(p, 'detalle', { az: 20, d: 1.15 })); }));
  OO.forEach((p, i) => add(32 + i, () => { mundo({ luz: 'manana', ver: [p, piso] }); gente(p, .6, [{ cara: cara('feliz') }]); acercar(0, enc(p, 'detalle', { az: 25, d: 1.5 })); }));
  const sigue = (p, d = 4.2, az = 0, el = 4) => { const c = p.grupo.position; toma(0, { mira: [c.x, .88, c.z], d, az, el, rollo: 0, fov: 30 }); };
  const ve = (...l) => mundo({ luz: 'manana', ver: [...l, piso] });
  add(40, (t, u) => { ve(PP[0]); camina(PP[0], u, { de: [-2, 0], a: [2, 0], t0: .3 }); sigue(PP[0]); });
  add(44, (t, u) => { ve(PP[1]); camina(PP[1], u, { de: [0, -3], a: [0, 1], t0: .3 }); sigue(PP[1], 4.6); });
  add(48, (t, u) => { ve(PP[5]); camina(PP[5], u, { de: [-4, 0], a: [4, 0], t0: .2, ritmo: 'corre' }, CARA.susto); sigue(PP[5], 4.6); });
  add(52, (t, u) => { ve(PP[7], escalera); camina(PP[7], u, { de: [-1.6, 0], a: [1.5, 0], t0: .2, suelo: [escalera] }); toma(0, { mira: [0, 1.25, 0], d: 9, az: 12, el: 6, rollo: 0, fov: 30 }); });
  add(56, (t, u) => { ve(PP[0], banca); sienta(PP[0], u, { en: [0, 0], giro: .9, alto: .45, t: .3, levanta: 3 }); toma(0, { mira: [.15, .85, .1], d: 4.6, az: 0, el: 6, rollo: 0, fov: 30 }); });
  ['saludar', 'explicar', 'carcajada', 'aplaudir', 'negar', 'mirar la hora', 'brazos cruzados', 'pensar'].forEach((g, i) => add(61 + i * 3, (t, u) => { const p = PP[[1, 0, 3, 7, 5, 0, 6, 1][i]]; ve(p); gente(p, u, [{ giro: .25, cara: CARA.calma }, { t: .4, gesto: g, dura: 2.2, lado: 'D' }]); toma(0, { mira: [0, 1.1, 0], d: 3.6, az: 0, el: 3, rollo: 0, fov: 30 }); }));
}
