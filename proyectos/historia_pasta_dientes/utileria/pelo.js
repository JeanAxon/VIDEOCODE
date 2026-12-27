// Pelo de los dos: él, corte adulto corto a los lados con rizos arriba; ella, melena de una masa con mechones y raya.
import * as THREE from 'three';
import { V3, mez, lim, suave, gauss, mate, malla, crearTubo } from './malla.js';
import { CENTRO } from './cabeza.js';
const azar = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const tramos = (x, p) => { if (x >= p[0][0]) return p[0][1]; for (let i = 1; i < p.length; i += 1) if (x >= p[i][0]) return mez(p[i][1], p[i - 1][1], suave((x - p[i][0]) / (p[i - 1][0] - p[i][0]))); return p[p.length - 1][1]; };
/** Contorno del corte visto de lado (z, y): frente, sien, patilla, oreja y nuca. */
const CORTE = new THREE.CatmullRomCurve3([[0.60, 0.262], [0.27, 0.262], [0.205, 0.225], [0.165, 0.120], [0.128, 0.0], [0.100, -0.085], [0.072, -0.085], [0.050, 0.020], [0.010, 0.088], [-0.050, 0.105], [-0.105, 0.070], [-0.135, -0.040], [-0.175, -0.150], [-0.25, -0.245], [-0.60, -0.255]].map(([z, y]) => V3(z, y, 0)), false, 'centripetal').getPoints(150);
/** Distancia al borde del pelo: positiva por dentro. */
function dentroDelCorte(z, y) { let m = 9; let cr = false; for (let i = 0; i < CORTE.length - 1; i += 1) { const a = CORTE[i]; const b = CORTE[i + 1]; const bx = b.x - a.x; const by = b.y - a.y; const h = lim(((z - a.x) * bx + (y - a.y) * by) / (bx * bx + by * by)); m = Math.min(m, Math.hypot(z - a.x - bx * h, y - a.y - by * h)); if ((a.x > z) !== (b.x > z) && a.y + (by * (z - a.x)) / bx < y) cr = !cr; } return cr ? m : -m; }

/** Quita del casquete los triángulos sin pelo: ocultos bajo la cara, asomaban por la boca abierta, las comisuras y las ojeras. */
const soloPelo = (indice, conPelo) => { const r = []; for (let i = 0; i < indice.length; i += 3) if (conPelo[indice[i]] || conPelo[indice[i + 1]] || conPelo[indice[i + 2]]) r.push(indice[i], indice[i + 1], indice[i + 2]); return r; };

export function peloEl(cab, color, { rapado = false } = {}) {
  const g = new THREE.Group(); const { quieta, normales, indice } = cab; const N = quieta.length / 3; const pos = new Float32Array(N * 3); const col = new Float32Array(N * 3); const c = new THREE.Color(color); const conPelo = new Uint8Array(N);
  const piel = cab.matPiel.color; const alto = (x, y, z) => { const d = dentroDelCorte(z, y); const cima = suave((y - 0.15 - 0.12 * lim(-z / 0.3)) / 0.15); return [d, mez(0.011, rapado ? 0.014 : 0.040, cima) * (0.35 + 0.65 * suave(d / 0.07)), cima]; };
  for (let k = 0; k < N; k += 1) { const x = quieta[k * 3]; const y = quieta[k * 3 + 1]; const z = quieta[k * 3 + 2]; const [d, h, cima] = alto(x, y, z); const on = suave((d + 0.004) / 0.030); conPelo[k] = on > 0 ? 1 : 0; const gr = 0.5 + 0.5 * Math.sin(x * 95 + 3 * Math.sin(z * 41)) * Math.sin(y * 88 + 3 * Math.sin(x * 37)) * Math.sin(z * 91); const e = mez(-0.012, h * (1 + 0.30 * (gr - 0.5)), on); for (let j = 0; j < 3; j += 1) pos[k * 3 + j] = quieta[k * 3 + j] + normales[k * 3 + j] * e; const orilla = 0.92 * (1 - suave((d + 0.012 * (gr - 0.5)) / 0.040)); const fade = (1 - cima) * (0.55 * (1 - suave((y + 0.10) / 0.30)) + 0.25 * (1 - suave(d / 0.05))); const s = 0.75 + 0.45 * gr; col.set(['r', 'g', 'b'].map((q) => mez(mez(c[q] * s, piel[q] * 0.42, fade), piel[q], orilla)), k * 3); /* el borde se pierde en la piel */ }
  const geo = new THREE.BufferGeometry(); geo.setIndex(soloPelo(indice, conPelo)); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals(); const mat = mate('#ffffff', { roughness: 0.85, vertexColors: true, sheen: 0.22, sheenRoughness: 0.5, sheenColor: new THREE.Color('#8a5a40') }); g.add(malla(geo, mat));
  // rizos: mechones en espiral abierta, tumbados en direcciones distintas; el borde de la frente queda irregular
  const P = []; const C = []; const I = []; const SEG = 16; const LAD = 6; let nb = 0; const TOT = rapado ? 0 : 5200;
  for (let i = 0; i < TOT; i += 1) {
    const yy = 1 - (1.35 * (i + 0.5)) / TOT; const a = i * 2.399963; const r = Math.sqrt(Math.max(0, 1 - yy * yy)); const d = V3(Math.cos(a) * r, yy, Math.sin(a) * r); const R = cab.radio(d.x, d.y, d.z); const o = CENTRO.clone().addScaledVector(d, R); const [dd, h, cima] = alto(o.x, o.y, o.z); if (dd < -0.004 + 0.026 * azar(i + 31) || cima < 0.06 + 0.30 * azar(i)) continue;
    const n = V3(o.x, (o.y - 0.08) * 0.95, o.z + 0.04).normalize(); const w0 = azar(i + 9) * 6.283; const T = V3(Math.cos(w0), 0.2, Math.sin(w0)); T.addScaledVector(n, -T.dot(n)).normalize(); const B = n.clone().cross(T); // eje de la espiral: casi tumbado sobre la cabeza
    const tam = mez(0.60, 1, cima) * mez(0.55, 1, suave(dd / 0.045)) * (0.70 + 0.65 * azar(i + 3)); const mano = azar(i + 5) > 0.5 ? 1 : -1; const vueltas = 0.80 + 0.90 * azar(i + 7); const pie = 0.25 + 0.5 * azar(i + 13); const Q1 = n.clone().multiplyScalar(pie).add(B.clone().multiplyScalar(1 - pie)).normalize(); const ra = 0.020 * tam; const avance = 0.045 * tam;
    const cr = new THREE.CatmullRomCurve3(Array.from({ length: 9 }, (_, k) => { const u = k / 8; const an = mano * (u * vueltas * 6.283 - 1.2); return o.clone().addScaledVector(n, h * (0.45 + 0.5 * azar(i + 17)) + tam * 0.010 + ra * 0.5 * u).addScaledVector(T, (u - 0.4) * avance + Math.cos(an) * ra * 0.8).addScaledVector(Q1, Math.sin(an) * ra); }));
    const tono = 0.70 + 0.7 * azar(i + 11); const M = n.clone();
    for (let k = 0; k <= SEG; k += 1) { const u = k / SEG; const p = cr.getPoint(u); const t = cr.getTangent(u); M.addScaledVector(t, -M.dot(t)).normalize(); const Q = t.clone().cross(M); const rr = 0.0072 * tam * Math.max(0.10, Math.sin(Math.PI * (0.10 + 0.88 * u)) ** 0.6); for (let j = 0; j < LAD; j += 1) { const w = (j / LAD) * 6.283; const x = Math.cos(w) * rr; const y = Math.sin(w) * rr; P.push(p.x + M.x * x + Q.x * y, p.y + M.y * x + Q.y * y, p.z + M.z * x + Q.z * y); const br = tono * (0.60 + 0.7 * u); C.push(c.r * br, c.g * br, c.b * br); if (k < SEG) { const A = nb + k * LAD + j; const D = nb + k * LAD + ((j + 1) % LAD); I.push(A, D, A + LAD, D, D + LAD, A + LAD); } } }
    nb += (SEG + 1) * LAD;
  }
  const rz = new THREE.BufferGeometry(); rz.setIndex(I); rz.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); rz.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); rz.computeVertexNormals(); g.add(malla(rz, mat)); return g;
}

/** Melena con raya. largo: hasta dónde cae (local). También sirve a la amiga con otro color y corte. */
export function peloElla(cab, color, { largo = -0.86, onda = 1, raya = 0.055 } = {}) {
  const g = new THREE.Group(); const c = new THREE.Color(color); const NU = 170; const NV = 80; const cresta = (x) => { const f = x - Math.floor(x); return 1 - Math.abs(2 * f - 1) ** 2.2; };
  const mat = mate('#ffffff', { roughness: 0.50, vertexColors: true, side: THREE.DoubleSide, sheen: 0.4, sheenRoughness: 0.35, sheenColor: new THREE.Color('#8a4a30') });
  mat.side = THREE.FrontSide; const matDentro = mate('#c8aca2', { roughness: 1, specularIntensity: 0, vertexColors: true, side: THREE.BackSide }); // por dentro la melena no brilla: las luces de contra dibujaban rayas
  /* las puntas se mecen: giro (rad) y empuje (local) llegan con retraso desde accion.js; la raíz no se mueve */
  const uGiro = { value: 0 }; const uMece = { value: new THREE.Vector3() }; for (const m of [mat, matDentro]) { m.onBeforeCompile = (q) => { q.uniforms.uGiro = uGiro; q.uniforms.uMece = uMece; q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nuniform float uGiro; uniform vec3 uMece;').replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat kM = pow(smoothstep(0.05, 0.95, -position.y), 1.3); transformed += kM * (uMece + uGiro * vec3(position.z, 0.0, -position.x));'); }; m.customProgramCacheKey = () => 'melena'; }
  g.mecer = (giro = 0, [x, y, z] = [0, 0, 0]) => { uGiro.value = giro; uMece.value.set(x, y, z); return g; };
  const sobre = (x, y, z, e) => { const d = V3(x, y, z).normalize(); return CENTRO.clone().addScaledVector(d, cab.radio(d.x, d.y, d.z) + e); };
  for (const s of [-1, 1]) {
    const P = new Float32Array((NU + 1) * (NV + 1) * 3); const K = new Float32Array(P.length); const I = [];
    for (let i = 0; i <= NU; i += 1) {
      const u = i / NU; const G = (a, b) => (mez(a, b, u) * Math.PI) / 180; const e0 = G(37, 152); const rx = raya * (1 - 0.6 * u); const a1 = G(34, 180); const a2 = G(63, 180); const a3 = G(74, 180); const a4 = G(66, 180); const a5 = G(56, 180); const borde = suave(u / 0.07); const el1 = 0.66;
      /* cada mechón termina en punta y a su propia altura */ const NM = 17; const mec = Math.floor(Math.min(u, 0.9999) * NM); const lad = Math.abs(2 * (u * NM - mec) - 1); const az = (n) => azar(n + (s > 0 ? 40 : 0)); const otro = u * NM - mec > 0.5 ? az(mec + 1) : az(mec - 1); /* a los lados acaba sobre el hombro; delante y detrás cae más, por fuera de la ropa */ const del = 1 - suave((u - 0.14) / 0.16); const baja = Math.max(del, suave((u - 0.72) / 0.14)); const fin = mez(Math.max(-0.64, largo), largo, baja) - 0.10 * mez(az(mec), (az(mec) + otro) / 2, lad ** 2) + 0.115 * lad ** 1.5;
      const pts = [sobre(rx * 1.6, Math.sin(e0), Math.cos(e0), mez(0.012, 0.022, borde)), sobre(s * mez(0.24, 0.30, u) + rx, Math.sin(mez(0.70, 1.1, u)), Math.cos(a1) * mez(1.05, 0.62, suave(u * 2)), mez(0.014, 0.054, borde)), sobre(s * Math.sin(a1) * Math.cos(el1) + rx * 0.3, Math.sin(el1), Math.cos(a1) * Math.cos(el1), mez(0.020, 0.050, borde)), sobre(s * Math.sin(a2), 0.06, Math.cos(a2), mez(0.022, 0.054, borde)), V3(s * 0.372 * Math.sin(a3), -0.22, -0.045 + 0.355 * Math.cos(a3)), V3(s * 0.375 * Math.sin(a4), -0.54, -0.055 + 0.335 * Math.cos(a4) + 0.035 * del), V3(s * 0.335 * Math.sin(a5), fin, -0.045 + 0.290 * Math.cos(a5) + 0.095 * del)];
      const cv = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
      for (let j = 0; j <= NV; j += 1) {
        const v = j / NV; const p = cv.getPoint(v); const cae = suave((v - 0.45) / 0.4); const des = 0.35 * Math.sin(v * 5 + u * 4); const gr = cresta(u * 11 + des * 0.35); const me = cresta(u * 31 + des); const fi = cresta(u * 83 + des * 2); const f = V3(p.x, 0, p.z + 0.05).normalize(); const am = suave(v / 0.12); const rel = am * (0.030 * (gr - 0.6) * (0.35 + 0.65 * cae) + 0.011 * (me - 0.5) + 0.0035 * (fi - 0.5)) + onda * 0.020 * cae * Math.sin(v * 13 + Math.floor(u * 11) * 0.9 + u * 3); p.addScaledVector(f, rel - 0.05 * (1 - borde) * (0.4 + 0.6 * cae)); if (v < 0.4) p.y += 0.006 * am * (me - 0.5);
        const q = (i * (NV + 1) + j) * 3; P.set([p.x, p.y, p.z], q); const t = 0.50 + 0.30 * gr + 0.28 * me + 0.22 * fi + 0.25 * cae * v; K.set([c.r * t * (1 + 0.25 * cae), c.g * t * (1 + 0.12 * cae), c.b * t], q);
        if (i < NU && j < NV) { const A = i * (NV + 1) + j; if (s > 0) I.push(A, A + 1, A + NV + 1, A + 1, A + NV + 2, A + NV + 1); else I.push(A, A + NV + 1, A + 1, A + 1, A + NV + 1, A + NV + 2); }
      }
    }
    const geo = new THREE.BufferGeometry(); geo.setIndex(I); geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('color', new THREE.BufferAttribute(K, 3)); geo.computeVertexNormals(); g.add(malla(geo, mat), malla(geo, matDentro));
  }
  // casquete por debajo, para que nunca asome el cuero cabelludo
  const { quieta, normales, indice } = cab; const N = quieta.length / 3; const pos = new Float32Array(N * 3); const oc = new Float32Array(N * 3); const conPelo = new Uint8Array(N); for (let k = 0; k < N; k += 1) { const [x, y, z] = [quieta[k * 3], quieta[k * 3 + 1], quieta[k * 3 + 2]]; const l = tramos(z, [[0.24, 0.300], [0.12, 0.22], [0.05, 0.0], [-0.05, -0.12], [-0.25, -0.24], [-0.4, -0.25]]); const e = mez(-0.02, 0.014, suave((y - l) / 0.03 + 0.5)); conPelo[k] = (y - l) / 0.03 + 0.5 > 0 ? 1 : 0; for (let j = 0; j < 3; j += 1) pos[k * 3 + j] = quieta[k * 3 + j] + normales[k * 3 + j] * e; oc.set([c.r * 0.55, c.g * 0.55, c.b * 0.55], k * 3); } const ca = new THREE.BufferGeometry(); ca.setIndex(soloPelo(indice, conPelo)); ca.setAttribute('position', new THREE.BufferAttribute(pos, 3)); ca.setAttribute('color', new THREE.BufferAttribute(oc, 3)); ca.computeVertexNormals(); g.add(malla(ca, mat)); return g;
}

/** Melena salvaje en un solo volumen redondo y liso: mechas anchas, puntas metidas hacia dentro. */
export function peloCompacto(cab, color) {
  const NA = 180; const NV = 64; const P = []; const I = [];
  for (let i = 0; i <= NA; i += 1) {
    const a = -Math.PI + (i / NA) * Math.PI * 2; const frente = 1 - suave((Math.abs(a) - 0.70) / 0.55); const onda = 0.5 + 0.5 * Math.cos(a * 9);
    const sobre = (e, g) => { const d = V3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)); return CENTRO.clone().addScaledVector(d, cab.radio(d.x, d.y, d.z) + g); };
    const lado = (r, y) => V3(Math.sin(a) * r, y, Math.cos(a) * r - 0.05);
    const largo = new THREE.CatmullRomCurve3([sobre(1.5708, 0.075), sobre(1.0, 0.095), sobre(0.45, 0.100), lado(0.425, 0.02), lado(0.455, -0.16), lado(0.415, -0.30), lado(0.31, -0.33), lado(0.24, -0.25)], false, 'centripetal');
    const fin = 0.54 + 0.12 * onda; const corto = new THREE.CatmullRomCurve3([sobre(1.5708, 0.075), sobre(1.15, 0.090), sobre(0.85, 0.080), sobre(fin + 0.07, 0.050), sobre(fin, -0.012)], false, 'centripetal');
    for (let j = 0; j <= NV; j += 1) { const v = j / NV; const p = corto.getPoint(v).lerp(largo.getPoint(v), 1 - frente); const k = Math.sin(Math.PI * Math.min(1, v * 1.02)) ** 0.5; const bulto = 1 + k * (0.13 * (onda - 0.5) * (0.4 + 0.6 * v) + 0.075 * Math.sin(v * 15 + a * 3) * Math.cos(a * 6)); P.push(p.x * bulto, p.y, (p.z + 0.02) * bulto - 0.02); if (i < NA && j < NV) { const A = i * (NV + 1) + j; I.push(A, A + 1, A + NV + 1, A + 1, A + NV + 2, A + NV + 1); } }
  }
  const g = new THREE.BufferGeometry(); g.setIndex(I); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return malla(g, mate(color, { roughness: 0.55, side: THREE.DoubleSide, sheen: 0.35, sheenColor: new THREE.Color('#9a5a36') }));
}

/** Barba cerrada con bigote: una capa corta sobre la mandíbula que deja libres los labios. */
export function barbaCerrada(cab, color, larga = false, liso = false) {
  const { quieta, normales, indice } = cab; const N = quieta.length / 3; const pos = new Float32Array(N * 3); const col = new Float32Array(N * 3); const c = new THREE.Color(color); const con = new Uint8Array(N);
  for (let k = 0; k < N; k += 1) { const [x, y, z] = [quieta[k * 3], quieta[k * 3 + 1], quieta[k * 3 + 2]]; const ax = Math.abs(x); const borde = -0.205 + 0.95 * Math.max(0, ax - 0.13); const d = Math.min(borde - y, (z + 0.02) * 0.8, Math.hypot(ax * 0.62, y + 0.252) - (larga ? 0.058 : 0.046)); const bigote = Math.min(0.024 - Math.abs(y + 0.204), 0.112 - ax, z - 0.2); const on = suave((Math.max(d, bigote) + 0.004) / (liso ? 0.040 : 0.022)); con[k] = on > 0 ? 1 : 0; const gr = 0.5 + 0.5 * Math.sin(x * 120 + 3 * Math.sin(y * 50)) * Math.sin(y * 95 + 3 * Math.sin(x * 43)); const menton = Math.exp(-((ax / 0.15) ** 2) - (((y + 0.37) / 0.10) ** 2)); const e = mez(-0.012, liso ? 0.022 + 0.060 * menton : (larga ? 0.040 + 0.016 * gr : 0.016 + 0.007 * gr), on); for (let j = 0; j < 3; j += 1) pos[k * 3 + j] = quieta[k * 3 + j] + normales[k * 3 + j] * e; col.set([c.r, c.g, c.b].map((q) => q * (liso ? 1 : 0.75 + 0.5 * gr)), k * 3); }
  const geo = new THREE.BufferGeometry(); geo.setIndex(soloPelo(indice, con)); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals(); return malla(geo, mate('#ffffff', { roughness: 0.9, vertexColors: true }));
}

/* ---------- cavernícola: greñas y barba de mechones mate, con borde irregular ---------- */
export const mechones = (rutas, grosor, color, semilla) => {
  const P = []; const C = []; const I = []; const SEG = 12; const LAD = 5; let nb = 0; const c = new THREE.Color(color);
  rutas.forEach((pts, i) => {
    const cr = new THREE.CatmullRomCurve3(pts, false, 'centripetal'); const tono = 0.6 + 1.0 * azar(i + semilla); const M = V3(0.3, 0.2, 1).normalize();
    for (let k = 0; k <= SEG; k += 1) { const u = k / SEG; const p = cr.getPoint(u); const t = cr.getTangent(u); M.addScaledVector(t, -M.dot(t)).normalize(); const Q = t.clone().cross(M); const r = grosor * (0.6 + 0.8 * azar(i + 41)) * Math.max(0.06, (1 - u ** 2.2)) * (0.55 + 0.45 * suave(u / 0.15));
      for (let j = 0; j < LAD; j += 1) { const w = (j / LAD) * 6.283; const x = Math.cos(w) * r; const y = Math.sin(w) * r; P.push(p.x + M.x * x + Q.x * y, p.y + M.y * x + Q.y * y, p.z + M.z * x + Q.z * y); C.push(c.r * tono, c.g * tono, c.b * tono); if (k < SEG) { const A = nb + k * LAD + j; const D = nb + k * LAD + ((j + 1) % LAD); I.push(A, D, A + LAD, D, D + LAD, A + LAD); } } }
    nb += (SEG + 1) * LAD;
  });
  const g = new THREE.BufferGeometry(); g.setIndex(I); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.computeVertexNormals(); return g;
};
export const matePelo = () => mate('#ffffff', { roughness: 0.96, specularIntensity: 0.12, vertexColors: true, side: THREE.DoubleSide });

export function peloGrenas(cab, color) {
  const G = new THREE.Group(); const sobre = (a, e, g) => { const d = V3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)); return CENTRO.clone().addScaledVector(d, cab.radio(d.x, d.y, d.z) + g); };
  const rutas = []; const TOT = 1500;
  for (let i = 0; i < TOT; i += 1) {
    const yy = 1 - (1.05 * (i + 0.5)) / TOT; let a = ((i * 2.399963) % 6.283) - 3.14159; const e = Math.asin(lim(yy, -1, 1)); const frente = Math.abs(a) < 0.95;
    if (frente && e < 0.92 + 0.14 * azar(i + 2) - 0.10 * Math.min(1, Math.abs(a))) continue; if (!frente && Math.abs(a) < 1.45 && e < 0.30) continue;
    const alza = 0.018 + 0.040 * azar(i + 5); const ond = (azar(i + 8) - 0.5) * 0.35; const lado = a >= 0 ? 1 : -1;
    if (frente) { const fin = 0.90 + 0.14 * azar(i + 4) - 0.10 * Math.min(1, Math.abs(a)); /* la frente queda despejada */ rutas.push([sobre(a, Math.min(1.5, e + 0.10), 0.004), sobre(a + lado * 0.22 + ond * 0.4, (e + fin) / 2 + 0.04, alza), sobre(a + lado * (0.55 + 0.3 * azar(i)), fin - 0.04, 0.012 + 0.02 * azar(i + 9))]); continue; }
    const r = 0.37 + 0.09 * azar(i + 12); const y = -0.20 - 0.26 * azar(i + 15) ** 1.3; const b = a + ond;
    const pts = [sobre(a, Math.min(1.5, e + 0.14), 0.004), sobre(a + ond * 0.3, e - 0.12, alza)];
    if (e > 0.2) pts.push(sobre(b, 0.06, alza * 1.1)); pts.push(V3(Math.sin(b) * r, (y + Math.min(0, pts[1].y)) / 2, Math.cos(b) * r * 0.9 - 0.07), V3(Math.sin(b + ond) * r * (0.9 + 0.3 * azar(i + 19)), y, Math.cos(b + ond) * r * 0.85 - 0.08)); rutas.push(pts);
  }
  G.add(malla(mechones(rutas, 0.0095, color, 3), matePelo()));
  const nac = []; for (let i = 0; i < 520; i += 1) { const x = mez(-0.235, 0.235, (i + azar(i + 70)) / 520); const l = x >= 0 ? 1 : -1; const y = 0.318 - 1.25 * x * x - 0.040 * azar(i + 71) ** 2; const x1 = x + l * (0.055 + 0.060 * azar(i + 73)); const h = 0.030 + 0.050 * azar(i + 72); const xm = (x + x1) / 2; const ym = y + h * 0.75; nac.push([V3(x, y, cab.zCara(x, y) - 0.002), V3(xm, ym, cab.zCara(xm, ym) + 0.024), V3(x1, y + h, cab.zCara(x1, y + h) + 0.018)]); } // raya al medio: cada pelo nace en la piel y se peina hacia su lado
  G.add(malla(mechones(nac, 0.0042, color, 41), matePelo()));
  const { quieta, normales, indice } = cab; const N = quieta.length / 3; const pos = new Float32Array(N * 3); const col = new Float32Array(N * 3); const con = new Uint8Array(N); const c = new THREE.Color(color);
  for (let k = 0; k < N; k += 1) { const [x, y, z] = [quieta[k * 3], quieta[k * 3 + 1], quieta[k * 3 + 2]]; const l = tramos(z, [[0.27, 0.338], [0.18, 0.25], [0.10, 0.08], [0.02, -0.03], [-0.05, -0.12], [-0.25, -0.22], [-0.4, -0.23]]) + 0.012 * Math.sin(x * 70) * Math.sin(x * 23 + 1); const d = (y - l) / 0.03 + 0.5; const e = mez(-0.02, 0.012, suave(d)); con[k] = d > 0 ? 1 : 0; for (let j = 0; j < 3; j += 1) pos[k * 3 + j] = quieta[k * 3 + j] + normales[k * 3 + j] * e; col.set([c.r * 0.8, c.g * 0.8, c.b * 0.8], k * 3); }
  const g = new THREE.BufferGeometry(); g.setIndex(soloPelo(indice, con)); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); G.add(malla(g, matePelo())); return G;
}

/** Barba corta de mandíbula que baja con el gesto. `.seguir()` tras cada gesto. */
export function barbaGrenas(cab, color) {
  const G = new THREE.Group(); const { quieta, normales } = cab; const c = new THREE.Color(color);
  /* barba corta: nace de la mandíbula y el mentón; la boca queda sobre piel limpia, sin hueco ni bigote */
  const N = quieta.length / 3; const pos = new Float32Array(N * 3); const col = new Float32Array(N * 3); const con = new Uint8Array(N); const rutas = [];
  for (let k = 0; k < N; k += 1) {
    const x = quieta[k * 3]; const y = quieta[k * 3 + 1]; const z = quieta[k * 3 + 2]; const ax = Math.abs(x);
    const borde = -0.328 + 1.9 * Math.max(0, ax - 0.095) + 0.006 * Math.sin(x * 90) * Math.sin(x * 37 + 1); const d = Math.min(borde - y, (z + 0.01) * 0.8);
    const on = suave((d + 0.006) / 0.040); con[k] = on > 0 ? 1 : 0; const gr = 0.5 + 0.5 * Math.sin(x * 120 + 3 * Math.sin(y * 50)) * Math.sin(y * 95 + 3 * Math.sin(x * 43));
    const e = mez(-0.008, 0.012 + 0.008 * gr, on); for (let j = 0; j < 3; j += 1) pos[k * 3 + j] = quieta[k * 3 + j] + normales[k * 3 + j] * e; col.set([c.r, c.g, c.b].map((q) => q * (0.75 + 0.5 * gr)), k * 3);
    if (k === 0 || d < -0.004 || azar(k + 900) > 0.15) continue;
    const o = V3(x, y, z); const n = V3(normales[k * 3], normales[k * 3 + 1], normales[k * 3 + 2]); const caida = V3((azar(k) - 0.5) * 0.6, -1, (azar(k + 3) - 0.5) * 0.4); const largo = (d < 0.02 ? 0.014 : 0.026) * (0.6 + 0.8 * azar(k + 7));
    rutas.push([o.clone().addScaledVector(n, 0.004), o.clone().addScaledVector(n, 0.019).addScaledVector(caida, largo * 0.45), o.clone().addScaledVector(n, 0.018).addScaledVector(caida, largo)]);
  }
  const g = new THREE.BufferGeometry(); g.setIndex(soloPelo(cab.indice, con)); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); G.add(malla(g, matePelo()));
  G.add(malla(mechones(rutas, 0.0050, color, 17), matePelo()));
  const partes = G.children.map((m) => ({ m, q: m.geometry.attributes.position.array.slice() }));
  for (const { m } of partes) { m.frustumCulled = false; m.material.onBeforeCompile = (s) => { s.uniforms.uBoca = cab.uBoca; s.uniforms.uLadeo = cab.uLadeo; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLoc;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLoc = position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vLoc; uniform vec4 uBoca; uniform float uLadeo;').replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
    if (vLoc.z > 0.12) { float s = vLoc.x / (uBoca.x + 0.012); float a = abs(s); if (a < 1.0) { float m = -0.250 + uBoca.w * 0.040 * (pow(a, 1.7) - 0.22) + uLadeo * 0.024 * sign(s) * pow(a, 0.4); float h = sqrt(1.0 - pow(a, 2.3)); float d = vLoc.y - m; if (d < uBoca.y * uBoca.z * h + 0.006 + 0.027 * h && d > -uBoca.y * (1.0 - uBoca.z) * h - 0.003 - 0.024 * h) discard; } }`); }; m.material.customProgramCacheKey = () => 'barba_boca'; }
  G.seguir = () => { for (const { m, q } of partes) { const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i += 1) { const x = q[i * 3]; const y = q[i * 3 + 1]; const z = q[i * 3 + 2]; const [dy, dz] = cab.mover(x, y, z); p.setXYZ(i, x, y + dy, z + dz); } p.needsUpdate = true; m.geometry.computeVertexNormals(); m.geometry.computeBoundingSphere(); } };
  G.seguir(); return G;
}
