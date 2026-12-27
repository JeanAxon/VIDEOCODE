// Lugar F: la boca por dentro, con dientes del tamaño de una casa. Unidades propias; el diente malo está en el origen.
// Estados del diente: hoyo 0..1, podrido 0..1 (negro → limpio), mancha 0..1. Tapón, fibras y vecino van aparte.
import * as THREE from 'three';
import { crearMaterialToon as toon } from '@motor/materiales.js';
import { V3, lim, suave, mez, azar, gauss, bola, tubo, malla, crearTubo, lienzo, crearMano } from '@libreria/piezas3d/index.js';
import { conIndice } from '@libreria/piezas3d/agarres.js';
import { plano, sinTinta } from './tinta.js';

export const PASO = 1.92; export const HOYO = { x: 0, z: 0.26, r: 0.40, hondo: 0.95 };
const A = 0.93; const B = 0.86; const NS = 112; const N1 = 66; const N2 = 22; const N3 = 20; const RM = 0.53;
const C = (h) => new THREE.Color(h); const ESMALTE = C('#fbf3dc'); const SOMBRA = C('#ecdcb4'); const PODRE = C('#1f110d'); const CAFE = C('#7d4a22'); const DENTINA = C('#e0b878'); const FONDO = C('#8f5a2c'); const CLARO = C('#c08a4e'); const PARED = C('#6b3b1e'); const MEDIO = C('#3f2114');
/** Borde del hoyo: irregular y sin lóbulos grandes (con tres parecía un corazón). */
const contorno = (f, s = 0) => 1 + 0.050 * Math.sin(2 * f + 0.9 + s) + 0.045 * Math.sin(4 * f + 2 + s) + 0.045 * Math.sin(7 * f + 0.5 + s * 1.7) + 0.028 * Math.sin(11 * f + 2 + s);
const metrica = (x, z) => ((Math.abs(x) / A) ** 4 + (Math.abs(z) / B) ** 4) ** 0.25;

export function crearDiente({ semilla = 0 } = {}) {
  const anillos = N1 + N2 + N3 + 1; const pos = new Float32Array(anillos * NS * 3); const col = new Float32Array(anillos * NS * 3); const I = [];
  for (let i = 0; i < anillos - 1; i += 1) for (let j = 0; j < NS; j += 1) { const a = i * NS + j; const b = i * NS + ((j + 1) % NS); I.push(a, a + NS, b, b, a + NS, b + NS); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setIndex(I);
  const cuerpo = malla(geo, toon('#ffffff', null, { vertexColors: true })); cuerpo.frustumCulled = false; const g = new THREE.Group(); g.add(cuerpo);
  const cima = (x, z) => { const m = Math.min(1, metrica(x, z)); let y = (1 - m ** 6) ** (1 / 6); const w = 1 - m ** 5; for (const sx of [-1, 1]) for (const sz of [-1, 1]) y += w * 0.17 * gauss(Math.hypot(x - sx * 0.46, z - sz * 0.44), 0.30); y -= w * 0.10 * gauss(x + 0.03 * Math.sin(z * 7 + semilla), 0.07) + w * 0.08 * gauss(z + 0.05, 0.07); return y; };
  /* alrededor del hoyo la corona se aplana: si el borde sube y baja por las cúspides, se dibuja un corazón */
  const sup = (x, z, hoyo) => mez(cima(x, z), 0.965, 0.85 * hoyo * (1 - suave((Math.hypot(x - HOYO.x, z - HOYO.z) - 0.40) / 0.26))); g.superficie = sup;
  let clave = ''; const c = new THREE.Color();
  g.poner = ({ hoyo = 0, podrido = 1, mancha = 0 } = {}) => {
    const k = [hoyo, podrido, mancha].map((v) => v.toFixed(3)).join(); if (k === clave) return g; clave = k;
    for (let j = 0; j < NS; j += 1) {
      const f = (j / NS) * Math.PI * 2; const dx = Math.sin(f); const dz = Math.cos(f); let lo = 0; let hi = 2; for (let q = 0; q < 26; q += 1) { const m = (lo + hi) / 2; if (metrica(HOYO.x + dx * m, HOYO.z + dz * m) < 1) lo = m; else hi = m; } const R = lo;
      const borde = HOYO.r * (0.35 + 0.65 * hoyo) * contorno(f, semilla); const tinte = 0.50 * mancha * (1 + 0.16 * Math.sin(2 * f + 1) + 0.09 * Math.sin(5 * f));
      for (let i = 0; i < anillos; i += 1) {
        let r; let x; let y; let z; const o = (i * NS + j) * 3;
        if (i <= N1) { const q = i / N1; const dm = RM / borde; r = borde * (q < 0.15 ? mez(0, 0.70, q / 0.15) : q < 0.60 ? mez(0.70, 1.06, (q - 0.15) / 0.45) : mez(1.06, dm, (q - 0.60) / 0.40)); /* los anillos siguen el borde del hoyo: sin picos de color en la pared */ } else if (i <= N1 + N2) r = mez(RM, R * 0.988, suave((i - N1) / N2) * 0.4 + 0.6 * ((i - N1) / N2)); else r = R;
        x = HOYO.x + dx * r; z = HOYO.z + dz * r;
        if (i <= N1 + N2) { y = sup(x, z, hoyo); } else { const v = (i - N1 - N2) / N3; const y0 = sup(HOYO.x + dx * R * 0.988, HOYO.z + dz * R * 0.988, hoyo); y = mez(y0, -1.3, v); const e = 1 + 0.045 * Math.sin(Math.PI * Math.min(1, v * 2.2)) - 0.17 * v * v; x *= e; z *= e; }
        const d = r / Math.max(0.01, borde); const dentro = hoyo > 0.001 && i <= N1 ? 1 - suave((d - 0.80) / 0.24) : 0; y -= dentro * HOYO.hondo * hoyo * (0.82 + 0.18 * (1 - d * d));
        c.copy(ESMALTE).lerp(SOMBRA, suave((0.2 - y) / 1.2) * 0.8);
        if (i <= N1 + N2) { /* manchas en dos tonos de borde neto, como el resto del dibujo */
          const e = (q, a) => 1 - suave((q - a) / 0.035); const ond = 0.05 * Math.sin(5 * f + 1) + 0.035 * Math.sin(9 * f + 2); const hp = hoyo * podrido; const cara = 1 - 0.62 * suave((Math.cos(f) - 0.35) / 0.5); /* hacia el frente la corona cae: sin recortarlo, el halo chorrea */
          if (tinte > 0.01) { const q = r / (tinte * (1 - 0.32 * suave((Math.cos(f) - 0.35) / 0.5))); c.lerp(CLARO, 0.9 * e(q, 0.95 + ond)); c.lerp(CAFE, 0.95 * e(q, 0.66 - ond)); c.lerp(PODRE, 0.8 * e(q, 0.34 + ond)); }
          c.lerp(CLARO, hp * e(d, 1 + (0.24 + ond * 1.6) * cara)); c.lerp(CAFE, hp * e(d, 1 + (0.10 - ond) * cara));
          if (dentro > 0.12) { const limpio = DENTINA.clone().lerp(FONDO, 0.95 * suave(dentro * 1.05)); const malo = PARED.clone().lerp(MEDIO, suave((dentro - 0.26) / 0.05)).lerp(PODRE, suave((dentro - 0.55) / 0.05)); c.copy(limpio.lerp(malo, podrido)); }
        }
        pos[o] = x; pos[o + 1] = y; pos[o + 2] = z; col[o] = c.r; col[o + 1] = c.g; col[o + 2] = c.b;
      }
    }
    geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = true; geo.computeVertexNormals(); return g;
  }; g.poner();
  /* brillo: dos pinceladas blancas sobre la cara de delante */
  const br = plano('#ffffff'); const frente = (x, y) => { let lo = 0; let hi = 1.2; for (let q = 0; q < 20; q += 1) { const m = (lo + hi) / 2; if (metrica(x, m) < 1) lo = m; else hi = m; } return V3(x, y, lo * 1.045 + 0.004); };
  g.add(sinTinta(tubo([frente(-0.60, 0.42), frente(-0.62, 0.22), frente(-0.60, 0.02)], [0.030, 0.045, 0.026], br, 14, 10)), sinTinta(tubo([frente(-0.58, -0.10), frente(-0.57, -0.16)], [0.028, 0.024], br, 6, 10)));
  g.lados = A; return g;
}

function encia(alto = -0.32) { // cordillera rosa con festones entre diente y diente
  const NX = 220; const NA = 40; const P = []; const I = []; for (let i = 0; i <= NX; i += 1) { const x = mez(-9.6, 9.6, i / NX); const top = alto - 0.17 * Math.cos((2 * Math.PI * x) / PASO); for (let j = 0; j <= NA; j += 1) { const u = 2 * (j / NA) - 1; const a = (Math.PI / 2) * (1 + Math.sign(u) * (1 - (1 - Math.abs(u)) ** 3)); const co = Math.cos(a); const z = 1.22 * Math.sign(co) * Math.abs(co) ** 0.62; const y = -4.6 + (top + 4.6) * Math.sin(a) ** 0.22; P.push(x, y, z); } }
  for (let i = 0; i < NX; i += 1) for (let j = 0; j < NA; j += 1) { const a = i * (NA + 1) + j; const b = a + NA + 1; I.push(a, b, a + 1, b, b + 1, a + 1); } /* cara hacia fuera: si no, la tinta ve las raíces a través */
  const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setIndex(I); q.computeVertexNormals(); const m = malla(q, toon('#ec8590', null, { side: THREE.DoubleSide })); return m;
}
/** Hacha de sílex: gota ancha y gruesa con lascas de tres tonos pardos. Punta hacia −Y en el origen. largo en unidades del que la usa. */
export function piedraAfilada(largo = 1) {
  const Y = [0, 0.10, 0.30, 0.56, 0.80, 0.97]; const W = [0.006, 0.085, 0.19, 0.265, 0.235, 0.11]; const N = 7; const v = (i, j) => { const k = ((j % N) + N) % N; const a = ((k + 0.5 * (i % 2)) / N) * Math.PI * 2; const e = 1 + 0.30 * (azar(i * 13 + k * 5) - 0.5); return V3(Math.cos(a) * W[i] * e, Y[i] + (i ? 0.05 * (azar(i * 7 + k) - 0.5) : 0), Math.sin(a) * W[i] * e * 0.62); };
  const P = []; const K = []; const tonos = ['#8a7560', '#a48d72', '#6f5c4b', '#94806a'].map(C); let n = 0; const cara = (...t) => { const q = tonos[Math.floor(azar(n * 3 + 1) * 4)]; n += 1; for (const x of t) { P.push(x.x, x.y, x.z); K.push(q.r, q.g, q.b); } };
  for (let i = 0; i < Y.length - 1; i += 1) for (let j = 0; j < N; j += 1) { const d = i % 2; cara(v(i, j), v(i + 1, j + d), v(i, j + 1)); if (d) cara(v(i, j), v(i + 1, j), v(i + 1, j + 1)); else cara(v(i, j + 1), v(i + 1, j), v(i + 1, j + 1)); }
  for (let j = 0; j < N; j += 1) cara(v(5, j), V3(0.02, 1.02, 0), v(5, j + 1));
  const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); q.computeVertexNormals(); const g = new THREE.Group(); g.add(malla(q, toon('#ffffff', null, { side: THREE.DoubleSide, vertexColors: true }))); g.scale.setScalar(largo); return g;
}
/** Piedra de mano: canto grueso que llena el puño y acaba en punta tallada. Punta en el origen, cuerpo hacia +Y, tamaño real (0,24). */
export function piedraMano() {
  const Y = [0, 0.045, 0.105, 0.170, 0.222]; const W = [0.0035, 0.0225, 0.034, 0.039, 0.029]; const N = 6; const v = (i, j) => { const k = ((j % N) + N) % N; const a = ((k + 0.5 * (i % 2)) / N) * Math.PI * 2; const e = 1 + 0.22 * (azar(i * 17 + k * 5 + 3) - 0.5); return V3(Math.cos(a) * W[i] * e, Y[i] + (i ? 0.014 * (azar(i * 7 + k) - 0.5) : 0), Math.sin(a) * W[i] * e * 0.92); };
  const P = []; const K = []; const tonos = ['#9a9184', '#aaa193', '#857c70', '#a0978a'].map(C); let n = 0; const cara = (...t) => { const q = tonos[Math.floor(azar(n * 3 + 1) * 4)]; n += 1; for (const x of t) { P.push(x.x, x.y, x.z); K.push(q.r, q.g, q.b); } };
  for (let i = 0; i < Y.length - 1; i += 1) for (let j = 0; j < N; j += 1) { const d = i % 2; cara(v(i, j), v(i + 1, j + d), v(i, j + 1)); if (d) cara(v(i, j), v(i + 1, j), v(i + 1, j + 1)); else cara(v(i, j + 1), v(i + 1, j), v(i + 1, j + 1)); }
  for (let j = 0; j < N; j += 1) cara(v(4, j), V3(0.004, 0.240, 0), v(4, j + 1));
  const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); q.computeVertexNormals(); const g = new THREE.Group(); g.add(malla(q, toon('#ffffff', null, { side: THREE.DoubleSide, vertexColors: true }))); return g;
}
const bulto = (sem, color, det = 4, rug = 0.16) => { const q = new THREE.SphereGeometry(1, 40, 30); const p = q.attributes.position; for (let i = 0; i < p.count; i += 1) { const v = V3(p.getX(i), p.getY(i), p.getZ(i)); const f = 1 + rug * Math.sin(v.x * det + sem) * Math.cos(v.y * det * 1.2 + sem * 2) + rug * 0.6 * Math.sin(v.z * det * 1.5 + v.x * 2 + sem); p.setXYZ(i, v.x * f, v.y * f, v.z * f); } q.computeVertexNormals(); return malla(q, toon(color)); };

export function crearBoca({ piel = '#d98f63' } = {}) {
  const g = new THREE.Group();
  g.add(sinTinta(malla(new THREE.SphereGeometry(26, 32, 32), plano('#ffffff', { side: THREE.BackSide, map: lienzo(8, 256, (q) => { const f = q.createLinearGradient(0, 0, 0, 256); f.addColorStop(0.30, '#b5454f'); f.addColorStop(0.52, '#6d1c2b'); f.addColorStop(0.75, '#4a0f1d'); q.fillStyle = f; q.fillRect(0, 0, 8, 256); }) }))));
  const lengua = bola(1, toon('#d85f6c'), 0, -1.6, -5.2, 5.6, 1.9, 3.4); g.add(lengua, encia());
  const dientes = {}; [-3, -2, -1, 0, 1, 2, 3].forEach((i) => { const d = crearDiente({ semilla: i * 2.1 }); d.position.x = i * PASO; g.add(d); dientes[i] = d; }); const malo = dientes[0]; const vecino = dientes[1];
  const arriba = new THREE.Group(); g.add(arriba); const inv = new THREE.Group(); inv.rotation.x = Math.PI; arriba.add(inv); inv.add(encia()); [-3, -2, -1, 0, 1, 2, 3].forEach((i) => { const d = crearDiente({ semilla: 9 + i }); d.position.x = i * PASO + 0.4; inv.add(d); });
  const enMalo = new THREE.Group(); malo.add(enMalo); enMalo.position.set(HOYO.x, 0.98, HOYO.z);
  /* tapón de brea: sigue el borde del hoyo y lo desborda un poco. punto(u, f, k): u 0 centro … 1 orilla; k 0 bola, 1 tapón */
  const tapon = new THREE.Group(); const NU = 30; const NF = 96; const radioTapon = (f) => HOYO.r * contorno(f) * 1.05 * (1 + 0.035 * Math.sin(6 * f + 1));
  const altura = (x, z) => { const u = Math.min(1, Math.hypot(x, z) / radioTapon(Math.atan2(x, z))); return malo.superficie(HOYO.x + x, HOYO.z + z, 1) - 0.98 + 0.105 * Math.max(0, 1 - u ** 3) ** 0.6 - 0.05 * suave((u - 0.93) / 0.07) + 0.022 * Math.sin(x * 11 + 1) * Math.cos(z * 10) * (1 - u); };
  const punto = (u, f, k) => { const r = radioTapon(f) * u; const x = Math.sin(f) * r; const z = Math.cos(f) * r; const th = u * 3.05; const b = 0.33 * (1 + 0.06 * Math.sin(3 * f + th * 2)); return V3(b * Math.sin(th) * Math.sin(f), 0.22 + b * Math.cos(th), b * Math.sin(th) * Math.cos(f)).lerp(V3(x, altura(x, z), z), k); };
  const gt = new THREE.BufferGeometry(); const pt = new Float32Array((NU + 1) * NF * 3); const ct = new Float32Array(pt.length); { const I = []; const c = new THREE.Color(); for (let i = 0; i <= NU; i += 1) for (let j = 0; j < NF; j += 1) { const u = i / NU; const f = (j / NF) * 6.2832; c.copy(C('#1d1d22')); if (u > 0.40 && u < 0.80 && Math.cos(f + 1.0) > 0.45 + 0.8 * Math.abs(u - 0.6)) c.copy(C('#434853')); if (u > 0.86) c.copy(C('#0d0d10')); ct.set([c.r, c.g, c.b], (i * NF + j) * 3); if (i < NU) { const a = i * NF + j; const b = i * NF + ((j + 1) % NF); I.push(a, a + NF, b, b, a + NF, b + NF); } } gt.setAttribute('position', new THREE.BufferAttribute(pt, 3)); gt.setAttribute('color', new THREE.BufferAttribute(ct, 3)); gt.setIndex(I); }
  const masa = malla(gt, toon('#ffffff', null, { vertexColors: true, side: THREE.DoubleSide })); masa.frustumCulled = false; const brillo = [0, 1].map(() => sinTinta(crearTubo(plano('#c9d0dc'), { seg: 14, lados: 8 }))); tapon.add(masa, ...brillo); enMalo.add(tapon); let kTapon = -1;
  /* fibras: hebras delgadas; de pie al clavarlas y amasadas dentro de la brea al apretar */
  const fibras = [[[-0.50, 0.16], [0.40, -0.16], '#93b044'], [[-0.22, -0.30], [0.26, 0.44], '#6f9c3c'], [[0.50, 0.10], [-0.24, 0.40], '#b3bd5c']].map(([a, b, color], i) => { const f = new THREE.Group(); const mf = toon(color); f.userData = { a, b, pie: [[-0.16, 0.05], [0.05, -0.08], [0.17, 0.08]][i], lado: [-0.22, 0.05, 0.24][i] }; f.add(...[0, 1].map(() => crearTubo(mf, { seg: 30, lados: 8 }))); enMalo.add(f); return f; });
  const trozos = Array.from({ length: 11 }, (_, i) => { const m = new THREE.Group(); const dentro = bulto(i * 2.3 + 1, '#e3a878', 3.4, 0.16); dentro.scale.set(0.80, 0.74, 0.80); dentro.position.set(0.20, 0.12, 0.42); m.add(bulto(i * 1.7, i % 3 ? '#a4501f' : '#8d3e18', 3.2, 0.20), dentro); g.add(m); return m; });
  const virutas = Array.from({ length: 12 }, (_, i) => { const m = i === 0 ? bulto(5, '#3a2015', 4, 0.26) : tubo([[-0.10, 0, 0], [0, 0.07, 0.02], [0.10, 0.0, 0.03], [0.07, -0.07, 0]], [0.012, 0.034, 0.034, 0.010], toon(i % 2 ? '#4a2817' : '#6b3d1f'), 12, 8); g.add(m); return m; });
  const piedra = piedraAfilada(3.6); piedra.scale.set(2.3, 3.8, 2.3); g.add(piedra);
  const aire = [0, 1, 2].map((i) => { const m = sinTinta(crearTubo(plano('#ffffff', { transparent: true, opacity: 0.92 }), { seg: 24, lados: 8 })); const s = i - 1; m.userData.curva = new THREE.CatmullRomCurve3([[s * 0.5 - 2.0, 3.1 - i * 0.25, 1.4], [s * 0.4 - 0.8, 2.35 + i * 0.12, 1.1], [s * 0.35 + 0.35, 1.95, 0.7], [s * 0.16 + 0.1, 1.45, 0.3], [s * 0.10, 0.75, HOYO.z]].map((v) => V3(...v))); g.add(m); return m; });
  const hueso = new THREE.Group(); const mh = toon('#f1e3c4'); hueso.add(tubo([[0, 0.35, 0], [0, 1.6, 0], [0, 3.6, 0]], [0.34, 0.27, 0.36], mh, 30, 26), bola(0.40, mh, 0.25, 0.22, 0, 1, 0.92, 1), bola(0.40, mh, -0.25, 0.18, 0, 1, 0.92, 1)); const carne = bulto(3, '#a4501f', 2, 0.06); carne.scale.set(1.35, 2.0, 1.25); carne.position.y = 5.0; hueso.add(carne); g.add(hueso);
  const mp = toon(piel); const dedo = crearMano(mp, { lado: 1, escala: 38 }); dedo.traverse((o) => { if (o.isMesh && o.material !== mp) o.material = toon('#efb49a', null, { side: THREE.DoubleSide }); }); dedo.poner('uno'); g.add(dedo); const DD = V3(-0.86, -0.62, 0.06).normalize(); const DP = V3(-0.45, -0.60, -0.66).normalize(); /* entra de lado: de frente tapaba el diente */ dedo.orientar(DD, DP); dedo.antebrazo(V3(0, 0, -1));
  /* sombras: a esta escala el mapa de sombras raya las superficies; solo reciben los dientes de abajo y solo la arrojan las cosas que los tocan */
  g.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = false; }); Object.values(dientes).forEach((d) => { d.children[0].receiveShadow = true; });
  [piedra, hueso, dedo, tapon, ...fibras, ...trozos, ...virutas].forEach((o) => o.traverse((q) => { if (q.isMesh && !q.userData.sinContorno) q.castShadow = true; }));
  const extras = [piedra, hueso, dedo];
  const boca = { g, malo, vecino, arriba, tapon, masa, fibras, trozos, virutas, piedra, aire, hueso, dedo, lengua, enMalo };
  /** Deja la escena en reposo; cada beat enciende lo suyo después. */
  boca.reposo = () => { for (const m of [...extras, ...trozos, ...virutas, ...aire, ...fibras, tapon]) m.visible = false; arriba.position.set(0, 4.4, 0); malo.rotation.set(0, 0, 0); malo.position.set(0, 0, 0); vecino.rotation.set(0, 0, 0); vecino.poner({}); };
  /** k 0..1: aplastado del tapón (0 bola recién puesta, 1 tapón a ras). */
  boca.ponerTapon = (k = 1, alto = 0) => { tapon.visible = true; tapon.position.y = alto; if (k === kTapon) return; kTapon = k; for (let i = 0; i <= NU; i += 1) for (let j = 0; j < NF; j += 1) { const q = punto(i / NU, (j / NF) * 6.2832, k); pt.set([q.x, q.y, q.z], (i * NF + j) * 3); } gt.attributes.position.needsUpdate = true; gt.computeVertexNormals(); brillo.forEach((m, n) => m.poner((n ? [-0.42, -0.34, -0.26] : [-1.75, -1.30, -0.85]).map((f) => punto(0.60, f, k)), n ? [0.012, 0.018, 0.010] : [0.010, 0.026, 0.012])); };
  boca.ponerFibras = (entradas, aplasta = 0) => fibras.forEach((g3, i) => { g3.visible = entradas[i] > 0; if (!g3.visible) return; const { a, b, pie, lado } = g3.userData; const cae = (1 - suave(entradas[i])) * 2.6;
    g3.children.forEach((m, n) => { const s = n ? 0.055 : 0; m.poner([0, 0.2, 0.4, 0.6, 0.8, 1].map((u) => { const v = n ? mez(0.10, 0.86, u) : u; const x = mez(a[0], b[0], v) + s + 0.05 * Math.sin(Math.PI * v) * (i - 1); const z = mez(a[1], b[1], v) + s * 0.8 + 0.05 * Math.sin(Math.PI * v); const echada = V3(x, altura(x, z) + 0.012 + 0.030 * Math.cos(v * 9.4 + i * 1.3 + n), z); const depie = V3(pie[0] + s + lado * u * u * (n ? 1.5 : 1), -0.05 + (n ? 0.72 : 0.90) * u + cae, pie[1] + 0.05 * u); return depie.lerp(echada, aplasta); }), [0.014, 0.030, 0.032, 0.030, 0.024, 0.006]); }); });
  boca.ponerDedo = (punto) => { dedo.visible = true; dedo.position.copy(conIndice(punto, DD, DP, { escala: 38, lado: 1 })); };
  boca.ponerAire = (k) => aire.forEach((m, i) => { const u = k * 1.5 - i * 0.18; m.visible = u > 0 && u < 1.35; const a = lim(u - 0.45); const b = Math.max(a + 0.02, lim(u)); m.poner([0, 0.25, 0.5, 0.75, 1].map((q) => m.userData.curva.getPoint(mez(a, b, q))), [0.003, 0.022, 0.034, 0.040, 0.006]); });
  return boca;
}
