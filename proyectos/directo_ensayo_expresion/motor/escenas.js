const SOLO_CINE = false;
// Ensayo de expresividad. 0-7: las de antes, de cerca · 10-17: las mismas de medio cuerpo · 20-31: las nuevas de cerca y 32-43 de medio cuerpo · 44: cadena de emociones hablando · 60: actores de Pesado
import { crearActor } from '@libreria/personajes3d/actor.js';
const VIDEO = { fondo: 0xbfd3df, ambiente: [0xbfd8f0, 0x6a5240], principal: 0xfff0d8, contraluz: [0x9fc4ff, 0xffb070], ella: {}, el: {} };
let RAROS, ELENCO, ACTORES, piso;
function escenario() {
  piso = pieza(mesh(new T.PlaneGeometry(30, 30).rotateX(-Math.PI / 2), mat({ color: 0xb9b2a6, roughness: .9 }), null, null));
  ELENCO = ['madre', 'novio', 'nina', 'hermano', 'suegra'].map((n) => persona(n));
  RAROS = [persona('hija', { cabeza: 'comic' }), persona({ nombre: 'doc', base: 'mujer', ropa: 'medico', cubrebocas: '#8fc4dc' })];
  window.ELENCO = ELENCO; window.CAM = () => CA();
  ACTORES = ['ella', 'medico', 'nieto'].map((n) => { const a = crearActor(n), m = pieza(a.grupo); m.actor = a; return m; });
}
function ocultar() {}
const LISTA = ['calma', 'feliz', 'risa', 'enojo', 'triste', 'susto', 'duda', 'picaro'];
const NUEVAS = ['tierno', 'orgulloso', 'preocupado', 'verguenza', 'llanto', 'alivio', 'esperanza', 'sorpresa', 'asco', 'cansado', 'decepcion', 'determinado'];
function planos({ add }) {
  const foto = (t, p, n, enc0, ve) => add(t, () => { mundo({ luz: 'manana', ver: [p, piso] }); gente(p, 1.6, [{ cara: cara('calma'), ve }, { t: .1, cara: cara(n) }]); acercar(0, enc(p, ...enc0)); });
  LISTA.forEach((n, i) => { const p = ELENCO[i % 5]; foto(i, p, n, ['detalle', { az: 18, d: 1.6 }], 'camara'); foto(10 + i, p, n, ['medio', { az: 18 }], 'camara'); });
  NUEVAS.forEach((n, i) => { const p = ELENCO[(i + 1) % 5]; foto(20 + i, p, n, ['detalle', { az: 18, d: 1.6 }], i % 2 ? null : 'camara'); foto(32 + i, p, n, ['medio', { az: 18 }], null); });
  add(44, (_, u) => { const p = ELENCO[0]; mundo({ luz: 'manana', ver: [p, piso] }); gente(p, u, ['calma', 'sorpresa', 'preocupado', 'llanto', 'alivio', 'tierno', 'feliz', 'risa'].map((n, i) => ({ ...(i && { t: i * 1.7, d: .4 }), cara: cara(n), ve: i % 3 === 2 ? null : 'camara' }))); acercar(0, enc(p, 'primer', { az: 14 })); });
  const uno = (t, p, f, e = ['amplio', { az: 25 }]) => add(t, (_, u) => { mundo({ luz: 'manana', ver: [p, piso] }); f(p, u + .9); acercar(0, enc(p, ...e)); });
  uno(47 + 11, ELENCO[4], (p, u) => camina(p, u, { de: [0, -1], a: [0, 1.4] }, CARA.triste)); uno(60, ELENCO[1], (p, u) => sienta(p, u + .8, { cara: CARA.preocupado }));
  ['carcajada', 'brazos cruzados', 'celebrar', 'manos a la cabeza'].forEach((g, i) => uno(61 + i, ELENCO[i], (p, u) => gente(p, u, [{ cara: cara('calma'), ve: 'camara' }, { t: .1, gesto: g, dura: 3 }]), ['medio', { az: 15 }]));
  uno(65, RAROS[0], (p, u) => gente(p, u, [{ cara: cara('llanto'), ve: 'camara' }]), ['detalle', { az: 10, d: 1.6 }]); uno(66, RAROS[1], (p, u) => gente(p, u, [{ cara: cara('llanto') }]), ['detalle', { az: 10, d: 1.6 }]); uno(67, ELENCO[4], (p, u) => gente(p, u, [{ cara: cara('triste', .25), ve: 'camara' }]), ['detalle', { az: 10, d: 1.6 }]);
  ['malvado', 'esfuerzo'].forEach((n, i) => foto(68 + i, ELENCO[1 + i * 2], n, ['detalle', { az: 18, d: 1.6 }], 'camara'));
  uno(8, ELENCO[3], (p, u) => gente(p, u, [{ cara: cara('dentista') }]), ['detalle', { az: 10, d: 1.1 }]);
  add(59, (_, u) => { mundo({ luz: 'manana', ver: [...ACTORES, piso] }); ACTORES.forEach((m, i) => { m.position.set(-.6 + i * .6, 0, 0); m.actor.actualizar({ animacion: ['respirar', 'hablar', 'respirar'][i], expresion: ['panico', 'orgulloso', 'triste'][i], t: 1 + u, desfase: i }); }); toma(0, { mira: [0, 1, 0], d: 5.4, az: 0, el: 3, rollo: 0, fov: 30 }); });
}
