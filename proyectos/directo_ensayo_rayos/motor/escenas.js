const SOLO_CINE = false;
// Ensayo de esqueleto y rayos X. 0-3: cuerpo entero · 4-7: acercamientos · 8-11: poses · 12-14: barrido y ventana · 15-17: detalles.
import { crearActor } from '@libreria/personajes3d/actor.js';
import { rayosX } from '@libreria/personajes3d/rayos_x.js';
const VIDEO = { fondo: 0x0b1a2b, ambiente: [0xbfd8f0, 0x6a5240], principal: 0xfff0d8, contraluz: [0x9fc4ff, 0xffb070], ella: {}, el: {} };
let piso; const A = {};
const sinRepaso = (fn) => { const R = globalThis.RELOJ_TELA; const antes = R?.repaso; if (R) R.repaso = null; try { return fn(); } finally { if (R) R.repaso = antes; } };
const actor = (n) => (A[n] ||= sinRepaso(() => { const q = crearActor(n); pieza(q.grupo); return q; }));
function escenario() { piso = pieza(mesh(new T.PlaneGeometry(30, 30).rotateX(-Math.PI / 2), mat({ color: 0x1b3046, roughness: .9 }), null, null)); }
function ocultar() {}
function planos({ add }) {
  // cada plano: [ [quién, animación, expresión, giro, rayos], … ], cámara
  const plano = (t, L, cam, fase = 0) => add(t, (u) => { const Q = L.map(([n]) => actor(n)); for (const q of Object.values(A)) { q.grupo.visible = Q.includes(q); q.persona.rayos?.quitar(); } mundo({ luz: 'manana', ver: [...Q.map((q) => q.grupo), piso] });
    Q.forEach((q, i) => { const [, animacion, expresion, giro = 0, rayos = 1] = L[i]; q.grupo.position.set((i - (Q.length - 1) / 2) * .95, 0, 0); q.grupo.rotation.y = giro; q.actualizar({ animacion, expresion, t: u + fase, parpadeo: 0 }); rayosX(q, rayos); });
    toma(0, { mira: [0, .9, 0], d: 4.7, az: 0, el: 4, rollo: 0, fov: 30, ...cam }); });
  const dos = (a, b, giro, rayos) => [['papa', a, 'feliz', giro, rayos], ['nieto', b, 'risa', giro, rayos]];
  plano(0, dos('respirar', 'respirar')); plano(1, dos('respirar', 'respirar', Math.PI)); plano(2, dos('respirar', 'respirar', 1.35)); plano(3, dos('respirar', 'respirar', 0, { piel: 0 }));
  plano(4, [['papa', 'respirar', 'risa', 0]], { mira: [0, 1.42, 0], d: 1.9 }); plano(5, [['papa', 'respirar', 'neutral', .7]], { mira: [0, 1.5, 0], d: 1.5 }); plano(6, [['papa', 'respirar', 'neutral', 0]], { mira: [0, 1.0, 0], d: 1.9 }); plano(7, [['papa', 'caminar', 'neutral', .8]], { mira: [0, .4, 0], d: 1.9 }, .3);
  plano(8, dos('saludando', 'caminar', .3), {}, .3); plano(9, dos('caminar', 'correr', .9), {}, .3); plano(10, [['papa', 'sentado', 'neutral', .8], ['hija', 'encoger_hombros', 'confundido', 0]], {}, .8); plano(11, [['suegra', 'celebrar', 'risa', 0], ['hija', 'senalar', 'determinado', .5]], {}, .4);
  plano(12, [['papa', 'saludando', 'feliz', 0, .35], ['nieto', 'saludando', 'risa', 0, .6]]); plano(13, [['papa', 'respirar', 'feliz', 0, { x: [-.3, .3], y: [.85, 1.32] }]], { d: 3.6 }); plano(14, dos('respirar', 'respirar', 0, 0));
  plano(15, [['papa', 'saludando', 'feliz', 0]], { mira: [-.42, 1.45, .1], d: 1.1 }, .2); plano(16, [['nieto', 'respirar', 'risa', .4]], { mira: [0, .95, 0], d: 1.3 }); plano(17, [['papa', 'respirar', 'neutral', Math.PI]], { mira: [0, 1.15, 0], d: 1.9 });
  // 18-19: como lo pide un video Flash 3D, con persona() y gente(); el segundo comprueba que vuelve a lo normal sin apagarlo a mano
  let F; for (const t of [18, 19]) add(t, (u) => { F ||= sinRepaso(() => persona('hermano')); for (const q of Object.values(A)) q.grupo.visible = false; mundo({ luz: 'manana', ver: [F, piso] }); gente(F, .6, [{ cara: cara('feliz') }]); if (t === 18) pz.rayosX(F, u); toma(0, { mira: [0, .9, 0], d: 4.7, az: 0, el: 4, rollo: 0, fov: 30 }); });
  // 20-31: solo huesos, en las mismas vistas que las láminas médicas (papá; 31, niño)
  const H = { piel: 0 }, lamina = (t, giro, y, d, quien = 'papa', an = 'respirar', x = 0, el = 0) => plano(t, [[quien, an, 'neutral', giro, H]], { mira: [x, y, 0], d, el });
  lamina(20, 0, .9, 3.9); lamina(21, Math.PI, .9, 3.9); lamina(22, -Math.PI / 2, .9, 3.9); lamina(23, 0, 1.53, 1.0); lamina(24, -Math.PI / 2, 1.53, 1.0); lamina(25, 0, .88, 1.0); lamina(26, -Math.PI / 2, 1.1, 1.7);
  lamina(27, 0, .1, .8, 'papa', 'respirar', 0, 55); lamina(28, -Math.PI / 2, .1, .8); lamina(29, 0, 1.45, .75, 'papa', 'saludando', -.33); lamina(30, Math.PI, 1.2, 1.4); lamina(31, 0, .62, 2.6, 'nieto');
  // 32-43: órganos dentro del cuerpo · 44-49: corazón y pulmones sueltos
  const O = (t, quien, an, giro, cam, x = {}, fase = 0) => { const R = { organos: true, t: 0, ...x }; add(t, (u) => { const L = [quien].flat().map(actor); for (const q of Object.values(A)) { q.grupo.visible = L.includes(q); q.persona.rayos?.quitar(); } if (typeof cor !== 'undefined') for (const g of Object.values(cor)) g.visible = false; mundo({ luz: 'manana', ver: [...L.map((q) => q.grupo), piso] });
    L.forEach((q, i) => { q.grupo.position.set((i - (L.length - 1) / 2) * .95, 0, 0); q.grupo.rotation.y = giro; q.actualizar({ animacion: [an].flat()[i] || [an].flat()[0], expresion: 'neutral', t: u + fase, parpadeo: 0 }); rayosX(q, { ...R, t: u + fase }); }); toma(0, { mira: [0, .9, 0], d: 4.2, az: 0, el: 4, rollo: 0, fov: 30, ...cam }); }); };
  O(32, 'papa', 'respirar', 0, { d: 3.9, el: 0 }); O(33, 'papa', 'respirar', 0, { d: 3.9, el: 0 }, { huesos: 0, piel: 0 }); O(34, 'papa', 'respirar', Math.PI, { d: 3.9, el: 0 }, { huesos: 0 }); O(35, 'papa', 'respirar', -Math.PI / 2, { d: 3.9, el: 0 });
  O(36, 'papa', 'respirar', 0, { mira: [0, 1.08, 0], d: 1.3, el: 0 }, { organos: ['corazon', 'pulmones'] }); O(37, 'papa', 'respirar', 0, { mira: [0, 1.08, 0], d: 1.3, el: 0 }, { huesos: 1 }); O(38, 'papa', 'respirar', .5, { mira: [0, 1.5, 0], d: 1.3, el: 0 }, { organos: ['vasos'] });
  O(39, ['papa', 'nieto'], ['caminar', 'correr'], .6, {}, {}, .3); O(40, ['suegra', 'hija'], ['sentado', 'celebrar'], .5, {}, {}, .6); O(41, 'nieto', 'respirar', 0, { mira: [0, .72, 0], d: 1.3, el: 0 }); O(42, 'papa', 'respirar', 0, { mira: [0, 1.05, 0], d: 2.2 }, { x: [-.3, .3], y: [.75, 1.32], organos: ['corazon', 'pulmones'], piel: 1 }); O(43, 'papa', 'saludando', 0, { mira: [-.33, 1.4, 0], d: 1.1, el: 0 }, { organos: ['vasos'] }, .2);
  const cor = {}; const suelto = (t, que, giro, d, fase = 0, o) => add(t, (u) => { for (const q of Object.values(A)) q.grupo.visible = false; const g = cor[que] ||= pieza((que === 'corazon' ? pz.crearCorazon : pz.crearPulmones)(o)); for (const x of Object.values(cor)) x.visible = x === g; mundo({ luz: 'manana', ver: [g, piso] }); g.position.set(0, 1, 0); g.rotation.y = giro; g.latir?.(u + fase); g.respirar?.(u + fase); toma(0, { mira: [0, 1.03, 0], d, az: 0, el: 4, rollo: 0, fov: 30 }); });
  suelto(44, 'corazon', 0, .72, -.5); suelto(45, 'corazon', 0, .72, -.205); suelto(46, 'corazon', Math.PI, .72, -.5); suelto(47, 'corazon', -1.2, .72, -.5); suelto(48, 'pulmones', 0, 1.5); suelto(49, 'pulmones', Math.PI, 1.5);
  O(50, ['papa', 'nieto'], ['saludando', 'respirar'], 0, {}, { barrido: .5 }); // barrido con órganos
  plano(51, dos('respirar', 'respirar', 0, 0)); // apagado: todo normal
  O(52, 'papa', 'respirar', 0, { mira: [0, 1.0, 0], d: 1.9, el: 0 }); // una respiración completa = 5 latidos (4.29 s)
  // 57-: corazón por dentro
  const dentro = (t, fase, cam = {}, k = 1, fijo = false) => add(t, (u) => { for (const q of Object.values(A)) q.grupo.visible = false; const g = cor.abierto ||= pieza(pz.crearCorazonAbierto()); for (const x of Object.values(cor)) x.visible = x === g; mundo({ luz: 'manana', ver: [g, piso] }); g.position.set(0, 1, 0); g.rotation.y = 0; g.latir(fijo ? fase : fase + u).abrir(typeof k === 'function' ? k(u) : k); toma(0, { mira: [0, 1.03, 0], d: .72, az: 0, el: 4, rollo: 0, fov: 30, ...cam }); });
  const DI = .64, SI = .31, c = { mira: [0, 1.005, 0], d: .5 }, mi = { mira: [.03, 1.03, 0], d: .24 }, de = { mira: [-.015, 1.03, 0], d: .26 }; // diástole y sístole, a tiempo fijo
  [[57, DI, {}], [58, SI, {}], [59, DI, c], [60, SI, c], [61, DI, mi], [62, SI, mi], [63, DI, de], [64, SI, de], [65, DI, { az: 35 }], [66, DI, { mira: [.006, 1.064, 0], d: .12 }]].forEach(([t, fase, cam]) => dentro(t, fase, cam, 1, true));
  dentro(67, 0, {}, (u) => (u - 67.1) / .8); dentro(68, 0, c); // 68: seis segundos en marcha
}
