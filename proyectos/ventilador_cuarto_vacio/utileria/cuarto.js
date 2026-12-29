import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mesh, mat, rr, cvt } from '../motor/web/formas.js';

const TAU = Math.PI * 2;
const barra = (radio, a, b, material, padre) => {
  const d = new T.Vector3(...b).sub(new T.Vector3(...a)), o = mesh(new T.CylinderGeometry(radio, radio, d.length(), 10), material, null, padre);
  o.position.set(...a).addScaledVector(d, .5); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); return o;
};

/** Cuarto cerrado en una tarde de calor: piso de madera, pared, ventana con sol y puerta. (familia: lugar) */
export function crearCuartoCalor() {
  const g = new T.Group();
  const duela = cvt(512, 512, (x) => { x.fillStyle = '#a9744a'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#b07c50' : '#9f6c44'; x.fillRect(i * 64, 0, 62, 512); x.fillStyle = '#6f4a2e'; x.fillRect(i * 64, (i * 197) % 512, 62, 3); } });
  duela.wrapS = duela.wrapT = T.RepeatWrapping; duela.repeat.set(2, 2);
  mesh(new T.BoxGeometry(6, .1, 6), mat({ map: duela, roughness: .6 }), [0, -.05, .6], g);
  const muro = mat({ color: '#e2b98c', roughness: .95 });
  mesh(new T.BoxGeometry(6, 3.4, .12), muro, [0, 1.7, -1.66], g);
  mesh(new T.BoxGeometry(6, .12, .03), mat({ color: '#f4e9d8' }), [0, .06, -1.585], g);
  // ventana a la derecha
  const marco = mat({ color: '#f7f1e6', roughness: .5 });
  const cielo = cvt(256, 256, (x) => { const d = x.createLinearGradient(0, 0, 0, 256); d.addColorStop(0, '#6db8ef'); d.addColorStop(1, '#ffe2a8'); x.fillStyle = d; x.fillRect(0, 0, 256, 256); x.fillStyle = '#fff3b0'; x.beginPath(); x.arc(180, 70, 34, 0, TAU); x.fill(); x.fillStyle = '#5d9b52'; for (let i = 0; i < 6; i++) { x.beginPath(); x.arc(i * 52, 260, 46, 0, TAU); x.fill(); } });
  const vidrio = mesh(new T.PlaneGeometry(1.1, 1.1), new T.MeshBasicMaterial({ map: cielo }), [.85, 1.55, -1.59], g, false);
  for (const [w, h, x, y] of [[1.24, .08, 0, .58], [1.3, .1, 0, -.6], [.08, 1.2, -.58, 0], [.08, 1.2, .58, 0], [.04, 1.1, 0, 0], [1.1, .04, 0, 0]]) mesh(new T.BoxGeometry(w, h, .06), marco, [.85 + x, 1.55 + y, -1.565], g);
  // puerta a la izquierda
  const madera = mat({ color: '#7b4a2b', roughness: .6 });
  mesh(new T.BoxGeometry(.98, 2.12, .05), marco, [-1.2, 1.06, -1.585], g);
  // la hoja gira sobre sus bisagras (borde izquierdo); abrir(k) de 0 a 1
  const bisagra = new T.Group(); bisagra.position.set(-1.63, 0, -1.55); g.add(bisagra);
  mesh(new T.BoxGeometry(.86, 2.04, .05), madera, [.43, 1.02, 0], bisagra);
  for (const y of [.55, 1.45]) mesh(new T.BoxGeometry(.6, .66, .02), mat({ color: '#8d5833', roughness: .6 }), [.43, y, .03], bisagra);
  mesh(new T.SphereGeometry(.04, 20, 16), mat({ color: '#e3b54b', metalness: .8, roughness: .3 }), [.76, 1.02, .07], bisagra);
  const hueco = mesh(new T.PlaneGeometry(.86, 2.04), new T.MeshBasicMaterial({ color: '#3a2a20' }), [-1.2, 1.02, -1.552], g, false);
  const fresco = cvt(256, 256, (x) => { const d = x.createLinearGradient(0, 0, 0, 256); d.addColorStop(0, '#1d2a55'); d.addColorStop(1, '#6a5f9e'); x.fillStyle = d; x.fillRect(0, 0, 256, 256); x.fillStyle = '#f2f4ff'; x.beginPath(); x.arc(70, 66, 26, 0, TAU); x.fill(); for (let i = 0; i < 14; i++) x.fillRect((i * 67) % 250, (i * 41) % 150, 4, 4); x.fillStyle = '#22402f'; for (let i = 0; i < 6; i++) { x.beginPath(); x.arc(i * 52, 260, 46, 0, TAU); x.fill(); } });
  const sol = vidrio.material.map;
  /** de = true: afuera ya refrescó (cielo de noche). */
  const afuera = (noche) => { vidrio.material.map = noche ? fresco : sol; };
  const abrirPuerta = (k) => { bisagra.rotation.y = -1.5 * k; hueco.visible = k > .02; };
  return { grupo: g, vidrio, afuera, abrirPuerta };
}

/** Mesa baja de madera, tablero a 0.75 m. (familia: mesa) */
export function crearMesita() {
  const g = new T.Group(), m = mat({ color: '#8a5632', roughness: .55 });
  mesh(rr(.7, .05, .45, .02), m, [0, .725, 0], g);
  for (const x of [-.3, .3]) for (const z of [-.17, .17]) barra(.025, [x, 0, z], [x * .95, .72, z * .95], m, g);
  return g;
}

/** Ventilador de pie con rejilla y aspas que giran. girar(angulo) mueve las aspas. (familia: ventilador) */
export function crearVentiladorPie() {
  const g = new T.Group(), blanco = mat({ color: '#eef1f4', roughness: .35 }), gris = mat({ color: '#56606b', roughness: .4, metalness: .5 }), azul = new T.MeshStandardMaterial({ color: '#2f86d6', roughness: .3, side: T.DoubleSide });
  mesh(new T.CylinderGeometry(.21, .25, .05, 40), blanco, [0, .025, 0], g);
  barra(.028, [0, .05, 0], [0, .72, 0], blanco, g); barra(.018, [0, .72, 0], [0, 1.08, 0], gris, g);
  const cabeza = new T.Group(); cabeza.position.set(0, 1.2, 0); g.add(cabeza);
  mesh(new T.CylinderGeometry(.085, .1, .17, 30), blanco, [0, 0, -.07], cabeza).rotation.x = Math.PI / 2;
  barra(.03, [0, -.13, -.07], [0, -.03, -.07], blanco, cabeza);
  // la rejilla entera es una sola malla: medirla pieza por pieza tardaba demasiado
  const hilos = [], hilo = (a, b, r) => { const d = new T.Vector3(...b).sub(new T.Vector3(...a)), c = new T.CylinderGeometry(r, r, d.length(), 5, 1, true);
    c.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.clone().normalize())); c.translate(a[0] + d.x / 2, a[1] + d.y / 2, a[2] + d.z / 2); hilos.push(c); };
  for (const z of [.02, .15]) { for (const r of [.07, .17, .27]) hilos.push(new T.TorusGeometry(r, .006, 5, 40).translate(0, 0, z));
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; hilo([0, 0, z + (z > .1 ? .015 : -.015)], [Math.cos(a) * .27, Math.sin(a) * .27, z], .004); } }
  hilos.push(new T.TorusGeometry(.27, .012, 6, 40).translate(0, 0, .085));
  mesh(mergeGeometries(hilos), gris, null, cabeza);
  const aspas = new T.Group(); aspas.position.z = .08; cabeza.add(aspas);
  const s = new T.Shape(); s.moveTo(0, .02); s.bezierCurveTo(.16, .02, .2, .2, .08, .235); s.bezierCurveTo(-.04, .25, -.07, .1, -.02, .02);
  for (let i = 0; i < 3; i++) { const p = new T.Group(); p.rotation.z = i / 3 * TAU; mesh(new T.ShapeGeometry(s, 24), azul, null, p).rotation.y = .25; aspas.add(p); }
  mesh(new T.SphereGeometry(.05, 24, 16), blanco, [0, 0, .11], aspas);
  return { grupo: g, cabeza, girar: (a) => { aspas.rotation.z = a; } };
}

/** Termómetro grande de mesa, con columna roja y lectura en grados. marcar(grados) cambia lo que señala. (familia: termometro) */
export function crearTermometroGrande() {
  const g = new T.Group(), lienzo = document.createElement('canvas'); lienzo.width = 256; lienzo.height = 640;
  const x = lienzo.getContext('2d'), tex = new T.CanvasTexture(lienzo); tex.colorSpace = T.SRGBColorSpace;
  let antes = null;
  const marcar = (v) => {
    const n = Math.round(v * 4) / 4; if (n === antes) return; antes = n;
    x.fillStyle = '#fffaf0'; x.fillRect(0, 0, 256, 640);
    x.fillStyle = '#d9dde2'; x.fillRect(58, 40, 44, 420);
    const h = 400 * Math.min(1, Math.max(0, (n - 10) / 30)); x.fillStyle = '#e0352b'; x.fillRect(64, 455 - h, 32, h + 10);
    x.beginPath(); x.arc(80, 480, 40, 0, TAU); x.fill();
    x.fillStyle = '#20242a'; x.font = 'bold 30px sans-serif'; x.textAlign = 'left';
    for (let t = 10; t <= 40; t += 5) { const y = 455 - 400 * (t - 10) / 30; x.fillRect(108, y - 2, 34, 5); x.fillText(String(t), 152, y + 10); }
    x.textAlign = 'center'; x.font = 'bold 104px sans-serif'; x.fillText(`${Math.round(n)}°`, 128, 610); tex.needsUpdate = true;
  };
  mesh(rr(.25, .6, .05, .05), mat({ color: '#c8462f', roughness: .4 }), [0, .33, 0], g);
  mesh(new T.PlaneGeometry(.21, .525), new T.MeshBasicMaterial({ map: tex }), [0, .33, .05], g, false);
  mesh(rr(.3, .035, .14, .012), mat({ color: '#5b3a26' }), [0, .018, 0], g);
  marcar(30);
  return { grupo: g, marcar };
}

/** Aire que da vueltas dentro del cuarto: tres flechas curvas. poner(u, color) las hace girar. (familia: aire) */
export function crearAireEnCirculo({ radio = 1.05 } = {}) {
  const g = new T.Group(), giro = new T.Group(), m = new T.MeshBasicMaterial({ color: '#8fd4ff', transparent: true, opacity: .85, depthWrite: false });
  g.add(giro); g.scale.set(1, 1, .6);
  for (let i = 0; i < 3; i++) {
    const a0 = i / 3 * TAU, pts = [];
    for (let k = 0; k <= 20; k++) { const a = a0 + k / 20 * 1.6; pts.push(new T.Vector3(Math.cos(a) * radio, Math.sin(a * 2) * .04, -Math.sin(a) * radio)); }
    const c = new T.CatmullRomCurve3(pts);
    mesh(new T.TubeGeometry(c, 40, .028, 10), m, null, giro, false);
    const punta = mesh(new T.ConeGeometry(.085, .2, 16), m, null, giro, false);
    punta.position.copy(c.getPoint(1)); punta.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), c.getTangent(1));
  }
  return { grupo: g, poner: (u, color = '#8fd4ff') => { m.color.set(color); giro.rotation.y = u * 1.7; } };
}

/** Calor que el viento se lleva de la piel: tres ondas naranjas que se alejan hacia +x. poner(u). (familia: aire) */
export function crearCalorQueSeVa() {
  const g = new T.Group(), ondas = [];
  for (let i = 0; i < 3; i++) {
    const m = new T.MeshBasicMaterial({ color: '#ff8a2a', transparent: true, depthWrite: false });
    const c = new T.CatmullRomCurve3(Array.from({ length: 9 }, (_, k) => new T.Vector3(k * .028, Math.sin(k * 1.55) * .025, 0)));
    ondas.push(mesh(new T.TubeGeometry(c, 40, .011, 8), m, null, g, false));
  }
  return { grupo: g, poner: (u) => ondas.forEach((o, i) => { const k = (u * .8 + i / 3) % 1; o.position.set(k * .45, (i - 1) * .1 + k * .08, 0); o.material.opacity = Math.min(1, (1 - k) * 2); }) };
}

/** Aire caliente que sale: flechas grandes que entran al ventilador y se van por la ventana. poner(u). (familia: aire) */
export function crearAireQueSale() {
  const g = new T.Group(), arriba = new T.Vector3(0, 1, 0);
  const camino = new T.CatmullRomCurve3([[-.05, 1.72, -.75], [.45, 1.5, -1.05], [.85, 1.45, -1.2], [1.05, 1.75, -1.4], [1.2, 2.02, -1.5]].map((p) => new T.Vector3(...p)));
  const flechas = Array.from({ length: 4 }, () => {
    const f = new T.Group(), m = new T.MeshBasicMaterial({ color: '#ff7a1a', transparent: true, depthWrite: false });
    mesh(new T.CylinderGeometry(.028, .028, .17, 10), m, [0, -.07, 0], f, false); mesh(new T.ConeGeometry(.078, .14, 16), m, [0, .08, 0], f, false);
    g.add(f); return { f, m };
  });
  return { grupo: g, poner: (u) => flechas.forEach(({ f, m }, i) => { const k = (u * .55 + i / 4) % 1; f.position.copy(camino.getPointAt(k)); f.quaternion.setFromUnitVectors(arriba, camino.getTangentAt(k)); m.opacity = Math.min(1, k * 6, (1 - k) * 5); }) };
}
