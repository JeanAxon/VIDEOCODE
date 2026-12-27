// Macro: cañada de concreto roto que lleva a la varilla corrugada, comida por el óxido, y el concreto que la tapaba.
import * as THREE from 'three';
import { V3, lim, mez, suave, gauss, mate, malla, grano } from './malla.js';
import { azar, ruido, fbm, concreto, geoCanto, geoTrozo, crearPolvo } from './obra.js';

const C = (h) => new THREE.Color(h);
/**
 * Varilla vertical. comida(y) de 0 a 1: cuánto se la comió el óxido a esa altura.
 * Lleva dos estados en la misma malla: oxidada y sana. `.oxido(radio, foco)`: el óxido solo vive a menos de `radio` del punto `foco`.
 */
export function crearVarilla({ r = 0.23, largo = 6, comida = (y) => gauss(y, 0.66), nU = 620, nV = 120 } = {}) {
  const base = new THREE.CylinderGeometry(1, 1, largo, nV, nU, true).rotateY(Math.PI); const p0 = base.attributes.position; const tonos = ['#1c0e09', '#45200f', '#713517', '#965329', '#b98454'].map(C);
  const hacer = (sana) => {
    const geo = base.clone(); const p = geo.attributes.position; const col = new Float32Array(p.count * 3); const acero = C(sana ? '#8d9296' : '#6d6f70'); const c = new THREE.Color(); const R = r / 0.23;
    for (let i = 0; i < p.count; i += 1) {
      const x = p0.getX(i); const y = p0.getY(i); const z = p0.getZ(i); const a = Math.atan2(x, z);
      // costillas en media luna, inclinadas y alternas a cada lado, más las dos venas a lo largo
      const lado = Math.cos(a) >= 0 ? 0 : 0.5; const media = Math.abs(Math.cos(a)) ** 0.7; const f = ((y / (0.235 * R) + Math.sin(a) * 0.42 + lado) % 1 + 1) % 1; const costilla = suave((0.21 - Math.abs(f - 0.5)) / 0.10) * media; const vena = gauss(Math.cos(a), 0.13);
      const n2 = fbm(x * 0.23 * 26 + 4, (y / R) * 22, z * 0.23 * 26, 3);
      if (sana) { const k = 1 + 0.17 * Math.max(costilla, vena); p.setXYZ(i, x * r * k, y, z * r * k); const s = acero.clone().multiplyScalar(0.72 + 0.42 * costilla + 0.16 * (n2 - 0.5)); col.set([s.r, s.g, s.b], i * 3); continue; }
      const d = lim(comida(y)); const q = V3(x * 0.23, y / R, z * 0.23); const n1 = fbm(q.x * 7, q.y * 4.2, q.z * 7, 4); const capa = suave((fbm(q.x * 11 + 9, q.y * 7, q.z * 11, 3) - 0.50) / 0.035); const o = lim(d * 1.5 + (n1 - 0.62) * 1.3);
      const hoyo = d * suave((n1 - 0.44) / 0.24); let k = 1 + 0.17 * Math.max(costilla, vena) * (1 - 0.80 * lim(d * 1.1)); k -= 0.30 * d * d + 0.26 * hoyo; const n3 = fbm(q.x * 62, q.y * 58, q.z * 62, 2); const capa2 = suave((fbm(q.x * 19 + 3, q.y * 13, q.z * 19, 3) - 0.53) / 0.03); k += o * (0.075 * capa + 0.055 * capa2 + 0.06 * (n2 - 0.5) + 0.05 * (n3 - 0.5)); p.setXYZ(i, x * r * k, y, z * r * k);
      const m = lim(0.10 + 0.40 * n2 + 0.62 * (n3 - 0.25) + 0.20 * capa + 0.18 * capa2 - 0.50 * hoyo + 0.12 * costilla) * 3.999; const j = Math.floor(m); c.copy(tonos[j]).lerp(tonos[Math.min(4, j + 1)], m - j); const s = acero.clone().multiplyScalar(0.7 + 0.5 * costilla + 0.25 * (n2 - 0.5)); s.lerp(c, Math.max(0.22 * suave((n2 - 0.4) / 0.2), suave(o * 1.6))); col.set([s.r, s.g, s.b], i * 3);
    }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals(); return geo;
  };
  const geo = hacer(false); const lim2 = hacer(true); for (const [n, k] of [['aPos2', 'position'], ['aNor2', 'normal'], ['aCol2', 'color']]) geo.setAttribute(n, new THREE.BufferAttribute(lim2.attributes[k].array, 3));
  const U = { uRadio: { value: 99 }, uFoco: { value: V3() }, uBorde: { value: r * 0.9 } }; const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, metalness: 0.12, bumpMap: grano('pared', 9, 34), bumpScale: 1.2 });
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uRadio; uniform float uBorde; uniform vec3 uFoco; attribute vec3 aPos2; attribute vec3 aNor2; attribute vec3 aCol2;')
      .replace('#include <color_vertex>', '#include <color_vertex>\nfloat dO = length(position - uFoco) + uBorde * (0.9 * sin(position.x / uBorde * 2.6 + position.y / uBorde * 1.7) * sin(position.y / uBorde * 3.1 - position.z / uBorde) );\nfloat kO = 1.0 - smoothstep(uRadio - uBorde, uRadio + uBorde * 0.3, dO);\nvColor.rgb = mix(aCol2, color.rgb, kO);')
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = normalize(mix(aNor2, normal, kO));\n#ifdef USE_TANGENT\nvec3 objectTangent = vec3(tangent.xyz);\n#endif')
      .replace('#include <begin_vertex>', 'vec3 transformed = mix(aPos2, position, kO);');
  };
  mat.customProgramCacheKey = () => 'varilla_dos_estados'; const g = new THREE.Group(); g.add(malla(geo, mat)); g.oxido = (radio = 99, foco = [0, 0, 0]) => { U.uRadio.value = radio <= 0 ? -9 : radio; U.uFoco.value.set(...foco); return g; }; return g;
}

/** La varilla de la columna tras los años: oxidada de punta a punta. Es la misma malla fuera y dentro, así entrar en la grieta no cambia nada. */
let vieja = null;
export function crearVarillaVieja() { vieja ||= crearVarilla({ largo: 15.6, nU: 1300, nV: 110, comida: (y) => 0.52 + 0.36 * gauss(y, 1.3) }); const g = new THREE.Group(); const m = vieja.children[0]; g.add(malla(m.geometry, m.material)); g.oxido = vieja.oxido; return g; }

const orilla = (y, s) => 0.50 + 0.26 * (fbm(y * 1.1 + s * 7, s * 3, 1, 3) - 0.5) * 2 + 0.10 * (ruido(y * 5, s) - 0.5);
/** bocaSala(y): línea de la grieta de la sala en metros del macro. bordeTapa(y): [izq, der] de la grieta de la columna de fuera, también en metros del macro. */
export function crearMacro({ bocaSala = () => 0, bordeTapa = () => [-0.1, 0.1] } = {}) {
  const g = new THREE.Group();
  /* bloque con la zanja reventada */
  const geo = new THREE.PlaneGeometry(7, 12, 420, 720); const p = geo.attributes.position; const col = new Float32Array(p.count * 3); const uv = geo.attributes.uv; const base = C('#c2bcb0'); const roto = C('#857c70'); const mancha = C('#8a3d14'); const c = new THREE.Color();
  for (let i = 0; i < p.count; i += 1) {
    const x = p.getX(i); const y = p.getY(i); const s = x < 0 ? -1 : 1; const w = orilla(y, s); const dentro = suave((w - Math.abs(x)) / 0.13); const n = fbm(x * 3, y * 3, 4, 5); const fino = fbm(x * 14, y * 14, 1, 3);
    // grietas que salen de la zanja hacia los lados
    const rama = Math.abs(fbm(x * 0.9 + 3, y * 1.25, 7, 3) - 0.5) / 0.010; const gr = Math.exp(-rama * rama) * (1 - dentro) * suave((2.1 - Math.abs(x)) / 1.1);
    const z = -dentro * (0.62 + 0.34 * (n - 0.5)) + 0.05 * (fino - 0.5) * (0.35 + dentro) - 0.10 * gr; p.setXYZ(i, x + (dentro > 0 && dentro < 1 ? 0.06 * (fino - 0.5) : 0), y, z);
    c.copy(base).lerp(roto, dentro * 0.9).multiplyScalar(0.80 + 0.42 * n); c.lerp(mancha, lim(gauss(Math.abs(x), 0.46) * 0.72 * (0.45 + n) * gauss(y, 1.7) + 0.25 * gauss(Math.abs(x) - 0.62, 0.16) * suave((fbm(x * 9, y * 0.8, 3, 3) - 0.48) / 0.12))); c.multiplyScalar(1 - 0.88 * gr); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; uv.setXY(i, x * 0.5, y * 0.5);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals(); g.add(malla(geo, concreto('#ffffff', { vertexColors: true, bumpScale: 1.6 })));
  /* grava asomando en la zanja: canto rodado hundido a medias */
  const n = 620; const gra = new THREE.InstancedMesh(geoCanto(8), mate('#ffffff', { roughness: 0.8 }), n); gra.castShadow = gra.receiveShadow = true; const o = new THREE.Object3D(); const tg = ['#8b8174', '#6b655d', '#9c8f7b', '#756555', '#7f7a73'];
  for (let i = 0; i < n; i += 1) { const y = (azar(i) - 0.5) * 9.8; const s = i % 2 ? 1 : -1; const w = orilla(y, s); const u = azar(i + 40); const x = s * mez(0.33, Math.max(0.36, w - 0.02), u); const r = mez(0.022, 0.085, azar(i + 80) ** 1.8); o.position.set(x, y, -(0.60 + 0.3 * (fbm(x * 3, y * 3, 4, 5) - 0.5)) * suave((w - Math.abs(x)) / 0.13) - r * 0.30); o.rotation.set(i, i * 2, i * 3); o.scale.setScalar(r); o.updateMatrix(); gra.setMatrixAt(i, o.matrix); gra.setColorAt(i, C(tg[i % 5]).lerp(mancha, 0.45 * gauss(x, 0.35) * azar(i + 9))); }
  g.add(gra);
  /* la varilla principal y el estribo que la abraza por detrás */
  const v = crearVarilla({ largo: 11, nU: 1000 }); v.position.z = -0.14; g.add(v); g.varilla = v; const vv = crearVarillaVieja(); vv.position.z = -0.14; vv.visible = false; g.add(vv);
  for (const y of [4.1, 1.32, -1.5, -4.3]) { const e = crearVarilla({ r: 0.085, largo: 2.6, nU: 300, nV: 48, comida: (q) => 0.55 * gauss(q, 0.5) }); e.rotation.z = Math.PI / 2 + 0.03; e.position.set(0, y, -0.44); g.add(e); (g.estribos ||= []).push(e); }
  /* tapas: el recubrimiento que revienta. k = 0 en su sitio, 1 ya volaron */
  const piel = bordeTapa.piel || { color: '#c9c3b7', roto: '#8f857a', rep: 0.31, corre: [0, 0], frente: 0.236 }; const filas = 5; const mt = [concreto(piel.color, { rep: [piel.rep, piel.rep] }), concreto(piel.roto, { rep: [0.5, 0.5] })]; mt[0].map.offset.set(...piel.corre); g.tapas = []; const junta = (j, x) => mez(-2.9, 2.9, j / filas) + (j % filas ? 0.34 * (azar(j * 5) - 0.5) + 0.22 * (ruido(x * 2.2 + 9, j * 3) - 0.5) + 0.05 * (ruido(x * 11, j * 7) - 0.5) : 0);
  for (let j = 0; j < filas; j += 1) for (let i = 0; i < 2; i += 1) {
    const s = i ? 1 : -1; const dentro = (y) => bordeTapa(y)[i]; const fuera = (y) => s * (0.90 + 0.10 * (ruido(y * 2.4, s * 4) - 0.5)); const pts = []; const N = 44; const hy = (k, x) => junta(k, x); const yi0 = hy(j, dentro(hy(j, 0))); const yi1 = hy(j + 1, dentro(hy(j + 1, 0)));
    for (let m = 0; m <= N; m += 1) { const y = mez(yi0, yi1, m / N); pts.push([dentro(y), y]); } for (let m = 1; m < N; m += 1) { const x = mez(dentro(yi1), fuera(yi1), m / N); pts.push([x, hy(j + 1, x)]); }
    const yf1 = hy(j + 1, fuera(yi1)); const yf0 = hy(j, fuera(yi0)); for (let m = 0; m <= 5; m += 1) { const y = mez(yf1, yf0, m / 5); pts.push([fuera(y), y]); } for (let m = N - 1; m > 0; m -= 1) { const x = mez(dentro(yi0), fuera(yi0), m / N); pts.push([x, hy(j, x)]); }
    if (s < 0) pts.reverse(); const cx = s * 0.45; const cy = (yi0 + yi1) / 2; const m = malla(new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x - cx, y - cy))), { depth: piel.frente - 0.032, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.012, bevelOffset: -0.004, bevelSegments: 2 }), mt); { const u = m.geometry.attributes.uv; for (let q = 0; q < u.count; q += 1) u.setXY(q, u.getX(q) + cx, u.getY(q) + cy); } g.add(m);
    g.tapas.push((k, tiembla = 0, abre = 0) => { const a = azar(j * 2 + i + 60); m.visible = k < 1 && (k > 0 || tiembla > 0 || abre !== 0); m.position.set(cx + s * k * (0.95 + 1.1 * a) + s * abre + s * 0.075 * tiembla * (0.6 + a) + tiembla * 0.012 * Math.sin(tiembla * 90 + j), cy + (cy * 0.6 + a - 0.7) * k * 1.4, 0.02 + k * (2.2 + 2.0 * a) + 0.10 * tiembla * a); m.rotation.set(k * (a - 0.5) * 5, s * k * 2.4 + s * tiembla * 0.10, k * (a - 0.4) * 4); });
  }
  // mientras no empuja nada, el recubrimiento es una sola piel sin juntas, igual a la cara de la columna vista de lejos
  g.pieles = [0, 1].map((i) => { const s = i ? 1 : -1; const pts = []; for (let m = 0; m <= 200; m += 1) { const y = mez(-2.9, 2.9, m / 200); pts.push([bordeTapa(y)[i], y]); } pts.push([s * 1.25, 2.9], [s * 1.25, -2.9]); if (s < 0) pts.reverse(); const m = malla(new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))), { depth: piel.frente - 0.02, bevelEnabled: false }), mt, 0, 0, 0.02); g.add(m); return m; });
  /* trozos que saltan hacia la cámara cuando revienta */
  const nT = 64; const tro = new THREE.InstancedMesh(geoTrozo(4, 0.7), concreto('#c9c3b7', { rep: [0.6, 0.6] }), nT); tro.castShadow = tro.receiveShadow = true; tro.frustumCulled = false; g.add(tro);
  const volar = (seg) => { tro.visible = seg > 0; if (!tro.visible) return; const e = 1.35 * (1 - Math.exp(-seg * 2.1)); for (let i = 0; i < nT; i += 1) { const a = azar(i) * 6.283; const r = 0.25 + 0.55 * azar(i + 7); const y = (azar(i + 3) - 0.5) * 3.6; o.position.set(Math.cos(a) * r * (0.6 + 1.7 * e), y * (1 + 0.5 * e) + 0.5 * e * Math.sin(a) - 0.5 * seg * seg, 0.15 + (0.5 + 2.6 * azar(i + 11)) * e); o.rotation.set(e * 5 * (azar(i + 1) - 0.5), i + e * 3, e * 5 * (azar(i + 2) - 0.5)); o.scale.setScalar(mez(0.035, 0.20, azar(i + 5) ** 2.2)); o.updateMatrix(); tro.setMatrixAt(i, o.matrix); } tro.instanceMatrix.needsUpdate = true; };
  /* costra de óxido que se suelta de la varilla, con su lluvia de migajas */
  const nC = 26; const cos = new THREE.InstancedMesh(geoTrozo(7, 0.34), mate('#ffffff', { roughness: 0.92, bumpMap: grano('pared', 2, 2), bumpScale: 1.5 }), nC); cos.castShadow = cos.receiveShadow = true; cos.frustumCulled = false; for (let i = 0; i < nC; i += 1) cos.setColorAt(i, C(['#8a4520', '#5a2812', '#a35c2c', '#6e3417'][i % 4])); g.add(cos);
  const soltar = (seg) => { cos.visible = seg !== null; if (!cos.visible) return; for (let i = 0; i < nC; i += 1) { const gr = i === 0; const t0 = gr ? 0 : i < 9 ? -0.75 + 0.09 * i : 0.02 + 0.35 * azar(i); const k = Math.max(0, seg - t0); const cede = gr ? suave((seg + 0.5) / 0.5) : 0; const x = gr ? 0.05 : (azar(i + 2) - 0.5) * 0.30; const y = gr ? 0.20 : 0.05 + (azar(i + 4) - 0.5) * 0.5; const r = gr ? 0.105 : mez(0.010, 0.034, azar(i + 6) ** 2);
    o.position.set(x + k * (gr ? 0.16 : (azar(i + 8) - 0.5) * 0.7), y - 0.03 * cede - 2.6 * k * k, -0.14 + 0.168 + 0.045 * cede + k * (gr ? 0.42 : 0.2 + 0.5 * azar(i + 1))); o.rotation.set(Math.PI / 2 + 0.30 * cede + k * (gr ? 3.4 : 9 * azar(i)), k * 2.2 * (azar(i + 3) - 0.3), 0.4 + i + 0.05 * Math.sin(seg * 60) * cede * (k > 0 ? 0 : 1)); o.scale.setScalar(!gr && k <= 0 ? 0 : r); o.updateMatrix(); cos.setMatrixAt(i, o.matrix); } cos.instanceMatrix.needsUpdate = true; };
  /* cañada: dos paredes rotas por las que entra la cámara */
  g.canada = new THREE.Group(); g.add(g.canada);
  for (const s of [-1, 1]) { const w = new THREE.PlaneGeometry(9, 11, 300, 360); const q = w.attributes.position; const cc = new Float32Array(q.count * 3); for (let i = 0; i < q.count; i += 1) { const z = q.getX(i) + 5.9; const y = q.getY(i); const m = fbm(z * 0.9 + s * 11, y * 0.9, s, 5); const esc = fbm(z * 3.3, y * 3.3 + s * 4, 2, 3); const abre = 1.15 * suave((3.3 - z) / 1.9); const curva = 0.16 * Math.sin(z * 0.75 + 0.6) * suave((z - 3) / 2); const bz = suave((z - 5.5) / 4); const boca = bocaSala(y) * bz + s * 1.5 * suave((z - 10.0) / 0.45) ** 2; q.setXYZ(i, boca + curva * (1 - bz) + s * (0.50 + abre + 0.55 * (m - 0.45) + 0.26 * (esc - 0.5) + 0.05 * (fbm(z * 11, y * 11, s, 2) - 0.5)), y, z); const lum = (0.55 + 0.75 * m) * (0.8 + 0.4 * esc); c.copy(C('#a59a8b')).multiplyScalar(lum).lerp(mancha, 0.30 * suave((4 - z) / 3)); cc[i * 3] = c.r; cc[i * 3 + 1] = c.g; cc[i * 3 + 2] = c.b; w.attributes.uv.setXY(i, z * 0.5, y * 0.5); } w.setAttribute('color', new THREE.BufferAttribute(cc, 3)); w.computeVertexNormals(); const m = malla(w, concreto('#ffffff', { vertexColors: true, side: THREE.DoubleSide })); m.castShadow = false; g.canada.add(m); }
  const piedras = new THREE.InstancedMesh(geoCanto(6), mate('#ffffff', { roughness: 0.85 }), 90); for (let i = 0; i < 90; i += 1) { const s = i % 2 ? 1 : -1; const z = mez(3.0, 9.5, azar(i)); const y = (azar(i + 30) - 0.5) * 7.0; const m = fbm(z * 0.9 + s * 11, y * 0.9, s, 5); const esc = fbm(z * 3.3, y * 3.3 + s * 4, 2, 3); const r = mez(0.03, 0.09, azar(i + 60) ** 2); const bz = suave((z - 5.5) / 4); o.position.set(bocaSala(y) * bz + 0.16 * Math.sin(z * 0.75 + 0.6) * suave((z - 3) / 2) * (1 - bz) + s * (0.50 + 1.15 * suave((3.3 - z) / 1.9) + 0.55 * (m - 0.45) + 0.26 * (esc - 0.5) - r * 0.1), y, z); o.rotation.set(i, i, 0); o.scale.setScalar(r); o.updateMatrix(); piedras.setMatrixAt(i, o.matrix); piedras.setColorAt(i, C(tg[i % 5])); } piedras.receiveShadow = true; g.canada.add(piedras);
  /* luces */
  const L = new THREE.SpotLight('#ffe6cc', 60, 14, 0.8, 0.7); L.position.set(-2.2, 2.1, 3.0); L.target.position.set(0, -0.1, -0.2); L.castShadow = true; L.shadow.mapSize.set(2048, 2048); L.shadow.bias = -0.0008; L.shadow.normalBias = 0.01; L.shadow.radius = 4; const F = new THREE.PointLight('#a9c6ee', 5, 8); F.position.set(1.9, -0.6, 1.8); const T = new THREE.PointLight('#ffe0bd', 1.1, 7); g.add(L, L.target, F, T); g.luces = { L, F, T };
  g.polvo = crearPolvo(26, '#d9c3a4', (i) => ({ t0: 0, p: [(azar(i) - 0.5) * 1.6, (azar(i + 9) - 0.5) * 2.4, 0.7 + azar(i + 3)], v: [(azar(i + 5) - 0.5) * 2.4, (azar(i + 6) - 0.3) * 1.6, 1.2 * azar(i + 8)], r: 0.5 + azar(i + 2) * 0.7, dura: 0.7 + azar(i + 1) * 0.5, op: 0.24 })); g.add(g.polvo);
  /* se puede meter a escala dentro de la sala o de la columna sin que cambie su luz */
  const verde = new THREE.PointLight('#7fe0c4', 0, 6); verde.position.set(0, 0.4, 10.6); g.add(verde); L.shadow.camera.near = 0.3; let S = 1;
  g.colocar = (pos, s) => { S = s; g.position.set(...pos); g.scale.setScalar(s); L.distance = 14 * s; F.distance = 8 * s; T.distance = 7 * s; verde.distance = 6 * s; L.shadow.camera.near = 0.3 * s; L.shadow.normalBias = 0.01 * s; g.updateMatrixWorld(true); return g; };
  g.enMundo = (p) => [g.position.x + S * p[0], g.position.y + S * p[1], g.position.z + S * p[2]];
  const dia = C('#ffe6cc'); const noche = C('#5f7fd0'); const tarde = C('#ffb088');
  g.poner = ({ intensidad = 1, tapas = 1, tiembla = 0, abre = 0, infla = 0, conCanada = true, polvo = -1, camara = null, oxido = 99, deSala = 0, noches = 0, calor = 0, costra = null, vieja: conVieja = false, piel: conPiel = true }) => { v.visible = !conVieja; vv.visible = conVieja; vv.scale.copy(V3(1 + 0.30 * infla, 1, 1 + 0.30 * infla)); if (conVieja) vv.oxido(oxido); soltar(costra); g.tapas.forEach((f) => f(tapas, tiembla, abre)); g.pieles.forEach((m) => { m.visible = conPiel && tapas === 0 && tiembla === 0 && abre === 0; }); volar(polvo); v.scale.set(1 + 0.30 * infla, 1, 1 + 0.30 * infla); v.oxido(oxido); g.estribos.forEach((e) => e.oxido(oxido)); g.canada.visible = conCanada; const q = S * S; L.color.copy(dia).lerp(tarde, calor).lerp(noche, noches); T.color.copy(dia).lerp(tarde, calor); L.intensity = 60 * q * intensidad * (1 - 0.6 * noches) * (1 + 0.55 * calor); F.intensity = 5 * q * intensidad; T.intensity = 1.1 * q * intensidad * (1 + 9 * calor); verde.intensity = 10 * q * deSala; if (camara) T.position.copy(g.worldToLocal(camara.position.clone())).add(V3(0.05, 0.3, 0.35)); g.polvo.poner(polvo); };
  return g;
}
