const SOLO_CINE = false;
// Ensayo de la boca. 0-7: gestos de cerca · 8-13: boca muy abierta, de dentista · 14-17: hablando · 18-21: caras enteras · 22-23: cómic.
import { crearActor, crearPersonajeEstudio3D } from '@libreria/personajes3d/actor.js';
import { crearRomano, crearCampesino, crearConMandil } from '../../../piezas_directo/utileria/ropa_epoca.js';
import { crearConAbrigo, crearConPliegues } from '../../../piezas_directo/utileria/abrigo.js';
import { crearPersona } from '../../../piezas_directo/utileria/persona.js';
const VIDEO = { fondo: 0xbfd3df, ambiente: [0xbfd8f0, 0x6a5240], principal: 0xfff0d8, contraluz: [0x9fc4ff, 0xffb070], ella: {}, el: {} };
import { crearDesconocido } from '../../utileria/_reuso/llamada_voz_clonada/utileria/desconocido.js';
let A, B, piso, CAP, ACTORES, ELENCO = [];
function escenario() {
  piso = pieza(mesh(new T.PlaneGeometry(30, 30).rotateX(-Math.PI / 2), mat({ color: 0xb9b2a6, roughness: .9 }), null, null));
  [A, B] = ['cine', 'comic'].map((estilo) => [['novio', 'camisa'], ['hija', 'vestido'], ['madre', 'camisa'], ['nina', 'camisa'], ['hermano', 'camisa']].map(([n, ropa]) => persona(n, { crear: crearPersona, ropa, cabeza: estilo })));
}
// el elenco completo se crea solo al llegar a sus planos: así las demás fotos salen rápido
const N = (nombre, base, o) => [{ nombre, base, ...o }];
const FILAS = [
  [['medico'], ['desconocido'], ['papa'], ['nino']], [['ella'], ['el'], ['amiga'], ['vecino']], [['suegra'], ['hijo'], ['nieto'], ['oyente']], [['cientifica'], ['nuera'], ['mama'], ['hermano']], [['novio'], ['hija'], ['nina'], ['madre']],
  // personajes nuevos: solo su ficha
  [N('dentista', 'mujer', { piel: '#a8704a', pelo: '#1d1310', peinado: 'mono', ropa: 'laboratorio', lentes: true }), N('agricultor', 'abuelo', { piel: '#b87650', complexion: 1.15, gorro: { tipo: 'sombrero', color: '#d9b878' }, ropa: 'overol', bigote: true, colores: { ropa: '#c0392b' } }), N('jefe', 'hombre', { piel: '#e0b08c', pelo: '#77716c', ropa: 'traje', complexion: 1.1 }), N('repartidor', 'hombre', { piel: '#8a5a3c', pelo: '#15100e', gorro: { tipo: 'gorra', color: '#d9482b' }, ropa: 'sudadera', colores: { ropa: '#2f6fb5' }, complexion: 0.92 })],
  [N('abuela', 'mayor', { piel: '#d9a27e', pelo: '#d8d4cd', lentes: true, ropa: 'casa' }), N('obrera', 'mujer', { piel: '#c98a63', gorro: { tipo: 'casco', color: '#f2c230' }, peinado: 'cola', ropa: 'overol', colores: { ropa: '#e7e2d6', pantalon: '#3d5a80' } }), N('alumna', 'nina', { piel: '#8a5a3c', pelo: '#15100e', peinado: 'rizos', ropa: 'sueter', colores: { ropa: '#e0a52a' } }), N('ejecutiva', 'mujer', { piel: '#efc3a0', pelo: '#8a3f22', peinado: 'media', ropa: 'traje', colores: { ropa: '#5b2f4a' } })],
];
// el repaso de telas no dibuja manos: mientras se crean, se aparta
const sinRepaso = (fn) => { const R = globalThis.RELOJ_TELA; const antes = R?.repaso; if (R) R.repaso = null; try { return fn(); } finally { if (R) R.repaso = antes; } };
const elenco = (k) => (ELENCO[k] ||= sinRepaso(() => FILAS[k].map(([n, o]) => persona(n, o))));
const soloEstos = (L) => { for (const q of [...ELENCO.flat(), CAP]) if (q) (q.marco || q).visible = L.includes(q); };
function ocultar() {}
const AH = { abre: 1, ceja: .3, boca: .1, ancho: .095, abreBoca: .13, arriba: .4, dientes: 1, detalle: 1 };
function planos({ add }) {
  let t0 = 0;
  const boca = (p, c, az = 0, d = .62, el = 0) => add(t0++, () => { mundo({ luz: 'manana', ver: [p, piso] }); gente(p, .6, [{ cara: c }]); const q = p.punto('boca'); toma(0, { mira: [q.x, q.y, q.z], d, az, el, rollo: 0, fov: 30 }); });
  const todo = (p, c, az) => add(t0++, () => { mundo({ luz: 'manana', ver: [p, piso] }); gente(p, .6, [{ cara: c }]); acercar(0, enc(p, 'detalle', { az, d: 1.6 })); });
  boca(A[1], cara('risa')); boca(A[4], cara('risa'), 30); boca(A[0], cara('risa'), 0); boca(A[3], cara('risa'), 20); boca(A[2], cara('risa'), -25); boca(A[1], cara('susto')); boca(A[1], cara('feliz')); boca(A[4], cara('calma'));
  boca(A[1], AH); boca(A[1], AH, 35); boca(A[4], AH, 0, .62, 25); boca(A[4], AH, 0, .62, -25); boca(A[3], AH, 10); boca(A[1], { ...AH, boca: 1, ancho: .115, abreBoca: .05, encias: 1 });
  boca(A[1], cara('calma', .15)); boca(A[1], cara('calma', .3)); boca(A[4], cara('enojo', .3)); boca(A[2], cara('triste', .3));
  todo(A[1], cara('risa'), 22); todo(A[4], cara('risa'), 22); todo(A[0], cara('feliz'), 0); todo(A[2], cara('duda'), -15);
  boca(B[1], cara('risa')); boca(B[4], AH, 20);
  // 24-29: la cámara pegada a los dientes
  boca(A[1], cara('dentista'), 0, .24); boca(A[4], cara('dentista'), 25, .24, 22); boca(A[1], { ...AH, boca: 1, ancho: .115, abreBoca: .05, encias: .6 }, 12, .24); boca(A[3], { ...AH, lengua: 1 }, 15, .5); boca(A[1], cara('risa'), 10, .3); boca(A[4], cara('dentista'), -20, .24, -20);
  t0 = 30; // 30-39: sonrisas y pestañas a cara entera
  [[1, 'feliz', 0], [1, 'risa', 0], [4, 'feliz', 0], [4, 'risa', 0], [3, 'risa', 0], [3, 'feliz', 22], [2, 'risa', 0], [0, 'risa', 20], [1, 'picaro', 20], [1, 'dormido', 0]].forEach(([i, c, az]) => add(t0++, () => { mundo({ luz: 'manana', ver: [A[i], piso] }); gente(A[i], .6, [{ cara: cara(c) }]); acercar(0, enc(A[i], 'detalle', { az, d: 1.15 })); }));
  // 40-46: el elenco de cuatro en cuatro · 47-53: de perfil y de espaldas · 54: gestos
  const fila = (k, t, giros) => add(t, () => { const L = elenco(k); mundo({ luz: 'manana', ver: [...L, piso] }); soloEstos(L); L.forEach((p, i) => gente(p, .6, [{ en: [(i % 2 - .5) * 1.0, i < 2 ? 0 : -1.5], giro: giros, cara: cara(i % 2 ? 'feliz' : 'risa') }])); toma(0, { mira: [0, .86, -.5], d: 5.4, az: 0, el: 16, rollo: 0, fov: 30 }); });
  const par = (k, j, t, giro) => add(t, () => { const L = elenco(k).slice(j * 2, j * 2 + 2); mundo({ luz: 'manana', ver: [...L, piso] }); soloEstos(L); L.forEach((p, i) => gente(p, .6, [{ en: [(i - .5) * .78, 0], giro, cara: cara(i ? 'feliz' : 'risa') }])); toma(0, { mira: [0, .88, 0], d: 4.75, az: 0, el: 5, rollo: 0, fov: 30 }); });
  FILAS.forEach((_, k) => { par(k, 0, 40 + k * 2, 0); par(k, 1, 41 + k * 2, 0); }); FILAS.slice(0, 7).forEach((_, k) => par(k, k % 2, 54 + k, k % 3 === 2 ? Math.PI : .9));
  // 61-67: actuaciones por nombre, de dos en dos
  const ACT = [['respirar', 'neutral', 'hablar', 'sorpresa'], ['saludando', 'feliz', 'encoger_hombros', 'confundido'], ['asustarse', 'panico', 'senalar', 'determinado'], ['caminar', 'orgulloso', 'correr', 'esfuerzo'], ['celebrar', 'risa', 'martillar', 'enojo'], ['sentado', 'alivio', 'dormido_silla', 'dormido'], ['sigilo', 'smug', 'hablar', 'triste']];
  ACT.forEach(([a, ea, b, eb], k) => add(61 + k, (u) => { soloEstos([]); ACTORES ||= sinRepaso(() => [crearPersonajeEstudio3D({ ropa: '#2b6f7c', pantalon: '#1b2432', colorPelo: '#2a1d17', piel: '#e6b18f', altura: 1.78 }), crearActor('hija')].map((q) => { q.pz = pieza(q.grupo); return q; }));
    mundo({ luz: 'manana', ver: [...ACTORES.map((q) => q.grupo), piso] }); const lado = k === 3 || k === 6 || k === 5 ? .8 : k === 2 ? .45 : 0; ACTORES.forEach((q, i) => { q.grupo.position.set((i - .5) * .95, 0, 0); q.grupo.rotation.y = lado; q.actualizar({ animacion: i ? b : a, expresion: i ? eb : ea, t: u + .7 + i * .3, parpadeo: 0 }); }); toma(0, { mira: [0, .92, 0], d: 5, az: 0, el: 5, rollo: 0, fov: 30 }); }));
  // 68-70: prendas de otros archivos sobre la misma base
  [[['novio', { crear: crearRomano }], ['hermano', { crear: crearCampesino }]], [['hermano', { crear: crearConAbrigo, abrigo: { color: '#5a4632', forro: '#8a6a4a' } }], ['suegra', { crear: crearConMandil }]], [['hijo', { crear: crearConPliegues }], ['hija', { ropa: 'vestido' }]]].forEach((L0, k) => { let L; add(68 + k, () => { L ||= sinRepaso(() => L0.map(([n, o]) => persona(n, o))); mundo({ luz: 'manana', ver: [...L, piso] }); soloEstos([]); L.forEach((p, i) => { p.marco.visible = true; gente(p, .6, [{ en: [(i - .5) * .8, 0], giro: k === 1 ? .5 : 0, cara: cara('feliz') }]); }); toma(0, { mira: [0, .9, 0], d: 4.75, az: 0, el: 5, rollo: 0, fov: 30 }); }); });
  // 71-82: medidas del cuerpo, de frente (71-76) y de perfil (77-82), de dos en dos
  const M = (base, ropa, o) => ({ nombre: base, base, ropa, peinado: base === 'mujer' ? 'mono' : base === 'mayor' ? 'mono' : 'corto', ...o });
  const MED = [[M('mujer', 'camisa', { cintura: .88, colores: { ropa: '#4f86bd' } }), M('mayor', 'vestido', { cadera: 1.3, busto: .9, barriga: .3, colores: { ropa: '#8a3f6a' } })], [M('abuelo', 'camisa', { barriga: 1, colores: { ropa: '#c98a3a' } }), M('hombre', 'sueter', { espalda: 1.25, cintura: .9, colores: { ropa: '#3a5f8a' } })],
    [M('hombre', 'traje', { barriga: .8 }), M('mujer', 'traje', { busto: .8, cadera: 1.2, colores: { ropa: '#5b2f4a' } })], [M('hombre', 'overol', { barriga: .9, colores: { ropa: '#c0392b' } }), M('mujer', 'laboratorio', { busto: .8, cadera: 1.25 })], [M('mayor', 'casa', { busto: .9, barriga: .6, cadera: 1.2 }), M('hombre', 'sudadera', { barriga: .9, espalda: 1.1 })], [M('mayor', 'camisa', { busto: .9, barriga: .6, cadera: 1.2, colores: { ropa: '#8a5a9a' } }), M('hombre', 'camisa', { barriga: .9 })]];
  const MP = []; const pm = (k) => (MP[k] ||= sinRepaso(() => MED[k].map((f, i) => (k === 5 ? persona(f, { crear: i ? crearCampesino : crearConMandil }) : persona(f)))));
  for (let k = 0; k < 12; k += 1) add(71 + k, () => { const L = pm(k % 6); mundo({ luz: 'manana', ver: [...L, piso] }); soloEstos([]); for (const l of MP) for (const q of l || []) q.marco.visible = l === L; mundo({ luz: 'manana', ver: [...L, piso] }); L.forEach((q, i) => gente(q, .6, [{ en: [(i - .5) * .82, 0], giro: k < 6 ? 0 : 1.35, cara: cara('feliz') }])); toma(0, { mira: [0, .9, 0], d: 4.75, az: 0, el: 5, rollo: 0, fov: 30 }); });
}
