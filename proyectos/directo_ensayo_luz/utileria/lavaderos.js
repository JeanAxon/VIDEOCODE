import * as T from 'three';
import { mesh, mat, lathe, rr, cvt, glow } from '../motor/web/formas.js';

const caja = (w, h, d, m, p, g) => mesh(new T.BoxGeometry(w, h, d), m, p, g);
const cil = (r, R, h, m, p, g, n = 40) => mesh(new T.CylinderGeometry(r, R, h, n), m, p, g);
const rep = (t, x, y) => { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(x, y); return t; };
const piedraTex = (a, b) => cvt(256, 256, (x) => { x.fillStyle = a; x.fillRect(0, 0, 256, 256); x.fillStyle = b; for (let i = 0; i < 420; i++) { x.globalAlpha = .08 + (i % 7) * .025; x.beginPath(); x.arc((i * 97) % 256, (i * 57 + i * i) % 256, 1 + i % 6, 0, 7); x.fill(); } });
const maderaTex = (a = '#9a683a', b = '#5a3418') => cvt(256, 256, (x) => { x.fillStyle = a; x.fillRect(0, 0, 256, 256); x.strokeStyle = b; for (let i = 0; i < 30; i++) { x.globalAlpha = .15 + (i % 4) * .08; x.lineWidth = 1 + i % 3; x.beginPath(); x.moveTo(i * 9, 0); x.bezierCurveTo(i * 9 + 8, 80, i * 9 - 8, 170, i * 9 + 3, 256); x.stroke(); } });
const roca = (r, m, p, g, s = 1, aplana = .7) => { const q = new T.IcosahedronGeometry(r, 4), a = q.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i) / r, y = a.getY(i) / r, z = a.getZ(i) / r, k = 1 + .1 * Math.sin(x * 4 + s) + .08 * Math.sin(y * 5 + s * 2) + .07 * Math.sin(z * 6 + s * 3); a.setXYZ(i, a.getX(i) * k, a.getY(i) * k * aplana, a.getZ(i) * k); } q.computeVertexNormals(); return mesh(q, m, p, g); };

/** Orilla de río con piedra plana para golpear ropa; fluir(t) mueve el agua. familia: rio */
export function crearRio() {
  const grupo = new T.Group(), pasto = mat({ map: rep(piedraTex('#6fa544', '#3f7428'), 9, 6), roughness: 1 }), p = mat({ map: piedraTex('#a7a49b', '#5d5a55'), roughness: .9 });
  for (const [f, z] of [[.75, -.55], [4, -6]]) { const s = mesh(new T.PlaneGeometry(16, f), pasto, [0, .02, z], grupo); s.rotation.x = -Math.PI / 2; }
  const barro = mesh(new T.PlaneGeometry(14, .7), mat({ color: '#9b7a4c', roughness: 1 }), [0, .012, .1], grupo); barro.rotation.x = -Math.PI / 2 + .02;
  const g = new T.PlaneGeometry(14, 6, 150, 70), a = g.attributes.position; g.rotateX(-Math.PI / 2);
  const liquido = new T.MeshPhysicalMaterial({ color: '#2f9fc4', roughness: .12, clearcoat: 1, transparent: true, opacity: .93 });
  mesh(g, liquido, [0, 0, 3.15], grupo); mesh(g, liquido, [0, 0, -2.45], grupo).scale.z = .54;
  const mesa = roca(.4, p, [0, .37, .52], grupo, 1, .9); { const q = mesa.geometry.attributes.position; for (let i = 0; i < q.count; i++) q.setY(i, Math.min(q.getY(i), .23)); mesa.geometry.computeVertexNormals(); mesa.scale.y = 1.49; }
  [[-1.05, .1, .55, .3], [1.1, .08, .7, .34], [-.75, .02, 1.35, .2], [.85, 0, 1.7, .16], [-1.9, .1, .2, .4], [2.0, .1, .1, .42]].forEach(([x, y, z, r], i) => roca(r, p, [x, y, z], grupo, i + 2));
  const hoja = mat({ color: '#4d8a34', roughness: .8, side: T.DoubleSide }), puro = mat({ color: '#6a3d1c', roughness: 1 });
  for (let i = 0; i < 26; i++) { const x = (i % 2 ? 1 : -1) * (1.05 + (i * 37 % 100) / 90), z = -.3 + (i * 53 % 60) / 100, h = .5 + (i % 5) * .12; const c = mesh(new T.ConeGeometry(.02, h, 5), hoja, [x, h / 2, z], grupo); c.rotation.z = (i % 5 - 2) * .06; if (i % 4 === 0) mesh(new T.CapsuleGeometry(.022, .1, 6, 10), puro, [x, h, z], grupo); }
  const fluir = (t = 0) => { for (let i = 0; i < a.count; i++) { const x = a.getX(i), z = a.getZ(i); a.setY(i, .022 * Math.sin(x * 5 - t * 5 + Math.sin(z * 3)) + .014 * Math.sin(z * 9 + t * 3 + x * 2)); } a.needsUpdate = true; g.computeVertexNormals(); };
  fluir(); return { grupo, fluir, alturaPiedra: .71 };
}

/** Lavandería romana: muro pintado, columnas, nichos y piso de mosaico. familia: lavanderia */
export function crearLavanderiaRomana() {
  const grupo = new T.Group(), marmol = mat({ map: piedraTex('#e9e0cf', '#b9a98c'), roughness: .6 });
  const muro = cvt(1024, 768, (x) => { x.fillStyle = '#d9a441'; x.fillRect(0, 0, 1024, 768); x.fillStyle = '#9c2f22'; x.fillRect(0, 330, 1024, 438); x.fillStyle = '#f0dfb4'; x.fillRect(0, 318, 1024, 14); x.fillRect(0, 60, 1024, 10); x.strokeStyle = '#f0dfb4'; x.lineWidth = 7; for (let i = 0; i < 4; i++) x.strokeRect(36 + i * 256, 370, 184, 330); x.fillStyle = '#7a2418'; for (let i = 0; i < 32; i++) { x.beginPath(); x.arc(16 + i * 32, 90, 13, Math.PI, 0); x.fill(); } });
  mesh(new T.PlaneGeometry(6.5, 3.6), mat({ map: muro, roughness: .9 }), [0, 1.8, -1.5], grupo);
  const piso = cvt(512, 512, (x) => { for (let i = 0; i < 32; i++) for (let j = 0; j < 32; j++) { const q = Math.max(Math.abs(i % 16 - 7.5), Math.abs(j % 16 - 7.5)); x.fillStyle = q > 6.6 ? '#2d3a4a' : q > 5 ? '#e8dcc2' : (i + j) % 5 ? '#d8c8a4' : '#b4553c'; x.fillRect(i * 16 + 1, j * 16 + 1, 14, 14); } });
  const s = mesh(new T.PlaneGeometry(7, 6), mat({ map: rep(piso, 4, 4), roughness: .7 }), [0, 0, 1.4], grupo); s.rotation.x = -Math.PI / 2;
  for (const x of [-1.25, 1.25]) { lathe([[.2, 0], [.2, .08], [.15, .13], [.135, .2], [.12, 2.3], [.16, 2.38], [.2, 2.5], [0, 2.5]], marmol, [x, 0, -1.1], grupo); caja(.44, .1, .44, marmol, [x, 2.55, -1.1], grupo); }
  caja(3.2, .28, .34, marmol, [0, 2.74, -1.1], grupo); return grupo;
}
/** Tina redonda de piedra con líquido, para pisar ropa. familia: tina */
export function crearTinaPiedra({ liquido = '#e3b92e' } = {}) {
  const grupo = new T.Group(); lathe([[0, 0], [.42, 0], [.5, .06], [.54, .3], [.54, .36], [.47, .36], [.45, .3], [.42, .1], [0, .08]], mat({ map: rep(piedraTex('#cfc2a8', '#8c7a5c'), 4, 1), roughness: .85 }), [0, 0, 0], grupo);
  const agua = mesh(new T.CircleGeometry(.46, 48), new T.MeshPhysicalMaterial({ color: liquido, roughness: .1, clearcoat: 1, transparent: true, opacity: .9 }), [0, .27, 0], grupo); agua.rotation.x = -Math.PI / 2;
  return { grupo, agua };
}
/** Ánfora de barro con un líquido amarillo que asoma. familia: anfora */
export function crearAnfora({ alto = .8 } = {}) {
  const grupo = new T.Group(), m = mat({ color: '#b8623a', roughness: .85 }), k = alto / .8;
  lathe([[0, 0], [.1, 0], [.12, .04], [.2, .28], [.22, .42], [.17, .58], [.08, .66], [.075, .74], [.11, .8], [.085, .8], [.06, .73]], m, [0, 0, 0], grupo);
  mesh(new T.TorusGeometry(.215, .012, 8, 40), mat({ color: '#2d1a12' }), [0, .4, 0], grupo).rotation.x = Math.PI / 2;
  for (const q of [-1, 1]) { const a = mesh(new T.TorusGeometry(.085, .016, 10, 24, Math.PI), m, [q * .115, .65, 0], grupo); a.rotation.z = -q * Math.PI / 2; }
  grupo.scale.setScalar(k); return grupo;
}

/** Patio antiguo: casa de entramado, leña y piso de tierra. familia: patio */
export function crearPatioAntiguo() {
  const grupo = new T.Group(), mad = mat({ map: maderaTex('#6b4526', '#2e1a0c'), roughness: .9 }), yeso = mat({ map: rep(piedraTex('#eadfc6', '#b9a57e'), 3, 2), roughness: 1 });
  const s = mesh(new T.PlaneGeometry(9, 7), mat({ map: rep(piedraTex('#b08a5a', '#6e4e2c'), 5, 4), roughness: 1 }), [0, 0, 1.2], grupo); s.rotation.x = -Math.PI / 2;
  mesh(new T.PlaneGeometry(6, 3.4), yeso, [0, 1.7, -1.6], grupo);
  for (const x of [-2, -.9, .9, 2]) caja(.14, 3.4, .1, mad, [x, 1.7, -1.56], grupo); for (const y of [.9, 2.2]) caja(6, .13, .1, mad, [0, y, -1.56], grupo);
  for (const q of [-1, 1]) { const d = caja(.1, 1.7, .08, mad, [q * 1.45, 1.55, -1.57], grupo); d.rotation.z = q * .68; }
  caja(.75, .8, .05, mat({ color: '#2a3d4a', roughness: .3 }), [0, 1.56, -1.58], grupo); caja(.05, .8, .09, mad, [0, 1.56, -1.55], grupo); caja(.75, .05, .09, mad, [0, 1.56, -1.55], grupo);
  const punta = mat({ color: '#e0b97e', roughness: .9 }); for (let f = 0; f < 4; f++) for (let i = 0; i < 6 - f; i++) { const x = 1.0 + (i + f * .5) * .15, y = .075 + f * .13; const l = cil(.072, .072, .5, mad, [x, y, -1.1], grupo, 14); l.rotation.x = Math.PI / 2; const c = mesh(new T.CircleGeometry(.062, 16), punta, [x, y, -.848], grupo); c.rotation.z = i; }
  return grupo;
}
/** Tina de madera con aros y agua; el agua se tiñe con ceniza o jabón. familia: tina */
export function crearTinaMadera({ liquido = '#8f9698' } = {}) {
  const grupo = new T.Group(), m = mat({ map: rep(maderaTex('#a97843', '#5f3a1c'), 6, 1), roughness: .8 }), f = mat({ color: '#4a4c50', metalness: .8, roughness: .45 });
  lathe([[0, .03], [.36, .03], [.36, 0], [.38, 0], [.46, .56], [.42, .56], [.36, .08], [0, .08]], m, [0, 0, 0], grupo);
  for (const [y, r] of [[.12, .404], [.42, .447]]) { const a = mesh(new T.TorusGeometry(r, .014, 8, 48), f, [0, y, 0], grupo); a.rotation.x = Math.PI / 2; a.scale.z = 1.6; }
  const agua = mesh(new T.CircleGeometry(.425, 48), new T.MeshPhysicalMaterial({ color: liquido, roughness: .15, clearcoat: 1 }), [0, .47, 0], grupo); agua.rotation.x = -Math.PI / 2; return { grupo, agua };
}
/** Caldero de hierro sobre fuego; arder(t) mueve llamas y burbujas. familia: caldero */
export function crearCaldero() {
  const grupo = new T.Group(), h = mat({ color: '#2c2e33', metalness: .6, roughness: .5 }), le = mat({ map: maderaTex('#6b4526', '#2e1a0c'), roughness: 1 });
  lathe([[0, .22], [.2, .24], [.36, .38], [.4, .56], [.34, .74], [.38, .79], [.345, .79], [.31, .73], [.35, .56], [0, .5]], h, [0, 0, 0], grupo);
  for (const a of [.5, 2.6, 4.7]) { const p = cil(.026, .02, .32, h, [Math.cos(a) * .26, .15, Math.sin(a) * .26], grupo, 12); p.rotation.z = Math.cos(a) * .2; }
  for (let i = 0; i < 5; i++) { const l = cil(.045, .045, .62, le, [0, .05 + i % 2 * .05, 0], grupo, 12); l.rotation.set(Math.PI / 2, 0, i * 1.26); }
  const caldo = mesh(new T.CircleGeometry(.325, 40), mat({ color: '#ead9a2', roughness: .3 }), [0, .7, 0], grupo); caldo.rotation.x = -Math.PI / 2;
  const llamas = Array.from({ length: 11 }, (_, i) => { const a = i * 2.1, r = .08 + (i % 4) * .055; return mesh(new T.ConeGeometry(.055, .24, 10), new T.MeshBasicMaterial({ color: ['#ff7a18', '#ffc02e', '#ff4d12'][i % 3], transparent: true, opacity: .9 }), [Math.cos(a) * r, .16, Math.sin(a) * r], grupo, false); });
  const burb = Array.from({ length: 12 }, (_, i) => mesh(new T.SphereGeometry(.03, 16, 12), mat({ color: '#fbf0c8', roughness: .15 }), [Math.cos(i * 2.4) * (.06 + i % 5 * .05), .7, Math.sin(i * 2.4) * (.06 + i % 5 * .05)], grupo));
  glow([0, .18, .15], '#ff8a2a', 1.1, grupo, .55);
  const arder = (t = 0) => { llamas.forEach((l, i) => { l.scale.set(1, .8 + .45 * Math.sin(t * 13 + i * 1.9), 1); l.rotation.z = .16 * Math.sin(t * 9 + i); }); burb.forEach((b, i) => b.scale.setScalar(.25 + ((t * 1.4 + i * .31) % 1))); };
  arder(); return { grupo, arder };
}
/** Tabla de lavar de madera con lámina ondulada. familia: tabla */
export function crearTablaLavar() {
  const grupo = new T.Group(), m = mat({ map: maderaTex('#b98149', '#6e431f'), roughness: .75 }), z = mat({ color: '#c3ccd2', metalness: .85, roughness: .28 });
  for (const q of [-1, 1]) caja(.045, .78, .035, m, [q * .2, .39, 0], grupo); caja(.44, .13, .035, m, [0, .7, 0], grupo); caja(.4, .04, .03, m, [0, .18, 0], grupo); caja(.36, .46, .008, z, [0, .41, 0], grupo);
  for (let i = 0; i < 15; i++) { const r = mesh(new T.CapsuleGeometry(.0105, .34, 6, 12), z, [0, .21 + i * .029, .006], grupo); r.rotation.z = Math.PI / 2; } return grupo;
}
/** Tina de lámina con espuma y, si se pide, un motor antiguo con banda; girar(t). familia: tina */
export function crearTinaMotor({ motor = true } = {}) {
  const grupo = new T.Group(), z = mat({ color: '#b8c4cc', metalness: .75, roughness: .35 }), v = mat({ color: '#2f6b4a', roughness: .4, metalness: .3 }), n = mat({ color: '#1f1f22', roughness: .7 });
  lathe([[0, .3], [.37, .3], [.43, .78], [.45, .8], [.42, .8], [.36, .34], [0, .34]], z, [0, 0, 0], grupo); for (const y of [.42, .64]) { const a = mesh(new T.TorusGeometry(.375 + (y - .3) * .13, .012, 8, 48), z, [0, y, 0], grupo); a.rotation.x = Math.PI / 2; }
  for (const a of [.8, 2.35, 3.95, 5.5]) cil(.024, .024, .34, n, [Math.cos(a) * .3, .16, Math.sin(a) * .3], grupo, 12);
  const giro = new T.Group(); giro.position.y = .76; grupo.add(giro); const esp = mat({ color: '#f4fbff', roughness: .35 });
  for (let i = 0; i < 46; i++) { const a = i * 2.4, r = .37 * Math.sqrt(i / 46); mesh(new T.SphereGeometry(.05 + i % 4 * .012, 16, 12), esp, [Math.cos(a) * r, i % 3 * .012, Math.sin(a) * r], giro); }
  let polea = null; if (motor) { caja(.34, .06, .3, n, [.62, .3, 0], grupo); caja(.05, .28, .26, n, [.62, .14, 0], grupo); const c = cil(.13, .13, .28, v, [.62, .46, 0], grupo); c.rotation.x = Math.PI / 2; for (let i = 0; i < 7; i++) { const a = mesh(new T.TorusGeometry(.132, .007, 6, 30), v, [.62, .46, -.1 + i * .034], grupo); a.rotation.z = i; } polea = new T.Group(); polea.position.set(.62, .46, .18); grupo.add(polea); const d = cil(.075, .075, .03, z, [0, 0, 0], polea); d.rotation.x = Math.PI / 2; caja(.12, .016, .036, n, [0, 0, .003], polea); }
  const girar = (t = 0) => { giro.rotation.y = t * 5; if (polea) polea.rotation.z = -t * 16; }; girar(); return { grupo, girar, espuma: giro };
}

/** Lavadora moderna de puerta redonda con tambor que gira; girar(t), puerta(k). familia: lavadora */
export function crearLavadora() {
  const grupo = new T.Group(), b = mat({ color: '#f3f6f8', roughness: .3 }), c = mat({ color: '#c4ccd4', metalness: .9, roughness: .2 }), n = mat({ color: '#20262e', roughness: .35 });
  const f = new T.Shape(); f.moveTo(-.31, 0); f.lineTo(.31, 0); f.lineTo(.31, .88); f.lineTo(-.31, .88); f.closePath(); const hueco = new T.Path(); hueco.absarc(0, .42, .2, 0, Math.PI * 2, true); f.holes.push(hueco);
  mesh(new T.ExtrudeGeometry(f, { depth: .03, bevelEnabled: true, bevelSize: .008, bevelThickness: .008, curveSegments: 48 }), b, [0, .02, .27], grupo);
  caja(.63, .89, .02, b, [0, .455, -.3], grupo); for (const q of [-1, 1]) caja(.02, .89, .58, b, [q * .307, .455, -.01], grupo); caja(.64, .03, .62, b, [0, .905, 0], grupo);
  const tambor = new T.Group(); tambor.position.set(0, .44, 0); grupo.add(tambor);
  const tubo = mesh(new T.CylinderGeometry(.215, .215, .48, 48, 1, true), mat({ color: '#9aa6b0', metalness: .8, roughness: .35, side: T.DoubleSide }), [0, 0, .03], tambor); tubo.rotation.x = Math.PI / 2; mesh(new T.CircleGeometry(.215, 48), mat({ color: '#7d8993', metalness: .7, roughness: .4 }), [0, 0, -.2], tambor);
  for (let i = 0; i < 3; i++) { const a = i * 2.094, o = caja(.05, .035, .4, c, [Math.cos(a) * .19, Math.sin(a) * .19, .02], tambor); o.rotation.z = a + Math.PI / 2; }
  mesh(new T.TorusGeometry(.212, .024, 14, 60), c, [0, .44, .315], grupo);
  const puerta = new T.Group(); puerta.position.set(-.23, .44, .33); grupo.add(puerta); mesh(new T.TorusGeometry(.2, .028, 14, 60), b, [.23, 0, .01], puerta); mesh(new T.CircleGeometry(.19, 48), new T.MeshPhysicalMaterial({ color: '#bfe6f5', transparent: true, opacity: .22, roughness: .05, clearcoat: 1 }), [.23, 0, .012], puerta, false);
  caja(.6, .1, .012, n, [0, .82, .312], grupo); const luz = mesh(new T.CylinderGeometry(.026, .026, .022, 30), new T.MeshStandardMaterial({ color: '#39d98a', emissive: '#1fae66', emissiveIntensity: .9 }), [.2, .82, .325], grupo); luz.rotation.x = Math.PI / 2;
  const perilla = cil(.034, .034, .03, c, [0, .82, .328], grupo, 30); perilla.rotation.x = Math.PI / 2; caja(.13, .05, .006, mat({ color: '#7fd6ff', emissive: '#3fa8d8', emissiveIntensity: .8 }), [-.19, .82, .32], grupo);
  const girar = (t = 0) => { tambor.rotation.z = -t * 5; }; return { grupo, tambor, girar, abrir: (k = 0) => { puerta.rotation.y = -k * 2.1; }, boton: [.2, .82, .34] };
}
/** Cuarto de lavado de una casa actual: azulejo, repisa, ventana y piso. familia: lavanderia */
export function crearCuartoLavado() {
  const grupo = new T.Group(), az = cvt(512, 512, (x) => { x.fillStyle = '#dff1ee'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = ['#8fd0c8', '#9dd8d0', '#84c8c0'][(i * 3 + j * 5) % 3]; x.fillRect(i * 64 + 3, j * 64 + 3, 58, 58); } });
  mesh(new T.PlaneGeometry(6, 1.5), mat({ map: rep(az, 5, 1.25), roughness: .3 }), [0, .75, -.75], grupo); mesh(new T.PlaneGeometry(6, 1.9), mat({ color: '#fff0d4', roughness: .95 }), [0, 2.45, -.75], grupo);
  const p = cvt(256, 256, (x) => { x.fillStyle = '#e9d9c0'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#d7c09c'; x.fillRect(0, 0, 128, 128); x.fillRect(128, 128, 128, 128); }); const s = mesh(new T.PlaneGeometry(7, 6), mat({ map: rep(p, 7, 6), roughness: .55 }), [0, 0, 2.2], grupo); s.rotation.x = -Math.PI / 2;
  const m = mat({ map: maderaTex('#c08a52', '#84552a'), roughness: .7 }); caja(1.9, .045, .26, m, [.1, 1.62, -.6], grupo);
  [['#ff7a4d', -.55], ['#4d8dff', -.3], ['#ffd23f', .45], ['#b86ae0', .7]].forEach(([c, x], i) => { const h = .2 + i % 2 * .06; mesh(rr(.14, h, .09, .03), mat({ color: c, roughness: .35 }), [x, 1.645 + h / 2, -.6], grupo); cil(.026, .026, .045, mat({ color: '#ffffff' }), [x, 1.665 + h, -.6], grupo, 16); }); return grupo;
}
/** Cesto de mimbre para la ropa. familia: canasta */
export function crearCanasta() {
  const grupo = new T.Group(), t = cvt(256, 128, (x) => { x.fillStyle = '#c99a58'; x.fillRect(0, 0, 256, 128); for (let j = 0; j < 8; j++) for (let i = 0; i < 16; i++) { x.fillStyle = (i + j) % 2 ? '#e0b673' : '#a3743a'; x.fillRect(i * 16 + 1, j * 16 + 2, 14, 12); } });
  lathe([[0, .01], [.2, .01], [.27, .36], [.255, .36], [.19, .03], [0, .03]], mat({ map: rep(t, 3, 1), roughness: .9 }), [0, 0, 0], grupo); const b = mesh(new T.TorusGeometry(.265, .02, 10, 48), mat({ color: '#a3743a', roughness: .9 }), [0, .36, 0], grupo); b.rotation.x = Math.PI / 2; return grupo;
}
