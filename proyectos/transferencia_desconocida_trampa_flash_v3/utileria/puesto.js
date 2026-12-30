// Los lugares de esta historia, con las mismas medidas y posiciones que en el video original: solo cambian materiales y detalle.
import * as T from 'three';
import { Obra } from '@libreria/casa3d/obra.js';
import { crearMateriales } from '@libreria/casa3d/materiales.js';

let MAT; const M = () => (MAT ??= crearMateriales()), PI = Math.PI;
const FRUTAS = ['#e8782a', '#f2c230', '#b7303f', '#5fa646'];
/** Dibujo sobre un plano: f(g, ancho, alto). */
function dibujo(padre, w, h, [x, y, z], f, { brilla = false, px = 512, rz = 0 } = {}) {
  const l = document.createElement('canvas'); l.width = px; l.height = Math.round(px * h / w); f(l.getContext('2d'), l.width, l.height);
  const map = new T.CanvasTexture(l); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8;
  const o = new T.Mesh(new T.PlaneGeometry(w, h), brilla ? new T.MeshBasicMaterial({ map, toneMapped: false }) : new T.MeshStandardMaterial({ map, roughness: .85 }));
  o.position.set(x, y, z); o.rotation.z = rz; o.receiveShadow = !brilla; padre.add(o); return o;
}
const liso = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const letra = (g, t, x, y, n, c, ancho = 1e4) => { g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = c; g.font = `800 ${n}px F`; g.fillText(t, x, y, ancho); };

function fruta(O, color, an, x = 0, y = 0, z = 0) {
  O.en(x, y, z, 0, (q) => {
    q.caja('madera', [an, .025, .3], [0, 0, 0], '#b9783d');
    for (const s of [-1, 1]) { for (const h of [.03, .085]) q.caja('madera', [an, .045, .018], [0, h, s * .141], h > .05 ? '#c98a4c' : '#b9783d'); q.caja('madera', [.02, .105, .3], [s * (an / 2 - .01), .025, 0], '#b57439'); }
    const limon = color === '#f2c230', r = .047, e = limon ? [1.16, .94, .94] : [1, .95, 1];
    for (let i = 0; i < 4; i += 1) for (let j = 0; j < 3; j += 1) q.bola('laca', r, [-an / 2 + .075 + i * (an - .15) / 3, .08 + .006 * ((i + j) % 2), -.085 + j * .085], color, e);
    for (let i = 0; i < 3; i += 1) for (let j = 0; j < 2; j += 1) q.bola('laca', r, [-an / 2 + .125 + i * (an - .25) / 2, .152, -.043 + j * .085], color, e);
  });
}
/** Cajón de madera lleno de fruta. familia: fruta */
export function crearCajonFruta({ color = '#e8782a', an = .42 } = {}) { const G = new T.Group(), O = new Obra(M()); fruta(O, color, an); G.add(O.cerrar('cajon')); return G; }

/** Puesto de fruta: mostrador de tablas, postes, toldo a rayas, focos y letrero. familia: puesto */
export function crearPuesto() {
  const G = new T.Group(), O = new Obra(M());
  O.caja('madera', [1.94, .07, .68], [0, .88, 0], '#d3b083');
  for (let i = 0; i < 7; i += 1) O.caja('madera', [.262, .84, .035], [-.80 + i * .266, .04, .29], i % 2 ? '#a98258' : '#bb9366');
  for (const y of [.14, .74]) O.caja('madera', [1.88, .06, .02], [0, y, .262], '#86633f');
  for (const x of [-.91, .91]) O.caja('madera', [.07, .88, .07], [x, 0, -.28], '#7d4a24').caja('madera', [.07, 2.32, .07], [x, 0, -.42], '#7d4a24');
  O.caja('madera', [1.9, .06, .05], [0, 2.26, -.42], '#7d4a24');
  for (let i = 0; i < 10; i += 1) { const c = i % 2 ? '#f4ecdc' : '#d8503a', x = -.9 + i * .2; O.caja('tela', [.2, .02, .64], [x, 2.31, -.2], c, { rx: .2, r: 0 }).cilindro('tela', .1, .1, .016, [x, 2.25, .11], c, { rx: PI / 2, centro: true }); }
  fruta(O, FRUTAS[0], .42, -.68, .95, 0); fruta(O, FRUTAS[1], .42, .68, .95, 0); fruta(O, FRUTAS[2], .5, -1.15, 0, .1); fruta(O, FRUTAS[3], .5, 1.15, 0, .1);
  G.add(O.cerrar('puesto'));
  dibujo(G, .66, .165, [0, .52, .315], (x, w, h) => { liso(x, 0, 0, w, h, '#24402f'); x.strokeStyle = '#fff3d6'; x.lineWidth = 10; x.strokeRect(14, 14, w - 28, h - 28); letra(x, 'FRUTA', w / 2, h / 2 + 6, h * .66, '#fff3d6'); }, { px: 1024 });
  return G;
}

/** Suelo ancho de baldosas. familia: suelo */
export function crearSuelo({ a = '#b9a58c', tipo = 'loseta' } = {}) { const G = new T.Group(), O = new Obra(M()); O.losa(tipo, [12, .05, 11], [0, -.05, 1], a); G.add(O.cerrar('suelo')); return G; }

const PANTALLAS = {
  deposito: ['#0f7a4a', [['DEPÓSITO RECIBIDO', 40, 150], ['+ $900', 116, 330], ['de: desconocido', 34, 470]]],
  llamada: ['#232c3a', [['LLAMADA', 52, 150], ['NÚMERO', 58, 270], ['DESCONOCIDO', 46, 335], ['contestar', 36, 560]]],
  saldo: ['#17456e', [['TU SALDO', 50, 140], ['$ 1,240', 90, 280], ['+900 no es tuyo', 38, 410]]],
  otra: ['#6b2430', [['«Mándalo a', 46, 190], ['esta OTRA', 56, 280], ['cuenta»', 46, 365], ['la mía está bloqueada', 28, 500]]],
  menos: ['#7a1f24', [['DEPÓSITO', 50, 150], ['RETIRADO', 58, 215], ['− $900', 110, 370], ['y ya lo enviaste', 34, 500]]],
  banco: ['#17456e', [['LLAMANDO', 52, 200], ['A TU BANCO', 52, 270], ['• • •', 70, 420]]],
  colgado: ['#3a2a30', [['LLAMADA', 56, 250], ['TERMINADA', 50, 320], ['0:00', 60, 450]]],
  duda: ['#5a3a16', [['CUENTA', 54, 150], ['BLOQUEADA', 54, 215], ['¿y cómo', 50, 360], ['envió $900?', 50, 425]]],
  sacado: ['#7a1f24', [['SE ENVIARON', 48, 170], ['− $900', 110, 310], ['no fuiste tú', 42, 440]]],
  marcando: ['#1d2636', [['...41', 50, 110], ['no contesta', 30, 156], ['...42', 50, 246], ['no contesta', 30, 292], ['...43', 50, 382], ['no contesta', 30, 428], ['...44', 66, 535], ['¡CONTESTÓ!', 44, 600]]],
  comprar: ['#5b3f8d', [['TELE NUEVA', 50, 150], ['$ 900', 100, 290], ['COMPRAR', 46, 560]]],
  dueno: ['#7a1f24', [['ESE DINERO', 50, 230], ['TIENE', 58, 310], ['DUEÑO', 84, 400]]],
  reporte: ['#0f5f5a', [['TU REPORTE', 48, 180], ['N.º 4827', 70, 320], ['guardado ✓', 40, 440]]],
};
/** Teléfono con pantalla que se ve grande en un detalle. `.ver(nombre)` cambia la pantalla. Origen en el centro. familia: celular */
export function crearTelefono() {
  const G = new T.Group(), rr = (x, a, b, w, h, r) => { x.beginPath(); x.roundRect(a, b, w, h, r); }, e = 2;
  const forma = (w, h, r) => { const s = new T.Shape(), a = w / 2, b = h / 2; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b); return s; };
  const cuerpo = new T.Mesh(new T.ExtrudeGeometry(forma(.144, .284, .022), { depth: .012, bevelEnabled: true, bevelSize: .003, bevelThickness: .003, bevelSegments: 4, curveSegments: 12 }).translate(0, 0, -.006), new T.MeshPhysicalMaterial({ color: '#2a303c', roughness: .28, metalness: .75, clearcoat: .6 }));
  const vidrio = new T.Mesh(new T.ShapeGeometry(forma(.142, .282, .021), 12).translate(0, 0, .0093), new T.MeshPhysicalMaterial({ color: '#07090d', roughness: .12, clearcoat: 1 }));
  for (const o of [cuerpo, vidrio]) { o.castShadow = o.receiveShadow = true; G.add(o); }
  const texturas = {};
  for (const [n, [fondo, lineas]] of Object.entries(PANTALLAS)) {
    const l = document.createElement('canvas'); l.width = 360 * e; l.height = 712 * e; const x = l.getContext('2d'); x.scale(e, e); rr(x, 0, 0, 360, 712, 36); x.clip(); liso(x, 0, 0, 360, 712, fondo);
    const d = x.createLinearGradient(0, 0, 0, 712); d.addColorStop(0, 'rgba(255,255,255,.13)'); d.addColorStop(1, 'rgba(0,0,0,.22)'); x.fillStyle = d; x.fillRect(0, 0, 360, 712);
    x.fillStyle = '#05070a'; rr(x, 135, 16, 90, 24, 12); x.fill(); x.fillStyle = 'rgba(255,255,255,.85)'; rr(x, 304, 21, 30, 14, 4); x.fill(); rr(x, 125, 692, 110, 6, 3); x.fill();
    if (n === 'llamada' || n === 'comprar' || n === 'marcando') { x.fillStyle = n === 'comprar' ? '#e0a23c' : '#2fae62'; if (n === 'marcando') rr(x, 30, 486, 300, 152, 30); else rr(x, 70, 524, 220, 72, 36); x.fill(); }
    for (const [s, tam, y] of lineas) letra(x, s, 180, y, tam, '#fff', 332);
    const m = new T.CanvasTexture(l); m.colorSpace = T.SRGBColorSpace; m.anisotropy = 8; texturas[n] = m;
  }
  const m = new T.MeshBasicMaterial({ map: texturas.deposito, toneMapped: false, transparent: true }), p = new T.Mesh(new T.PlaneGeometry(.134, .265), m); p.position.z = .0105; G.add(p);
  G.ver = (n) => { m.map = texturas[n]; }; return G;
}
/** Pie de madera donde se apoya el teléfono. familia: soporte */
export function crearSoporte() { const G = new T.Group(), O = new Obra(M()); O.caja('madera', [.15, .025, .11], [0, 0, 0], '#6d4020').caja('madera', [.1, .06, .02], [0, .025, -.03], '#7d4a24'); G.add(O.cerrar('soporte')); return G; }

/** Cuarto de quien llama: mesa, lámpara, teléfonos de sobra y pared con listas de nombres. familia: cuarto */
export function crearGuarida() {
  const G = new T.Group(), O = new Obra(M());
  O.losa('estuco', [8, 5, .08], [0, 0, -1.34], '#59627f').caja('madera', [8, .12, .03], [0, 0, -1.285], '#2b2320');
  O.caja('madera', [1.5, .05, .6], [0, .8, .5], '#7a4e30'); for (const x of [-.68, .68]) for (const z of [.27, .73]) O.caja('madera', [.06, .8, .06], [x, 0, z], '#5b3a24');
  O.cilindro('hierro', .09, .11, .025, [-.55, .85, .42], '#2b2d33').cilindro('hierro', .012, .012, .34, [-.55, .87, .42], '#2b2d33').cilindro('laca', .055, .13, .13, [-.55, 1.175, .42], '#d6a43a');
  O.caja('laca', [.5, 1.3, .42], [1.5, 0, -1.05], '#4a5563'); for (let i = 0; i < 4; i += 1) O.caja('laca', [.45, .28, .02], [1.5, .06 + i * .31, -.835], '#5d6a7a').caja('cromo', [.13, .02, .02], [1.5, .21 + i * .31, -.815], '#cfd6da');
  for (const [x, z, r] of [[.3, .52, .2], [.45, .5, -.3], [.6, .54, .45]]) O.caja('laca', [.078, .012, .158], [x, .85, z], '#15171e', { giro: r });
  G.add(O.cerrar('guarida'));
  const f = new T.Mesh(new T.SphereGeometry(.04, 20, 14), new T.MeshBasicMaterial({ color: new T.Color('#ffd68a').multiplyScalar(1.3), toneMapped: false })); f.position.set(-.55, 1.175, .42); G.add(f);
  for (let i = 0; i < 6; i += 1) dibujo(G, .26, .33, [-.95 + (i % 3) * .28 + (i > 2 ? 1.25 : 0), 1.75 + (i % 2) * .22, -1.29], (g, w, h) => { liso(g, 0, 0, w, h, i % 2 ? '#d9cfb4' : '#c6d0d4'); for (let k = 0; k < 7; k += 1) { liso(g, w * .12, h * (.16 + k * .11), w * (.34 + .1 * ((k + i) % 3)), h * .035, '#4a4f58'); if ((k + i) % 3) { g.strokeStyle = '#b3282d'; g.lineWidth = 9; g.beginPath(); g.moveTo(w * .1, h * (.18 + k * .11)); g.lineTo(w * .86, h * (.17 + k * .11)); g.stroke(); } } g.fillStyle = '#b3282d'; g.beginPath(); g.arc(w / 2, h * .05, 12, 0, 7); g.fill(); }, { rz: (i - 2.5) * .05 });
  return G;
}

/** Armazón con tres tarjetas de cuenta, una bajo otra, con pie. `.marcar(nombre|null)` enciende un aro. familia: tablero */
export function crearTresCuentas() {
  const G = new T.Group(), O = new Obra(M()); O.caja('hierro', [1.3, .06, .5], [0, 0, -.05], '#3b4456'); for (const x of [-.56, .56]) O.caja('hierro', [.04, 2.24, .04], [x, .02, -.06], '#4a546a'); O.caja('hierro', [1.16, .04, .04], [0, 2.25, -.06], '#4a546a');
  const Y = [1.98, 1.27, .56]; for (const y of Y) O.caja('laca', [.95, .43, .04], [0, y - .215, -.045], '#2b3242'); G.add(O.cerrar('armazon'));
  [['CUENTA ROBADA', 'o alguien amenazado', '#7a2a32'], ['TU CUENTA', 'con tu nombre', '#1f5c8a'], ['SU OTRA CUENTA', 'aquí cobra él', '#45306b']].forEach(([a, b, c], i) => dibujo(G, .9, .395, [0, Y[i], -.018], (x, w, h) => { const k = w / 820; liso(x, 0, 0, w, h, c); x.strokeStyle = '#fff'; x.lineWidth = 14 * k; x.strokeRect(14 * k, 14 * k, w - 28 * k, h - 28 * k); letra(x, a, w / 2, 135 * k, 96 * k, '#fff', w - 60 * k); letra(x, b, w / 2, 260 * k, 58 * k, '#fff', w - 60 * k); }, { px: 1230 }));
  const aro = new T.Group(), am = new T.MeshBasicMaterial({ color: '#ffd23f', toneMapped: false }); const barra = (w, h, x, y) => { const o = new T.Mesh(new T.BoxGeometry(w, h, .03), am); o.position.set(x, y, 0); aro.add(o); };
  for (const s of [-1, 1]) { barra(1.02, .03, 0, s * .245); barra(.03, .52, s * .495, 0); } aro.visible = false; G.add(aro);
  G.marcar = (i) => { aro.visible = i !== null; if (i !== null) aro.position.set(0, Y[i], -.01); }; return G;
}

/** Sala: pared con zócalo, ventana, repisa con planta, sofá, lámpara y alfombra. ajena: la casa de otra persona, con puerta y cerrojo. familia: sala */
export function crearSalaCasa({ ajena = false } = {}) {
  const G = new T.Group(), O = new Obra(M()), pared = ajena ? '#b9a98c' : '#d9b48a';
  O.losa('duela', [8, .05, 6], [0, -.05, 1.5], ajena ? '#7d5638' : '#96643b').losa('estuco', [8, 5, .08], [0, 0, -1.24], pared).caja('madera', [8, .13, .03], [0, 0, -1.185], '#f0e4d0');
  if (ajena) { // la puerta que mira con miedo
    O.caja('madera', [1.0, 2.15, .05], [.85, 0, -1.18], '#5b3a24').caja('madera', [.86, 2.05, .05], [.85, 0, -1.155], '#8a5a34'); for (const y of [.25, 1.15]) O.caja('madera', [.6, .7, .02], [.85, y, -1.125], '#7a4c2a');
    O.bola('cromo', .035, [.5, 1.02, -1.09], '#d9c48a').caja('cromo', [.12, .05, .03], [.5, 1.32, -1.12], '#c9ced2').caja('cromo', [.12, .05, .03], [.5, 1.5, -1.12], '#c9ced2');
    O.caja('madera', [.6, .8, .34], [-1.05, 0, -1.0], '#7a4c2a').caja('madera', [.52, .3, .02], [-1.05, .42, -.825], '#8f5c36');
  } else {
    O.mullido('tela', [1.7, .26, .62], [0, .2, -.82], '#4d7f8a').mullido('tela', [1.7, .62, .2], [0, .3, -1.04], '#457480'); for (const s of [-1, 1]) O.mullido('tela', [.2, .48, .64], [s * .9, .08, -.82], '#457480').mullido('tela', [.36, .32, .14], [s * .58, .46, -.86], s > 0 ? '#e0a23c' : '#c9573f', { rx: -.2 });
    O.cilindro('hierro', .13, .14, .02, [-1.35, 0, -.9], '#6d5332').cilindro('hierro', .012, .012, 1.4, [-1.35, 0, -.9], '#6d5332').cilindro('tela', .12, .21, .25, [-1.35, 1.38, -.9], '#ffe6bd'); O.losa('tela', [2.6, .012, 1.7], [0, 0, .1], '#a8574a');
  }
  O.caja('madera', [.63, .5, .03], [-.75, 1.5, -1.185], '#5b3a24');
  if (!ajena) { O.caja('madera', [.7, .04, .22], [1.45, 1.38, -1.09], '#5b3a24').cilindro('mate', .07, .05, .13, [1.35, 1.42, -1.09], '#b5543c'); for (let i = 0; i < 9; i += 1) O.bola('hoja', .055, [1.35 + .085 * Math.cos(i * 2.4), 1.6 + .03 * (i % 4), -1.09 + .06 * Math.sin(i * 2.4)], i % 2 ? '#4f8a48' : '#5f9c50', [1, .8, 1]); for (const [i, c] of ['#2f6b8a', '#c9573f', '#e0a23c'].entries()) O.caja('mate', [.035, .17 + .02 * (i % 2), .13], [1.58 + i * .04, 1.42, -1.09], c); }
  G.add(O.cerrar('sala'));
  dibujo(G, .54, .41, [-.75, 1.75, -1.165], (g, w, h) => { const c = g.createLinearGradient(0, 0, 0, h); c.addColorStop(0, '#8fc1d9'); c.addColorStop(1, '#e8dcc0'); g.fillStyle = c; g.fillRect(0, 0, w, h); g.fillStyle = '#5d8a5a'; g.beginPath(); g.moveTo(0, h); g.lineTo(0, h * .7); g.lineTo(w * .3, h * .42); g.lineTo(w * .55, h * .72); g.lineTo(w * .78, h * .5); g.lineTo(w, h * .74); g.lineTo(w, h); g.fill(); });
  return G;
}
