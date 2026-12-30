// Los lugares de esta historia: despacho donde la investigan, su puesto del mercado, la guarida del que llama, el cuarto de la mujer estafada, la ventanilla y la sala de la abuela.
// En metros, suelo en y = 0, abiertos por delante (+z). Con `ancho` pequeño sirven como cajitas de una maqueta.
import * as T from 'three';
import { Obra } from '@libreria/casa3d/obra.js';
import { crearMateriales } from '@libreria/casa3d/materiales.js';
import { crearObjeto } from '@libreria/objetos3d/index.js';

let MAT; const M = () => (MAT ??= crearMateriales()), PI = Math.PI, LETRA = 'system-ui, "Segoe UI", Roboto, sans-serif';
const luz = (c, k = 1) => new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), toneMapped: false });
/** Dibujo plano: `f(g, w, h)` sobre un lienzo. */
function dibujo(padre, w, h, [x, y, z], f, { brilla = false, px = 512, rz = 0, hondo = 0 } = {}) {
  const l = document.createElement('canvas'); l.width = px; l.height = Math.round(px * h / w); f(l.getContext('2d'), l.width, l.height); const map = new T.CanvasTexture(l); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8;
  const o = new T.Mesh(new T.PlaneGeometry(w, h), brilla ? new T.MeshBasicMaterial({ map, toneMapped: false }) : new T.MeshStandardMaterial({ map, roughness: .85 })); o.position.set(x, y, z + hondo); o.rotation.z = rz; o.receiveShadow = !brilla; padre.add(o); return o;
}
const letra = (g, t, x, y, n, c, ancho = 1e4) => { g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = c; g.font = `800 ${n}px ${LETRA}`; g.fillText(t, x, y, ancho); };
const liso = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
function cara(g, x, y, w, h, { pelo = '#3a2a22', piel = '#c98f6b', ropa = '#7a5a8a', largo = true, fondo = '#c9d3d6' } = {}) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); liso(g, x, y, w, h, fondo); const X = x + w / 2, Y = y + h * .42, r = w * .24, b = (c, a, d, p, q) => { g.fillStyle = c; g.beginPath(); g.ellipse(a, d, p, q, 0, 0, 7); g.fill(); };
  if (largo) b(pelo, X, Y + r * .5, r * 1.45, r * 1.9); b(ropa, X, y + h * 1.05, w * .45, h * .34); liso(g, X - r * .4, Y + r * .7, r * .8, r, piel); b(pelo, X, Y - r * .3, r * 1.16, r * 1.2); b(piel, X, Y + r * .12, r, r * 1.2); b(pelo, X, Y - r * .85, r * .95, r * .45);
  for (const s of [-1, 1]) b('#241c19', X + s * r * .4, Y + r * .1, r * .11, r * .15); g.strokeStyle = '#8a4a3c'; g.lineWidth = r * .12; g.beginPath(); g.moveTo(X - r * .3, Y + r * .72); g.lineTo(X + r * .3, Y + r * .72); g.stroke(); g.restore();
}
/** Cuarto abierto por delante: suelo, pared del fondo y dos costados. */
function cuarto(G, { ancho, fondo = 1.5, cerrado = false, alto = cerrado ? 2.6 : 3.4, pared, zocalo, piso, suelo = 'duela' }) {
  const O = new Obra(M()), z0 = -fondo, largo = cerrado ? fondo + 1.0 : fondo + 5;
  O.losa(suelo, [ancho, .05, largo], [0, -.05, z0 + largo / 2], piso).losa('estuco', [ancho, alto, .08], [0, 0, z0 - .04], pared).caja('madera', [ancho, .12, .03], [0, 0, z0 + .015], zocalo);
  if (cerrado) for (const s of [-1, 1]) O.losa('estuco', [.06, alto, 1.45], [s * (ancho / 2 + .03), 0, z0 + .725], pared).caja('madera', [.075, .05, 1.47], [s * (ancho / 2 + .03), alto, z0 + .725], zocalo);
  G.add(O.cerrar('cuarto')); return z0;
}
const poner = (G, o, [x, y, z], giro = 0) => { const g = o.grupo || o; g.position.set(x, y, z); g.rotation.y = giro; G.add(g); return o; };

/** Despacho de investigación: escritorio, archivadores y lámpara; el corcho va aparte. familia: oficina */
export function crearDespacho({ ancho = 7 } = {}) {
  const G = new T.Group(), z = cuarto(G, { ancho, pared: '#5f7f78', zocalo: '#3b2a1f', piso: '#8a6446' }), O = new Obra(M());
  for (const [x, c] of [[-1.55, '#7d8a8c'], [-2.12, '#6d7a7e']]) { O.caja('laca', [.5, 1.25, .5], [x, 0, z + .28], c); for (let i = 0; i < 4; i += 1) O.caja('laca', [.45, .27, .02], [x, .06 + i * .3, z + .54], '#8f9c9e').caja('cromo', [.14, .02, .02], [x, .2 + i * .3, z + .56], '#dfe4e6'); O.caja('mate', [.34, .1, .26], [x, 1.25, z + .28], '#d9a94e').caja('mate', [.32, .06, .25], [x + .02, 1.35, z + .28], '#e8e2d2'); }
  O.caja('madera', [1.7, .06, .72], [0, .74, .42], '#7a4a2a').caja('madera', [1.6, .6, .04], [0, .12, .7], '#69401f'); for (const s of [-1, 1]) O.caja('madera', [.4, .74, .62], [s * .62, 0, .42], '#6f4426');
  O.caja('mate', [.24, .012, .32], [-.55, .80, .44], '#f2ede0').caja('mate', [.24, .02, .32], [-.52, .812, .42], '#d9a94e', { giro: .2 }); O.cilindro('loza', .04, .042, .1, [.66, .8, .5], '#f1f0ea'); G.add(O.cerrar('despacho'));
  poner(G, crearObjeto('lamparaMesa'), [.62, .8, .24]).poner?.({ encendido: 1 });
  return G;
}

/** Corcho de investigación con el recorrido del dinero en hilo rojo; se cuelga de la pared (cara hacia +z). poner({ hilo: 0..1, aro: 0..1 }). familia: tablero */
export function crearCorcho() {
  const G = new T.Group(), O = new Obra(M()); O.caja('madera', [1.9, 1.16, .05], [0, 1.12, .03], '#6a4428').caja('mate', [1.8, 1.06, .02], [0, 1.17, .055], '#c79a62'); G.add(O.cerrar('corcho'));
  const P = .078, foto = (x, y, n, o) => dibujo(G, .34, .44, [x, y, P], (g, w, h) => { liso(g, 0, 0, w, h, '#fbfaf5'); if (o) cara(g, w * .08, h * .06, w * .84, h * .7, o); else { liso(g, w * .08, h * .06, w * .84, h * .7, '#2a2f35'); letra(g, '?', w / 2, h * .42, h * .5, '#8b959c'); } letra(g, n, w / 2, h * .88, h * .14, '#22262c', w * .9); });
  foto(-.62, 1.86, 'ELLA', { pelo: '#6b3a22', ropa: '#2f6b6a' }); foto(0, 1.60, 'TÚ', { pelo: '#8d8478', piel: '#cf9468', ropa: '#2f5fa8' }); foto(.62, 1.86, '¿ÉL?', null);
  dibujo(G, .4, .17, [-.62, 1.36, P], (g, w, h) => { liso(g, 0, 0, w, h, '#d6ecd8'); g.strokeStyle = '#2f7d4f'; g.lineWidth = 14; g.strokeRect(12, 12, w - 24, h - 24); letra(g, '$900', w / 2, h * .54, h * .6, '#2f7d4f'); });
  dibujo(G, .5, .14, [0, 2.12, P], (g, w, h) => { liso(g, 0, 0, w, h, '#fff'); letra(g, 'EL DINERO', w / 2, h * .54, h * .66, '#a8322e', w * .92); });
  const rojo = new T.MeshStandardMaterial({ color: '#d1261c', roughness: .6 }), a = new T.Vector3(-.62, 1.98, P + .03), b = new T.Vector3(0, 1.74, P + .03), hilo = new T.Mesh(new T.CylinderGeometry(.009, .009, 1, 8).translate(0, .5, 0), rojo); hilo.position.copy(a); hilo.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.clone().sub(a).normalize()); G.add(hilo);
  for (const q of [a, b]) { const t = new T.Mesh(new T.SphereGeometry(.022, 16, 12), rojo); t.position.copy(q); G.add(t); } const aro = new T.Mesh(new T.TorusGeometry(.29, .014, 12, 60), rojo); aro.position.set(0, 1.6, P + .02); G.add(aro);
  const api = { grupo: G, poner({ hilo: h = 1, aro: r = 1 } = {}) { hilo.scale.y = Math.max(.001, h * a.distanceTo(b)); aro.visible = r > .01; aro.scale.setScalar(1 + .7 * (1 - r)); return api; } }; return api.poner({ hilo: 1, aro: 0 });
}

/** Puesto de fruta del mercado: mostrador, cajones, toldo a rayas, focos y letrero. familia: puesto */
export function crearMercado({ nombre = 'FRUTAS ANA', suelto = true, ancho = 2.5 } = {}) {
  const G = new T.Group(), O = new Obra(M()), A = new Obra(M()), W = 2.1, rojo = '#cf4632', crema = '#f6ecd8';
  if (suelto) O.losa('loseta', [16, .05, 12], [0, -.05, 1], '#c9b79c'); else { cuarto(G, { ancho, pared: '#e0a868', zocalo: '#8a5a34', piso: '#c9b79c', suelo: 'loseta', cerrado: true }); }
  O.caja('madera', [W, .06, .62], [0, .82, .3], '#b87a42'); for (let i = 0; i < 8; i += 1) O.caja('madera', [W / 8 - .012, .74, .035], [-W / 2 + W / 16 + i * W / 8, .06, .58], i % 2 ? '#8f5630' : '#a2663a');
  for (const s of [-1, 1]) { O.caja('madera', [.07, 2.3, .07], [s * W / 2, 0, .54], '#7b4a28').caja('madera', [.07, 2.45, .07], [s * W / 2, 0, -.85], '#7b4a28').caja('madera', [.05, .8, 1.3], [s * (W / 2 - .01), .02, -.15], '#8f5630'); }
  const n = 12; for (let i = 0; i < n; i += 1) { const x = -W / 2 - .1 + (i + .5) * (W + .2) / n, c = i % 2 ? crema : rojo; A.caja('tela', [(W + .2) / n, .02, 1.75], [x, 2.38, -.1], c, { rx: .13, r: 0 }); A.cilindro('tela', (W + .2) / n / 2, (W + .2) / n / 2, .018, [x, 2.27, .76], c, { rx: PI / 2, centro: true }); }
  const frutas = ['#e8782a', '#c22f38', '#f0c22e', '#6fae45'], cajon = (x, y, z, c, k = 0) => O.en(x, y, z, 0, (q) => { q.caja('madera', [.46, .02, .34], [0, 0, 0], '#c79256'); for (const s of [-1, 1]) q.caja('madera', [.46, .11, .018], [0, .01, s * .17], '#c08a4e').caja('madera', [.018, .11, .34], [s * .23, .01, 0], '#b47f45'); for (let i = 0; i < 5; i += 1) for (let j = 0; j < 3; j += 1) q.bola('laca', .046, [-.175 + i * .087, .085 + .02 * ((i + j + k) % 2), -.1 + j * .1], c, [1, .95, 1]); for (let i = 0; i < 4; i += 1) for (let j = 0; j < 2; j += 1) q.bola('laca', .046, [-.13 + i * .087, .155, -.05 + j * .1], c); });
  cajon(-.78, .88, .32, frutas[0]); cajon(.80, .88, .32, frutas[1], 1); for (const [x, c] of [[-.72, 2], [0, 3], [.72, 0]]) cajon(x, .06, .86, frutas[c], x > 0); for (const [x, c] of [[-.72, 1], [0, 0], [.72, 2]]) cajon(x, 1.0, -.95, frutas[c]); O.caja('madera', [W, .05, .4], [0, .95, -.95], '#8f5630');
  for (let i = 0; i < 7; i += 1) O.bola('hoja', .07, [-.9 + i * .3, 1.62 + .03 * (i % 2), -.95], ['#4f8a3e', '#e3b23a', '#6fae45'][i % 3], [1.25, .95, 1]); O.caja('madera', [W, .04, .3], [0, 1.52, -.95], '#8f5630');
  O.cilindro('cromo', .012, .012, .26, [.98, 1.72, .3], '#cfd4d8').cilindro('loza', .11, .11, .03, [.98, 1.68, .3], '#e9e6df'); G.add(O.cerrar('puesto')); { const toldo = A.cerrar('toldo'); if (!suelto) toldo.traverse((o) => { o.castShadow = false; }); G.add(toldo); } // en la maqueta la luz entra de frente y el toldo dejaba su cara a oscuras
  if (suelto) dibujo(G, 1.3, .27, [0, .44, .603], (g, w, h) => { liso(g, 0, 0, w, h, '#1f4a37'); g.strokeStyle = '#f6ecd8'; g.lineWidth = 8; g.strokeRect(14, 14, w - 28, h - 28); letra(g, nombre, w / 2, h * .54, h * .56, '#fff3d6', w * .88); }, { px: 1024 });
  for (let i = 0; i < 6; i += 1) { const f = new T.Mesh(new T.SphereGeometry(.032, 16, 12), luz('#ffd48a', 1.3)); f.position.set(-.9 + i * .36, 2.13 - .05 * Math.sin(PI * i / 5), .5); G.add(f); }
  if (suelto) for (const [x, z, c, d] of [[-3.1, -2.6, '#2f7f86', '#f6ecd8'], [2.9, -3.0, '#d89a2c', '#f6ecd8'], [.2, -4.6, '#7a4d8c', '#f6ecd8']]) { const Q = new Obra(M()); Q.caja('madera', [2, .85, .7], [x, 0, z], '#9a6236'); for (const s of [-1, 1]) Q.caja('madera', [.07, 2.2, .07], [x + s, 0, z + .3], '#6d4426'); for (let i = 0; i < 10; i += 1) Q.caja('tela', [.22, .02, 1.3], [x - .99 + i * .22, 2.2, z], i % 2 ? c : d, { rx: .14, r: 0 }); for (let i = 0; i < 14; i += 1) Q.bola('laca', .07, [x - .85 + (i % 7) * .28, .92, z - .1 + .22 * (i > 6)], frutas[(i + (x > 0)) % 4]); G.add(Q.cerrar('otro')); }
  return G;
}

/** Guarida del que llama: pared con fotos de personas tachadas, mesa con teléfonos y fajos, y foco colgante. familia: guarida */
export function crearGuarida({ ancho = 7, cerrado = false } = {}) {
  const G = new T.Group(), z = cuarto(G, { ancho, pared: '#746b96', zocalo: '#201c2a', piso: '#8a8494', suelo: 'cemento', cerrado }), O = new Obra(M()), gente = [['#6b3a22', '#2f6b6a', 1], ['#8d878c', '#b5363a', 1], ['#2a1d18', '#c08a1e', 0], ['#d8d4cc', '#74409a', 1], ['#3a2a22', '#1f8f7c', 0], ['#a0673a', '#4f86bd', 1], ['#1d1715', '#c4472f', 1], ['#8d8478', '#2f5fa8', 1]];
  const col = cerrado ? 4 : 4, dx = cerrado ? .5 : .56; gente.forEach(([pelo, ropa, largo], i) => { const x = (i % col - (col - 1) / 2) * dx, y = 1.98 - Math.floor(i / col) * .62, ultima = i === 7; dibujo(G, .4, .52, [x, y, z + .012], (g, w, h) => { liso(g, 0, 0, w, h, '#f3efe4'); cara(g, w * .07, h * .05, w * .86, h * .72, { pelo, ropa, largo, fondo: '#aeb8bd' }); letra(g, ultima ? '$900' : `$${[1200, 450, 3000, 800, 2100, 650, 1500][i]}`, w / 2, h * .885, h * .15, '#22262c'); g.lineWidth = w * .05; g.lineCap = 'round'; if (ultima) { g.strokeStyle = '#f0c22e'; g.lineWidth = w * .07; g.strokeRect(w * .035, w * .035, w * .93, h - w * .07); } else { g.strokeStyle = '#d1261c'; g.beginPath(); g.moveTo(w * .14, h * .12); g.lineTo(w * .86, h * .7); g.moveTo(w * .86, h * .12); g.lineTo(w * .14, h * .7); g.stroke(); } }, { rz: [-.05, .04, -.02, .06, .03, -.05, .04, 0][i] }); });
  O.caja('madera', [1.8, .06, .7], [0, .72, .42], '#8a5f3e'); for (const x of [-.8, .8]) for (const q of [.14, .7]) O.caja('madera', [.07, .72, .07], [x, 0, q], '#6a452c');
  for (const [x, q, g] of [[-.72, .52, .2], [-.55, .38, -.3], [-.36, .56, .5], [-.7, .26, .1]]) O.caja('laca', [.085, .012, .17], [x, .78, q], '#15171e', { giro: g }).caja('laca', [.075, .002, .15], [x, .792, q], '#3f7fb8', { giro: g, r: 0 });
  const fajo = (x, y, q, g) => O.en(x, y, q, g, (k) => k.caja('mate', [.2, .045, .09], [0, 0, 0], '#5f9a6c', { r: .004 }).caja('mate', [.05, .047, .092], [0, 0, 0], '#f0ead8', { r: .002 })); [[.45, 0], [.67, 0], [.45, 1], [.67, 1], [.56, 2]].forEach(([x, k], i) => { for (const q of [.3, .41, .52]) fajo(x, .78 + k * .046, q, .04 * (i % 3 - 1)); });
  O.caja('mate', [.44, .34, .36], [-1.2, 0, -1.0], '#a27a4c').caja('mate', [.4, .3, .34], [-1.18, .34, -1.02], '#b0875a', { giro: .15 }); O.cilindro('hierro', .008, .008, .5, [0, 2.1, .1], '#22252b').torno('hierro', [[.03, .16], [.06, .14], [.2, 0], [.19, 0], [.05, .13]], [0, 1.98, .1], '#2f8c5a'); G.add(O.cerrar('guarida'));
  const f = new T.Mesh(new T.SphereGeometry(.05, 16, 12), luz('#ffe2a6', 1.4)); f.position.set(0, 2.0, .1); G.add(f); return G;
}

/** Cuarto de la mujer estafada: cama, buró, frasco de ahorros vacío y ventana de noche con lluvia. familia: cuarto */
export function crearCuartoElla({ ancho = 7, cerrado = false } = {}) {
  const G = new T.Group(), z = cuarto(G, { ancho, pared: '#7fa3c4', zocalo: '#e6ddcc', piso: '#6d4c36', cerrado }), O = new Obra(M());
  O.caja('madera', [1.02, .28, 1.5], [.15, .04, -.62], '#7a5236').caja('madera', [1.06, .95, .06], [.15, 0, z + .06], '#7a5236').mullido('tela', [1.0, .2, 1.46], [.15, .3, -.62], '#e9e2d4').mullido('tela', [1.04, .1, .95], [.15, .42, -.36], '#b9566a').mullido('tela', [.62, .16, .34], [.15, .48, -1.14], '#f4efe4');
  O.caja('madera', [.4, .5, .36], [-.72, 0, -1.12], '#8a5f3e').caja('madera', [.34, .18, .02], [-.72, .26, -.93], '#a2744e'); G.add(O.cerrar('cama'));
  poner(G, crearObjeto('frasco', { texto: 'AHORROS', billetes: 0, tamano: 1.15 }), [-.72, .5, -1.08], .15);
  dibujo(G, .8, .9, [-.72, 1.72, z + .012], (g, w, h) => { const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, '#16223f'); d.addColorStop(1, '#3c5480'); g.fillStyle = d; g.fillRect(0, 0, w, h); g.fillStyle = '#f3ecc8'; g.beginPath(); g.arc(w * .7, h * .25, w * .1, 0, 7); g.fill(); g.strokeStyle = 'rgba(200,220,255,.55)'; g.lineWidth = 3; for (let i = 0; i < 60; i += 1) { const x = (i * 97) % w, y = (i * 151) % h; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 9, y + 34); g.stroke(); } g.strokeStyle = '#efe6d4'; g.lineWidth = 34; g.strokeRect(0, 0, w, h); g.lineWidth = 16; g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke(); }, { brilla: true });
  return G;
}

/** Ventanilla de banco con cristal, letrero encendido y mostrador; quien atiende va detrás, en z = -0.45. familia: banco */
export function crearVentanilla({ nombre = 'TU BANCO', color = '#1c6a8c', ancho = 7 } = {}) {
  const G = new T.Group(), z = cuarto(G, { ancho, pared: '#dfe9ea', zocalo: color, piso: '#cfd3d2', suelo: 'loseta' }), O = new Obra(M());
  O.caja('madera', [2.3, .82, .5], [0, 0, .25], '#a97b52').caja('piedra', [2.4, .05, .62], [0, .82, .25], '#eef0ee'); for (const s of [-1, 1]) O.caja('laca', [.07, 1.0, .09], [s * 1.1, .87, .2], color); O.caja('laca', [2.3, .34, .14], [0, 1.68, .2], color);
  O.caja('laca', [.42, .28, .03], [.62, .97, -.12], '#20262c', { giro: -.5 }).caja('laca', [.04, .12, .04], [.62, .87, -.12], '#20262c'); for (let i = 0; i < 3; i += 1) O.caja('madera', [.7, .03, .24], [-1.6 + i * 1.6, 1.25, z + .14], '#c99a68').caja('mate', [.07, .24, .2], [-1.8 + i * 1.6, 1.28, z + .14], ['#c9472f', '#2f7d4f', '#d9a94e'][i]).caja('mate', [.07, .22, .2], [-1.72 + i * 1.6, 1.28, z + .14], '#3a5f8c'); G.add(O.cerrar('ventanilla'));
  dibujo(G, 1.7, .3, [0, 1.85, .275], (g, w, h) => { liso(g, 0, 0, w, h, color); letra(g, nombre, w / 2, h * .54, h * .74, '#fff', w * .94); }, { brilla: true, px: 1024 }); return G;
}

/** Sala de la abuela: papel floreado, sillón orejero, fotos de familia, lámpara de pie y tejido. familia: sala */
export function crearSalaAbuela({ ancho = 7 } = {}) {
  const G = new T.Group(), z = cuarto(G, { ancho, pared: '#d99f86', zocalo: '#f0e4d0', piso: '#8c6242' }), O = new Obra(M());
  dibujo(G, ancho, 2.4, [0, 1.32, z + .004], (g, w, h) => { liso(g, 0, 0, w, h, '#dba58d'); for (let i = 0; i < 26; i += 1) for (let j = 0; j < 9; j += 1) { const x = (i + (j % 2) / 2) * w / 26, y = (j + .5) * h / 9; for (let k = 0; k < 5; k += 1) { g.fillStyle = '#f3d3c0'; g.beginPath(); g.arc(x + 13 * Math.cos(k * 1.256), y + 13 * Math.sin(k * 1.256), 9, 0, 7); g.fill(); } g.fillStyle = '#b5563f'; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); } }, { px: 2048 });
  O.mullido('tela', [.62, .2, .6], [0, .28, -.4], '#3f7a6a').mullido('tela', [.74, .92, .2], [0, .32, -.78], '#38705f'); for (const s of [-1, 1]) O.mullido('tela', [.17, .46, .62], [s * .39, .1, -.42], '#38705f').cilindro('madera', .025, .03, .1, [s * .32, 0, -.16], '#5b3a24'); O;
  O.cilindro('madera', .2, .2, .03, [.86, .5, -.45], '#7a4a2a').cilindro('madera', .025, .03, .5, [.86, 0, -.45], '#5b3a24').cilindro('madera', .15, .17, .03, [.86, 0, -.45], '#5b3a24'); O.bola('tela', .075, [.82, .6, -.42], '#c9472f').bola('tela', .06, [.94, .59, -.5], '#e6b34a');
  O.cilindro('hierro', .012, .012, 1.45, [-.95, 0, -.95], '#8a6a3a').cilindro('hierro', .14, .15, .02, [-.95, 0, -.95], '#8a6a3a').cilindro('tela', .22, .13, .26, [-.95, 1.42, -.95], '#ffe2b0'); O.losa('tela', [2.2, .015, 1.5], [0, .0, .1], '#a8433f'); G.add(O.cerrar('sala'));
  [[.62, 1.95, { pelo: '#3a2a22', ropa: '#2f8c8a', largo: false }], [1.12, 1.78, { pelo: '#5b3a24', ropa: '#d89a2c' }], [-.55, 1.98, { pelo: '#8d8478', ropa: '#2f5fa8' }]].forEach(([x, y, o]) => dibujo(G, .36, .44, [x, y, z + .02], (g, w, h) => { liso(g, 0, 0, w, h, '#7a4a2a'); liso(g, w * .08, h * .07, w * .84, h * .86, '#fbf6ea'); cara(g, w * .15, h * .13, w * .7, h * .74, { ...o, fondo: '#cfe0d8' }); })); return G;
}

/** Maqueta de los tres lugares, cortados y en fila: ELLA, TÚ y ÉL. Cada cuarto mide 2,5 m y su centro está en x = -2,7, 0 y 2,7. familia: maqueta */
export function crearTresCuartos() {
  const G = new T.Group(), D = 2.7, O = new Obra(M()); poner(G, crearCuartoElla({ ancho: 2.5, cerrado: true }), [-D, 0, 0]); poner(G, crearMercado({ suelto: false }), [0, 0, 0]); poner(G, crearGuarida({ ancho: 2.5, cerrado: true }), [D, 0, 0]);
  O.caja('madera', [D * 3 + .3, .3, 2.9], [0, -.36, -.2], '#2f3b46', { r: .02 }); G.add(O.cerrar('base'));
  [['ELLA', '#2f6b6a'], ['TÚ', '#2f5fa8'], ['ÉL', '#5b3f7d']].forEach(([t, c], i) => { dibujo(G, .95, .3, [(i - 1) * D, 2.32, .98], (g, w, h) => { liso(g, 0, 0, w, h, c); g.strokeStyle = '#fff'; g.lineWidth = 12; g.strokeRect(10, 10, w - 20, h - 20); letra(g, t, w / 2, h * .54, h * .74, '#fff'); }, { brilla: true }); const k = new Obra(M()); k.caja('madera', [.03, .5, .03], [(i - 1) * D - .4, 2.45, .94], '#c79a62').caja('madera', [.03, .5, .03], [(i - 1) * D + .4, 2.45, .94], '#c79a62').caja('laca', [1.0, .34, .03], [(i - 1) * D, 2.15, .96], c); G.add(k.cerrar('rotulo')); });
  return G;
}
