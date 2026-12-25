// Comida 3D procedural de la muestra: bocados de pollo que se parten, salsa, plato, tabla y cuchillo.
// Todo se esculpe una vez al construir; por fotograma solo se mueven grupos y uniformes.
import * as THREE from 'three';

// ---------- ruido determinista ----------
const azar3 = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
export const azar = (n) => azar3(n * 1.37, n * 0.73 + 4.1, n * 2.11 + 9.2);
const curva = (v) => v * v * (3 - 2 * v);
function ruido(x, y, z) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z);
  const u = curva(x - X), v = curva(y - Y), w = curva(z - Z), m = THREE.MathUtils.lerp;
  const c = (i, j, k) => azar3(X + i, Y + j, Z + k);
  return m(m(m(c(0, 0, 0), c(1, 0, 0), u), m(c(0, 1, 0), c(1, 1, 0), u), v), m(m(c(0, 0, 1), c(1, 0, 1), u), m(c(0, 1, 1), c(1, 1, 1), u), v), w);
}
export const paso = (a, b, v) => { const p = Math.min(1, Math.max(0, (v - a) / (b - a))); return p * p * (3 - 2 * p); };
const color = (h) => new THREE.Color(h);

// ---------- forma del bocado ----------
/** Devuelve f(dx,dy,dz) → { p, valle } para una dirección unitaria. */
function forma({ semilla = 0, crujiente = true, sx = 1.12, sy = 0.84, sz = 0.92 }) {
  const s = semilla * 13.7;
  return (dx, dy, dz) => {
    const grande = ruido(dx * 1.5 + s, dy * 1.5 + 3, dz * 1.5 + 7) - 0.5;
    const medio = ruido(dx * 4 + s, dy * 4 + 11, dz * 4 + 2) - 0.5;
    let r = 1 + grande * 0.46 + medio * (crujiente ? 0.2 : 0.09), valle = 0.5;
    if (crujiente) { // costra: crestas y burbujas de fritura
      const cresta = 1 - Math.abs(ruido(dx * 8 + s, dy * 8, dz * 8 + 5) * 2 - 1);
      const burbuja = ruido(dx * 17 + s, dy * 17 + 6, dz * 17), grano = ruido(dx * 36, dy * 36 + s, dz * 36);
      r += cresta * cresta * 0.085 + burbuja * 0.055 + grano * 0.02;
      valle = cresta * 0.55 + burbuja * 0.45;
    } else r += (1 - Math.abs(ruido(dx * 3 + s, dy * 7, dz * 3) * 2 - 1)) * 0.03;
    let y = dy * r * sy;
    const piso = -0.6 * sy; // se apoya: la base se aplana
    if (y < piso) y = piso + (y - piso) * 0.16;
    return { p: [dx * r * sx, y, dz * r * sz], valle };
  };
}

/** Mitad de un bocado: cáscara (lado > 0 conserva +X) y cara cortada con costra, burbujas y fibras. */
function crearMitad(f, lado, crujiente) {
  const NA = 260, NF = 110, NR = 90;
  const mella = (y, z) => (crujiente ? (ruido(y * 5 + 3, z * 5, 1) - 0.5) * 0.17 + (ruido(y * 15, z * 15, 4) - 0.5) * 0.06 : (ruido(y * 3, z * 3, 1) - 0.5) * 0.1);
  const pos = [], col = [], idx = [], umb = [];
  const claro = color(crujiente ? '#f08a18' : '#dc8a44'), oscuro = color(crujiente ? '#982a02' : '#a85522'), c = new THREE.Color();
  for (let i = 0; i <= NF; i += 1) for (let j = 0; j <= NA; j += 1) {
    const fi = (i / NF) * Math.PI / 2, a = (j / NA) * Math.PI * 2;
    const { p, valle } = f(Math.cos(fi) * lado, Math.sin(fi) * Math.sin(a), Math.sin(fi) * Math.cos(a));
    pos.push(p[0] + mella(p[1], p[2]) * paso(0.72, 1, i / NF), p[1], p[2]);
    c.copy(oscuro).lerp(claro, crujiente ? paso(0.25, 0.95, valle) : paso(0.35, 0.65, ruido(p[0] * 2.2 + 4, p[1] * 3, p[2] * 2.2) * 0.75 + ruido(p[0] * 7, p[1] * 7, p[2] * 7) * 0.25)); col.push(c.r, c.g, c.b);
    umb.push(1 - (p[1] + 0.6) / 1.5 + (ruido(a * 2.2 + lado, 3, 1) - 0.5) * 0.75);
  }
  const W = NA + 1;
  for (let i = 0; i < NF; i += 1) for (let j = 0; j < NA; j += 1) {
    const a = i * W + j, b = a + W;
    if (lado < 0) idx.push(a, b, a + 1, b, b + 1, a + 1); else idx.push(a, a + 1, b, b, a + 1, b + 1);
  }
  const cascara = new THREE.BufferGeometry();
  cascara.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  cascara.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  cascara.setAttribute('umbral', new THREE.Float32BufferAttribute(umb, 1));
  cascara.setIndex(idx); cascara.computeVertexNormals();

  const pc = [], cc = [], ic = [];
  const carne = color(crujiente ? '#fbe2bb' : '#d2b48c'), carneOsc = color(crujiente ? '#eebf86' : '#b58e66');
  const pan = color(crujiente ? '#dd7a16' : '#c07c3c'), panOsc = color(crujiente ? '#7a2a04' : '#94602e');
  const borde = crujiente ? 0.77 : 0.93;
  for (let i = 0; i <= NR; i += 1) for (let j = 0; j <= NA; j += 1) {
    const q = i / NR, a = (j / NA) * Math.PI * 2, { p } = f(0, Math.sin(a), Math.cos(a));
    const y = p[1] * q, z = p[2] * q, lim = borde + (ruido(Math.cos(a) * 3, Math.sin(a) * 3, 8) - 0.5) * 0.1;
    const enPan = paso(lim - 0.015, lim + 0.02, q);
    const fibra = ruido(y * 4 + z * 2 + 5, z * 24 - y * 8, 2), poro = ruido(y * 15, z * 15, 9), grueso = ruido(y * 5, z * 6, 3);
    let x = mella(y, z) * (0.35 + 0.65 * paso(0.6, 0.95, q));
    // carne jugosa abombada con fibras; costra hundida con huecos de aire
    x += -lado * (1 - enPan) * ((1 - q * q) * 0.1 + (fibra - 0.5) * 0.02 + (grueso - 0.5) * 0.02);
    x += lado * enPan * (1 - paso(0.97, 1, q)) * (crujiente ? poro * 0.13 : 0.02);
    pc.push(x, y, z);
    c.copy(carneOsc).lerp(carne, paso(0.12, 0.6, fibra * 0.7 + grueso * 0.3));
    const e = new THREE.Color().copy(pan).lerp(panOsc, crujiente ? paso(0.45, 0.75, poro) : paso(0.4, 0.8, poro) * 0.5);
    c.lerp(e, enPan); cc.push(c.r, c.g, c.b);
  }
  for (let i = 0; i < NR; i += 1) for (let j = 0; j < NA; j += 1) {
    const a = i * W + j, b = a + W;
    if (lado > 0) ic.push(a, a + 1, b, b, a + 1, b + 1); else ic.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const cara = new THREE.BufferGeometry();
  cara.setAttribute('position', new THREE.Float32BufferAttribute(pc, 3));
  cara.setAttribute('color', new THREE.Float32BufferAttribute(cc, 3));
  cara.setIndex(ic); cara.computeVertexNormals();
  return { cascara, cara };
}

// ---------- materiales ----------
const glaseado = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.4, clearcoat: 1, clearcoatRoughness: 0.13, envMapIntensity: 1.05 });
const aguado = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.55, clearcoat: 0.6, clearcoatRoughness: 0.3, envMapIntensity: 0.6 });
const interior = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.55, clearcoat: 0.4, clearcoatRoughness: 0.35, envMapIntensity: 0.8, emissive: '#ffcf96', emissiveIntensity: 0.05, side: THREE.DoubleSide });
export const salsa = new THREE.MeshPhysicalMaterial({ color: '#e25c06', roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.2 });
const mate = (h, r = 0.7, extra = {}) => new THREE.MeshStandardMaterial({ color: h, roughness: r, ...extra });

/** Baño de salsa: la piel sale de dentro del bocado a medida que `avance` alcanza cada punto; baja en lenguas. */
function crearBano(geo) {
  const m = salsa.clone(), avance = { value: -1 };
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uAvance = avance;
    sh.vertexShader = `attribute float umbral;\nuniform float uAvance;\n${sh.vertexShader}`.replace('#include <begin_vertex>',
      'float cubre = smoothstep(0.0, 0.16, uAvance - umbral);\nvec3 transformed = position + normal * mix(-0.09, 0.045, cubre);');
  };
  const malla = new THREE.Mesh(geo, m);
  return { malla, avance };
}

const geoSesamo = new THREE.SphereGeometry(0.052, 10, 8).scale(1.45, 0.5, 0.85);
const geoAro = new THREE.TorusGeometry(0.1, 0.03, 8, 22);
const matSesamo = mate('#fff1cf', 0.45), matCebollin = mate('#4fae2e', 0.4), matCebollin2 = mate('#a7d95b', 0.4);
function adornar(grupo, f, lado, n, semilla) {
  const up = new THREE.Vector3(0, 0, 1), dir = new THREE.Vector3();
  for (let i = 0; i < n; i += 1) {
    const a = azar(semilla + i * 3.1) * Math.PI * 2, alto = 0.3 + azar(semilla + i * 5.3) * 0.62, r = Math.sqrt(1 - alto * alto);
    dir.set(Math.cos(a) * r, alto, Math.sin(a) * r);
    if (lado) dir.x = Math.abs(dir.x) * lado;
    if (lado && Math.abs(dir.x) < 0.14) continue;
    const { p } = f(dir.x, dir.y, dir.z), aro = i % 5 === 4;
    const o = new THREE.Mesh(aro ? geoAro : geoSesamo, aro ? (i % 2 ? matCebollin : matCebollin2) : matSesamo);
    o.position.set(...p).addScaledVector(dir, aro ? 0.0 : 0.005);
    if (aro) o.quaternion.setFromUnitVectors(up, dir); else { o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir); o.rotateY(azar(i + semilla) * 6); }
    o.castShadow = true; grupo.add(o);
  }
}

/** Bocado partido en dos mitades que encajan. `mitades[k]`: { g, bano }. */
export function crearBocado({ semilla = 1, crujiente = true, adornos = 26, ...medidas } = {}) {
  const f = forma({ semilla, crujiente, ...medidas }), g = new THREE.Group();
  const mitades = [-1, 1].map((lado) => {
    const h = new THREE.Group(), { cascara, cara } = crearMitad(f, lado, crujiente);
    const a = new THREE.Mesh(cascara, crujiente ? glaseado : aguado), b = new THREE.Mesh(cara, interior), bano = crearBano(cascara);
    for (const m of [a, b]) { m.castShadow = true; m.receiveShadow = true; }
    b.receiveShadow = false; /* sin rejilla de sombra propia */ h.add(a, b, bano.malla); if (adornos) adornar(h, f, lado, adornos, semilla * 17 + lado);
    g.add(h); return { g: h, bano };
  });
  return { g, mitades };
}

/** Bocado entero y ligero para el montón del plato. */
const variantes = new Map();
export function crearEntero(semilla, medidas = {}) {
  const f = forma({ semilla, ...medidas });
  if (!variantes.has(semilla)) variantes.set(semilla, [crearMitad(f, -1, true).cascara, crearMitad(f, 1, true).cascara]);
  const g = new THREE.Group(), banos = [];
  for (const geo of variantes.get(semilla)) {
    const m = new THREE.Mesh(geo, glaseado); m.castShadow = true; m.receiveShadow = true; g.add(m);
    if (medidas.bano) { const b = crearBano(geo); banos.push(b.avance); g.add(b.malla); }
  }
  adornar(g, f, 0, 34, semilla * 31);
  return { g, banos };
}

// ---------- texturas ----------
function lienzo(w, h, pinta) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; pinta(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const maderaTex = (base, veta) => lienzo(1024, 1024, (x, w, h) => {
  x.fillStyle = base; x.fillRect(0, 0, w, h);
  for (let k = 0; k < 4; k += 1) { x.fillStyle = `rgba(${k % 2 ? '255,210,150' : '40,14,0'},${0.05 + azar(k + 2) * 0.07})`; x.fillRect(0, k * 256, w, 256); }
  for (let i = 0; i < 210; i += 1) {
    const y0 = azar(i) * h; x.strokeStyle = veta; x.globalAlpha = 0.06 + azar(i + 500) * 0.2; x.lineWidth = 0.6 + azar(i + 900) * 2.6;
    x.beginPath(); for (let u = 0; u <= w; u += 16) x.lineTo(u, y0 + Math.sin(u * 0.006 + azar(i + 30) * 6) * 7 + (ruido(u * 0.01, i * 0.35, 3) - 0.5) * 12); x.stroke();
  }
  x.globalAlpha = 0.6; x.fillStyle = '#1c0a02'; for (let k = 1; k < 4; k += 1) x.fillRect(0, k * 256 - 1.5, w, 3);
});
const rodajaTex = () => lienzo(512, 512, (x) => {
  const c = 256; const disco = (r, f) => { x.fillStyle = f; x.beginPath(); x.arc(c, c, r, 0, 7); x.fill(); };
  disco(256, '#f07b08'); disco(238, '#fff0cf');
  for (let i = 0; i < 10; i += 1) {
    const a = (i / 10) * Math.PI * 2, d = 0.27; x.save(); x.translate(c, c); x.rotate(a);
    const gr = x.createRadialGradient(0, 0, 20, 0, 0, 220); gr.addColorStop(0, '#ffc04a'); gr.addColorStop(0.6, '#ff9a14'); gr.addColorStop(1, '#f97f06');
    x.fillStyle = gr; x.beginPath(); x.moveTo(20, 0); x.lineTo(196 * Math.cos(-d), 196 * Math.sin(-d)); x.quadraticCurveTo(236, 0, 196 * Math.cos(d), 196 * Math.sin(d)); x.closePath(); x.fill(); x.clip();
    for (let k = 0; k < 26; k += 1) { x.strokeStyle = `rgba(255,${200 + Math.floor(azar(k + i * 40) * 50)},120,.45)`; x.lineWidth = 3; const r = 40 + azar(k * 3 + i) * 140, b = (azar(k * 7 + i) - 0.5) * 0.45; x.beginPath(); x.moveTo(r * Math.cos(b), r * Math.sin(b)); x.lineTo((r + 26) * Math.cos(b), (r + 26) * Math.sin(b)); x.stroke(); }
    x.restore();
  }
});
const nieblaTex = () => lienzo(256, 256, (x) => {
  for (let i = 0; i < 26; i += 1) {
    const r = 30 + azar(i) * 46, px = 128 + (azar(i + 40) - 0.5) * 100, py = 128 + (azar(i + 80) - 0.5) * 100, gr = x.createRadialGradient(px, py, 0, px, py, r);
    gr.addColorStop(0, 'rgba(255,255,255,.13)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 256, 256);
  }
});
const fondoTex = (a, b, luces) => lienzo(720, 1280, (x, w, h) => {
  const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, a); gr.addColorStop(1, b); x.fillStyle = gr; x.fillRect(0, 0, w, h);
  luces.forEach(([px, py, r, c, o]) => { const g2 = x.createRadialGradient(px, py, 0, px, py, r); g2.addColorStop(0, c); g2.addColorStop(0.72, c); g2.addColorStop(1, 'rgba(0,0,0,0)'); x.globalAlpha = o; x.fillStyle = g2; x.fillRect(px - r, py - r, r * 2, r * 2); });
});

// ---------- decorado ----------
export function crearFondo(calido = true) {
  const luces = calido
    ? [[150, 330, 120, '#ff5a1c', 0.6], [560, 250, 150, '#ffb04a', 0.5], [400, 470, 70, '#ff8a2a', 0.45], [650, 520, 90, '#e8380f', 0.45], [60, 560, 80, '#ffc870', 0.35], [300, 180, 60, '#ffd890', 0.4]]
    : [[170, 340, 150, '#8fa6b8', 0.25], [560, 420, 130, '#a9b8c0', 0.2]];
  const m = new THREE.Mesh(new THREE.PlaneGeometry(10.4, 18.4), new THREE.MeshBasicMaterial({ map: fondoTex(calido ? '#3a1206' : '#39434a', calido ? '#170703' : '#20262a', luces), toneMapped: false, depthWrite: false }));
  return m;
}
export function crearMesa(base = '#5a2c12', veta = '#1d0a02', largo = 40) {
  const t = maderaTex(base, veta); t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; t.repeat.set(largo / 10, largo / 10);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(largo, largo), new THREE.MeshStandardMaterial({ map: t, roughness: 0.55, envMapIntensity: 0.5 }));
  m.rotation.x = -Math.PI / 2; m.receiveShadow = true; return m;
}
export function crearTabla() {
  const m = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.32, 5.6), new THREE.MeshStandardMaterial({ map: maderaTex('#c98a4a', '#7a3f12'), roughness: 0.6, envMapIntensity: 0.5 }));
  m.position.y = -0.16; m.castShadow = true; m.receiveShadow = true; return m;
}
export function crearPlato(colorPlato, R = 3) {
  const perfil = [[0, 0.06], [R * 0.62, 0.06], [R * 0.74, 0.14], [R * 0.95, 0.42], [R, 0.5], [R * 1.01, 0.46], [R * 0.78, 0.04], [R * 0.6, 0], [0, 0]].map(([x, y]) => new THREE.Vector2(x, y));
  const m = new THREE.Mesh(new THREE.LatheGeometry(new THREE.SplineCurve(perfil).getPoints(60), 110), new THREE.MeshPhysicalMaterial({ color: colorPlato, roughness: 0.28, clearcoat: 0.7, clearcoatRoughness: 0.15, side: THREE.DoubleSide }));
  m.castShadow = true; m.receiveShadow = true; return m;
}
export function crearRodaja(R = 0.95) {
  const canto = mate('#ef7a0a', 0.45), cara = new THREE.MeshPhysicalMaterial({ map: rodajaTex(), roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.2 });
  const m = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 0.14, 64), [canto, cara, cara]); m.castShadow = true; m.receiveShadow = true; return m;
}
/** Charco o cama de salsa: gota aplastada de borde irregular. */
export function crearCharco(R, material, semilla = 1, alto = 0.07) {
  const g = new THREE.SphereGeometry(1, 90, 24, 0, Math.PI * 2, 0, Math.PI / 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i += 1) {
    const x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x), k = R * (0.82 + 0.36 * ruido(Math.cos(a) * 1.7 + semilla, Math.sin(a) * 1.7, 4));
    p.setXYZ(i, x * k, Math.pow(p.getY(i), 0.55) * alto, z * k);
  }
  g.computeVertexNormals(); const m = new THREE.Mesh(g, material); m.receiveShadow = true; return m;
}
export const salsaAguada = new THREE.MeshPhysicalMaterial({ color: '#c98a4c', roughness: 0.2, clearcoat: 0.8, transparent: true, opacity: 0.85, envMapIntensity: 0.6 });

/** Cuchillo de cocina; el filo mira abajo (y = 0), la hoja va a lo largo de Z y el mango queda hacia −Z. */
export function crearCuchillo() {
  const g = new THREE.Group(), s = new THREE.Shape();
  s.moveTo(-2.1, 0.02); s.lineTo(1.2, 0); s.quadraticCurveTo(2.2, 0.12, 2.75, 0.72); s.quadraticCurveTo(1.9, 1.02, 0.6, 1.05); s.lineTo(-2.1, 1.05); s.closePath();
  const hoja = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.03, bevelSegments: 2, curveSegments: 24 }), new THREE.MeshStandardMaterial({ color: '#e8ecf0', metalness: 0.75, roughness: 0.36, envMapIntensity: 1.6 }));
  hoja.rotation.y = -Math.PI / 2; hoja.position.x = 0.015;
  const mango = new THREE.Mesh(new THREE.CapsuleGeometry(0.21, 1.7, 8, 20), mate('#2a130a', 0.45)); mango.rotation.x = Math.PI / 2; mango.scale.set(0.7, 1, 1.05); mango.position.set(0, 0.78, -3.05);
  const virola = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.5, 0.22), new THREE.MeshStandardMaterial({ color: '#b9a27a', metalness: 1, roughness: 0.3 })); virola.position.set(0, 0.78, -2.15);
  g.add(hoja, mango, virola); g.traverse((o) => { if (o.isMesh) { o.castShadow = true; } }); return g;
}

/** Migas de costra: saltan en `t0` y se quedan donde caen. */
export function crearMigas(n = 80, semilla = 1, escala = 1) {
  const geo = new THREE.SphereGeometry(0.05, 14, 10), p = geo.attributes.position;
  for (let i = 0; i < p.count; i += 1) { const k = 0.6 + azar3(p.getX(i) * 9, p.getY(i) * 9, p.getZ(i) * 9) * 0.9; p.setXYZ(i, p.getX(i) * k * 1.4, p.getY(i) * k * 0.5, p.getZ(i) * k); }
  geo.computeVertexNormals();
  const malla = new THREE.InstancedMesh(geo, new THREE.MeshPhysicalMaterial({ roughness: 0.45, clearcoat: 0.5 }), n), o = new THREE.Object3D(); malla.castShadow = true; malla.frustumCulled = false;
  const tonos = ['#f7a63a', '#e07a16', '#b84a08', '#ffc768'].map(color); for (let i = 0; i < n; i += 1) malla.setColorAt(i, tonos[i % 4]);
  return { malla, poner(t) {
    for (let i = 0; i < n; i += 1) {
      const a = azar(i + semilla) * Math.PI * 2, v = 0.7 + azar(i * 2.3 + semilla) * 2.3, vy = 2 + azar(i * 4.1 + semilla) * 4.4, y0 = 0.5 + azar(i * 1.9) * 0.6, G = 12;
      const caida = (vy + Math.sqrt(vy * vy + 2 * G * (y0 - 0.04))) / G, u = Math.min(Math.max(t, 0), caida), k = t <= 0 ? 0 : escala * (0.45 + azar(i * 7.7) * 1.25);
      o.position.set(Math.cos(a) * v * u * 0.85, y0 + vy * u - G * u * u / 2, Math.sin(a) * v * u * 0.85 + 0.2);
      o.rotation.set(u * 9 * azar(i), u * 11 * azar(i + 9), i); if (u >= caida) o.rotation.set(0, i, 0); o.scale.setScalar(k); o.updateMatrix(); malla.setMatrixAt(i, o.matrix);
    }
    malla.instanceMatrix.needsUpdate = true;
  } };
}

/** Vapor: velos suaves que suben. */
export function crearVapor(n = 7, op = 0.2) {
  const t = nieblaTex(), g = new THREE.Group();
  for (let i = 0; i < n; i += 1) g.add(new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, opacity: 0, depthWrite: false, color: '#ffe9d2' })));
  return { g, poner(s) { g.children.forEach((x, i) => { const u = (s * 0.42 + i / n) % 1; x.position.set((azar(i) - 0.5) * 1.6 + Math.sin(u * 4 + i) * 0.2, 0.7 + u * 2.6, (azar(i + 5) - 0.5) * 0.8); x.scale.setScalar(1 + u * 1.7); x.material.opacity = op * Math.sin(u * Math.PI); x.material.rotation = i + u; }); } };
}

/** Chorro de salsa que cae de `alto` a `base`. */
export function crearChorro(radio = 0.13) {
  const geo = new THREE.CylinderGeometry(radio * 1.25, radio * 0.8, 1, 28, 60, true), orig = geo.attributes.position.clone(), m = new THREE.Mesh(geo, salsa); m.castShadow = true;
  return { m, poner(s, alto, base, visible) {
    m.visible = visible && alto - base > 0.05; if (!m.visible) return; const p = geo.attributes.position, L = alto - base;
    for (let i = 0; i < p.count; i += 1) { const v = orig.getY(i) + 0.5, k = 1 + 0.16 * Math.sin(v * 13 + s * 15) + (v < 0.06 ? (0.06 - v) * 16 : 0); p.setXYZ(i, orig.getX(i) * k + Math.sin(v * 5 + s * 5) * 0.03, base + v * L, orig.getZ(i) * k); }
    p.needsUpdate = true; geo.computeVertexNormals();
  } };
}

/** Reflejos de estudio: caja de luz cenital, tira lateral y relleno cálido sobre paredes oscuras. */
export function crearReflejos(renderizador) {
  const e = new THREE.Scene(); e.background = color('#1a0f0a');
  const panel = (c, k, w, h, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: color(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); };
  panel('#fff3e0', 9, 5, 3.4, -2, 7, -2.5); panel('#ffd2a0', 5, 1.6, 6, 7, 2.5, 1); panel('#ffe8d0', 2.2, 5, 4, -6, 2, 5); panel('#5a2a12', 1, 20, 20, 0, -6, 0); panel('#fff', 6, 1, 4, -5, 4, -5); panel('#dfe6ee', 1.6, 6, 6, 7, 1.5, 6);
  const g = new THREE.PMREMGenerator(renderizador), t = g.fromScene(e, 0.03).texture; g.dispose(); return t;
}
