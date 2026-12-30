// Los lugares de la historia de Baltic: río en invierno, mar helado, barco de investigación, bote, cubierta, laboratorio, muelle y mapa en relieve.
// En metros. Quien está de pie pisa y = 0; el agua queda por debajo. La cámara mira hacia -z.
import * as T from 'three';
import { crearAnimal } from '@libreria/piezas3d/naturaleza/index.js';

const PI = Math.PI, LETRA = 'system-ui, "Segoe UI", Roboto, sans-serif';
const azar = (s) => { let k = s % 233280 || 7; return () => { k = (k * 9301 + 49297) % 233280; return k / 233280; }; };
const M = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: .8, ...o });
function cosa(padre, geo, mat, [x, y, z] = [0, 0, 0], { sombra = true, ry = 0, rx = 0, rz = 0 } = {}) {
  const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = sombra; m.receiveShadow = true; padre.add(m); return m;
}
const caja = (g, [w, h, d], color, [x, y, z], o = {}) => cosa(g, new T.BoxGeometry(w, h, d), typeof color === 'string' ? M(color) : color, [x, y + h / 2, z], o);
const cil = (g, r1, r2, h, color, [x, y, z], o = {}) => cosa(g, new T.CylinderGeometry(r1, r2, h, o.lados || 20), typeof color === 'string' ? M(color) : color, [x, y + (o.centrado ? 0 : h / 2), z], o);
const bola = (g, r, color, pos, o = {}) => cosa(g, new T.SphereGeometry(r, 20, 14), typeof color === 'string' ? M(color) : color, pos, o);
/** Barra redonda de un punto a otro. */
function barra(g, a, b, r, color) {
  const A = new T.Vector3(...a), B = new T.Vector3(...b), v = B.clone().sub(A), m = cosa(g, new T.CylinderGeometry(r, r, v.length(), 8), typeof color === 'string' ? M(color) : color, A.clone().add(B).multiplyScalar(.5).toArray());
  m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize()); return m;
}
function lienzo(w, h, pintar) { const c = document.createElement('canvas'); c.width = w; c.height = h; pintar(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }

/** Cielo en cúpula con degradado y nubes suaves; no recibe luz. */
function cielo(g, [alto, medio, bajo], r = 90, semilla = 3) {
  const R = azar(semilla), t = lienzo(1024, 512, (c, w, h) => {
    const d = c.createLinearGradient(0, 0, 0, h); d.addColorStop(0, alto); d.addColorStop(.36, medio); d.addColorStop(.5, bajo); d.addColorStop(1, bajo); c.fillStyle = d; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i += 1) { const x = R() * w, y = h * (.2 + R() * .27), a = 40 + R() * 120; const n = c.createRadialGradient(x, y, 0, x, y, a); n.addColorStop(0, 'rgba(255,255,255,0.13)'); n.addColorStop(1, 'rgba(255,255,255,0)'); c.save(); c.translate(x, y); c.scale(1, .28); c.translate(-x, -y); c.fillStyle = n; c.fillRect(x - a, y - a, a * 2, a * 2); c.restore(); }
  });
  const m = new T.Mesh(new T.SphereGeometry(r, 48, 32), new T.MeshBasicMaterial({ map: t, side: T.BackSide, toneMapped: false, fog: false, depthWrite: false })); m.renderOrder = -10; g.add(m); return m;
}

/** Agua con olas que se mueven. Devuelve { malla, poner(t) }. */
function agua(g, { ancho = 70, fondo = 70, y = -.15, color = '#1f4a63', ola = .035, z = 0 } = {}) {
  const geo = new T.PlaneGeometry(ancho, fondo, 150, 150).rotateX(-PI / 2), base = Float32Array.from(geo.attributes.position.array);
  const m = cosa(g, geo, M(color, { roughness: .24, metalness: .18 }), [0, y, z], { sombra: false });
  const poner = (t) => {
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i += 1) { const x = base[i * 3], w = base[i * 3 + 2]; p.setY(i, ola * (Math.sin(x * 2.1 + t * 1.7) * .55 + Math.sin(w * 1.6 - t * 1.25 + x * .5) * .7 + Math.sin((x + w) * 4.3 + t * 2.6) * .2)); }
    p.needsUpdate = true; geo.computeVertexNormals();
  };
  poner(0); return { malla: m, poner };
}

/** Placa de hielo irregular: arriba en y = 0, gruesa `alto` hacia abajo. */
export function placaHielo(r = 1, { alto = .22, semilla = 5, lados = 11, color = '#f2f7fb', canto = '#a9cfe2' } = {}) {
  const R = azar(semilla), s = new T.Shape(), pts = [];
  for (let i = 0; i < lados; i += 1) { const a = (i / lados) * PI * 2, k = r * (.82 + R() * .3); pts.push([Math.cos(a) * k, Math.sin(a) * k]); }
  s.moveTo(...pts[0]); for (const p of pts.slice(1)) s.lineTo(...p); s.closePath();
  const geo = new T.ExtrudeGeometry(s, { depth: alto, bevelEnabled: true, bevelSize: .035, bevelThickness: .025, bevelSegments: 2 }).rotateX(PI / 2);
  geo.translate(0, -.025, 0);
  const m = new T.Mesh(geo, [M(color, { roughness: .55 }), M(canto, { roughness: .3 })]); m.castShadow = m.receiveShadow = true;
  const g = new T.Group(); g.add(m);
  for (let i = 0; i < Math.round(r * 16); i += 1) { const a = R() * PI * 2, d = R() * r * .68; const n = bola(g, .02 + R() * .05, '#ffffff', [Math.cos(a) * d, -.012, Math.sin(a) * d], { sombra: false }); n.scale.y = .28; }
  return g;
}

/** Trozos de hielo sueltos que suben y bajan; deja libre el centro. */
function trozos(g, { n = 46, y = -.12, libre = 1.8, lejos = 22, semilla = 11, zMax = 3, xFranja = null }) {
  const R = azar(semilla), lista = [];
  for (let i = 0; i < n; i += 1) {
    let x, z; do { x = xFranja ? (R() * 2 - 1) * xFranja : (R() * 2 - 1) * lejos * .6; z = zMax - R() * lejos; } while (Math.hypot(x, z) < libre);
    const p = placaHielo(.12 + R() * .42, { alto: .09, semilla: 20 + i, lados: 7 }); p.position.set(x, y, z); p.rotation.y = R() * 6; g.add(p); lista.push([p, R() * 6]);
  }
  return (t, corre = 0) => lista.forEach(([p, f]) => { p.position.y = y + Math.sin(t * 1.4 + f) * .014; p.rotation.z = Math.sin(t * 1.1 + f) * .025; if (corre) p.userData.z0 ??= p.position.z, p.position.z = ((p.userData.z0 + t * corre + lejos) % lejos) - lejos + zMax; });
}

/** Nieve que cae. */
function nieve(g, { n = 260, ancho = 9, alto = 5, fondo = 9, semilla = 31 } = {}) {
  const R = azar(semilla), datos = Array.from({ length: n }, () => [(R() - .5) * ancho, R() * alto, 2 - R() * fondo, .5 + R(), R() * 6]);
  const malla = new T.InstancedMesh(new T.SphereGeometry(.011, 6, 4), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .85 }), n), o = new T.Object3D();
  malla.frustumCulled = false; g.add(malla);
  return (t) => { datos.forEach(([x, y, z, v, f], i) => { o.position.set(x + Math.sin(t * .9 + f) * .12, ((y - t * .35 * v) % alto + alto) % alto - .2, z); o.updateMatrix(); malla.setMatrixAt(i, o.matrix); }); malla.instanceMatrix.needsUpdate = true; };
}

/** Baltic: perro oscuro de pecho claro. */
export function crearBaltic({ detalle = 'cerca' } = {}) {
  return crearAnimal('perro', { detalle, escala: .98, semilla: 9, largoPelo: 1.15, colores: { base: '#5a3a28', oscuro: '#241813', claro: '#c99a6b' } });
}

/** Pino o árbol pelado con nieve. */
function arbol(g, x, z, k = 1, semilla = 1) {
  const R = azar(semilla), y = .0;
  cil(g, .07 * k, .1 * k, .7 * k, '#4a362a', [x, y, z]);
  for (let i = 0; i < 4; i += 1) { cosa(g, new T.ConeGeometry((.75 - i * .14) * k, .7 * k, 10), M('#2f5149'), [x, y + (.75 + i * .42) * k, z], { ry: R() * 6 }); cosa(g, new T.ConeGeometry((.5 - i * .1) * k, .26 * k, 10), M('#eef4f8'), [x, y + (1.0 + i * .42) * k, z], { sombra: false }); }
}
function casita(g, x, z, k, pared, semilla) {
  const R = azar(semilla), h = (1.3 + R() * .8) * k;
  caja(g, [1.4 * k, h, 1 * k], pared, [x, 0, z]);
  const s = new T.Shape(); s.moveTo(-.8 * k, 0); s.lineTo(0, .7 * k); s.lineTo(.8 * k, 0); s.closePath();
  cosa(g, new T.ExtrudeGeometry(s, { depth: 1.15 * k, bevelEnabled: false }), M('#dfe8ee'), [x, h, z - .575 * k]);
  for (const dx of [-.34, .34]) for (const dy of [.45, .95]) if (dy * k < h - .2) cosa(g, new T.PlaneGeometry(.26 * k, .3 * k), new T.MeshBasicMaterial({ color: '#ffd27a', toneMapped: false }), [x + dx * k, dy * k, z + .506 * k], { sombra: false });
}

/** El río en invierno: orillas nevadas a los lados, puente de ladrillo al fondo y el agua entre placas. El río corre hacia la cámara. */
export function crearRio({ noche = false } = {}) {
  const G = new T.Group(), R = azar(noche ? 41 : 17);
  cielo(G, noche ? ['#060b1d', '#14254a', '#2b4470'] : ['#5b86ad', '#a9c6da', '#e3ebef'], 80, noche ? 8 : 4);
  const ag = agua(G, { ancho: 9, fondo: 60, y: -.34, color: noche ? '#0d2338' : '#2b5a70', ola: .025, z: -20 });
  const nieveM = M(noche ? '#b9cbe2' : '#f0f5f8', { roughness: .9 });
  for (const s of [-1, 1]) {
    caja(G, [16, .7, 60], nieveM, [s * 10.2, -.7, -20], { sombra: false });
    for (let i = 0; i < 44; i += 1) { const z = 7 - i * 1.15, m = bola(G, .35 + R() * .3, nieveM, [s * (2.3 + R() * .2), -.22, z], { sombra: false }); m.scale.y = .5; }
    for (let i = 0; i < 20; i += 1) arbol(G, s * (4.4 + R() * 5), -2 - i * 2.2 - R(), .8 + R() * .8, i + 3);
    for (let i = 0; i < 6; i += 1) casita(G, s * (3.9 + R() * 3), -19 - i * 2.6, .85 + R() * .3, ['#a8563f', '#c2894f', '#8d6f73', '#b5654a'][i % 4], i + 2);
  }
  const ladrillo = M(noche ? '#5a3a39' : '#9a5b48');
  caja(G, [18, .35, 1.3], ladrillo, [0, 2.0, -13]); caja(G, [18, .09, 1.4], nieveM, [0, 2.35, -13], { sombra: false });
  for (const x of [-4.1, -1.35, 1.35, 4.1]) { caja(G, [.5, 2.35, 1.1], ladrillo, [x, -.4, -13]); cosa(G, new T.TorusGeometry(1.1, .13, 8, 24, PI), ladrillo, [x + (x < 0 ? 1.37 : -1.37), .9, -12.5]); }
  for (let x = -8; x <= 8; x += .55) caja(G, [.07, .42, .07], '#2c3138', [x, 2.44, -12.4]);
  caja(G, [17, .06, .08], '#2c3138', [0, 2.86, -12.4]);
  const flota = trozos(G, { n: 30, y: -.3, libre: 2.2, lejos: 22, semilla: 23, zMax: 4, xFranja: 1.8 });
  const nv = nieve(G, { semilla: noche ? 5 : 9 });
  const tramos = Array.from({ length: 18 }, () => cosa(G, new T.CylinderGeometry(.022, .022, 1, 8), M('#e8b93c'))), aro = cosa(G, new T.TorusGeometry(.17, .05, 10, 28), M('#e2462a'));
  const cuerda = (a, b, comba = .4) => {
    const A = a && new T.Vector3(...a), B = b && new T.Vector3(...b), en = (k) => A.clone().lerp(B, k).add(new T.Vector3(0, -comba * 4 * k * (1 - k), 0));
    tramos.forEach((m, i) => { m.visible = Boolean(a); if (!a) return; const p = en(i / 18), q = en((i + 1) / 18), v = q.clone().sub(p); m.position.copy(p).add(q).multiplyScalar(.5); m.scale.y = v.length(); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize()); });
    aro.visible = Boolean(a); if (a) { aro.position.copy(B); aro.rotation.x = -PI / 2 + .3; }
  };
  cuerda(null);
  return { grupo: G, cuerda, poner(t) { ag.poner(t); flota(t, .22); nv(t); cuerda(null); } };
}

/** Mar abierto helado, sin nada más que agua y trozos de hielo; `costa`, la tierra muy lejos. */
export function crearMar({ hora = 'dia', costa = false, libre = 2.4, conNieve = true } = {}) {
  const G = new T.Group(), R = azar(53);
  const tonos = { dia: [['#5f86a8', '#a7c0d2', '#dde6ea'], '#1c4a62'], gris: [['#4a5f75', '#8499ac', '#c3ced6'], '#193c52'], tarde: [['#3b4a7a', '#c98a86', '#ffd59a'], '#274a68'] }[hora];
  cielo(G, tonos[0], 80, 12);
  const ag = agua(G, { color: tonos[1], y: -.15, ola: .04, z: -20 });
  const flota = trozos(G, { n: 55, y: -.13, libre, lejos: 28, semilla: 61, zMax: 4 });
  if (costa) for (let i = 0; i < 60; i += 1) { const x = (i - 30) * 1.1, m = bola(G, .6 + R() * .7, '#6f8496', [x, -.3, -52 - R() * 3], { sombra: false }); m.scale.y = .45 + R() * .5; if (i % 4 === 0) caja(G, [.18, .8 + R(), .18], '#64788a', [x, 0, -51], { sombra: false }); }
  const nv = conNieve ? nieve(G, { semilla: 77, n: 180 }) : () => {};
  return { grupo: G, poner(t) { ag.poner(t); flota(t); nv(t); } };
}

/** Barco de investigación BALTICA visto entero; mide 9 m, la proa hacia +x, flota en y = 0. */
export function crearBarco() {
  const G = new T.Group();
  const s = new T.Shape(); s.moveTo(-4.3, 1.25); s.lineTo(4.9, 1.35); s.quadraticCurveTo(4.5, .2, 3.5, -.35); s.lineTo(-4.0, -.35); s.closePath();
  cosa(G, new T.ExtrudeGeometry(s, { depth: 1.9, bevelEnabled: true, bevelSize: .12, bevelThickness: .12, bevelSegments: 3 }), M('#1d3b6e', { roughness: .45 }), [0, 0, -.95]);
  caja(G, [7.7, .26, 2.18], '#b4372c', [-.3, -.22, 0]);
  caja(G, [8.9, .09, 2.2], '#f3f1ea', [.25, 1.33, 0]);
  caja(G, [3.9, .95, 1.6], '#eeece4', [-.9, 1.42, 0]); caja(G, [2.3, .75, 1.45], '#f6f4ee', [-.45, 2.37, 0]); caja(G, [2.5, .09, 1.6], '#e2642a', [-.45, 3.12, 0]);
  const vidrio = new T.MeshStandardMaterial({ color: '#8fd0ee', emissive: '#2a6a8a', emissiveIntensity: .5, roughness: .15 });
  for (let x = -1.35; x <= .5; x += .37) caja(G, [.27, .34, .04], vidrio, [x, 2.6, .745]);
  for (let x = -2.55; x <= .75; x += .55) cosa(G, new T.CircleGeometry(.13, 18), vidrio, [x, 1.9, .815]);
  for (let x = -3.2; x <= 3; x += .72) cosa(G, new T.CircleGeometry(.11, 16), vidrio, [x, .78, 1.085]);
  cil(G, .24, .28, .95, '#e2642a', [-2.0, 2.37, 0]); cil(G, .26, .26, .16, '#22262c', [-2.0, 3.3, 0]);
  barra(G, [.3, 3.2, 0], [.3, 4.7, 0], .045, '#e8e6e0'); barra(G, [-.15, 4.2, 0], [.75, 4.2, 0], .03, '#e8e6e0'); bola(G, .08, new T.MeshBasicMaterial({ color: '#ff6a50', toneMapped: false }), [.3, 4.75, 0]);
  barra(G, [-3.6, 1.42, 0], [-3.6, 2.9, 0], .09, '#e0a82e'); barra(G, [-3.6, 2.85, 0], [-2.7, 3.5, 0], .07, '#e0a82e');
  for (let x = -4.1; x <= 4.6; x += .42) barra(G, [x, 1.42, 1.04], [x, 1.86, 1.04], .016, '#eceae4');
  barra(G, [-4.1, 1.86, 1.04], [4.6, 1.86, 1.04], .025, '#eceae4');
  const nombre = new T.MeshBasicMaterial({ map: lienzo(512, 96, (c, w, h) => { c.font = `900 76px ${LETRA}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#ffffff'; c.fillText('BALTICA', w / 2, h / 2); }), transparent: true, toneMapped: false });
  cosa(G, new T.PlaneGeometry(2.3, .43), nombre, [2.25, .8, 1.09], { sombra: false });
  return { grupo: G };
}

/** Bote inflable naranja; se está de pie o de rodillas en su piso (y = 0). Mide 2.6 m, la proa hacia +x. */
export function crearBote() {
  const G = new T.Group(), goma = M('#f0621f', { roughness: .5 });
  const curva = new T.CatmullRomCurve3([[-1.25, .1, -.55], [-.3, .1, -.62], [.7, .1, -.55], [1.3, .16, -.2], [1.38, .18, 0], [1.3, .16, .2], [.7, .1, .55], [-.3, .1, .62], [-1.25, .1, .55]].map((p) => new T.Vector3(...p)));
  cosa(G, new T.TubeGeometry(curva, 64, .2, 14, false), goma);
  for (const z of [-.55, .55]) bola(G, .2, goma, [-1.25, .1, z]);
  cosa(G, new T.TubeGeometry(curva, 64, .212, 14, false), new T.MeshStandardMaterial({ color: '#2b2f36', roughness: .7 }), [0, 0, 0], { sombra: false }).scale.set(1, .18, 1);
  caja(G, [2.35, .08, 1.0], '#3b424c', [-.05, -.08, 0]); caja(G, [.14, .5, 1.0], '#8b5a32', [-1.27, -.08, 0]);
  caja(G, [.3, .34, .28], '#23282f', [-1.45, .2, 0]); barra(G, [-1.5, .25, 0], [-1.62, -.4, 0], .05, '#23282f');
  return { grupo: G };
}

/** Cubierta del barco: tablas en y = 0, barandilla y puente de mando; el mar detrás. */
export function crearCubierta({ hora = 'tarde' } = {}) {
  const G = new T.Group(), R = azar(88);
  const mar = crearMar({ hora, libre: 9, conNieve: false }); mar.grupo.position.y = -2.2; G.add(mar.grupo);
  for (let i = 0; i < 30; i += 1) caja(G, [.27, .08, 5.4], ['#9a6c45', '#a87850', '#8f633f'][Math.floor(R() * 3)], [-4 + i * .28, -.08, -.3]);
  caja(G, [8.6, 2.1, 5.3], '#1d3b6e', [0, -2.2, -.3], { sombra: false });
  for (let x = -4; x <= 4; x += .8) barra(G, [x, 0, -2.85], [x, 1.02, -2.85], .03, '#eceae4');
  barra(G, [-4, 1.02, -2.85], [4, 1.02, -2.85], .05, '#eceae4'); barra(G, [-4, .55, -2.85], [4, .55, -2.85], .025, '#eceae4');
  caja(G, [1.5, 2.6, 1.4], '#eeece4', [-2.45, 0, -1.9]); caja(G, [1.6, .12, 1.5], '#e2642a', [-2.45, 2.6, -1.9]);
  const v = new T.MeshStandardMaterial({ color: '#8fd0ee', emissive: '#2a6a8a', emissiveIntensity: .5, roughness: .15 });
  for (const x of [-2.75, -2.15]) cosa(G, new T.CircleGeometry(.18, 20), v, [x, 1.75, -1.19]);
  const aro = cosa(G, new T.TorusGeometry(.32, .085, 12, 32), M('#e2462a'), [1.9, .72, -2.75]);
  for (const a of [0, 1, 2, 3]) cosa(G, new T.TorusGeometry(.32, .09, 12, 8, .28), M('#ffffff'), [1.9, .72, -2.75], { rz: a * PI / 2 + .6 });
  cil(G, .16, .2, .34, '#2a2e35', [2.7, 0, -2.4]); cil(G, .2, .2, .08, '#2a2e35', [2.7, .34, -2.4]);
  const rollo = cosa(G, new T.TorusGeometry(.28, .07, 8, 28), M('#c9a86a'), [-1.2, .07, -2.2], { rx: PI / 2 });
  aro.castShadow = rollo.castShadow = true;
  return { grupo: G, poner(t) { mar.poner(t); } };
}

/** Laboratorio del barco de noche: ojo de buey al mar, mesa, frascos y una manta en el suelo. */
export function crearLaboratorio() {
  const G = new T.Group();
  for (let i = 0; i < 18; i += 1) caja(G, [.4, .06, 5], i % 2 ? '#7c5535' : '#8a613f', [-3.4 + i * .4, -.06, .2]);
  caja(G, [7.4, 3.6, .1], '#4f7d82', [0, 0, -1.8]); caja(G, [7.4, .9, .05], '#8a5f3c', [0, 0, -1.73]); caja(G, [7.4, .07, .09], '#5d3f28', [0, .9, -1.71]);
  for (const x of [-.95, .95]) {
    cosa(G, new T.CircleGeometry(.36, 36), new T.MeshBasicMaterial({ map: lienzo(256, 256, (c, w, h) => { const d = c.createLinearGradient(0, 0, 0, h); d.addColorStop(0, '#0b1330'); d.addColorStop(.55, '#22365f'); d.addColorStop(.56, '#0d2338'); d.addColorStop(1, '#081624'); c.fillStyle = d; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; for (let i = 0; i < 40; i += 1) { c.beginPath(); c.arc((i * 89) % 256, (i * 57) % 140, 1.6, 0, 7); c.fill(); } }), toneMapped: false }), [x, 1.75, -1.73], { sombra: false });
    cosa(G, new T.TorusGeometry(.38, .065, 14, 44), M('#d3a24a', { metalness: .7, roughness: .3 }), [x, 1.75, -1.72]);
    for (let k = 0; k < 8; k += 1) bola(G, .022, M('#f2d58c', { metalness: .6 }), [x + Math.cos(k * PI / 4) * .38, 1.75 + Math.sin(k * PI / 4) * .38, -1.64]);
  }
  caja(G, [1.5, .07, .6], '#c9ccd2', [-1.85, .8, -1.35]); for (const x of [-2.5, -1.2]) caja(G, [.07, .8, .5], '#6b727c', [x, 0, -1.35]);
  for (const [x, c, h] of [[-2.3, '#58b37a', .24], [-2.05, '#e0a82e', .32], [-1.8, '#4d8fd1', .2]]) { cil(G, .07, .08, h, new T.MeshStandardMaterial({ color: c, roughness: .15, transparent: true, opacity: .85 }), [x, .87, -1.35]); cil(G, .03, .03, .06, '#e9e6de', [x, .87 + h, -1.35]); }
  caja(G, [1.6, .06, .28], '#5d3f28', [1.9, 1.5, -1.6]); for (let i = 0; i < 9; i += 1) caja(G, [.11, .34 + (i % 3) * .05, .22], ['#a8433a', '#2f5f8f', '#d3a24a', '#4f7a4a'][i % 4], [1.25 + i * .15, 1.56, -1.6]);
  // manta de lana sobre el suelo, donde duerme
  const manta = new T.Group(); caja(manta, [1.35, .05, .95], '#a8433a', [0, 0, 0]); for (const x of [-.45, -.3, .3, .45]) caja(manta, [.06, .012, .96], '#e8d9b8', [x, .05, 0]); manta.position.set(0, 0, -.35); G.add(manta);
  return { grupo: G };
}

/** Plato con salchichas. */
export function crearPlato() {
  const G = new T.Group();
  cil(G, .19, .15, .035, '#e9edf2', [0, 0, 0]); cosa(G, new T.TorusGeometry(.18, .014, 8, 40), M('#3f6fb0'), [0, .036, 0], { rx: PI / 2 });
  for (const [z, a] of [[-.06, .1], [.01, -.06], [.08, .14]]) cosa(G, new T.CapsuleGeometry(.028, .19, 6, 12), M('#b4532e', { roughness: .35 }), [0, .065, z], { rz: PI / 2, ry: a });
  return { grupo: G };
}

/** Muelle de madera con bolardos; el barco atracado detrás. Tablas en y = 0. */
export function crearMuelle() {
  const G = new T.Group(), R = azar(7);
  cielo(G, ['#5b86ad', '#b3cbdc', '#eaf0f2'], 80, 21);
  const ag = agua(G, { color: '#23566c', y: -.7, ola: .03, z: -20 });
  for (let i = 0; i < 30; i += 1) caja(G, [12, .1, .26], ['#8d6645', '#9a7250', '#7f5b3d'][Math.floor(R() * 3)], [0, -.1, 3.6 - i * .275]);
  for (let x = -4; x <= 4; x += 1.6) for (const z of [-4.4, 3.4]) cil(G, .12, .13, 1.1, '#4a362a', [x, -1.15, z]);
  for (const x of [-2.6, 2.6]) { cil(G, .12, .16, .4, '#2a2e35', [x, 0, -4.2]); cil(G, .18, .18, .09, '#2a2e35', [x, .4, -4.2]); }
  const barco = crearBarco(); barco.grupo.position.set(-.8, -.45, -7.2); barco.grupo.scale.setScalar(1.05); G.add(barco.grupo);
  return { grupo: G, poner(t) { ag.poner(t); barco.grupo.position.y = -.45 + Math.sin(t * .9) * .03; } };
}

/** Mapa en relieve sobre una mesa: tierra nevada, el río que baja serpenteando y el mar. Devuelve `ficha` (perro en su hielo) y `recorrer(k)` de 0 (ciudad) a 1 (mar adentro). */
export function crearMapa() {
  const G = new T.Group();
  caja(G, [4.6, .12, 7], '#6b4428', [0, -.22, -.3]);
  const curva = new T.CatmullRomCurve3([[.25, 0, 1.75], [-.4, 0, 1.3], [-.15, 0, .8], [.45, 0, .4], [.2, 0, -.1], [-.25, 0, -.45], [0, 0, -.8], [.05, 0, -1.2], [-.1, 0, -1.75], [.05, 0, -2.3]].map((p) => new T.Vector3(...p)));
  const costa = -1.05, orilla = new T.Shape(); orilla.moveTo(-1.8, -2.5); orilla.lineTo(1.8, -2.5); orilla.lineTo(1.8, -costa); orilla.quadraticCurveTo(.7, -costa - .25, 0, -costa); orilla.quadraticCurveTo(-.9, -costa + .3, -1.8, -costa - .05); orilla.closePath();
  cosa(G, new T.ExtrudeGeometry(orilla, { depth: .09, bevelEnabled: true, bevelSize: .025, bevelThickness: .02 }), M('#e7edee'), [0, -.11, 0], { rx: -PI / 2 });
  caja(G, [3.65, .06, 3], M('#1f5f7e', { roughness: .25, metalness: .2 }), [0, -.11, -2.55]);
  const rio = M('#2e86b0', { roughness: .2, metalness: .2 });
  for (let i = 0; i <= 120; i += 1) { const p = curva.getPointAt(i / 120); if (p.z > costa - .05) cil(G, .085, .085, .012, rio, [p.x, .0, p.z], { sombra: false }); }
  const R = azar(91);
  for (let i = 0; i < 130; i += 1) { const x = (R() * 2 - 1) * 1.7, z = 2.3 - R() * 3.2; let d = 9; for (let k = 0; k <= 30; k += 1) { const p = curva.getPointAt(k / 30); d = Math.min(d, Math.hypot(p.x - x, p.z - z)); } if (d < .22) continue; cil(G, .012, .012, .05, '#4a362a', [x, 0, z]); cosa(G, new T.ConeGeometry(.055 + R() * .03, .16, 8), M('#3f6b5a'), [x, .11, z]); }
  const ciudad = (x, z) => { for (const [dx, dz, h] of [[0, 0, .2], [.14, .06, .13], [-.12, .09, .15], [.05, -.13, .12]]) { caja(G, [.1, h, .1], '#b5654a', [x + dx, 0, z + dz]); cosa(G, new T.ConeGeometry(.09, .08, 4), M('#7a3b2c'), [x + dx, h + .04, z + dz], { ry: PI / 4 }); } };
  ciudad(.66, 1.72);
  const faro = [-.62, -.82]; cil(G, .04, .065, .3, '#f4f1ea', [faro[0], 0, faro[1]]); cil(G, .045, .045, .07, '#d8392c', [faro[0], .3, faro[1]]); bola(G, .03, new T.MeshBasicMaterial({ color: '#ffe38a', toneMapped: false }), [faro[0], .4, faro[1]]);
  for (let i = 0; i < 14; i += 1) { const p = placaHielo(.04 + R() * .05, { alto: .025, semilla: i + 2, lados: 6 }); p.position.set((R() * 2 - 1) * 1.6, .0, -1.4 - R() * 2); G.add(p); }
  const rastro = []; for (let i = 0; i <= 46; i += 1) { const p = curva.getPointAt(i / 46); rastro.push(bola(G, .024, M('#ff5a3c', { emissive: '#8a1f10' }), [p.x, .035, p.z], { sombra: false })); }
  const ficha = new T.Group(), hielo = placaHielo(.19, { alto: .05, semilla: 4 }); hielo.position.y = .07; ficha.add(hielo);
  const perro = crearBaltic({ detalle: 'medio' }); perro.grupo.scale.setScalar(.34); perro.grupo.position.y = .07; perro.poner(0, { sentado: 1 }); ficha.add(perro.grupo); G.add(ficha);
  const rotulo = (texto, x, z, y = .5) => { const m = new T.Mesh(new T.PlaneGeometry(.78, .2), new T.MeshBasicMaterial({ map: lienzo(512, 130, (c, w, h) => { c.fillStyle = '#20150f'; c.beginPath(); c.roundRect(4, 4, w - 8, h - 8, 34); c.fill(); c.fillStyle = '#ffe38a'; c.font = `900 78px ${LETRA}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(texto, w / 2, h / 2 + 4, w - 40); }), transparent: true, toneMapped: false })); m.position.set(x, y, z); m.rotation.x = -.55; G.add(m); return m; };
  const r100 = rotulo('100 km', -.3, 1.55, .34), r24 = rotulo('24 km', .32, -1.85, .34);
  const recorrer = (k, t = 0) => {
    const u = Math.min(1, Math.max(0, k)), p = curva.getPointAt(u); ficha.position.set(p.x, Math.sin(t * 2.2) * .008, p.z);
    const d = curva.getTangentAt(u); ficha.rotation.y = .5 + Math.sin(t * .8) * .2 + d.x * .3;
    rastro.forEach((b, i) => { b.visible = i / 46 < u - .02; });
    perro.poner(t, { sentado: 1, mira: [Math.sin(t) * 30, 8], cola: 0 });
  };
  recorrer(0);
  return { grupo: G, ficha, recorrer, r100, r24 };
}

/** Sección bajo el agua junto al casco: superficie en y = 0, todo lo de abajo azul. */
export function crearBajoAgua() {
  const G = new T.Group(), R = azar(44);
  cielo(G, ['#7fa9c4', '#bcd2de', '#05243a'], 40, 6);
  const fondo = new T.Mesh(new T.PlaneGeometry(16, 8), new T.MeshBasicMaterial({ map: lienzo(64, 512, (c, w, h) => { const d = c.createLinearGradient(0, 0, 0, h); d.addColorStop(0, '#3f93b4'); d.addColorStop(.35, '#1a6488'); d.addColorStop(1, '#04192b'); c.fillStyle = d; c.fillRect(0, 0, w, h); }), toneMapped: false })); fondo.position.set(0, -4, -2.6); G.add(fondo);
  const s = new T.Shape(); s.moveTo(-5, .7); s.lineTo(-.45, .7); s.quadraticCurveTo(-.55, -.55, -1.5, -.95); s.lineTo(-5, -.95); s.closePath();
  cosa(G, new T.ExtrudeGeometry(s, { depth: 1.4, bevelEnabled: true, bevelSize: .06, bevelThickness: .06 }), M('#1d3b6e', { roughness: .45 }), [0, 0, -1.9]);
  const q = new T.Shape(); q.moveTo(-5, -.35); q.lineTo(-.62, -.35); q.quadraticCurveTo(-.85, -.75, -1.5, -.96); q.lineTo(-5, -.96); q.closePath();
  cosa(G, new T.ExtrudeGeometry(q, { depth: 1.46, bevelEnabled: false }), M('#a8352b'), [0, 0, -1.93]);
  const linea = []; for (let i = 0; i < 44; i += 1) { const m = bola(G, .09, new T.MeshBasicMaterial({ color: '#e6f6fc', transparent: true, opacity: .85 }), [-3 + i * .14, 0, -.2 - (i % 3) * .1], { sombra: false }); m.scale.set(1.2, .22, 1); linea.push(m); }
  const burbujas = Array.from({ length: 46 }, () => [(R() - .5) * 1.3, R(), (R() - .5) * .6, .012 + R() * .03]).map(([x, f, z, r]) => [bola(G, r, new T.MeshStandardMaterial({ color: '#dff6ff', transparent: true, opacity: .55, roughness: .1 }), [x, -f * 1.6, z], { sombra: false }), x, f, z]);
  const p1 = placaHielo(.6, { alto: .2, semilla: 8 }); p1.position.set(1.35, .1, -.35); G.add(p1);
  return {
    grupo: G,
    poner(t, { x = 0, y = -1 } = {}) {
      linea.forEach((m, i) => { m.position.y = Math.sin(i * .9 + t * 2.4) * .03; });
      for (const [b, bx, f, z] of burbujas) b.position.set(x + bx * (1 - f * .4) + Math.sin(t * 3 + f * 9) * .03, y + ((f + t * .45) % 1) * -y, z);
      p1.position.y = .1 + Math.sin(t * 1.3) * .02;
    },
  };
}

/** La noticia dando la vuelta al mundo: globo que gira y periódicos con la foto del perro a su alrededor. */
export function crearNoticia() {
  const G = new T.Group(), R = azar(19);
  const mundoMapa = lienzo(1024, 512, (c, w, h) => { c.fillStyle = '#2d7fb8'; c.fillRect(0, 0, w, h); c.fillStyle = '#6fae5a'; for (const [x, y, a, b] of [[170, 140, 110, 80], [250, 330, 60, 100], [520, 130, 70, 50], [560, 290, 80, 100], [720, 150, 170, 90], [860, 370, 70, 45], [330, 70, 60, 40]]) { c.beginPath(); for (let i = 0; i <= 22; i += 1) { const g = i / 22 * PI * 2, k = .7 + R() * .55; c.lineTo(x + Math.cos(g) * a * k, y + Math.sin(g) * b * k); } c.fill(); } c.fillStyle = '#f2f7fb'; c.fillRect(0, 0, w, 36); c.fillRect(0, h - 36, w, 36); });
  const globo = cosa(G, new T.SphereGeometry(.72, 48, 32), M('#ffffff', { map: mundoMapa, roughness: .6 }), [0, .1, 0]);
  const pagina = lienzo(384, 512, (c, w, h) => { c.fillStyle = '#f4efe2'; c.fillRect(0, 0, w, h); c.fillStyle = '#1c1c1c'; c.textAlign = 'center'; c.font = `900 56px ${LETRA}`; c.fillText('¡SALVADO', w / 2, 70); c.fillText('EN EL MAR!', w / 2, 128); c.fillStyle = '#a9c6da'; c.fillRect(34, 152, w - 68, 210); c.fillStyle = '#f2f7fb'; c.beginPath(); c.ellipse(w / 2, 326, 120, 30, 0, 0, 7); c.fill(); c.fillStyle = '#5a3a28'; c.beginPath(); c.ellipse(w / 2, 286, 52, 44, 0, 0, 7); c.fill(); c.beginPath(); c.arc(w / 2, 232, 40, 0, 7); c.fill(); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(w / 2 + s * 14, 205); c.lineTo(w / 2 + s * 44, 174); c.lineTo(w / 2 + s * 40, 228); c.fill(); } c.fillStyle = '#fff'; for (const s of [-1, 1]) { c.beginPath(); c.arc(w / 2 + s * 15, 224, 8, 0, 7); c.fill(); } c.fillStyle = '#111'; for (const s of [-1, 1]) { c.beginPath(); c.arc(w / 2 + s * 15, 225, 4, 0, 7); c.fill(); } c.beginPath(); c.arc(w / 2, 250, 9, 0, 7); c.fill(); c.fillStyle = '#8a8478'; for (let i = 0; i < 6; i += 1) c.fillRect(34, 388 + i * 19, w - 68 - (i % 3) * 30, 8); });
  const hojas = Array.from({ length: 9 }, (_, i) => cosa(G, new T.PlaneGeometry(.36, .48), new T.MeshStandardMaterial({ map: pagina, roughness: .9, side: T.DoubleSide }), [0, 0, 0]));
  const poner = (t, u = 0) => {
    globo.rotation.y = t * .8;
    hojas.forEach((h, i) => { const a = i * PI * 2 / 9 + u * 1.1, k = Math.min(1, Math.max(0, u * 1.8 - i * .1)), r = .15 + k * (.95 + (i % 2) * .12); h.position.set(Math.cos(a) * r, .1 + Math.sin(a) * r * 1.35, .45 + Math.sin(a * 2) * .25); h.rotation.set(0, 0, Math.sin(a * 3 + t) * .22); h.scale.setScalar(.35 + k * .65); h.visible = k > 0; });
  };
  poner(0);
  return { grupo: G, poner };
}

/** Solo el cielo, para planos de estudio (mapa y noticia). */
export function crearFondo(a = '#0b1330', b = '#1b2c58', c = '#0b1330') { const g = new T.Group(); cielo(g, [a, b, c], 40, 30); return g; }

/** Salpicadura de agua: poner(k) de 0 (nada) a 1 (ya cayó). Se coloca a ras del agua. */
export function crearSalpicon() {
  const G = new T.Group(), R = azar(71), mat = new T.MeshStandardMaterial({ color: '#e4f5fc', transparent: true, opacity: .8, roughness: .15 });
  const gotas = Array.from({ length: 70 }, () => [bola(G, .012 + R() * .03, mat, [0, 0, 0], { sombra: false }), R() * PI * 2, .25 + R() * .75, .5 + R()]);
  const aros = [0, 1].map(() => cosa(G, new T.TorusGeometry(1, .028, 6, 48), mat, [0, .01, 0], { sombra: false, rx: PI / 2 }));
  const poner = (k) => {
    G.visible = k > 0 && k < 1;
    for (const [m, a, d, h] of gotas) m.position.set(Math.cos(a) * d * k * .75, Math.max(0, 1.9 * h * k * (1 - k)), Math.sin(a) * d * k * .6);
    aros.forEach((m, i) => { const e = .2 + Math.max(0, k - i * .2) * .9; m.scale.set(e, e, 1); });
  };
  poner(0);
  return { grupo: G, poner };
}
