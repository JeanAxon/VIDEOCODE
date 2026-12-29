const SOLO_CINE = false;
// 0-23: cuatro cabezas de cine × frente, tres cuartos y perfil; las mismas en cómic. 24-39: expresiones en cine. 40-55: las mismas en cómic.
import { crearPersona } from '../../../piezas_directo/utileria/persona.js';
import { crearPersona as crearCocina } from '../../../piezas_directo/utileria/persona_cocina.js';
import { crearCampesino, crearRomano } from '../../../piezas_directo/utileria/ropa_epoca.js';
import { crearPersonajeEstudio3D } from '@libreria/personajes3d/actor.js';
const VIDEO = { fondo: 0xbfd3df, ambiente: [0xbfd8f0, 0x6a5240], principal: 0xfff0d8, contraluz: [0x9fc4ff, 0xffb070], ella: {}, el: {} };
const QUIEN = [['novio', 'camisa'], ['hija', 'vestido'], ['madre', 'camisa'], ['nina', 'camisa'], ['hermano', 'camisa']];
let A, B, elV, elW, elS, piso;
function escenario() {
  piso = pieza(mesh(new T.PlaneGeometry(30, 30).rotateX(-Math.PI / 2), mat({ color: 0xb9b2a6, roughness: .9 }), null, null));
  [A, B] = ['cine', 'comic'].map((estilo) => QUIEN.map(([n, ropa]) => persona(n, { crear: crearPersona, ropa, cabeza: estilo })));
  elV = [['suegra', crearCocina], ['cientifica', crearCocina], ['nuera', crearCocina], ['novio', crearRomano], ['hijo', crearCampesino], ['nieto', crearPersona], ['suegra', crearPersona], ['medico', crearPersona]].map(([n, crear]) => persona(n, { crear }));
  elW = ['ella', 'el', 'amiga', 'vecino'].map((n) => persona(n));
  elS = [{ pelo: 'pelo_corto', cabeza: 'cine' }, { pelo: 'pelo_largo', cabeza: 'cine', ropa: '#c0392b', piel: '#c98d68' }, { gorro: 'gorra', cabeza: 'cine', piel: '#a8704a' }, { gorro: 'casco', cabeza: 'cine' }, { pelo: 'pelo_largo', cabeza: 'comic', ropa: '#7a3fa0' }, { gorro: 'sombrero', cabeza: 'comic' }].map((o, i) => { const q = crearPersonajeEstudio3D({ semilla: 5 + i, ...o }); const m = pieza(q.grupo); m.ps = q; return m; });
}
function ocultar() {}
const NOMBRES = ['calma', 'feliz', 'risa', 'enojo', 'triste', 'susto', 'duda', 'picaro'];
function planos({ add: poner }) {
  const add = SOLO_CINE ? (t, f) => ({ 77: () => poner(0, f), 91: () => poner(7, f) })[t]?.() : poner; // montar.mjs cine: solo los dos primeros planos en movimiento
  let t0 = 0; const foto = (p, c, az, d) => { add(t0++, () => { mundo({ luz: 'manana', ver: [p, piso] }); gente(p, .6, [{ cara: c }]); acercar(0, enc(p, 'detalle', { az, d })); }); };
  for (const L of [A, B]) L.slice(0, 4).forEach((p) => [0, 35, 88].forEach((az) => foto(p, cara('calma'), az, 1.6)));
  for (const L of [A, B]) { NOMBRES.forEach((n, i) => foto(L[[0, 1, 4, 2][i % 4]], cara(n), 22, 1.6)); NOMBRES.forEach((n, i) => foto(L[[3, 2, 1, 0][i % 4]], cara(n), -15, 1.6)); }
  // 60 y 64: el mismo grupo actuando, en cine y en cómic. 70 en adelante: primeros planos en movimiento
  const fila = (L, t) => add(t, (_, u) => { mundo({ luz: 'manana', ver: [...L.slice(0, 4), piso] }); [['explicar', 0], ['carcajada', 1], ['brazos cruzados', 2], ['celebrar', 3]].forEach(([g, i]) => gente(L[i], u, [{ en: [-1.05 + i * .70, 0], giro: .12 - i * .08, cara: CARA.calma }, { t: .3 + i * .1, gesto: g, dura: 3, lado: 'D' }])); toma(0, { mira: [0, .95, 0], d: 6.6, az: 0, el: 3, rollo: 0, fov: 30 }); });
  fila(A, 60); fila(B, 64);
  const cadena = [['calma', 0], ['duda', .7], ['susto', 1.5], ['risa', 2.4], ['picaro', 3.4], ['triste', 4.2], ['enojo', 5.0], ['feliz', 5.8]];
  [[A, 0], [A, 1], [A, 3], [B, 1]].forEach(([L, i], k) => add(70 + k * 7, (_, u) => { const p = L[i]; mundo({ luz: 'manana', ver: [p, piso] }); gente(p, u, cadena.map(([c, t]) => ({ ...(t && { t, d: .28 }), cara: cara(c), cabeza: { calma: [0, 0, 0], duda: [0, .12, .16], susto: [-.10, 0, 0], risa: [-.14, -.08, .06], picaro: [.06, .22, -.08], triste: [.20, -.10, .10], enojo: [.12, 0, 0], feliz: [-.04, .08, .08] }[c] }))); acercar(0, enc(p, 'detalle', { az: 18, d: 1.75 })); }));
  // 100-107: elenco de cocina, época y niños · 108-111: los de la biblioteca · 112-115: Estudio 3D · 116-123: manos en la cara
  [...elV, ...elW].forEach((p, i) => add(100 + i, () => { mundo({ luz: 'manana', ver: [p, piso] }); gente(p, .6, [{ cara: cara(NOMBRES[(i + 1) % 8]) }]); acercar(0, enc(p, 'detalle', { az: 25, d: 1.8 })); }));
  const EX = [['feliz', 'neutral', 'determinado', 'triste', 'risa', 'smug'], ['panico', 'risa', 'enojo', 'dormido', 'sorpresa', 'malvado']];
  [0, 1, 2, 3].forEach((k) => add(112 + k, (_, u) => { mundo({ luz: 'manana', ver: [...elS, piso] }); elS.forEach((m, i) => { m.position.set(-1.5 + i * .6, 0, 0); m.rotation.y = .1; m.ps.actualizar({ animacion: ['hablar', 'celebrar', 'caminar', 'saludando', 'respirar', 'encoger_hombros'][i], expresion: EX[k % 2][i], t: 1 + k * .3 + u, habla: k === 3 ? .8 : 0 }); }); toma(0, k < 2 ? { mira: [0, .95, 0], d: 7.4, az: 0, el: 3, rollo: 0, fov: 30 } : { mira: [k === 2 ? -.9 : .9, 1.45, 0], d: 3.6, az: 14, el: 2, rollo: 0, fov: 30 }); }));
  const TOCA = ['taparse la nariz', 'manos a la cabeza', 'pensar', 'limpiarse la frente', 'limpiarse la frente', 'limpiarse la frente', 'manos a la cabeza']; TOCA.forEach((g, i) => add(116 + i, (_, u) => { const p = A[[0, 1, 2, 3, 4][i % 5]]; mundo({ luz: 'manana', ver: [p, piso] }); gente(p, u + .2, [{ cara: cara('calma') }, { t: .05, gesto: g, dura: 3 }]); acercar(0, enc(p, 'detalle', { az: 20, d: 2.3 })); }));
}
