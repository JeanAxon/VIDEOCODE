// Cosas para medir: regla de madera, dedo con uña que crece, marco de puerta y cinta métrica.
import * as THREE from 'three';
import { solido, caja, mat, en, textura, manchas, sombra, azar } from './malla.js';
import { TINTA } from './rasgos.js';

const letra = (x, s, px, a, b, color = TINTA) => { x.fillStyle = color; x.font = `800 ${px}px SoraVideo`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, a, b); };
/** Regla: 1 unidad = 1 cm; el cero está en x = 0 y el borde de medir en y = 0. */
export function crearRegla({ desde = -0.6, hasta = 6.4, alto = 1.5, fondo = 0.5 } = {}) {
  const L = hasta - desde, E = 256, map = textura(Math.round(L * E), Math.round(alto * E), (x, W, H) => {
    const z = azar(5); x.fillStyle = '#f2b63d'; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 40; i += 1) { x.globalAlpha = 0.16; x.strokeStyle = z() > 0.5 ? '#c67f1c' : '#ffdc80'; x.lineWidth = 3 + z() * 9; const y = z() * H; x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(W * 0.3, y + 22 * z(), W * 0.6, y - 22 * z(), W, y + 14 * z()); x.stroke(); }
    x.globalAlpha = 1; x.fillStyle = TINTA;
    for (let mm = 0; mm <= Math.floor((hasta - 0.2) * 10); mm += 1) { const a = (mm / 10 - desde) * E, h = mm % 10 === 0 ? 0.42 : mm % 5 === 0 ? 0.3 : 0.18, g = mm % 10 === 0 ? 13 : 7; x.fillRect(a - g / 2, 0, g, h * E); if (mm % 10 === 0) letra(x, String(mm / 10), 140, a, 0.75 * E); }
    letra(x, 'cm', 78, 0.5 * E, 1.2 * E + 12, '#8a4f10');
  });
  const cara = mat(0xffffff, { map, roughness: 0.6 }), canto = mat(0xd9942a), g = new THREE.Group();
  g.add(en(solido(new THREE.BoxGeometry(L, alto, fondo), [canto, canto, canto, canto, cara, canto], 0.06), desde + L / 2, -alto / 2, 0)); return g;
}
/** Dedo tumbado que apunta a +X, con la yema en x = 0. `crecer(cm)` saca la uña. */
export function crearDedo() {
  const g = new THREE.Group(), piel = mat(0xc98a63, { map: manchas('#ffffff', ['#f0c8b0', '#ffe2d0', '#d9a78c'], 12, 80, 70), roughness: 0.7 }), R = 0.66;
  const perfil = [[-7, 0.78], [-4.2, 0.76], [-3.5, 0.80], [-2.9, 0.74], [-1.6, 0.68], [-0.9, 0.66], [-0.5, 0.60], [-0.22, 0.45], [-0.07, 0.25], [0, 0.001]].map(([x, r]) => new THREE.Vector2(r, x));
  const curvaD = new THREE.SplineCurve(perfil).getPoints(80).map((p) => new THREE.Vector2(Math.max(0.0005, p.x), p.y));
  const cuerpo = new THREE.LatheGeometry(curvaD, 48); cuerpo.rotateZ(-Math.PI / 2); g.add(solido(cuerpo, piel, 0.06));
  for (const [x, a] of [[-3.32, 0.30], [-3.5, 0.42], [-3.68, 0.30]]) { const p = new THREE.QuadraticBezierCurve3(new THREE.Vector3(x, a, 0.70), new THREE.Vector3(x + 0.05, 0, 0.93), new THREE.Vector3(x, -a, 0.70)); g.add(new THREE.Mesh(new THREE.TubeGeometry(p, 16, 0.022, 6), new THREE.MeshBasicMaterial({ color: 0x7a4630 }))); }
  // Uña: placa curva con punta redonda. La parte blanca sale de debajo de la rosa.
  const hoja = (largo, a) => { const n = 80, m = 20, e = new THREE.PlaneGeometry(1, 1, n, m), p = e.attributes.position, r = a * 0.92, q = r * 0.6;
    for (let i = 0; i < p.count; i += 1) { const u = p.getX(i) + 0.5, x = -largo + largo * (0.5 - 0.5 * Math.cos(Math.PI * u)), da = Math.max(0, x + r) / r, db = Math.max(0, -largo + q - x) / q, y = p.getY(i) * 2 * a * Math.sqrt(Math.max(0, 1 - Math.max(da, db) ** 2)); p.setXYZ(i, x, y, -y * y * 0.62); } e.computeVertexNormals(); return e; };
  const placa = (largo, ancho, m) => { const o = new THREE.Group(), f = new THREE.Mesh(hoja(largo + 0.1, ancho / 2 + 0.05), new THREE.MeshBasicMaterial({ color: TINTA, side: THREE.DoubleSide })); f.position.set(0.05, 0, -0.025); o.add(new THREE.Mesh(hoja(largo, ancho / 2), m), f); return o; };
  const rosa = placa(1.15, 0.88, mat(0xf3b3a6, { roughness: 0.35 })); g.add(en(rosa, -0.17, 0, R - 0.06, 0, 0.12, 0));
  const lunula = new THREE.Mesh(new THREE.CircleGeometry(0.2, 24), new THREE.MeshBasicMaterial({ color: 0xffe3da })); lunula.scale.set(0.8, 1.15, 1); g.add(en(lunula, -1.12, 0, R + 0.06, 0, 0.12, 0));
  const blanca = placa(4.6, 0.8, mat(0xfff6e6, { roughness: 0.35 })); g.add(blanca);
  g.crecer = (cm) => { blanca.position.set(-0.1 + cm, 0, 0.36); }; g.crecer(0); return g;
}

/** Marco de puerta abierta a la noche. 1 unidad = 40 cm; el suelo está en y = 0. */
export function crearMarcoPuerta() {
  const g = new THREE.Group(), papel = textura(512, 512, (x) => { x.fillStyle = '#e59a86'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 8; i += 1) { x.fillStyle = i % 2 ? '#dc8b78' : '#eeab97'; x.fillRect(i * 64, 0, 64, 512); } x.fillStyle = '#f9cdb8'; for (let i = 0; i < 8; i += 1) for (let j = 0; j < 6; j += 1) { x.beginPath(); x.arc(i * 64 + 32, j * 85 + (i % 2 ? 42 : 0) + 10, 6, 0, 7); x.fill(); } });
  papel.wrapS = papel.wrapT = THREE.RepeatWrapping; papel.repeat.set(1, 2);
  const pared = mat(0xffffff, { map: papel }), madera = mat(0xfff3df, { map: manchas('#ffffff', ['#f2e3cc', '#fffaf0'], 3, 60, 90) }), piso = mat(0x9a5a3c, { map: manchas('#ffffff', ['#d9b9a0', '#fff0e0', '#c29a80'], 6, 90, 80) });
  g.add(en(caja(3, 9, 0.3, pared, 0.03), -3.1, 4.5, -0.05), en(caja(3, 9, 0.3, pared, 0.03), 2.95, 4.5, -0.05), en(caja(3.1, 4, 0.3, pared, 0.0), -0.075, 7.2, -0.05));
  g.add(en(caja(0.62, 5.3, 0.5, madera, 0.045), -1.34, 2.65, 0), en(caja(0.34, 5.3, 0.5, madera, 0.045), 1.32, 2.65, 0), en(caja(3.3, 0.5, 0.56, madera, 0.045), -0.03, 5.35, 0), en(caja(12, 0.3, 8, piso, 0.03), 0, -0.15, 1.5));
  // Rayas de estatura a lápiz, cada vez más altas.
  for (const [y, a, c] of [[1.55, 0.26, 0x3f7fd0], [1.9, 0.3, 0xd0436a], [2.2, 0.24, 0x3f7fd0], [2.55, 0.32, 0xd0436a], [2.8, 0.26, 0x3f7fd0], [3.35, 0.3, 0xd0436a], [3.7, 0.26, 0x3f7fd0], [4.05, 0.3, 0xd0436a]]) g.add(en(new THREE.Mesh(new THREE.BoxGeometry(a, 0.045, 0.01), new THREE.MeshBasicMaterial({ color: c })), -1.2, y, 0.262, 0, 0, (y * 7 % 1 - 0.5) * 0.12));
  return g;
}
/** Cinta métrica vertical: `subir(cm)`. 1 unidad = 40 cm. */
export function crearCinta() {
  const ALTO = 130, map = textura(192, 2600, (x, W, H) => { x.fillStyle = '#ffd23f'; x.fillRect(0, 0, W, H); for (let c = 0; c <= ALTO; c += 1) { const y = H - c * 20, g = c % 10 === 0; x.fillStyle = TINTA; x.fillRect(0, y - (g ? 3 : 1.5), g ? 70 : c % 5 === 0 ? 48 : 28, g ? 6 : 3); if (g && c) letra(x, String(c), 62, 122, y); } });
  const g = new THREE.Group(), geo = new THREE.PlaneGeometry(1, 1); geo.translate(0, 0.5, 0);
  const tira = new THREE.Mesh(geo, mat(0xffffff, { map, roughness: 0.5 })), borde = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: TINTA })), gancho = caja(0.46, 0.09, 0.1, mat(0xc9ccd8, { roughness: 0.35, metalness: 0.3 }), 0.03);
  const estuche = new THREE.Group(); estuche.add(caja(0.8, 0.72, 0.4, mat(0xd8344a), 0.05), en(solido(new THREE.CylinderGeometry(0.2, 0.2, 0.06, 28), mat(0xfff1d6), 0.03), 0, 0, 0.22, Math.PI / 2, 0, 0), en(sombra(1.2, 0.8), 0, -0.35, 0));
  g.add(tira, borde, gancho, en(estuche, 0, 0.36, 0.12));
  g.subir = (cm) => { const h = Math.max(0.02, cm / 40), q = h * 40 / ALTO; tira.scale.set(0.4, h, 1); tira.position.z = 0.02; borde.scale.set(0.47, h, 1); map.repeat.set(1, q); gancho.position.set(0, h, 0.03); }; g.subir(0); return g;
}
