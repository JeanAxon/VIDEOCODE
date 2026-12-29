// Metales, reflejos y chapas para vehículos y máquinas: pocas mallas, normales exactas y nada de archivos externos.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { lim, mez, suave } from './malla.js';

/* ---------- reflejos: un metal solo parece metal si tiene algo que reflejar */
const cielos = {};
const banda = (x, a, b, s) => suave((x - a) / s + 0.5) * (1 - suave((x - b) / s + 0.5));
const CIELO = {
  dia: { cenit: [0.20, 0.38, 0.72], bajo: [0.56, 0.69, 0.88], suelo: [0.08, 0.077, 0.074], lejos: [0.17, 0.16, 0.145], arboles: 0.10, caja: 2.6 },
  estudio: { cenit: [0.10, 0.11, 0.13], bajo: [0.30, 0.32, 0.36], suelo: [0.05, 0.05, 0.055], lejos: [0.16, 0.16, 0.17], arboles: 0, caja: 6.5 },
  atardecer: { cenit: [0.16, 0.20, 0.44], bajo: [1.55, 0.82, 0.42], suelo: [0.09, 0.07, 0.07], lejos: [0.26, 0.17, 0.13], arboles: 0.12, caja: 1.5 },
  noche: { cenit: [0.012, 0.018, 0.045], bajo: [0.07, 0.09, 0.17], suelo: [0.012, 0.012, 0.016], lejos: [0.05, 0.045, 0.05], arboles: 0.10, caja: 0.9 },
};
/** Entorno HDR pintado por código (`dia estudio atardecer noche`). Se pone como `envMap` de cada metal: no depende de la escena. */
export function reflejos(modo = 'dia') {
  if (cielos[modo]) return cielos[modo];
  const c = CIELO[modo]; if (!c) throw new Error(`reflejos: no existe «${modo}». Hay: ${Object.keys(CIELO).join(', ')}`);
  const W = 256; const H = 128; const d = new Uint16Array(W * H * 4);
  for (let j = 0; j < H; j += 1) for (let i = 0; i < W; i += 1) {
    const el = ((j + 0.5) / H - 0.5) * 180; const az = (i / W) * 360;
    const linea = c.arboles ? 3 + 2.4 * Math.sin(az * 0.087) + 1.6 * Math.sin(az * 0.31 + 1) + 1.1 * Math.sin(az * 0.7) : 0;
    const p = [0, 0, 0];
    for (let k = 0; k < 3; k += 1) {
      const aire = mez(c.bajo[k], c.cenit[k], suave(el / 62)); const piso = mez(c.lejos[k], c.suelo[k], lim(-el / 30) ** 0.6);
      p[k] = mez(piso, aire, suave((el - linea) / 6 + 0.5)); if (el > 0 && el < linea) p[k] = mez(p[k], c.arboles * [0.9, 1, 0.85][k], 0.8);
      // dos cajas de luz largas arriba y una ventana lateral: dibujan la línea brillante que recorre la chapa
      const caja = banda(el, 48, 66, 5) * banda(Math.abs(((az + 90) % 180) - 90), 0, 62, 14) + 0.55 * banda(el, 20, 34, 4) * banda(az, 205, 262, 10);
      p[k] += c.caja * caja * (modo === 'atardecer' ? [1, 0.74, 0.5][k] : 1);
      d[(j * W + i) * 4 + k] = THREE.DataUtils.toHalfFloat(p[k]);
    }
    d[(j * W + i) * 4 + 3] = THREE.DataUtils.toHalfFloat(1);
  }
  const t = new THREE.DataTexture(d, W, H, THREE.RGBAFormat, THREE.HalfFloatType, THREE.EquirectangularReflectionMapping);
  t.colorSpace = THREE.LinearSRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
  cielos[modo] = t; return t;
}

/* ---------- materiales */
/** Pintura metalizada: base que se oscurece al ladearse, escama fina que solo aparece de cerca y barniz brillante. */
export function pinturaMetal(color = '#8f1d22', { entorno = 'dia', escama = 0.35, metal = 0.6, ...o } = {}) {
  const m = new THREE.MeshPhysicalMaterial({ color, metalness: metal, roughness: 0.36, clearcoat: 1, clearcoatRoughness: 0.035, envMap: entorno ? reflejos(entorno) : null, envMapIntensity: 1, ...o });
  m.onBeforeCompile = (s) => {
    s.uniforms.uEscama = { value: escama };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vChapa;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvChapa = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vChapa; uniform float uEscama;\nfloat azarChapa(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { float ladeo = 1. - abs(dot(normalize(normal), normalize(vViewPosition)));
          diffuseColor.rgb *= mix(1.22, .5, pow(ladeo, 1.6));
          vec3 g = vChapa * 700.; float cerca = 1. - smoothstep(.35, 1.1, length(fwidth(g)));
          diffuseColor.rgb *= 1. + uEscama * cerca * (azarChapa(floor(g)) - .5) * 2.; }`);
  };
  m.customProgramCacheKey = () => 'pinturaMetal'; return m;
}
const base = (color, metalness, roughness, entorno, o) => new THREE.MeshStandardMaterial({ color, metalness, roughness, envMap: entorno ? reflejos(entorno) : null, envMapIntensity: 1, ...o });
export const cromo = ({ entorno = 'dia', ...o } = {}) => base('#dfe3e6', 1, 0.07, entorno, o);
export const aluminio = ({ entorno = 'dia', ...o } = {}) => base('#c3c8cc', 1, 0.30, entorno, o);
export const acero = ({ entorno = 'dia', ...o } = {}) => base('#7d838a', 0.95, 0.38, entorno, o);
export const titanio = ({ entorno = 'dia', ...o } = {}) => base('#8a7a6c', 1, 0.34, entorno, o);
export const plasticoNegro = ({ entorno = 'dia', ...o } = {}) => base('#121317', 0, 0.42, entorno, { envMapIntensity: 0.6, ...o });
export const caucho = (o = {}) => new THREE.MeshStandardMaterial({ color: '#17181a', roughness: 0.88, ...o });
/** Cristal tintado con reflejo. `opacidad` 1 = oscuro del todo (no hace falta interior). */
export const cristal = ({ entorno = 'dia', tinte = '#0a1014', opacidad = 0.58, ...o } = {}) => new THREE.MeshPhysicalMaterial({ color: tinte, metalness: 0, roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.02, envMap: entorno ? reflejos(entorno) : null, envMapIntensity: 1.3, transparent: opacidad < 1, opacity: opacidad, depthWrite: opacidad >= 1, ...o });
/** Luz que se enciende con `emissiveIntensity`. */
export const foco = (color = '#ffffff', apagado = '#dfe5e8') => new THREE.MeshStandardMaterial({ color: apagado, roughness: 0.18, emissive: color, emissiveIntensity: 0 });

/* ---------- geometría */
/** Curva suave por puntos [x, y] que nunca se pasa de ellos: siluetas de carrocerías y fuselajes. */
export function silueta(puntos) {
  const P = [...puntos].sort((a, b) => a[0] - b[0]); const n = P.length; const h = []; const s = [];
  for (let i = 0; i < n - 1; i += 1) { h.push(P[i + 1][0] - P[i][0]); s.push((P[i + 1][1] - P[i][1]) / h[i]); }
  const m = P.map((_, i) => { if (i === 0) return s[0]; if (i === n - 1) return s[n - 2]; if (s[i - 1] * s[i] <= 0) return 0; const a = 2 * h[i] + h[i - 1]; const b = h[i] + 2 * h[i - 1]; return (a + b) / (a / s[i - 1] + b / s[i]); });
  return (x) => {
    if (x <= P[0][0]) return P[0][1]; if (x >= P[n - 1][0]) return P[n - 1][1];
    let i = 0; while (x > P[i + 1][0]) i += 1; const t = (x - P[i][0]) / h[i]; const t2 = t * t; const t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * P[i][1] + (t3 - 2 * t2 + t) * h[i] * m[i] + (3 * t2 - 2 * t3) * P[i + 1][1] + (t3 - t2) * h[i] * m[i + 1];
  };
}
const resta = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const punto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unidad = (a) => { const l = Math.hypot(...a); return l > 1e-12 ? [a[0] / l, a[1] / l, a[2] / l] : null; };
/** Normal de la superficie fn(u, v) en un punto, medida sobre la fórmula y no sobre los triángulos. */
export function normalDe(fn, u, v, e = 4e-4) {
  for (const s of [0, 0.004, 0.02]) {
    const a = u + (u < 0.5 ? s : -s); const b = v + (v < 0.5 ? s : -s);
    const n = unidad(cruz(resta(fn(Math.min(1, a + e), b), fn(Math.max(0, a - e), b)), resta(fn(a, Math.min(1, b + e)), fn(a, Math.max(0, b - e))))); if (n) return n;
  }
  return [0, 1, 0];
}
/**
 * Chapa: superficie fn(u, v) → [x, y, z] con normales exactas, así basta con pocos triángulos.
 * `centro` es un punto interior (la chapa mira hacia fuera de él); `alza` la separa en su normal; `us`/`vs` dan los cortes a mano.
 */
export function chapa(nu, nv, fn, { centro = [0, 0, 0], alza = 0, us = null, vs = null, uv = null } = {}) {
  const U = us || Array.from({ length: nu + 1 }, (_, i) => i / nu); const V = vs || Array.from({ length: nv + 1 }, (_, i) => i / nv);
  const P = []; const N = []; const T = []; let signo = 0;
  for (const v of V) for (const u of U) { const p = fn(u, v); const n = normalDe(fn, u, v); P.push(p); N.push(n); T.push(...(uv ? uv(u, v, p) : [u, v])); signo += punto(n, unidad(resta(p, typeof centro === 'function' ? centro(p) : centro)) || n); }
  const s = signo < 0 ? -1 : 1; for (let i = 0; i < P.length; i += 1) { N[i] = N[i].map((x) => x * s); P[i] = P[i].map((x, k) => x + N[i][k] * alza); }
  const A = U.length; const I = [];
  const tri = (a, b, c) => { const g = cruz(resta(P[b], P[a]), resta(P[c], P[a])); if (Math.hypot(...g) < 1e-10) return; const n = [0, 1, 2].map((k) => N[a][k] + N[b][k] + N[c][k]); if (punto(g, n) >= 0) I.push(a, b, c); else I.push(a, c, b); };
  for (let j = 0; j < V.length - 1; j += 1) for (let i = 0; i < A - 1; i += 1) { const a = j * A + i; tri(a, a + 1, a + A); tri(a + 1, a + A + 1, a + A); }
  return armarGeo(P, N, T, I);
}
export function armarGeo(P, N, T, I) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P.flat(), 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N.flat(), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setIndex(I); return g; }
/** Cinta plana posada sobre una superficie: juntas de puertas, molduras y filos. `S(a, b)` → { p, n }. */
export function cinta(S, camino, ancho = 0.006, alza = 0.0015) {
  const Q = camino.map((c) => S(...c)); const P = []; const N = []; const T = []; const I = [];
  Q.forEach(({ p, n }, i) => {
    const t = unidad(resta(Q[Math.min(Q.length - 1, i + 1)].p, Q[Math.max(0, i - 1)].p)) || [1, 0, 0]; const l = unidad(cruz(n, t)) || [0, 1, 0];
    for (const s of [-0.5, 0.5]) { P.push(p.map((x, k) => x + l[k] * ancho * s + n[k] * alza)); N.push(n); T.push(i / (Q.length - 1), s + 0.5); }
    if (i) { const a = (i - 1) * 2; I.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  });
  return armarGeo(P, N, T, I);
}
/** Ventanilla o tapa ovalada sobre una superficie. `medio` = [mitad a, mitad b] en las unidades de S; `hueco` > 0 hace un marco. */
export function ojal(S, a, b, medio, { alza = 0.002, hueco = 0, lados = 12, forma = 3.2, recto = 0 } = {}) {
  // `recto` (0..1, tamaño de la esquina): puerta o compuerta, con puntos repartidos por todo el borde para seguir la curva
  const borde = recto ? [[1, 1], [-1, 1], [-1, -1], [1, -1]].flatMap(([x, y], q) => { const p = []; const rb = recto * (medio[0] * medio[1] ? 0.5 : 1); for (let i = 0; i <= 3; i += 1) { const w = (q + i / 3) * Math.PI / 2; p.push([x * (1 - recto) + recto * Math.cos(w), y * (1 - rb) + rb * Math.sin(w)]); } const [nx, ny] = [[-1, 1], [-1, -1], [1, -1], [1, 1]][q]; const a = p[3]; const b = q % 2 ? [nx * (1), ny * (1 - rb)] : [nx * (1 - recto), ny]; for (let i = 1; i < 8; i += 1) p.push([mez(a[0], b[0], i / 8), mez(a[1], b[1], i / 8)]); return p; }) : null; if (borde) lados = borde.length;
  const P = []; const N = []; const T = []; const I = []; const poner = (k, i) => { const w = (i / lados) * Math.PI * 2; const c = Math.cos(w); const s = Math.sin(w); const x = Math.sign(c) * Math.abs(c) ** (2 / forma); const y = Math.sign(s) * Math.abs(s) ** (2 / forma); if (borde) { const q = S(a + medio[0] * borde[i][0] * k, b + medio[1] * borde[i][1] * k); P.push(q.p.map((z, j) => z + q.n[j] * alza)); N.push(q.n); T.push(0.5, 0.5); return; } const { p, n } = S(a + medio[0] * x * k, b + medio[1] * y * k); P.push(p.map((q, j) => q + n[j] * alza)); N.push(n); T.push(0.5 + 0.5 * x * k, 0.5 + 0.5 * y * k); };
  const tri = (x, y, z) => { const g = cruz(resta(P[y], P[x]), resta(P[z], P[x])); if (punto(g, N[x]) >= 0) I.push(x, y, z); else I.push(x, z, y); };
  for (let i = 0; i < lados; i += 1) { poner(hueco || 0, i); poner(1, i); }
  for (let i = 0; i < lados; i += 1) { const q = i * 2; const r = ((i + 1) % lados) * 2; tri(q, q + 1, r + 1); if (hueco) tri(q, r + 1, r); }
  return armarGeo(P, N, T, I);
}
/** Cuerpo de torno con el eje en X (+X = primer punto de `perfil` hacia el último). perfil: [radio, x]. */
export function torno(perfil, lados = 32) { const g = new THREE.LatheGeometry(perfil.map(([r, x]) => new THREE.Vector2(Math.max(1e-4, r), x)), lados); g.rotateZ(-Math.PI / 2); return g; }
/** La misma pieza al otro lado (z → −z), con las caras bien orientadas. */
export function espejoZ(geo) {
  const g = geo.index ? geo.clone() : conIndice(geo.clone()); for (const k of ['position', 'normal']) { const a = g.attributes[k]; for (let i = 0; i < a.count; i += 1) a.setZ(i, -a.getZ(i)); }
  const x = g.index.array; for (let i = 0; i < x.length; i += 3) [x[i], x[i + 1]] = [x[i + 1], x[i]]; return g;
}
const conIndice = (g) => { if (!g.index) g.setIndex(Array.from({ length: g.attributes.position.count }, (_, i) => i)); return g; };
export const mover = (geo, x = 0, y = 0, z = 0) => geo.translate(x, y, z);
/** Barra entre dos puntos. */
export function barra(a, b, r1, r2 = r1, lados = 12) { const A = new THREE.Vector3(...a); const B = new THREE.Vector3(...b); const g = new THREE.CylinderGeometry(r2, r1, A.distanceTo(B), lados); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize())); const m = A.add(B).multiplyScalar(0.5); return g.translate(m.x, m.y, m.z); }
/** Tubo doblado por varios puntos, con radio fijo. */
export const cano = (puntos, r, seg = 24, lados = 10) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(puntos.map((p) => new THREE.Vector3(...p)), false, 'centripetal'), seg, r, lados);

/**
 * Perfil alar por estaciones: { le: [x, y, z] borde de ataque, cuerda, grosor, giro } (giro 0 = ala, π/2 = timón).
 * Sirve para alas, estabilizadores, timones, aletas, soportes y palas.
 */
export function ala(estaciones, { nu = 12, porTramo = 3 } = {}) {
  const n = estaciones.length - 1; const us = Array.from({ length: n * porTramo + 1 }, (_, i) => i / (n * porTramo));
  const est = (u) => { const k = lim(u) * n; const i = Math.min(n - 1, Math.floor(k)); const f = k - i; const a = estaciones[i]; const b = estaciones[i + 1]; return { le: a.le.map((x, q) => mez(x, b.le[q], f)), cuerda: mez(a.cuerda, b.cuerda, f), grosor: mez(a.grosor, b.grosor, f), giro: mez(a.giro || 0, b.giro || 0, f) }; };
  const punto3 = (u, v) => { const e = est(u); const w = v * 2 - 1; const c = (1 - Math.cos(w * Math.PI)) / 2; const y = Math.sign(w) * 5 * e.grosor * e.cuerda * (0.2969 * Math.sqrt(c) - 0.126 * c - 0.3516 * c * c + 0.2843 * c ** 3 - 0.1036 * c ** 4) + (w ? 0.02 * e.cuerda * Math.sin(Math.PI * c) * (e.giro ? Math.cos(e.giro) : 1) : 0); return [e.le[0] - c * e.cuerda, e.le[1] + y * Math.cos(e.giro), e.le[2] + y * Math.sin(e.giro)]; };
  const vs = Array.from({ length: nu * 2 + 1 }, (_, i) => i / (nu * 2)); let u0 = 0;
  const piel = chapa(0, 0, (u, v) => { u0 = u; return punto3(u, v); }, { us, vs, centro: (p) => { const e = est(u0); return [mez(p[0], e.le[0] - e.cuerda * 0.4, 0.15), e.le[1], e.le[2]]; } });
  const tapa = (u) => { const P = vs.map((v) => punto3(u, v)); const d = unidad(resta(est(1).le, est(0).le)).map((x) => x * (u ? 1 : -1)); const I = []; for (let i = 0; i < nu; i += 1) { const j = vs.length - 1 - i; for (const t of [[i, i + 1, j], [i + 1, j - 1, j]]) { const g = cruz(resta(P[t[1]], P[t[0]]), resta(P[t[2]], P[t[0]])); if (Math.hypot(...g) > 1e-10) I.push(...(punto(g, d) >= 0 ? t : [t[0], t[2], t[1]])); } } return armarGeo(P, P.map(() => d), P.flatMap(() => [0, 0]), I); };
  return mergeGeometries([piel, tapa(0), tapa(1)]);
}

/* ---------- armador: junta por parte y material, para dibujar en muy pocas llamadas */
/**
 * const a = crearArmador(); a.parte('puerta', { eje: [x, y, z], fuera: [0, 0, 1] }); a.mete('puerta', material, geo); a.cerrar();
 * Las geometrías van siempre en las medidas del vehículo; el eje es donde gira la parte.
 */
export function crearArmador() {
  const partes = new Map(); const g = new THREE.Group();
  const parte = (nombre, { eje = [0, 0, 0], fuera = [0, 0, 0], en = null } = {}) => { const o = new THREE.Group(); o.name = nombre; o.userData = { eje, fuera, en }; partes.set(nombre, { o, eje, fuera, en, lotes: new Map() }); return o; };
  parte('base');
  return {
    grupo: g, parte, grupoDe: (n) => partes.get(n).o,
    mete(nombre, mat, ...geos) { const p = partes.get(nombre); if (!p) throw new Error(`armador: falta declarar la parte «${nombre}»`); if (!p.lotes.has(mat)) p.lotes.set(mat, []); p.lotes.get(mat).push(...geos.flat()); },
    /** A los dos lados: la geometría y su espejo. */
    par(nombre, mat, ...geos) { for (const x of geos.flat()) this.mete(nombre, mat, x, espejoZ(x)); },
    cerrar() {
      for (const p of partes.values()) {
        const padre = p.en ? partes.get(p.en) : null; const e0 = padre ? padre.eje : [0, 0, 0]; p.o.position.set(p.eje[0] - e0[0], p.eje[1] - e0[1], p.eje[2] - e0[2]); (padre ? padre.o : g).add(p.o); p.origen = p.o.position.clone();
        for (const [mat, geos] of p.lotes) {
          const limpias = geos.map((x) => { const q = conIndice(x.clone()); for (const k of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(k)) q.deleteAttribute(k); q.clearGroups(); return q; });
          const geo = mergeGeometries(limpias); geo.translate(-p.eje[0], -p.eje[1], -p.eje[2]); const m = new THREE.Mesh(geo, mat); const claro = mat.transparent && mat.opacity < 1; m.castShadow = !claro; m.receiveShadow = !claro; if (claro) m.renderOrder = 3; p.o.add(m);
        }
        p.lotes.clear();
      }
      return g;
    },
    /** Vista despiezada: 0 armado, 1 separado. */
    explotar(k = 0) { for (const p of partes.values()) p.o.position.copy(p.origen).add(new THREE.Vector3(...p.fuera).multiplyScalar(k)); },
  };
}
/** Triángulos y mallas de un objeto (los repetidos cuentan cada vez que se dibujan). */
export function pesoDe(objeto) { let triangulos = 0; let mallas = 0; objeto.traverse((o) => { if (o.isMesh) { mallas += 1; triangulos += (o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3; } }); return { triangulos: Math.round(triangulos), mallas }; }

/** Textura de giro rápido para rotores y ventiladores: arcos suaves en vez de palas congeladas. */
export function discoDeGiro(radio, { color = '#1a1c20', palas = 4, hueco = 0.12 } = {}) {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.translate(256, 256); const rgb = new THREE.Color(color).getStyle().replace('rgb(', 'rgba(').replace(')', '');
  const estela = g.createConicGradient(0, 0, 0); for (let p = 0; p < palas; p += 1) for (let i = 0; i <= 8; i += 1) { const k = i / 8; const alfa = 0.07 + 0.17 * Math.sin(Math.PI * k) ** 2; estela.addColorStop(Math.min(1, (p + k) / palas), `${rgb},${alfa.toFixed(3)})`); } g.fillStyle = estela; g.beginPath(); g.arc(0, 0, 254, 0, Math.PI * 2); g.fill();
  g.globalCompositeOperation = 'destination-out'; const f = g.createRadialGradient(0, 0, 0, 0, 0, 256); f.addColorStop(0, '#000'); f.addColorStop(hueco, '#000'); f.addColorStop(hueco + 0.06, 'rgba(0,0,0,0)'); f.addColorStop(0.97, 'rgba(0,0,0,0)'); f.addColorStop(1, '#000'); g.fillStyle = f; g.fillRect(-256, -256, 512, 512);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.CircleGeometry(radio, 48), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })); m.renderOrder = 4; m.visible = false; return m;
}
