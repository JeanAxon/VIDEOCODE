import * as T from 'three';
import { mesh, mat, rr, cvt, cl } from '../motor/web/formas.js';

const F = '"Arial Black", Arial, sans-serif';
const caja = (w, h, d, m, p, padre) => mesh(new T.BoxGeometry(w, h, d), m, p, padre);
const cil = (r1, r2, h, m, p, padre) => mesh(new T.CylinderGeometry(r1, r2, h, 28), m, p, padre);

/** Sucursal de banco: piso de losetas, pared, plantas y letrero. familia: lugar */
export function crearSucursal({ pared = '#8fb4c4' } = {}) {
  const g = new T.Group();
  const losa = cvt(512, 512, (c) => {
    for (let i = 0; i < 4; i += 1) for (let j = 0; j < 4; j += 1) { c.fillStyle = (i + j) % 2 ? '#d9cbb4' : '#c9b899'; c.fillRect(i * 128, j * 128, 128, 128); c.strokeStyle = '#a89678'; c.lineWidth = 4; c.strokeRect(i * 128, j * 128, 128, 128); }
  });
  losa.wrapS = losa.wrapT = T.RepeatWrapping; losa.repeat.set(5, 5);
  const piso = mesh(new T.PlaneGeometry(12, 12), mat({ map: losa, roughness: .7 }), [0, 0, 0], g); piso.rotation.x = -Math.PI / 2;
  const muro = mat({ color: pared, roughness: .9 });
  caja(12, 4.4, .2, muro, [0, 2.2, -2.6], g);
  caja(12, .16, .06, mat({ color: '#f3ead8' }), [0, 1.0, -2.47], g);
  caja(12, .5, .05, mat({ color: '#5f8496' }), [0, .25, -2.47], g);
  for (const x of [-1.9, 2.4]) {
    cil(.2, .15, .4, mat({ color: '#b4653f' }), [x, .2, -2.1], g);
    for (let i = 0; i < 9; i += 1) { const h = mesh(new T.SphereGeometry(.17, 12, 10), mat({ color: i % 2 ? '#4f8a4a' : '#3f7740' }), [x + Math.sin(i * 2.4) * .17, .55 + i * .07, -2.1 + Math.cos(i * 2.4) * .12], g); h.scale.set(.75, 1.2, .5); }
  }
  const t = cvt(1024, 200, (c) => { c.fillStyle = '#17405c'; c.fillRect(0, 0, 1024, 200); c.fillStyle = '#fff6df'; c.font = `900 130px ${F}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('BANCO', 512, 108); });
  g.userData.letrero = mesh(new T.PlaneGeometry(1.5, .29), mat({ map: t, roughness: .8 }), [.3, 2.75, -2.48], g);
  return g;
}

/** Mostrador de ventanilla alto, de madera con cubierta de piedra y cristal. familia: mesa */
export function crearMostrador({ alto = 1.05, largo = 1.5 } = {}) {
  const g = new T.Group();
  const madera = mat({ color: '#8a5530', roughness: .6 });
  caja(.42, alto, largo, madera, [0, alto / 2, 0], g);
  for (let i = 0; i < 3; i += 1) caja(.02, alto * .66, largo / 3 - .09, mat({ color: '#a86c3e' }), [-.215, alto * .48, -largo / 3 + i * largo / 3], g);
  caja(.54, .06, largo + .08, mat({ color: '#e7e1d6', roughness: .25 }), [0, alto + .03, 0], g);
  const metal = mat({ color: '#c9d1d6', metalness: .8, roughness: .3 });
  const ventana = new T.Group(); g.add(ventana); g.userData.ventana = ventana; // se quita en los primeros planos de escritura
  for (const z of [-largo / 2, largo / 2]) cil(.018, .018, .55, metal, [.12, alto + .33, z], ventana);
  cil(.018, .018, largo, metal, [.12, alto + .6, 0], ventana).rotation.x = Math.PI / 2;
  const vidrio = mesh(new T.PlaneGeometry(largo, .42), new T.MeshStandardMaterial({ color: '#cfeeff', transparent: true, opacity: .16, side: T.DoubleSide, depthWrite: false, roughness: .1 }), [.12, alto + .37, 0], ventana, false); vidrio.rotation.y = Math.PI / 2;
  return g;
}

/** Cofre de cristal con fajos de billetes y un candado grande sobre un pedestal. familia: cofre */
export function crearCofre() {
  const g = new T.Group();
  caja(.66, .5, .46, mat({ color: '#2f4858', roughness: .5 }), [0, .25, 0], g);
  caja(.72, .05, .52, mat({ color: '#d7a94b', metalness: .7, roughness: .3 }), [0, .525, 0], g);
  const billete = cvt(256, 112, (c) => { c.fillStyle = '#7fc48a'; c.fillRect(0, 0, 256, 112); c.strokeStyle = '#2e7d4a'; c.lineWidth = 8; c.strokeRect(10, 10, 236, 92); c.fillStyle = '#1f6b3b'; c.font = `900 64px ${F}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('$', 128, 60); });
  const arriba = mat({ map: billete }); const canto = mat({ color: '#a8d9ae' });
  const fajos = new T.Group(); g.add(fajos);
  [[-.15, 0, .05, 5], [.14, 0, .06, 7], [0, 0, -.1, 9]].forEach(([x, , z, n]) => {
    for (let i = 0; i < n; i += 1) { const f = mesh(new T.BoxGeometry(.24, .025, .12), [canto, canto, arriba, canto, canto, canto], [x + Math.sin(i * 5) * .005, .565 + i * .027, z], fajos); f.rotation.y = Math.sin(i * 3.1) * .06; }
  });
  const oro = mat({ color: '#e0b24a', metalness: .75, roughness: .3 });
  for (const x of [-.31, .31]) for (const z of [-.21, .21]) caja(.025, .42, .025, oro, [x, .76, z], g);
  for (const z of [-.21, .21]) caja(.645, .025, .025, oro, [0, .97, z], g);
  for (const x of [-.31, .31]) caja(.025, .025, .445, oro, [x, .97, 0], g);
  const v = mesh(new T.BoxGeometry(.62, .42, .42), new T.MeshStandardMaterial({ color: '#d5f2ff', transparent: true, opacity: .17, depthWrite: false, roughness: .05, metalness: .2 }), [0, .76, 0], g, false);
  v.renderOrder = 2;
  const candado = new T.Group(); candado.position.set(0, .68, .245); g.add(candado);
  mesh(rr(.19, .16, .06, .03), mat({ color: '#d99a2b', metalness: .7, roughness: .3 }), [0, 0, 0], candado);
  mesh(new T.TorusGeometry(.064, .02, 12, 28, Math.PI), mat({ color: '#b9c2c8', metalness: .85, roughness: .25 }), [0, .09, .025], candado);
  cil(.022, .022, .01, mat({ color: '#3a2a10' }), [0, .01, .064], candado).rotation.x = Math.PI / 2;
  caja(.014, .045, .008, mat({ color: '#3a2a10' }), [0, -.02, .064], candado);
  return { grupo: g, temblar(t, k = 1) { candado.rotation.z = Math.sin(t * 38) * .16 * k; }, caer(k) { candado.position.y = .68 + (1 - cl(k)) * .5; candado.visible = k > 0; } };
}

/** Estrado de juez con su mazo; golpe(k) baja el mazo. familia: mesa */
export function crearEstrado() {
  const g = new T.Group();
  const madera = mat({ color: '#6b3d22', roughness: .55 });
  caja(1.3, .98, .5, madera, [0, .49, 0], g);
  caja(1.42, .07, .6, mat({ color: '#8a5530' }), [0, 1.015, 0], g);
  for (const x of [-.42, 0, .42]) caja(.34, .66, .02, mat({ color: '#7d4a2a' }), [x, .5, .258], g);
  const t = cvt(512, 128, (c) => { c.fillStyle = '#d8ad52'; c.fillRect(0, 0, 512, 128); c.fillStyle = '#3b2410'; c.font = `900 80px ${F}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('JUEZ', 256, 70); });
  mesh(new T.PlaneGeometry(.4, .1), mat({ map: t }), [0, .86, .272], g);
  cil(.09, .1, .035, madera, [.38, 1.07, .1], g);
  const brazo = new T.Group(); brazo.position.set(.66, 1.11, .1); g.add(brazo);
  cil(.018, .022, .3, mat({ color: '#a5683a' }), [-.14, 0, 0], brazo).rotation.z = Math.PI / 2;
  cil(.055, .055, .17, mat({ color: '#b97a45' }), [-.29, 0, 0], brazo);
  return { grupo: g, golpe(k) { brazo.rotation.z = -.9 * cl(k); } };
}

/** Calendario de pared cuyas hojas se arrancan y caen; pasar(n) con n hojas. familia: cuadro */
export function crearCalendario() {
  const g = new T.Group();
  const meses = ['ENERO', 'FEBRERO', 'MARZO', 'ABRIL', 'MAYO', 'JUNIO', 'JULIO', 'AGOSTO'];
  const hoja = (nombre) => cvt(512, 640, (c) => {
    c.fillStyle = '#fffaf0'; c.fillRect(0, 0, 512, 640); c.fillStyle = '#c8433a'; c.fillRect(0, 0, 512, 150);
    c.fillStyle = '#fff'; c.font = `900 82px ${F}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(nombre, 256, 82);
    c.fillStyle = '#6d6258'; for (let i = 0; i < 30; i += 1) c.fillRect(48 + (i % 6) * 72, 200 + Math.floor(i / 6) * 82, 44, 44);
  });
  caja(.72, .9, .04, mat({ color: '#5b4636' }), [0, 0, -.03], g);
  const hojas = meses.map((m, i) => mesh(new T.PlaneGeometry(.66, .825), mat({ map: hoja(m), side: T.DoubleSide, roughness: .8 }), [0, 0, .012 - i * .0012], g));
  return { grupo: g, pasar(n) { hojas.forEach((h, i) => { const k = cl(n - i); h.visible = k < 1; h.position.set((i % 2 ? .6 : -.6) * k, -1.3 * k * k, .012 - i * .0012 + .2 * k); h.rotation.set(-.8 * k, 0, (i % 2 ? -1.3 : 1.3) * k); }); } };
}

/** Llave dorada grande, de pie, con la anilla arriba. familia: llave */
export function crearLlaveOro() {
  const g = new T.Group();
  const oro = mat({ color: '#f0b93a', metalness: .72, roughness: .28 });
  mesh(new T.TorusGeometry(.085, .028, 14, 32), oro, [0, .36, 0], g);
  cil(.024, .024, .28, oro, [0, .14, 0], g);
  caja(.09, .035, .03, oro, [.055, .02, 0], g);
  caja(.065, .035, .03, oro, [.043, .09, 0], g);
  return g;
}

/** Hoja de designación que se sostiene de pie; pintar({ nombre, sello, administra }). familia: papel */
export function crearPlanilla() {
  const g = new T.Group();
  const lienzo = cvt(600, 800, () => {});
  const pintar = ({ nombre = 1, sello = 0, administra = 0, acta = 0 } = {}) => {
    const c = lienzo.c.getContext('2d'); c.fillStyle = '#fffaf0'; c.fillRect(0, 0, 600, 800);
    c.fillStyle = '#1d5a4c'; c.fillRect(0, 0, 600, 130); c.fillStyle = '#fff8e8'; c.font = `900 58px ${F}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('BENEFICIARIO', 300, 70);
    c.fillStyle = '#111'; c.font = `800 40px ${F}`; c.textAlign = 'left'; c.fillText('Nombre:', 50, 205);
    c.fillStyle = '#1f3fa0'; c.font = 'italic 900 112px Georgia, serif'; const txt = 'Sofía'; c.fillText(txt.slice(0, Math.round(txt.length * cl(nombre))), 60, 315);
    c.fillStyle = '#8d7f6c'; c.fillRect(50, 385, 500, 5); c.fillStyle = '#111'; c.font = `800 40px ${F}`; c.fillText('Edad: 8 años', 50, 440);
    if (administra > 0) { c.fillStyle = '#ffe7a3'; c.fillRect(40, 500, 520, 210); c.fillStyle = '#111'; c.font = `900 40px ${F}`; c.fillText('Administra:', 60, 545); c.fillStyle = '#1f3fa0'; c.font = 'italic 900 66px Georgia, serif'; const a = 'un adulto'; c.fillText(a.slice(0, Math.round(a.length * cl(administra))), 60, 640); }
    else { c.fillStyle = '#c9bfae'; for (let y = 520; y < 700; y += 55) c.fillRect(50, y, 500, 10); }
    if (acta) { c.fillStyle = '#fffaf0'; c.fillRect(0, 0, 600, 800); c.strokeStyle = '#9a6b2f'; c.lineWidth = 14; c.strokeRect(20, 20, 560, 760); c.fillStyle = '#5a3a12'; c.textAlign = 'center'; c.font = `900 130px ${F}`; c.fillText('ACTA', 300, 170); c.font = `800 46px ${F}`; c.fillText('DE NACIMIENTO', 300, 290); c.fillStyle = '#c9bfae'; for (let y = 390; y < 700; y += 65) c.fillRect(80, y, 440, 14); }
    if (sello > 0) { c.save(); c.translate(360, 600); c.rotate(-.22); const k = 1 + (1 - cl(sello)) * .8; c.scale(k, k); c.strokeStyle = '#c0392b'; c.fillStyle = '#c0392b'; c.lineWidth = 10; c.strokeRect(-190, -55, 380, 110); c.font = `900 56px ${F}`; c.textAlign = 'center'; c.fillText('ACEPTADO', 0, 4); c.restore(); }
    lienzo.needsUpdate = true;
  };
  pintar();
  const cara = mesh(new T.PlaneGeometry(.3, .4), mat({ map: lienzo, roughness: .85, emissive: '#ffffff', emissiveMap: lienzo, emissiveIntensity: .12 }), [0, .2, .004], g);
  cara.receiveShadow = false;
  caja(.3, .4, .006, mat({ color: '#efe6d4' }), [0, .2, -.001], g);
  return { grupo: g, pintar };
}

/** Mesa de cocina con dos platos vacíos, vasos y una mochila escolar. familia: mesa */
export function crearMesaCena() {
  const g = new T.Group();
  const madera = mat({ color: '#a9713f', roughness: .6 });
  caja(1.0, .05, .6, madera, [0, .74, 0], g);
  for (const x of [-.43, .43]) for (const z of [-.23, .23]) caja(.06, .72, .06, madera, [x, .36, z], g);
  for (const x of [-.26, .14]) {
    cil(.13, .1, .025, mat({ color: '#f4f1ea', roughness: .3 }), [x, .778, .06], g);
    cil(.085, .085, .006, mat({ color: '#dcd6cb' }), [x, .793, .06], g);
  }
  const mochila = mat({ color: '#d8443a', roughness: .8 });
  mesh(rr(.22, .26, .14, .06), mochila, [0, .9, -.16], g);
  mesh(rr(.16, .11, .04, .02), mat({ color: '#f2b33d' }), [0, .85, -.07], g);
  mesh(new T.TorusGeometry(.05, .014, 8, 20, Math.PI), mochila, [0, 1.03, -.16], g);
  return g;
}
