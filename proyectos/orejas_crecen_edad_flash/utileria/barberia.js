import * as T from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { mesh, mat, rr, cvt } from '../motor/web/formas.js';

const M = (color, o = {}) => mat({ color, roughness: 0.6, ...o });
const tubo = (puntos, r, m, padre, seg = 48) => mesh(new T.TubeGeometry(new T.CatmullRomCurve3(puntos.map((p) => new T.Vector3(...p))), seg, r, 12), m, [0, 0, 0], padre);
const bola = (r, m, p, padre, e) => { const o = mesh(new T.SphereGeometry(r, 32, 24), m, p, padre); if (e) o.scale.set(...e); return o; };
const caja = (w, h, d, m, p, padre, r = 0.01) => mesh(rr(w, h, d, Math.min(r, w / 3, h / 3, d / 3)), m, p, padre);
const cil = (r1, r2, h, m, p, padre) => mesh(new T.CylinderGeometry(r1, r2, h, 32), m, p, padre);

/** Local de barbería: piso de cuadros, pared con zócalo, espejo que refleja y repisa con frascos. */
export function crearBarberia() {
  const g = new T.Group();
  const piso = cvt(1024, 1024, (c) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { c.fillStyle = (i + j) % 2 ? '#e9dcc4' : '#3d4a52'; c.fillRect(i * 128, j * 128, 128, 128); } });
  const p = mesh(new T.PlaneGeometry(6.4, 6.4), M(0xffffff, { map: piso, roughness: 0.4 }), [0, 0, 1], g); p.rotation.x = -Math.PI / 2; p.receiveShadow = true;
  caja(6.4, 3.4, 0.1, M(0x3f8f88, { roughness: 0.9 }), [0, 1.7, -1.55], g);
  caja(6.4, 0.9, 0.05, M(0x7a4a2c), [0, 0.45, -1.48], g);
  caja(6.4, 0.06, 0.09, M(0xd9b26a, { metalness: 0.5, roughness: 0.35 }), [0, 0.92, -1.47], g);
  for (let x = -3; x <= 3; x += 0.5) caja(0.03, 0.78, 0.02, M(0x5f3820), [x, 0.45, -1.445], g);
  // espejo con marco y repisa
  const espejo = new Reflector(new T.PlaneGeometry(1.35, 1.25), { color: 0x9fb4bd, textureWidth: 720, textureHeight: 720 });
  espejo.position.set(0, 1.68, -1.43); g.add(espejo);
  const oro = M(0xd9b26a, { metalness: 0.6, roughness: 0.3 });
  for (const [w, h, x, y] of [[1.47, 0.07, 0, 2.34], [1.47, 0.07, 0, 1.03], [0.07, 1.38, -0.7, 1.685], [0.07, 1.38, 0.7, 1.685]]) caja(w, h, 0.07, oro, [x, y, -1.43], g);
  caja(1.7, 0.06, 0.26, M(0x8a5530), [0, 0.95, -1.36], g);
  for (const [x, col, h] of [[-0.62, 0x2f7fd0, 0.2], [-0.5, 0xe0a23a, 0.15], [0.52, 0xc8443c, 0.22], [0.66, 0x6fbf73, 0.14]]) {
    cil(0.04, 0.045, h, M(col, { roughness: 0.15 }), [x, 0.98 + h / 2, -1.34], g); cil(0.016, 0.016, 0.05, M(0x222222), [x, 1.005 + h, -1.34], g);
  }
  // letrero
  const cartel = cvt(1024, 256, (c) => { c.fillStyle = '#2b1a12'; c.fillRect(0, 0, 1024, 256); c.strokeStyle = '#d9b26a'; c.lineWidth = 16; c.strokeRect(20, 20, 984, 216); c.fillStyle = '#f5e3bd'; c.font = '800 128px F'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('BARBERÍA', 512, 136); });
  mesh(new T.PlaneGeometry(1.2, 0.3), M(0xffffff, { map: cartel }), [0, 2.6, -1.49], g);
  return g;
}

/** Poste de barbero con franjas que giran; .girar(t). Va colgado de la pared. */
export function crearPoste() {
  const g = new T.Group();
  const tex = cvt(256, 512, (c) => { c.fillStyle = '#f4f0e6'; c.fillRect(0, 0, 256, 512); for (let i = -4; i < 8; i++) { for (const [col, d] of [['#c8362f', 0], ['#2759a8', 64]]) { c.fillStyle = col; c.beginPath(); const y = i * 128 + d; c.moveTo(0, y); c.lineTo(256, y + 128); c.lineTo(256, y + 160); c.lineTo(0, y + 32); c.fill(); } } });
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  cil(0.085, 0.085, 0.6, M(0xffffff, { map: tex, roughness: 0.2 }), [0, 0, 0], g);
  const cromo = M(0xcfd5da, { metalness: 0.8, roughness: 0.25 });
  for (const s of [-1, 1]) { cil(0.11, 0.11, 0.06, cromo, [0, s * 0.33, 0], g); bola(0.07, cromo, [0, s * 0.39, 0], g); }
  caja(0.08, 0.05, 0.12, cromo, [0, -0.33, -0.1], g);
  return { grupo: g, girar(t) { tex.offset.x = (t * 0.3) % 1; } };
}

/** Sillón de barbero de cuero con brazos y base cromada; asiento a 0,55 m. familia: silla */
export function crearSillon() {
  const g = new T.Group();
  const cuero = M(0x8e2f2a, { roughness: 0.45 }), cromo = M(0xcfd5da, { metalness: 0.8, roughness: 0.25 });
  cil(0.3, 0.34, 0.06, cromo, [0, 0.03, 0], g); cil(0.07, 0.09, 0.4, cromo, [0, 0.25, 0], g);
  caja(0.6, 0.11, 0.52, cuero, [0, 0.485, 0], g, 0.05);
  caja(0.56, 0.62, 0.1, cuero, [0, 0.9, -0.3], g, 0.045);
  caja(0.28, 0.16, 0.09, cuero, [0, 1.3, -0.33], g, 0.04);
  for (const s of [-1, 1]) { cil(0.018, 0.018, 0.14, cromo, [s * 0.1, 1.2, -0.32], g); caja(0.08, 0.055, 0.46, cuero, [s * 0.36, 0.72, -0.04], g, 0.025); cil(0.022, 0.022, 0.24, cromo, [s * 0.36, 0.6, 0.12], g); cil(0.022, 0.022, 0.24, cromo, [s * 0.34, 0.6, -0.22], g); }
  caja(0.34, 0.04, 0.16, cromo, [0, 0.16, 0.45], g); tubo([[0, 0.16, 0.45], [0, 0.14, 0.2], [0, 0.2, 0]], 0.02, cromo, g);
  return g;
}

/** Tijeras de peluquero; el mango está en el origen y las hojas salen hacia +y. */
export function crearTijeras() {
  const g = new T.Group(); const acero = M(0xdfe5ea, { metalness: 0.85, roughness: 0.2 }), negro = M(0x26262a);
  for (const s of [-1, 1]) {
    const h = caja(0.012, 0.13, 0.005, acero, [s * 0.012, 0.085, 0], g, 0.002); h.rotation.z = s * 0.16;
    mesh(new T.TorusGeometry(0.022, 0.006, 10, 28), negro, [s * 0.026, -0.015, 0], g); tubo([[s * 0.02, 0.005, 0], [0, 0.04, 0]], 0.005, negro, g, 8);
  }
  bola(0.008, negro, [0, 0.04, 0], g);
  return g;
}

/** Regla transparente con marcas; se toma por abajo y sube 0,24 m. */
export function crearRegla() {
  const g = new T.Group();
  caja(0.05, 0.24, 0.006, mat({ color: 0xbfe8ff, transparent: true, opacity: 0.6, roughness: 0.1 }), [0, 0.1, 0], g, 0.002);
  for (let i = 0; i <= 20; i++) caja(i % 5 ? 0.014 : 0.026, 0.0025, 0.002, M(0x1d3557), [-0.025 + (i % 5 ? 0.007 : 0.013), -0.005 + i * 0.0105, 0.0042], g, 0.0005);
  return g;
}

/** Lápiz amarillo con goma; se toma por el medio. */
export function crearLapiz() {
  const g = new T.Group();
  cil(0.011, 0.011, 0.18, M(0xf2b90f), [0, 0.02, 0], g);
  cil(0.0005, 0.011, 0.03, M(0xd9a577), [0, 0.125, 0], g).rotation.x = 0; cil(0.0005, 0.004, 0.012, M(0x222222), [0, 0.136, 0], g);
  cil(0.0115, 0.0115, 0.012, M(0xbfc4c9, { metalness: 0.7 }), [0, -0.076, 0], g); cil(0.011, 0.011, 0.022, M(0xe8808a), [0, -0.092, 0], g);
  return g;
}

/**
 * Oreja grande de lámina anatómica (1 m de alto, centro en el cartílago). .lobulo(k) alarga el lóbulo (1 = normal);
 * .resorte(k) enseña la elastina (0 = oculta) y la estira hacia abajo; .marca(v) enciende el aro de oro del arete.
 */
export function crearOreja({ piel = 0xe2a178 } = {}) {
  const g = new T.Group(); const m = M(piel, { roughness: 0.55 }), hondo = M(0xb8694a, { roughness: 0.7 }), borde = M(0xeab08a, { roughness: 0.5 });
  const s = new T.Shape();
  s.moveTo(-0.14, -0.2);
  s.bezierCurveTo(-0.24, 0.0, -0.22, 0.42, 0.03, 0.46);
  s.bezierCurveTo(0.3, 0.5, 0.38, 0.2, 0.28, 0.02);
  s.bezierCurveTo(0.2, -0.12, 0.18, -0.18, 0.16, -0.24);
  s.lineTo(-0.14, -0.2);
  mesh(new T.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.04, bevelSegments: 6, curveSegments: 40 }), m, [0, 0, -0.025], g);
  tubo([[-0.16, 0.0, 0.06], [-0.2, 0.22, 0.07], [-0.1, 0.42, 0.075], [0.08, 0.45, 0.075], [0.25, 0.35, 0.075], [0.31, 0.16, 0.07], [0.25, 0.0, 0.065], [0.17, -0.14, 0.06]], 0.038, borde, g);
  bola(0.13, hondo, [-0.01, 0.02, 0.055], g, [0.85, 1.15, 0.2]);
  tubo([[0.09, -0.11, 0.08], [0.16, 0.05, 0.095], [0.12, 0.2, 0.095], [0.0, 0.27, 0.09], [-0.09, 0.26, 0.08]], 0.028, borde, g);
  tubo([[0.13, 0.19, 0.09], [0.16, 0.29, 0.085], [0.13, 0.36, 0.075]], 0.022, borde, g);
  bola(0.06, m, [-0.13, -0.03, 0.09], g, [0.8, 1.2, 0.7]);
  bola(0.026, M(0x8a4634), [-0.05, 0.0, 0.08], g, [0.8, 1.1, 0.4]);
  const lob = new T.Group(); lob.position.set(0.0, -0.17, 0); g.add(lob);
  bola(0.17, m, [0.0, -0.05, -0.005], lob, [0.95, 0.95, 0.36]);
  const oro = M(0xf5c542, { metalness: 0.85, roughness: 0.25 });
  const aro = mesh(new T.TorusGeometry(0.075, 0.016, 12, 40), oro, [0, -0.22, 0.09], g); aro.visible = false;
  const res = new T.Group(); res.visible = false; g.add(res);
  const pts = []; for (let i = 0; i <= 120; i++) { const a = i / 120 * Math.PI * 12; pts.push([Math.cos(a) * 0.075, -i / 120 * 0.34, Math.sin(a) * 0.075]); }
  const espiral = new T.Group(); espiral.position.set(0.04, 0.4, 0.2); res.add(espiral);
  tubo(pts, 0.016, mat({ color: 0x3fd0ff, emissive: 0x1a7fa8, emissiveIntensity: 0.6, roughness: 0.35 }), espiral, 240);
  return {
    grupo: g,
    lobulo(k) { lob.scale.set(1 - (k - 1) * 0.25, k, 1); aro.position.y = -0.17 - 0.17 * k; },
    resorte(k) { res.visible = k > 0; espiral.scale.y = 0.55 + k * 0.6; },
    marca(v) { aro.visible = v; },
  };
}

/** Caballete de madera con pizarra de 0,8 × 0,9 m centrada a 1,35 m de alto. */
export function crearCaballete({ color = 0x23333d } = {}) {
  const g = new T.Group(); const madera = M(0x9a6a3c);
  caja(0.86, 0.96, 0.04, madera, [0, 1.35, -0.02], g); caja(0.78, 0.88, 0.02, M(color, { roughness: 0.95 }), [0, 1.35, 0.005], g);
  caja(0.9, 0.05, 0.12, madera, [0, 0.86, 0.02], g);
  for (const s of [-1, 1]) tubo([[s * 0.36, 1.82, -0.05], [s * 0.46, 0.0, 0.08]], 0.025, madera, g, 2);
  tubo([[0, 1.82, -0.06], [0, 0.0, -0.55]], 0.025, madera, g, 2);
  return g;
}

/** Banca de espera de madera, 1,4 m, asiento a 0,48 m. familia: banca */
export function crearBanca() {
  const g = new T.Group(); const m = M(0x9a6a3c);
  caja(1.5, 0.07, 0.42, m, [0, 0.445, 0], g); caja(1.5, 0.2, 0.05, m, [0, 0.82, -0.26], g);
  for (const x of [-0.7, 0.7]) { caja(0.07, 0.42, 0.36, m, [x, 0.21, 0], g); caja(0.05, 0.5, 0.05, m, [x, 0.66, -0.25], g); }
  return g;
}

/** Consultorio antiguo: pared clara, piso de tabla y lámina con letras para la vista. */
export function crearConsultorio() {
  const g = new T.Group();
  const p = mesh(new T.PlaneGeometry(6, 6), M(0x8d6440, { roughness: 0.6 }), [0, 0, 1], g); p.rotation.x = -Math.PI / 2; p.receiveShadow = true;
  for (let x = -3; x <= 3; x += 0.3) caja(0.012, 0.004, 6, M(0x5d3f25), [x, 0.001, 1], g, 0.001);
  caja(6, 3.2, 0.1, M(0xe6d8b8, { roughness: 0.95 }), [0, 1.6, -1.25], g);
  caja(6, 0.08, 0.04, M(0x6d8f6a), [0, 0.95, -1.18], g);
  const t = cvt(384, 512, (c) => { c.fillStyle = '#fbf7ea'; c.fillRect(0, 0, 384, 512); c.fillStyle = '#222'; c.textAlign = 'center'; let y = 100; for (const [s, q] of [['E', 110], ['F P', 80], ['T O Z', 60], ['L P E D', 44], ['P E C F D', 32]]) { c.font = `800 ${q}px F`; c.fillText(s, 192, y); y += q + 18; } });
  mesh(new T.PlaneGeometry(0.5, 0.66), M(0xffffff, { map: t }), [-0.85, 1.7, -1.19], g);
  caja(0.6, 0.5, 0.06, M(0x8a5530), [0.85, 1.75, -1.18], g); caja(0.5, 0.4, 0.02, M(0x35607a), [0.85, 1.75, -1.14], g);
  return g;
}
