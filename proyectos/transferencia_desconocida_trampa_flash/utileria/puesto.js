import * as T from 'three';
import { mesh, mat, cvt, rr } from '../motor/web/formas.js';

const madera = (c = '#a8662f') => mat({ color: c, roughness: .8 });
const caja = (w, h, d, m, x, y, z, padre) => mesh(new T.BoxGeometry(w, h, d), m, [x, y, z], padre);
const cil = (r1, r2, h, m, x, y, z, padre) => mesh(new T.CylinderGeometry(r1, r2, h, 24), m, [x, y, z], padre);
const FRUTAS = ['#e8782a', '#f2c230', '#b7303f', '#5fa646'];

/** Cajón de madera lleno de fruta. familia: fruta */
export function crearCajonFruta({ color = '#e8782a', an = .42 } = {}) {
  const g = new T.Group(), m = madera('#b9783d');
  caja(an, .03, .3, m, 0, .015, 0, g);
  for (const s of [-1, 1]) { caja(an, .1, .025, m, 0, .08, s * .14, g); caja(.025, .1, .3, m, s * (an / 2 - .012), .08, 0, g); }
  const f = mat({ color, roughness: .45 });
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) mesh(new T.SphereGeometry(.048, 18, 14), f, [-an / 2 + .075 + i * (an - .15) / 3, .08, -.085 + j * .085], g);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) mesh(new T.SphereGeometry(.048, 18, 14), f, [-an / 2 + .125 + i * (an - .25) / 2, .155, -.043 + j * .085], g);
  return g;
}

/** Puesto de fruta: mostrador de tablas, postes, toldo a rayas y letrero. familia: puesto */
export function crearPuesto() {
  const g = new T.Group();
  caja(1.9, .07, .66, madera('#c4854a'), 0, .915, 0, g);
  for (let i = 0; i < 7; i++) caja(.255, .86, .035, madera(i % 2 ? '#9a5a2a' : '#ab6a34'), -.78 + i * .26, .45, .29, g);
  for (const x of [-.91, .91]) { caja(.07, .9, .07, madera('#7d4a24'), x, .45, -.28, g); caja(.07, 2.3, .07, madera('#7d4a24'), x, 1.15, -.42, g); }
  for (let i = 0; i < 10; i++) {
    const m = mat({ color: i % 2 ? '#f4ecdc' : '#d8503a', roughness: .9 });
    const lona = caja(.2, .025, .62, m, -.9 + i * .2, 2.32, -.2, g); lona.rotation.x = .2;
    mesh(new T.CircleGeometry(.1, 20, Math.PI, Math.PI), mat({ color: m.color, side: T.DoubleSide }), [-.9 + i * .2, 2.26, .11], g);
  }
  [[-.68, 0], [.68, 1]].forEach(([x, i]) => { const c = crearCajonFruta({ color: FRUTAS[i], an: .42 }); c.position.set(x, .95, 0); g.add(c); });
  [[-.45, 2], [.45, 3]].forEach(([x, i]) => { const c = crearCajonFruta({ color: FRUTAS[i], an: .5 }); c.position.set(x * 2.55, 0, .1); g.add(c); });
  const t = cvt(512, 128, (x, w, h) => { x.fillStyle = '#24402f'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff3d6'; x.font = '800 92px F'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('FRUTA', w / 2, h / 2 + 4); });
  mesh(new T.PlaneGeometry(.66, .165), mat({ map: t, roughness: .7 }), [0, .52, .311], g);
  return g;
}

/** Suelo ancho de baldosas. familia: suelo */
export function crearSuelo({ a = '#b9a58c', b = '#a8937a' } = {}) {
  const t = cvt(512, 512, (x) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = (i + j) % 2 ? a : b; x.fillRect(i * 64, j * 64, 62, 62); } });
  const g = new T.Group(); const p = mesh(new T.PlaneGeometry(9, 9), mat({ map: t, roughness: .95 }), [0, 0, 0], g); p.rotation.x = -Math.PI / 2; return g;
}

const PANTALLAS = {
  deposito: ['#0f7a4a', [['DEPÓSITO RECIBIDO', 40, 150], ['+ $900', 116, 330], ['de: desconocido', 34, 470]]],
  llamada: ['#232c3a', [['LLAMADA', 52, 150], ['NÚMERO', 58, 270], ['DESCONOCIDO', 46, 335], ['contestar', 36, 560]]],
  saldo: ['#17456e', [['TU SALDO', 50, 140], ['$ 1,240', 90, 280], ['+900 no es tuyo', 38, 410]]],
  otra: ['#6b2430', [['«Mándalo a', 46, 190], ['esta OTRA', 56, 280], ['cuenta»', 46, 365], ['la mía está bloqueada', 28, 500]]],
  menos: ['#7a1f24', [['DEPÓSITO', 50, 150], ['RETIRADO', 58, 215], ['− $900', 110, 370], ['y ya lo enviaste', 34, 500]]],
  banco: ['#17456e', [['LLAMANDO', 52, 200], ['A TU BANCO', 52, 270], ['• • •', 70, 420]]],
  colgado: ['#3a2a30', [['LLAMADA', 56, 250], ['TERMINADA', 50, 320], ['0:00', 60, 450]]],
  reporte: ['#0f5f5a', [['TU REPORTE', 48, 180], ['N.º 4827', 70, 320], ['guardado ✓', 40, 440]]],
};
/** Teléfono con pantalla que se ve grande en un detalle. `.ver(nombre)` cambia la pantalla. Origen en el centro. familia: celular */
export function crearTelefono() {
  const g = new T.Group();
  mesh(rr(.15, .29, .018, .024), mat({ color: '#20242e', roughness: .3 }), [0, 0, 0], g);
  const texturas = {};
  for (const [n, [fondo, lineas]] of Object.entries(PANTALLAS)) texturas[n] = cvt(360, 700, (x, w, h) => {
    x.fillStyle = fondo; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
    for (const [s, tam, y] of lineas) { x.font = `800 ${tam}px F`; x.fillText(s, w / 2, y, w - 24); }
  });
  const m = new T.MeshBasicMaterial({ map: texturas.deposito, toneMapped: false });
  mesh(new T.PlaneGeometry(.136, .265), m, [0, 0, .0225], g, false);
  g.ver = (n) => { m.map = texturas[n]; };
  return g;
}

/** Pie de madera donde se apoya el teléfono. familia: soporte */
export function crearSoporte() {
  const g = new T.Group(); caja(.14, .025, .1, madera('#6d4020'), 0, .0125, 0, g); caja(.09, .06, .02, madera('#6d4020'), 0, .055, -.03, g); return g;
}

/** Cuarto de quien llama: mesa, lámpara, teléfonos de sobra y pared con papeles. familia: cuarto */
export function crearGuarida() {
  const g = new T.Group();
  const pared = mesh(new T.PlaneGeometry(7, 5), mat({ color: '#2b2f40', roughness: 1 }), [0, 2.2, -1.3], g);
  pared.receiveShadow = true;
  for (let i = 0; i < 6; i++) { const p = caja(.24, .3, .006, mat({ color: i % 2 ? '#cfc6ae' : '#b9c4c8', roughness: 1 }), -.95 + (i % 3) * .28 + (i > 2 ? 1.25 : 0), 1.75 + (i % 2) * .22, -1.29, g); p.rotation.z = (i - 2.5) * .05; }
  caja(1.5, .06, .6, madera('#5b3a24'), 0, .82, .5, g);
  for (const x of [-.68, .68]) for (const z of [.27, .73]) caja(.06, .8, .06, madera('#44291a'), x, .4, z, g);
  cil(.09, .11, .025, mat({ color: '#333' }), -.55, .862, .42, g);
  cil(.012, .012, .34, mat({ color: '#333' }), -.55, 1.04, .42, g);
  cil(.06, .13, .13, mat({ color: '#d6a43a', emissive: '#8a5a10', roughness: .5 }), -.55, 1.24, .42, g);
  [[.3, .2], [.45, -.3], [.6, .45]].forEach(([x, r]) => { const c = mesh(rr(.08, .16, .012, .012), mat({ color: '#15171e', roughness: .3 }), [x, .858, .52], g); c.rotation.set(-Math.PI / 2, 0, r); });
  return g;
}

/** Armazón con tres tarjetas de cuenta, una bajo otra, con pie. `.marcar(nombre|null)` enciende un aro. familia: tablero */
export function crearTresCuentas() {
  const g = new T.Group(), hierro = mat({ color: '#3b4456', roughness: .5, metalness: .4 });
  caja(1.3, .06, .5, hierro, 0, .03, -.05, g);
  for (const x of [-.56, .56]) caja(.04, 2.2, .04, hierro, x, 1.13, -.06, g);
  const tarjeta = (y, titulo, sub, fondo) => {
    const t = cvt(820, 360, (x, w, h) => { x.fillStyle = fondo; x.fillRect(0, 0, w, h); x.strokeStyle = '#fff'; x.lineWidth = 14; x.strokeRect(14, 14, w - 28, h - 28); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 96px F'; x.fillText(titulo, w / 2, 135, w - 60); x.font = '800 58px F'; x.fillText(sub, w / 2, 260, w - 60); });
    caja(.94, .42, .04, hierro, 0, y, -.04, g);
    mesh(new T.PlaneGeometry(.9, .395), mat({ map: t, roughness: .8 }), [0, y, -.018], g);
  };
  tarjeta(1.98, 'CUENTA ROBADA', 'o alguien amenazado', '#7a2a32');
  tarjeta(1.27, 'TU CUENTA', 'con tu nombre', '#1f5c8a');
  tarjeta(.56, 'SU OTRA CUENTA', 'aquí cobra él', '#45306b');
  const aro = new T.Group(); const am = new T.MeshBasicMaterial({ color: '#ffd23f', toneMapped: false });
  for (const s of [-1, 1]) { caja(1.02, .03, .03, am, 0, s * .245, 0, aro); caja(.03, .52, .03, am, s * .495, 0, 0, aro); }
  aro.visible = false; g.add(aro);
  g.marcar = (i) => { aro.visible = i !== null; if (i !== null) aro.position.set(0, [1.98, 1.27, .56][i], -.01); };
  return g;
}

/** Sala sencilla: pared, cuadro, repisa y suelo de tablas. familia: sala */
export function crearSalaCasa() {
  const g = new T.Group();
  mesh(new T.PlaneGeometry(8, 5), mat({ color: '#d9b48a', roughness: 1 }), [0, 2.2, -1.2], g);
  const t = cvt(512, 512, (x) => { for (let i = 0; i < 10; i++) { x.fillStyle = i % 2 ? '#8a5a34' : '#96643b'; x.fillRect(0, i * 52, 512, 49); } });
  const p = mesh(new T.PlaneGeometry(8, 6), mat({ map: t, roughness: .8 }), [0, 0, 1.5], g); p.rotation.x = -Math.PI / 2;
  caja(.55, .42, .04, madera('#5b3a24'), -.75, 1.75, -1.18, g); caja(.45, .32, .01, mat({ color: '#7fb0c9' }), -.75, 1.75, -1.155, g);
  caja(.7, .05, .22, madera('#5b3a24'), .75, 1.4, -1.09, g);
  cil(.07, .05, .14, mat({ color: '#b5543c' }), .65, 1.495, -1.09, g);
  mesh(new T.SphereGeometry(.13, 16, 12), mat({ color: '#4f8a48' }), [.65, 1.66, -1.09], g);
  return g;
}
