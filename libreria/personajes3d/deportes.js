// Movimientos de cuerpo entero: lanzar, atrapar, patear, batear, caer y levantarse del suelo. Sirven para cualquier ficha y cualquier modo.
// Metros, suelo en y = 0. Todo depende solo del segundo: el mismo segundo da la misma imagen. Uso: GUIA.md de esta carpeta, «Deportes y caídas».
// Un movimiento es una lista de claves; entre ellas el cuerpo no frena (por eso el brazo llega al golpe con velocidad) y la pelota sale
// del punto exacto donde la mano, el pie o el bate la tocan.
import * as THREE from 'three';
import { centroPuño, escalaDe } from '../piezas3d/agarres.js';
import { parpadeosVivos } from '../piezas3d/andar.js';
import { EMOCIONES, SIN_PORTE } from './emociones.js';
import { crearDoblez } from './espalda.js';

export const GRAVEDAD = 9.8;
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mez = (a, b, k) => a + (b - a) * k;
const suave = (x) => { const k = lim(x); return k * k * (3 - 2 * k); };
const girar = ([x, y, z], a) => [x * Math.cos(a) + z * Math.sin(a), y, z * Math.cos(a) - x * Math.sin(a)];
const raizDe = (o) => o.marco || o.grupo || o.g || o;

/* ---------- claves: cada canal pasa por ellas sin frenar ni pasarse */
/** Pendientes monótonas (Fritsch-Carlson): donde el valor se repite o cambia de sentido, para; en medio, sigue de largo. */
function canal(T, Y, golpes, u) {
  const n = T.length; if (u <= T[0]) return Y[0]; if (u >= T[n - 1]) return Y[n - 1];
  let i = 0; while (u >= T[i + 1]) i += 1;
  const s = (j) => (Y[j + 1] - Y[j]) / (T[j + 1] - T[j]);
  const pend = (j, llega) => {
    if (golpes[j]) return llega && j > 0 ? s(j - 1) * 1.7 : 0; // choca contra algo: llega lanzado y se detiene en seco
    if (j === 0 || j === n - 1) return 0; const a = s(j - 1); const b = s(j); if (a * b <= 0) return 0;
    const h0 = T[j] - T[j - 1]; const h1 = T[j + 1] - T[j]; return (3 * (h0 + h1)) / ((2 * h1 + h0) / a + (h1 + 2 * h0) / b);
  };
  const h = T[i + 1] - T[i]; const k = (u - T[i]) / h; const k2 = k * k; const k3 = k2 * k;
  return (2 * k3 - 3 * k2 + 1) * Y[i] + (k3 - 2 * k2 + k) * h * pend(i, false) + (3 * k2 - 2 * k3) * Y[i + 1] + (k3 - k2) * h * pend(i + 1, true);
}
const HEREDA = (l, c) => { let v; return l.map((q) => (v = q[c] ?? v)); };
/** Valor de todos los canales en u. Lo que una clave no dice lo hereda de la anterior; los puntos del mundo (w…) también miran a la siguiente. */
function pista(claves, u) {
  const T = claves.map((c) => c.t); const golpes = claves.map((c) => c.golpe); const r = {}; const canales = new Set(claves.flatMap((c) => Object.keys(c)));
  for (const c of canales) {
    if (c === 't' || c === 'golpe') continue; let l = HEREDA(claves, c); if (l[0] === undefined) { const primero = l.find((x) => x !== undefined); l = l.map((x) => x ?? primero); }
    if (typeof l[0] === 'number') r[c] = canal(T, l, golpes, u);
    else if (Array.isArray(l[0])) r[c] = l[0].map((_, i) => canal(T, l.map((v) => v[i]), golpes, u));
    else { let i = 0; while (i < T.length - 1 && u >= T[i + 1]) i += 1; const a = l[i]; const b = l[Math.min(i + 1, l.length - 1)]; r[c] = c.startsWith('emo') ? { a, b, k: suave((u - T[i]) / Math.min(0.22, (T[i + 1] ?? T[i] + 1) - T[i])) } : u > (T[i] + (T[i + 1] ?? T[i])) / 2 ? b : a; }
  }
  return r;
}

/* ---------- del dibujo de una clave al cuerpo
   Canales (escritos para diestros; al zurdo se le reflejan):
   cad [x, y, z] cadera, en largos de pierna desde el sitio (y: 0 de pie, -1 en el suelo) · giro · vuelco (+ hacia delante) · rueda (+ hacia su lado fuerte) · inclina, lado, tuerce, cab · curva [flexión, lado, giro]: la espalda (espalda.js)
   pf, pa [x, y, z, giro, punta] pie fuerte y pie de apoyo: x, z en largos de pierna; y, altura de la suela · rf, ra: hacia dónde dobla la rodilla
   mf, ma [x, y, z] mano fuerte y la otra, en largos de brazo desde su hombro y girando con el tronco (x hacia el otro brazo) · df, nf, da, na: dedos y palma · of, oa: codo
   wf, wa [x, y, z] punto fijo del lugar, en metros desde el sitio · kf, ka: 0 sigue al tronco, 1 clavada en ese punto · gf, hf, ga, ha: dedos y palma clavados */
const CAIDO = { m: [-0.09, -0.955, 0.06], d: [0.05, -1, 0.16], n: [1, 0, -0.12], o: [-0.25, -0.2, -1] };
const DE_PIE = { cad: [0, 0, 0], giro: 0, vuelco: 0, rueda: 0, inclina: 0, lado: 0, tuerce: 0, curva: [0, 0, 0], cab: [0, 0, 0], hombros: 0, pf: [-0.12, 0, 0.015, -0.1, 0], pa: [0.12, 0, 0.015, 0.1, 0], rf: [-0.12, 0.25, 1], ra: [0.12, 0.25, 1],
  mf: CAIDO.m, df: CAIDO.d, nf: CAIDO.n, of: CAIDO.o, ma: CAIDO.m, da: CAIDO.d, na: CAIDO.n, oa: CAIDO.o, kf: 0, ka: 0, gf: [0, -0.1, 1], hf: [0, -1, -0.1], ga: [0, -0.1, 1], ha: [0, -1, -0.1], posef: 'relajada', posea: 'relajada', emo: 'calma' };
const LISA = { ceja: 0, pena: 0, enojo: 0, cejaI: 0, cejaD: 0, abre: 1, abajo: 0, boca: 0, ancho: 0.06, abreBoca: 0, ladeo: 0, linea: 0, dientes: 0, mira: [0, 0], nariz: 0, encias: 0, lengua: 0, detalle: 0, ...SIN_PORTE };
const caraDe = (x) => { const c = typeof x === 'string' ? EMOCIONES[x] : x; if (!c) throw new Error(`deportes: cara «${x}»: hay ${Object.keys(EMOCIONES).join(', ')}`); return { ...LISA, ...c }; };
export const mezclaCara = (a, b, k) => { const r = {}; for (const c of Object.keys({ ...a, ...b })) { const x = a[c] ?? b[c]; const y = b[c] ?? x; r[c] = typeof x === 'number' && typeof y === 'number' ? mez(x, y, k) : Array.isArray(x) && Array.isArray(y) ? x.map((v, i) => mez(v, y[i], k)) : k < 0.5 ? x : y; } return r; };

const ZAPATOS = new WeakMap();
/** Caja del zapato desde el tobillo, en medidas del cuerpo: para que ni la punta ni el talón se metan en el suelo al inclinarlo. */
function zapato(p) {
  let z = ZAPATOS.get(p); if (z) return z; const o = p.piernas[0].pie; const F = p.ficha; z = { b: -F.tobillo, a: 0.02, d: 0.26, t: -0.1 };
  if (o.isGroup) { const q = o.quaternion.clone(); const x = o.position.clone(); const P = o.parent; P.remove(o); o.quaternion.identity(); o.position.set(0, 0, 0); o.updateMatrixWorld(true); const c = new THREE.Box3().setFromObject(o); const l = []; const v = V3(); o.traverse((m) => { const q = m.isMesh && m.geometry.attributes.position; if (q) for (let i = 0; i < q.count; i += 3) { v.fromBufferAttribute(q, i).applyMatrix4(m.matrixWorld); l.push([v.y, v.z]); } }); P.add(o); o.quaternion.copy(q); o.position.copy(x); o.updateMatrixWorld(true); z = { b: Math.max(-F.tobillo * 1.35, c.min.y), a: Math.min(0.06, c.max.y), d: c.max.z, t: c.min.z, l }; }
  ZAPATOS.set(p, z); return z;
}
/** Altura del tobillo para que el zapato, con esa punta (radianes, + hacia abajo), quede justo encima del suelo. */
const altoTobillo = (p, punta) => { const z = zapato(p); const c = Math.cos(punta); const s = Math.sin(punta); if (punta > 1.6 && z.l?.length) { let m = Infinity; for (const [y, x] of z.l) m = Math.min(m, y * c - x * s); return -m; } /* de rodillas, el empeine descansa: con la caja quedaba en el aire */ return -Math.min(...[[z.b, z.d], [z.b, z.t], [z.a, z.t], [z.a * 0.4, z.d * 0.9]].map(([y, x]) => y * c - x * s)); };

/** Hacia dónde queda el tronco: qué tan abajo llega la cabeza o el cuerpo desde la cadera, en metros. */
function hundido(p, Q, qT, cab, D = null, cuello = false) {
  const T = (x) => (D ? D.punto(x) : x);
  const F = p.ficha; const e = p.grupo.scale.y; let y = Infinity; const v = V3(); const w = V3();
  const abajo0 = V3(0, -1, 0).applyQuaternion(Q.clone().multiply(qT).invert()); const R = p.vestido?.radio || p.rTorso; const hondo = F.hondo || 0.8;
  for (const h of [-0.03, 0.08, 0.25, 0.42, 0.56, 0.66]) { const r = R(Math.min(h, F.cuello * 0.85)); const abajo = D ? abajo0.clone().applyQuaternion(D.giroEn(h).invert()) : abajo0; const largo = Math.hypot(abajo.x * r, abajo.z * r * hondo) || 1; const frente = abajo.z > 0 ? (p.frente?.(h) || 0) * abajo.z : 0; v.set(0, h, 0); w.set((abajo.x * r * r) / largo, 0, (abajo.z * r * r * hondo * hondo) / largo + frente); y = Math.min(y, T(v.add(w)).applyQuaternion(qT).applyQuaternion(Q).y); }
  const eje = V3(0, -F.R * 0.72, -0.03).multiplyScalar(F.esc || 1); const nuca = cuello ? eje.clone().sub(eje.clone().applyEuler(new THREE.Euler(cab[0], cab[1], cab[2] || 0, 'YXZ'))) : V3(); /* con `cuello`, la cabeza doblada deja apoyar la espalda */ const c = T(V3(0, F.cabezaY, 0.02).add(nuca)).applyQuaternion(qT).applyQuaternion(Q).y - F.R * (F.esc || 1) * 1.04 * (1 + 0.10 * Math.abs(Math.sin(cab[0]))); y = Math.min(y, c);
  for (const s of [-1, 1]) { y = Math.min(y, V3(s * F.cadera, 0.01, 0).applyQuaternion(Q).y - F.rMuslo[1] * 0.98, T(V3(s * F.hombro[0], F.hombro[1], 0)).applyQuaternion(qT).applyQuaternion(Q).y - F.rBrazo[1]); }
  return y * e;
}

/** Codo o rodilla de dos huesos. Si quedaría bajo el suelo, gira lo justo para apoyarse en él. Devuelve { E, polo }. */
function articula(S, W, a, b, polo, ymin) {
  const d = W.clone().sub(S); const L = lim(d.length(), Math.abs(a - b) + 0.005, (a + b) * 0.998); d.normalize(); const p = polo.clone().addScaledVector(d, -polo.dot(d)); if (p.lengthSq() < 1e-8) p.set(0, 0, 1).addScaledVector(d, -d.z); p.normalize();
  const x = (a * a - b * b + L * L) / (2 * L); const h = Math.sqrt(Math.max(0, a * a - x * x)); const M = S.clone().addScaledVector(d, x); const arriba = V3(0, 1, 0).addScaledVector(d, -d.y); const k = arriba.length();
  if (M.y + h * p.y < ymin && k > 1e-3 && h > 1e-4) { arriba.divideScalar(k); const c = lim((ymin - M.y) / (h * k), -1, 1); const lado = p.clone().addScaledVector(arriba, -p.dot(arriba)); if (lado.lengthSq() < 1e-6) lado.copy(d).cross(arriba); lado.normalize(); p.copy(arriba).multiplyScalar(c).addScaledVector(lado, Math.sqrt(1 - c * c)); }
  return { E: M.addScaledVector(p, h), polo: p };
}

const LIBRES = new WeakMap();
/** Grupo que puede tumbar a la persona entera. En Flash es su marco; fuera, se crea uno la primera vez. */
function marcoDe(p) {
  if (p.marco) return p.marco; let m = LIBRES.get(p); if (m && p.grupo.parent === m) return m;
  m = new THREE.Group(); m.name = 'tumba'; const padre = p.grupo.parent; padre?.add(m); m.add(p.grupo); LIBRES.set(p, m); return m;
}

/** Todo lo que hace falta para posar en el segundo u, ya en metros del mundo. */
function resolver(p, claves, u, { en = [0, 0], giro = 0, piso = 0, lado = 'D' } = {}) {
  const c = pista(claves, u); const F = p.ficha; const e = p.grupo.scale.y; const P = p.alto * e; const L = F.brazo[0] + F.brazo[1]; const z = lado === 'I' ? -1 : 1; // z: refleja al zurdo
  const X = (v) => [v[0] * z, ...v.slice(1)]; const mundo = ([x, y, w]) => { const q = girar([x, 0, w], giro); return [en[0] + q[0], piso + y, en[1] + q[2]]; };
  const G = giro + c.giro * z; const Q = new THREE.Quaternion().setFromEuler(new THREE.Euler(c.vuelco, G, c.rueda * z, 'YXZ')); const qT = new THREE.Quaternion().setFromEuler(new THREE.Euler(c.inclina, c.tuerce * z, c.lado * z, 'YXZ')); const curva = [c.curva[0], c.curva[1] * z, c.curva[2] * z]; const D = crearDoblez(F, curva); const qP = D ? qT.clone().multiply(D.giro) : qT; // qP: el pecho, de donde cuelgan los brazos
  const cab = [c.cab[0], c.cab[1] * z, c.cab[2] * z]; const cad = mundo([c.cad[0] * z * P, P * (1 + c.cad[1]), c.cad[2] * P]);
  const falta = piso + 0.004 - (cad[1] + hundido(p, Q, qT, cab, D, c.cuello)); if (falta > 0 && !c.asienta) cad[1] += falta; // el cuerpo descansa en el suelo, no dentro
  const pie = (q, l) => { const [x, y, w, yaw, punta] = q; const s = mundo([x * z * P, 0, w * P]); return { en: [s[0], piso + Math.max(0, y * P) + altoTobillo(p, punta) * e, s[2]], giro: giro + yaw * z, punta, s: l }; };
  const pf = pie(c.pf, -z); const pa = pie(c.pa, z);
  const rod = (v, q, l) => articula(V3(l * F.cadera, 0.01, 0).multiplyScalar(e).applyQuaternion(Q).add(V3(...cad)), V3(...q.en), F.pierna[0] * e, F.pierna[1] * e, V3(...girar(X(v), giro)).normalize(), piso + F.rPierna[0] * e).polo.toArray();
  const mano = (k) => { // k: 'f' o 'a'
    const s = (k === 'f' ? -1 : 1) * z; const ref = k === 'f' ? z : -z; // x hacia el otro brazo
    const S = V3(s * F.hombro[0], F.hombro[1] + c.hombros, 0); if (D) D.punto(S); S.applyQuaternion(qT); const T = (v) => V3(v[0] * ref, v[1], v[2]).applyQuaternion(qP); const alMundo = (v) => v.applyQuaternion(Q);
    let q = alMundo(S.clone().add(T(c[`m${k}`]).multiplyScalar(L)).multiplyScalar(e)).add(V3(...cad)); let d = alMundo(T(c[`d${k}`]).normalize()); let n = alMundo(T(c[`n${k}`]).normalize()); const o = alMundo(T(c[`o${k}`]).normalize()); const kk = lim(c[`k${k}`]);
    if (kk > 0 && c[`w${k}`]) { const D = V3(...girar([c[`g${k}`][0] * z, c[`g${k}`][1], c[`g${k}`][2]], giro)).normalize(); const N = V3(...girar([c[`h${k}`][0] * z, c[`h${k}`][1], c[`h${k}`][2]], giro)).normalize(); q.lerp(V3(...mundo([c[`w${k}`][0] * z, c[`w${k}`][1], c[`w${k}`][2]])), kk); d.lerp(D, kk).normalize(); n.lerp(N, kk).normalize(); }
    n.addScaledVector(d, -n.dot(d)); if (n.lengthSq() < 1e-4) n.set(0, 1, 0).addScaledVector(d, -d.y); n.normalize();
    // ninguna mano se mete en el suelo
    q.y = Math.max(q.y, piso + (c.llana && kk > 0.9 ? 0.034 : 0.045) * escalaDe(p)); const base = V3(...cad); const hombro = alMundo(S.clone().multiplyScalar(e)).add(base);
    // el codo no se hunde y la muñeca no dobla más de lo que puede (clavada en el suelo, un poco más; el bate la fija él)
    const J = articula(hombro, q, F.brazo[0] * e, F.brazo[1] * e, o, piso + F.rBrazo[2] * e); o.copy(J.polo); const f = q.clone().sub(J.E).normalize(); const tope = mez(1.13, 1.60, kk); const g = d.angleTo(f);
    if (g > tope && !(c.libre && kk > 0.5)) { const eje = d.clone().cross(f); if (eje.lengthSq() > 1e-8) { const G1 = new THREE.Quaternion().setFromAxisAngle(eje.normalize(), g - tope); d.applyQuaternion(G1); n.applyQuaternion(G1); } }
    { const y = c.llana && kk > 0.9 ? 0.09 : (piso + 0.030 * escalaDe(p) - q.y) / (0.15 * escalaDe(p)); /* llana: la palma entera en el suelo, sin hundir los dedos */ if (d.y < y && !(c.libre && kk > 0.5)) { const h = Math.hypot(d.x, d.z) || 1; const k = Math.sqrt(Math.max(0, 1 - y * y)); d.set((d.x / h) * k, y, (d.z / h) * k); n.addScaledVector(d, -n.dot(d)).normalize(); } }
    const lejos = q.distanceTo(hombro); if (kk < 0.97 && lejos > L * e * 0.985) q.sub(hombro).multiplyScalar((L * e * 0.985) / lejos).add(hombro); // de camino, el brazo solo pide lo que alcanza
    return { s, en: q, clavada: kk, dedos: d, palma: n, codo: o, pose: c[`pose${k}`], hombro, falta: Math.max(0, q.distanceTo(hombro) - L * e * 0.998) };
  };
  const m = { f: mano('f'), a: mano('a') }; const izq = z > 0;
  return { c, e, P, L, cad, Q, G, qT, curva, cab, piso, pies: izq ? [pf, pa] : [pa, pf], rodillas: izq ? [rod(c.rf, pf, -1), rod(c.ra, pa, 1)] : [rod(c.ra, pa, -1), rod(c.rf, pf, 1)], manos: m, cara: c.emo.a ? mezclaCara(caraDe(c.emo.a), caraDe(c.emo.b), c.emo.k) : caraDe(c.emo), mundo, z };
}

/** Lleva la pose resuelta al cuerpo. */
function aplicar(p, r, u, rapido = false, golpe = u) { // golpe: segundo fuerte del movimiento; lejos de él, el cuerpo se mece
  const semilla = semillaDe(p);
  const M = marcoDe(p); if (!p.posarDeporte) { // aquí el cuerpo entero gira con su marco; si después camina o se sienta, el marco vuelve a su sitio
    p.posarDeporte = p.posar; p.posar = (o) => { if (p.deporte) { M.position.copy(p.deporte.antes[0]); M.quaternion.copy(p.deporte.antes[1]); p.piernas.forEach((m) => { if (m.sombra) m.sombra.visible = true; }); p.deporte = null; M.updateMatrixWorld(true); } return p.posarDeporte(o); };
  }
  r.antes = p.deporte?.antes || [M.position.clone(), M.quaternion.clone()]; const Qi = r.Q.clone().invert(); const local = (v) => v.clone().applyQuaternion(Qi).toArray(); const alto = p.alto * r.e;
  M.quaternion.copy(r.Q); M.position.set(...r.cad).sub(V3(0, alto, 0).applyQuaternion(r.Q)); const padre = M.parent; if (padre) { padre.updateWorldMatrix(true, false); } M.updateMatrixWorld(true);
  const mano = (m) => ({ loc: true, en: V3(...m.en.toArray()).sub(V3(...r.cad)).applyQuaternion(Qi).divideScalar(r.e).toArray(), dedos: local(m.dedos), palma: local(m.palma), codo: local(m.codo), pose: m.pose });
  const { f, a } = r.manos; const [I, D] = f.s > 0 ? [f, a] : [a, f]; const respira = 0.008 * Math.sin((u / 3.1 + semilla) * Math.PI * 2); const vivo = suave((Math.abs(u - golpe) - 0.5) / 0.9) * (1 - lim((Math.abs(r.c.vuelco) + Math.abs(r.c.rueda) + Math.abs(r.c.inclina)) / 0.2)); const mece = (k, d) => vivo * d * Math.sin((u / k + semilla * 1.7) * Math.PI * 2); // de pie nunca queda congelado
  const cierra = parpadeosVivos(semilla, u + 1).reduce((k, t) => { const x = lim((u - t) / 0.17); return Math.max(k, Math.sin(Math.PI * x) ** 2); }, 0); const cara = { ...r.cara }; for (const k of ['abre', 'abreI', 'abreD']) if (cara[k] != null) cara[k] *= 1 - cierra;
  p.posarDeporte({ pos: [0, alto, 0], giro: 0, inclina: r.c.inclina + respira + mece(5.3, 0.02), lado: r.c.lado * r.z + mece(4.1, 0.045), tuerce: r.c.tuerce * r.z, hombros: r.c.hombros, curva: r.curva, cola: r.cola || 0, cabeza: [r.cab[0] + mece(2.9, 0.05), r.cab[1] + mece(4.3, 0.11), (r.cab[2] || 0) + mece(3.7, 0.03)], pies: r.pies.map((q) => [...q.en, 0, 0]), rodillas: r.rodillas.map((v) => local(V3(...v))), manoI: mano(I), manoD: mano(D), cara, piso: null, rapido, tumbado: Math.abs(r.c.vuelco) + Math.abs(r.c.rueda) > 0.15 });
  // los pies miran hacia donde dice la clave, aunque el cuerpo esté tumbado
  const tumbado = Math.abs(r.c.vuelco) + Math.abs(r.c.rueda) > 0.15;
  p.piernas.forEach((m, i) => { const q = r.pies[i]; if (m.pie.isGroup) m.pie.quaternion.copy(Qi).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(q.punta, q.giro, 0, 'YXZ'))); if (m.sombra) { m.sombra.visible = !tumbado; if (!tumbado) m.sombra.position.y = (r.piso + 0.004 - r.cad[1]) / r.e; } });
  M.updateMatrixWorld(true); p.deporte = r; return r;
}
/** El tronco, la cadera y las manos en un segundo, sin posar: { pos, giro, manos, … }. */
const ver = (p, claves, u, o) => resolver(p, claves, u, o);

/* ---------- la pelota */
const CENTROS = new WeakMap();
/** Centro y radio de un objeto, medidos una vez en su propio sistema. */
export function medidaDe(obj) {
  const o = raizDe(obj); let m = CENTROS.get(o); if (m) return m; const [x, q, P, s] = [o.position.clone(), o.quaternion.clone(), o.parent, o.scale.clone()];
  P?.remove(o); o.position.set(0, 0, 0); o.quaternion.identity(); o.updateMatrixWorld(true); const c = new THREE.Box3().setFromObject(o); P?.add(o); o.position.copy(x); o.quaternion.copy(q); o.scale.copy(s); o.updateMatrixWorld(true);
  const t = c.getSize(V3()); m = { centro: c.getCenter(V3()), radio: obj.radio ?? Math.min(t.x, t.y, t.z) / 2 }; CENTROS.set(o, m); return m;
}
/** Pone el centro del objeto en un punto, con un giro sobre sí mismo. */
export function ponerCentro(obj, punto, giro = null) { const o = raizDe(obj); const { centro } = medidaDe(obj); if (giro) o.quaternion.copy(giro); else o.quaternion.identity(); o.userData.deporte = true; o.position.set(...punto).sub(centro.clone().applyQuaternion(o.quaternion)); o.updateMatrixWorld(true); return obj; }

/**
 * Vuelo de una pelota desde `de` en el segundo t0. Pasa exactamente por `a`: con `alto` (metros que sube sobre el punto más alto de los dos) o a `v` m/s. Después sigue: bota y rueda hasta parar.
 * Devuelve { en(t), giro(t), llega, golpes: [{ t, v }], para, poner(obj, t) }.
 */
export function vuelo({ de, a, t0 = 0, alto = null, v = null, piso = 0, radio = 0.037, rebote = 0.55, frena = 1.6 }) {
  const g = GRAVEDAD; let T; if (alto !== null) { const y = Math.max(de[1], a[1]) + alto; T = Math.sqrt((2 * (y - de[1])) / g) + Math.sqrt((2 * (y - a[1])) / g); } else T = Math.hypot(a[0] - de[0], a[1] - de[1], a[2] - de[2]) / (v || 9); T = Math.max(0.05, T);
  const suelo = piso + radio; const tramos = []; const golpes = []; let t = t0; let p = [...de]; let w = [(a[0] - de[0]) / T, (a[1] - de[1]) / T + (g * T) / 2, (a[2] - de[2]) / T];
  for (let i = 0; i < 9; i += 1) {
    const dura = (w[1] + Math.sqrt(Math.max(0, w[1] * w[1] + 2 * g * (p[1] - suelo)))) / g; tramos.push({ t, p, w, dura, g }); t += dura; p = [p[0] + w[0] * dura, suelo, p[2] + w[2] * dura]; const vy = g * dura - w[1]; golpes.push({ t, v: vy });
    w = [w[0] * 0.78, vy * rebote, w[2] * 0.78]; if (w[1] < 0.5) { w[1] = 0; break; }
  }
  const h = Math.hypot(w[0], w[2]); const rueda = h / frena; tramos.push({ t, p, w: [w[0], 0, w[2]], dura: rueda, g: 0, f: h > 1e-6 ? [(-w[0] / h) * frena, (-w[2] / h) * frena] : [0, 0] }); const para = t + rueda;
  const estado = (x) => { let s = tramos[0]; for (const q of tramos) if (q.t <= x) s = q; const k = lim(x - s.t, 0, s.dura); const f = s.f || [0, 0]; return { pos: [s.p[0] + s.w[0] * k + (f[0] * k * k) / 2, s.p[1] + s.w[1] * k - (s.g * k * k) / 2, s.p[2] + s.w[2] * k + (f[1] * k * k) / 2], s, k }; };
  const giro = (x) => { const r = new THREE.Quaternion(); for (const s of tramos) { if (s.t > x) break; const k = lim(x - s.t, 0, s.dura); const vel = Math.hypot(s.w[0], s.w[2]); if (vel < 1e-5) continue; const largo = s.f ? vel * k - (frena * k * k) / 2 : vel * k; r.premultiply(new THREE.Quaternion().setFromAxisAngle(V3(s.w[2] / vel, 0, -s.w[0] / vel), (largo / radio) * (s.f ? 1 : 0.12))); } return r; };
  const r = { de, a, t0, llega: t0 + T, golpes, para, velocidad: Math.hypot(...tramos[0].w), en: (x) => estado(x).pos, giro, poner: (obj, x) => ponerCentro(obj, estado(x).pos, giro(x)) }; return r;
}

/** Sitio del centro de una pelota de radio r dentro de una mano ya resuelta. */
const HUECO = [0, -0.052, 0.080];
const enPalma = (p, r) => { const E = escalaDe(p); return [0, -Math.max(0.052, 0.020 + r / E), 0.078]; };
const bolaEn = (p, m, r) => centroPuño({ en: m.en.toArray(), dedos: m.dedos.toArray(), palma: m.palma.toArray(), escala: escalaDe(p), lado: -m.s }, enPalma(p, r));
/** Muñeca (metros, desde el sitio) para que el hueco de la mano caiga en `punto`. */
const munecaPara = (p, punto, d, n, s, q) => { const c = centroPuño({ en: [0, 0, 0], dedos: d, palma: n, escala: escalaDe(p), lado: -s }, q); return [punto[0] - c.x, punto[1] - c.y, punto[2] - c.z]; };
const poseBola = (p, r) => (r / escalaDe(p) < 0.055 ? 'agarre' : 'copa');
const correr = (claves, dt, k = 1) => claves.map((c) => ({ ...c, t: dt + c.t * k }));
/** Primera clave entera, y el brazo caído a la medida de cada cuerpo (busto, barriga, niños de brazo corto). */
const completa = (l, p) => { const F = p.ficha; const L = F.brazo[0] + F.brazo[1]; const q = p.reposo(-1).en; const m = [(q[0] + F.hombro[0]) / L, (q[1] - F.hombro[1]) / L, q[2] / L]; return [{ ...DE_PIE, ...l[0] }, ...l.slice(1)].map((c) => ({ ...c, ...(c.mf === CAIDO.m && { mf: m }), ...(c.ma === CAIDO.m && { ma: m }) })); };
const semillaDe = (p) => (p.nombre || p.tipo || '').length * 0.37;

/* ---------- lanzar */
const ARRIBA = [
  { t: -1.30, mf: [0.10, -0.50, 0.58], df: [0.25, 0.25, 1], nf: [0.75, 0.35, 0], of: [-1, -0.7, -0.1], ma: [0.12, -0.55, 0.44], da: [0.25, 0.1, 1], na: [0.8, 0, -0.2], oa: [-0.5, -1, -0.3], emo: 'determinado' },
  { t: -0.80, giro: -0.75, tuerce: -0.20, cab: [0, 0.75, 0], cad: [-0.05, -0.02, -0.03], pa: [0.05, 0.20, 0.10, -0.2, 0.35], ra: [0.1, 0.5, 1], pf: [-0.12, 0, 0, -0.75, 0], mf: [-0.05, -0.45, 0.48], ma: [0.14, -0.34, 0.54] },
  { t: -0.42, giro: -0.72, tuerce: -0.38, cab: [0, 0.90, 0], cad: [-0.02, -0.06, 0.07], inclina: -0.06, pa: [0.08, 0.07, 0.30, 0, -0.25], mf: [-0.50, -0.10, -0.42], df: [-0.35, 0.35, -0.8], nf: [-0.2, -0.9, -0.3], of: [-0.6, 0.5, -0.6], ma: [-0.10, 0.02, 0.86], da: [0, 0, 1], na: [0, -1, 0], oa: [-0.6, -0.8, 0] },
  { t: -0.17, giro: -0.40, tuerce: -0.34, cab: [0, 0.62, 0], cad: [0.01, -0.09, 0.19], inclina: -0.05, pa: [0.10, 0, 0.44, 0.05, 0], pf: [-0.12, 0, 0, -0.55, 0.25], mf: [-0.55, 0.34, -0.34], df: [-0.1, 0.8, -0.6], nf: [0, 0.6, 0.8], of: [-0.9, 0.05, -0.1], ma: [-0.05, -0.18, 0.66], emo: 'esfuerzo' },
  { t: 0, giro: 0.05, tuerce: 0.20, cab: [0.02, -0.16, 0], cad: [0.02, -0.08, 0.28], inclina: 0.16, lado: -0.08, pf: [-0.12, 0, 0.02, -0.25, 0.75], mf: [-0.12, 0.52, 0.68], df: [0.05, 0.55, 0.83], nf: [0.05, -0.83, 0.55], of: [-0.9, 0.2, 0.1], ma: [0.05, -0.52, 0.30], da: [0.2, 0.1, 1], na: [0.9, 0, 0] },
  { t: 0.13, giro: 0.16, tuerce: 0.38, cab: [-0.10, -0.40, 0], cad: [0.03, -0.09, 0.33], inclina: 0.34, mf: [0.16, -0.02, 0.90], df: [0.2, -0.45, 0.87], nf: [0.1, -0.87, -0.45], of: [-1, 0, 0] },
  { t: 0.32, giro: 0.22, tuerce: 0.44, cab: [-0.22, -0.48, 0], cad: [0.03, -0.10, 0.37], inclina: 0.46, lado: 0, pf: [-0.13, 0.10, 0.16, -0.1, 0.7], mf: [0.28, -0.56, 0.68], df: [0.25, -0.9, 0.3], nf: [0.5, -0.3, -0.7], of: [-0.8, -0.2, -0.4], ma: [-0.10, -0.66, 0.05], emo: 'determinado' },
  { t: 0.52, mf: [-0.06, -0.70, 0.62], df: [0.1, -0.9, 0.4], nf: [0.6, -0.3, -0.5], of: [-1, -0.1, -0.3] },
  { t: 0.72, giro: 0.05, tuerce: 0.08, cab: [-0.05, -0.08, 0], cad: [0, -0.03, 0.43], inclina: 0.12, pf: [-0.12, 0, 0.455, -0.1, 0], mf: [-0.22, -0.86, 0.34], df: CAIDO.d, nf: CAIDO.n, of: CAIDO.o, ma: CAIDO.m, da: CAIDO.d, na: CAIDO.n, oa: CAIDO.o },
  { t: 1.10, giro: 0, tuerce: 0, cab: [0, 0, 0], cad: [0, 0, 0.44], inclina: 0, pa: [0.12, 0, 0.455, 0.1, 0], mf: CAIDO.m },
];
const ABAJO = [
  { t: -0.95, mf: [0.14, -0.55, 0.46], df: [0.1, 0, 1], nf: [0.2, 1, 0], of: [-0.4, -1, -0.4], emo: 'calma' },
  { t: -0.68, mf: [-0.34, -0.80, 0.16], df: [0, -0.9, 0.4], nf: [0.3, 0.3, 0.9], of: [-0.8, -0.3, -0.7] },
  { t: -0.42, cad: [0, -0.05, 0.02], inclina: 0.14, tuerce: -0.22, cab: [-0.10, 0.2, 0], mf: [-0.34, -0.80, -0.38], df: [0, -0.92, -0.4], nf: [0, -0.4, 0.92], of: [-0.6, -0.1, -1], ma: [-0.05, -0.60, 0.40], da: [0.1, -0.2, 1], na: [0.7, -0.5, 0], pa: [0.12, 0.05, 0.14, 0, 0] },
  { t: -0.16, cad: [0, -0.07, 0.10], pa: [0.12, 0, 0.26, 0, 0], mf: [-0.22, -0.92, 0.06], df: [0, -0.98, 0.15], nf: [0, 0.15, 0.98] },
  { t: 0, cad: [0, -0.04, 0.14], inclina: 0.10, tuerce: 0.08, cab: [-0.06, -0.08, 0], pf: [-0.12, 0, 0.015, -0.1, 0.35], mf: [-0.02, -0.52, 0.76], df: [0, 0.28, 0.96], nf: [0, 0.96, -0.28], ma: [-0.05, -0.80, 0.12] },
  { t: 0.20, cad: [0, -0.02, 0.17], inclina: 0.04, tuerce: 0.14, mf: [0.02, 0.10, 0.84], df: [0, 0.75, 0.66], nf: [0, 0.66, -0.75], emo: 'feliz' },
  { t: 0.62, cad: [0, -0.01, 0.22], tuerce: 0, inclina: 0.02, pf: [-0.12, 0.04, 0.18, -0.1, 0.3], mf: [-0.02, -0.80, 0.30], df: CAIDO.d, nf: CAIDO.n, of: CAIDO.o, ma: CAIDO.m, da: CAIDO.d, na: CAIDO.n },
  { t: 0.95, cad: [0, 0, 0.245], inclina: 0, cab: [0, 0, 0], pf: [-0.12, 0, 0.26, -0.1, 0], pa: [0.12, 0, 0.26, 0.1, 0], mf: CAIDO.m },
];
// Con las dos manos, para lo que no cabe en una: c = [altura desde el hombro, distancia al pecho], en largos de brazo.
const DOS = {
  abajo: [{ t: -0.95, c: [-0.62, 0.66], emo: 'calma' }, { t: -0.40, c: [-0.86, 0.74], cad: [0, -0.15, -0.03], inclina: 0.34, cab: [-0.22, 0, 0], rf: [-0.3, 0.25, 1], ra: [0.3, 0.25, 1] }, { t: 0, c: [-0.36, 0.82], cad: [0, -0.03, 0.02], inclina: 0.08, cab: [-0.05, 0, 0], pf: [-0.12, 0, 0.015, -0.1, 0.12], pa: [0.12, 0, 0.015, 0.1, 0.12] }, { t: 0.18, c: [0.02, 0.86], cad: [0, 0, 0.03], inclina: 0.02, abre: 0.06, emo: 'feliz' }, { t: 0.70, suelta: 1, cad: [0, 0, 0], inclina: 0, cab: [0, 0, 0], pf: DE_PIE.pf, pa: DE_PIE.pa }],
  arriba: [{ t: -0.95, c: [-0.40, 0.60], emo: 'determinado' }, { t: -0.32, c: [-0.30, 0.52], cad: [0, -0.08, -0.05], inclina: -0.04, pa: [0.12, 0.05, 0.16, 0, 0], rf: [-0.3, 0.25, 1] }, { t: -0.12, c: [-0.26, 0.62], cad: [0, -0.08, 0.08], pa: [0.12, 0, 0.30, 0, 0], emo: 'esfuerzo' }, { t: 0, c: [-0.18, 0.86], cad: [0, -0.06, 0.15], inclina: 0.12, pf: [-0.12, 0, 0.015, -0.1, 0.5] }, { t: 0.18, c: [-0.14, 0.90], cad: [0, -0.05, 0.19], inclina: 0.16, abre: 0.05, emo: 'determinado' }, { t: 0.70, suelta: 1, cad: [0, 0, 0.285], inclina: 0, pf: [-0.12, 0, 0.30, -0.1, 0], pa: [0.12, 0, 0.30, 0.1, 0] }],
};
/** Muñecas para tener una pelota de radio r entre las palmas, con el centro en c (metros, desde el sitio). arriba: cuánto miran los dedos hacia arriba; extra: metros que se separan. */
function entrePalmas(p, c, r, { arriba = 0.55, extra = 0 } = {}) {
  const E = escalaDe(p); const k = r + 0.030 * E + extra; const M = (s) => { const d = [-s * 0.10, arriba, 0.72]; const n = [-s * 0.94, 0, 0.14]; return { q: munecaPara(p, [c[0] + s * k, c[1], c[2] - 0.012], d, n, s, PALMAS), d, n }; }; const D = M(-1); const I = M(1);
  return { wf: D.q, gf: D.d, hf: D.n, wa: I.q, ga: I.d, ha: I.n };
}
const PALMAS = [0, -0.022, 0.085];
/** Centro de lo que llevan entre las dos palmas, ya resueltas, en el mundo. */
const entreManos = (p, m) => { const q = (x) => centroPuño({ en: x.en.toArray(), dedos: x.dedos.toArray(), palma: x.palma.toArray(), escala: escalaDe(p), lado: -x.s }, PALMAS); return q(m.f).add(q(m.a)).multiplyScalar(0.5); };

/** Punto del suelo (centro de la pelota) de donde la recoge `lanza({ recoge: true })` o `recoge()`. */
export const dondeRecoge = (p, { en = [0, 0], giro = 0, piso = 0, lado = 'D', radio = 0.037 } = {}) => { const P = p.alto * p.grupo.scale.y; const q = girar([(lado === 'I' ? 1 : -1) * 0.05 * P, 0, 0.42 * P], giro); return [en[0] + q[0], piso + radio, en[1] + q[2]]; };
/** Se agacha, la toma del suelo y se endereza. Claves con el agarre en t = 0. */
function clavesRecoger(p, r, o) {
  const P = p.alto * p.grupo.scale.y; const d = [0.05, -0.62, 0.78]; const n = [0, -0.78, -0.62];
  // se calcula como diestro: resolver() refleja al zurdo
  const w = munecaPara(p, [-0.05 * P, r, 0.42 * P], d, n, -1, enPalma(p, r));
  const agarra = { cad: [0, -0.52, -0.12], inclina: 1.12, cab: [-0.40, 0, 0], tuerce: 0.16, pf: [-0.21, 0, 0.015, -0.35, 0], pa: [0.21, 0, 0.05, 0.35, 0], rf: [-0.75, 0.2, 0.8], ra: [0.75, 0.2, 0.8], wf: w, gf: d, hf: n, kf: 1, ma: [-0.70, 0.10, 0.30], da: [-0.6, 0, 0.7], na: [0, -1, 0], of: [-0.5, 0.3, -0.6], oa: [-0.6, -0.3, -0.6] };
  return [{ t: -0.75, posef: 'relajada', emo: 'calma' }, { t: -0.46, cad: [0, -0.20, -0.06], inclina: 0.55, rf: agarra.rf, ra: agarra.ra, pf: agarra.pf, pa: agarra.pa, mf: [0.02, -0.52, 0.72], df: [0, -0.4, 0.9], nf: [0, -0.9, -0.4], of: [-0.5, 0.2, -0.8], ma: [-0.60, -0.30, 0.30] }, { t: -0.12, ...agarra, wf: [w[0], w[1] + 0.03, w[2]], posef: 'abierta' }, { t: 0, ...agarra, posef: poseBola(p, r) }, { t: 0.16, ...agarra }];
}
const UNIR = { rf: DE_PIE.rf, ra: DE_PIE.ra, pf: DE_PIE.pf, pa: DE_PIE.pa, cad: [0, 0, 0], inclina: 0, tuerce: 0, cab: [0, 0, 0], kf: 0 };
/**
 * Lanza `bola` para que llegue a `a` [x, y, z]. t: segundo en que la suelta (el gesto empieza 1,3 s antes, o 2,9 con `recoge`: la toma del suelo). estilo: 'arriba' (con fuerza) o 'abajo' (suave).
 * giro: hacia dónde mira; sin él, hacia `a`. alto o v: cómo vuela (ver `vuelo`). lado: mano. Da un paso al lanzar: acaba en `fin`.
 * Devuelve el vuelo, más { suelta, empieza, fin: [x, z], giro, enMano, lado }.
 */
export function lanza(p, u, bola, { en = [0, 0], a, giro, t = 1.5, estilo = 'arriba', lado = 'D', alto = null, v = null, piso = 0, recoge: toma = false, manos = null, ritmo = 1, cara, rebote, pisoBola = piso } = {}) {
  if (!a) throw new Error('lanza: falta `a`, el punto [x, y, z] al que va la pelota'); const r = medidaDe(bola).radio; const g = giro ?? Math.atan2(a[0] - en[0], a[2] - en[1]); const o = { en, giro: g, piso, lado };
  const molde = estilo === 'abajo' ? ABAJO : ARRIBA; if (estilo !== 'abajo' && estilo !== 'arriba') throw new Error(`lanza: estilo «${estilo}»: hay arriba, abajo`); const pose = poseBola(p, r);
  let claves = molde.map((c, i) => ({ ...c, posef: c.t < 0.01 ? pose : c.t < 0.3 ? 'abierta' : 'relajada', ...(i === 0 && toma ? UNIR : {}) })); claves = correr(claves, t, ritmo);
  const dos = manos === 2 || (manos !== 1 && r / escalaDe(p) > 0.085); if (dos && toma) throw new Error('lanza: `recoge` es para pelotas que caben en una mano; antes, usa levanta()');
  if (dos) { const L = (p.ficha.brazo[0] + p.ficha.brazo[1]) * p.grupo.scale.y; const y0 = (p.alto + p.ficha.hombro[1]) * p.grupo.scale.y; const cuerpo = (p.frente?.(0.4) || 0) * p.grupo.scale.y; const libreYa = { kf: 0, ka: 0, posef: 'relajada', posea: 'relajada', emo: 'calma' };
    const pega = (p.vestido?.radio || p.rTorso)(0.2) * (p.ficha.hondo || 0.8) * p.grupo.scale.y + cuerpo + r + 0.025; const minimo = (y, q) => pega + Math.max(0, y - p.alto * p.grupo.scale.y * (1 + (q.cad?.[1] || 0))) * Math.sin(Math.max(0, q.inclina || 0));
    claves = correr(DOS[estilo].map(({ c, abre, suelta: fuera, ...q }) => ({ kf: 1, ka: 1, posef: 'copa', posea: 'copa', of: [-0.9, -0.6, -0.2], oa: [-0.9, -0.6, -0.2], ...q, ...(c && entrePalmas(p, [0, y0 + c[0] * L, Math.max(c[1] * L + cuerpo, minimo(y0 + c[0] * L, q)) + (q.cad?.[2] || 0) * p.alto * p.grupo.scale.y], r, { arriba: estilo === 'abajo' ? 0.1 : 0.55, extra: abre || 0 })), ...(fuera && libreYa) })), t, ritmo); }
  const T0 = claves[0].t; const agarra = T0 - 0.85; let nacen = T0 - 0.25;
  if (toma) { const rec = correr(clavesRecoger(p, r, o), agarra); nacen = rec[0].t; claves = [...rec, ...claves]; } else if (!dos) claves = [{ t: T0 - 0.05, posef: pose, ...Object.fromEntries(['mf', 'df', 'nf', 'of', 'ma', 'da', 'na', 'oa'].filter((k) => molde[0][k]).map((k) => [k, molde[0][k]])) }, ...claves];
  claves = completa(claves, p); if (cara) claves.forEach((c) => { delete c.emo; c.emo = cara; });
  const rapido = Math.abs(u - t) < 0.45; const S = resolver(p, claves, t, o); const sale = dos ? entreManos(p, S.manos) : bolaEn(p, S.manos.f, r); const vuela = vuelo({ de: sale.toArray(), a, t0: t, alto: alto ?? (v ? null : estilo === 'abajo' ? 0.35 : null), v: v ?? (alto === null && estilo === 'arriba' ? 8 : null), piso: pisoBola, radio: r, ...(rebote !== undefined && { rebote }) });
  const R = aplicar(p, resolver(p, claves, u, o), u, rapido, t); const enMano = u < t && (!toma || u >= agarra);
  if (enMano && dos) ponerCentro(bola, entreManos(p, R.manos).toArray()); else if (enMano) { const m = R.manos.f; const c = bolaEn(p, m, r); const b = new THREE.Matrix4().makeBasis(m.dedos.clone().cross(m.palma), m.dedos, m.dedos.clone().cross(m.palma).cross(m.dedos)); ponerCentro(bola, c.toArray(), new THREE.Quaternion().setFromRotationMatrix(b)); }
  else if (u < t) ponerCentro(bola, dondeRecoge(p, { ...o, radio: r })); else vuela.poner(bola, u);
  const z = girar([0, 0, claves.at(-1).cad[2] * R.P], g); return { ...vuela, suelta: t, empieza: nacen, acaba: claves.at(-1).t, fin: [en[0] + z[0], en[1] + z[2]], rumbo: g, enMano, manos: dos ? ['I', 'D'] : [lado], rapido };
}

/* ---------- atrapar */
/** Dónde junta las manos para atrapar una pelota: el `a` de quien la lanza. altura: 'pecho' | 'cara' | 'abajo'. */
export function puntoDeAtrapar(p, { en = [0, 0], giro = 0, piso = 0, altura = 'pecho' } = {}) { const F = p.ficha; const e = p.grupo.scale.y; const L = F.brazo[0] + F.brazo[1]; const y = { pecho: -0.26, cara: 0.12, abajo: -0.66 }[altura]; if (y === undefined) throw new Error(`atrapar: altura «${altura}»: hay pecho, cara, abajo`); const q = girar([0, 0, L * e * 0.80], giro); return [en[0] + q[0], piso + (p.alto + F.hombro[1] + y * L) * e, en[1] + q[2]]; }
/**
 * Atrapa con las dos manos la pelota de `viene` (lo que devolvió lanza, patea, batea o vuelo): sus manos se adelantan, ceden hacia el pecho y se la queda. Se llama después de quien la lanzó.
 * El vuelo debe llegar a puntoDeAtrapar() con los mismos en, giro y altura. Devuelve { atrapada, tiene }.
 */
export function atrapa(p, u, bola, { en = [0, 0], giro = 0, piso = 0, viene, altura = 'pecho', cara, despues = 'feliz' } = {}) {
  if (!viene) throw new Error('atrapa: falta `viene`, el vuelo de la pelota'); const r = medidaDe(bola).radio; const t = viene.llega; const e = p.grupo.scale.y; const o = { en, giro, piso, lado: 'D' };
  const meta = puntoDeAtrapar(p, { en: [0, 0], giro: 0, piso: 0, altura }); 
  const manos = (c, extra = 0) => entrePalmas(p, c, r, { arriba: altura === 'abajo' ? -0.75 : 0.55, extra });
  const pecho = [0, (p.alto + p.ficha.hombro[1] - 0.36 * (p.ficha.brazo[0] + p.ficha.brazo[1])) * e - Math.max(0, r - 0.05) * 1.3, 0]; const F = p.ficha; pecho[2] = ((p.vestido?.radio || p.rTorso)(F.hombro[1] * 0.6) * (F.hondo || 0.8) + (p.frente?.(F.hombro[1] * 0.6) || 0) + 0.05) * e + r + 0.075; const antes = Math.max(viene.t0 + 0.05, t - 0.55);
  const codos = { of: [-0.9, -0.7, -0.1], oa: [-0.9, -0.7, -0.1], posef: 'copa', posea: 'copa' };
  const claves = completa([{ t: antes - 0.35, emo: cara || 'determinado' }, { t: antes, cad: [0, -0.07, 0], inclina: 0.10, rf: [-0.3, 0.25, 1], ra: [0.3, 0.25, 1], pf: [-0.16, 0, 0.015, -0.15, 0], pa: [0.16, 0, 0.015, 0.15, 0], kf: 0.6, ka: 0.6, ...manos([meta[0], meta[1], meta[2]], 0.09), ...codos },
    { t: t - 0.07, kf: 1, ka: 1, inclina: 0.13, ...manos(meta, 0.05) }, { t, kf: 1, ka: 1, ...manos(meta) }, { t: t + 0.03, ...manos([meta[0], meta[1] - 0.004, meta[2] - 0.03]) },
    { t: t + 0.22, inclina: 0.06, cad: [0, -0.09, -0.03], ...manos(pecho), emo: cara || 'sorpresa' }, { t: t + 0.75, cad: [0, 0, 0], inclina: 0, emo: cara || despues }, { t: t + 1.0, ...manos(pecho) }], p);
  const R = resolver(p, claves, u, o); const hacia = viene.en(Math.min(u, t)); const v = V3(...hacia).sub(V3(R.cad[0], piso + (p.alto + F.cabezaY) * e, R.cad[2])).applyAxisAngle(V3(0, 1, 0), -giro); const k = suave((u - viene.t0 + 0.1) / 0.25) * (1 - suave((u - t - 0.6) / 0.4)); // no pierde de vista la pelota
  if (v.length() > 0.2) R.cab = [lim(-Math.atan2(v.y, Math.hypot(v.x, v.z)), -0.45, 0.40) * k, lim(Math.atan2(v.x, v.z), -0.7, 0.7) * k, 0];
  const rapido = Math.abs(u - t) < 0.3; aplicar(p, R, u, rapido, t); const tiene = u >= t; if (tiene) ponerCentro(bola, entreManos(p, R.manos).toArray(), viene.giro(t));
  return { atrapada: t, tiene, rapido };
}

/* ---------- patear */
/**
 * Patea `bola`, quieta en `pelota` [x, z], hacia `a` [x, y, z]. t: segundo del golpe. Llega con dos pasos desde atrás (empieza en `desde`, 1 s antes), planta un pie al lado y le da con el empeine.
 * Devuelve el vuelo, más { empieza, acaba, desde: [x, z], fin: [x, z], giro }.
 */
export function patea(p, u, bola, { pelota = [0, 0], a, t = 1.4, lado = 'D', alto = null, v = null, piso = 0, rebote = 0.6, cara } = {}) {
  if (!a) throw new Error('patea: falta `a`, el punto [x, y, z] al que va la pelota'); const r = medidaDe(bola).radio; const e = p.grupo.scale.y; const P = p.alto * e; const giro = Math.atan2(a[0] - pelota[0], a[2] - pelota[1]); const o = { en: pelota, giro, piso, lado }; const z = zapato(p); const R1 = r / P;
  const punta = 0.62; const largo = (z.d * Math.cos(punta) * e) / P; const pisa = R1 + 0.13; // pie de apoyo al lado, sin tocar la pelota
  const suela = Math.max(0.012, R1 * 0.95 - 0.05); const golpe = [0, suela, -(R1 + largo), 0, punta];
  const abre = { da: [-0.2, -0.3, 0.8], na: [0, -1, -0.2], df: [-0.2, -0.8, -0.3], nf: [0.8, -0.3, 0], oa: [-0.6, -0.6, -0.4], of: [-0.5, 0, -1] };
  let claves = completa([
    { t: -1.05, cad: [-0.06, 0, -1.30], pf: [-0.18, 0, -1.285, -0.1, 0], pa: [0.06, 0, -1.285, 0.1, 0], emo: 'determinado' },
    { t: -0.88, cad: [-0.05, -0.04, -1.18], inclina: 0.12, pf: [-0.17, 0.07, -1.06, 0, 0.1], pa: [0.06, 0, -1.285, 0.1, 0.25] },
    { t: -0.70, cad: [-0.04, -0.05, -0.92], inclina: 0.14, pf: [-0.16, 0, -0.76, 0, -0.1], pa: [0.07, 0.05, -1.20, 0.05, 0.8], mf: [-0.10, -0.88, -0.22], ma: [-0.10, -0.82, 0.34] },
    { t: -0.44, cad: [-0.02, -0.06, -0.60], inclina: 0.10, pf: [-0.16, 0, -0.76, 0, 0.45], pa: [0.12, 0.12, -0.48, 0, 0], mf: [-0.10, -0.80, 0.30], ma: [-0.25, -0.70, -0.30] },
    { t: -0.21, cad: [0.05, -0.09, -0.30], inclina: 0.02, tuerce: -0.22, lado: 0.04, pa: [pisa, 0, -0.10, 0.02, 0], pf: [-0.10, 0.27, -0.86, -0.1, 1.25], rf: [-0.25, -0.1, 1], mf: [-0.35, -0.70, -0.32], ma: [-0.42, -0.30, 0.55], ...abre, emo: 'esfuerzo' },
    { t: -0.07, cad: [0.06, -0.09, -0.16], inclina: 0, pf: [-0.05, suela + 0.10, -(R1 + largo) - 0.30, 0, 0.95], rf: [-0.15, 0.2, 1] },
    { t: 0, cad: [0.06, -0.08, -0.12], inclina: -0.04, tuerce: 0.05, pf: golpe },
    { t: 0.13, cad: [0.06, -0.07, -0.08], inclina: -0.12, tuerce: 0.22, pf: [0.0, 0.30, 0.46, 0, 0.25], ma: [-0.35, -0.55, -0.20], mf: [-0.35, -0.40, 0.45] },
    { t: 0.30, cad: [0.06, -0.05, -0.06], inclina: -0.14, pf: [0.0, 0.50, 0.58, 0, -0.1], pa: [pisa, 0, -0.10, 0.02, 0.12] },
    { t: 0.72, cad: [0.03, -0.04, 0.03], inclina: 0.06, tuerce: 0, lado: 0, pf: [-0.09, 0, 0.16, -0.05, 0], pa: [pisa, 0, -0.10, 0.02, 0.2], rf: DE_PIE.rf, mf: [-0.12, -0.88, 0.12], ma: [-0.12, -0.88, 0.10], da: CAIDO.d, na: CAIDO.n, oa: CAIDO.o, df: CAIDO.d, nf: CAIDO.n, of: CAIDO.o, emo: 'determinado' },
    { t: 0.95, cad: [0.02, -0.02, 0.10], pa: [0.15, 0.05, 0.04, 0.05, 0.2] },
    { t: 1.20, cad: [0.03, 0, 0.145], inclina: 0, pa: [0.15, 0, 0.16, 0.1, 0], mf: CAIDO.m, ma: CAIDO.m }], p);
  if (cara) claves.forEach((c) => { c.emo = cara; }); claves = correr(claves, t); const vuela = vuelo({ de: [pelota[0], piso + r, pelota[1]], a, t0: t, alto: alto, v: v ?? (alto === null ? 11 : null), piso, radio: r, rebote });
  const rapido = Math.abs(u - t) < 0.45; aplicar(p, resolver(p, claves, u, o), u, rapido, t); vuela.poner(bola, Math.max(u, t)); if (u < t) ponerCentro(bola, [pelota[0], piso + r, pelota[1]]); const S = lado === 'I' ? -1 : 1; const sitio = (x, w) => { const q = girar([x * S * P, 0, w * P], giro); return [pelota[0] + q[0], pelota[1] + q[2]]; };
  return { ...vuela, empieza: claves[0].t, acaba: claves.at(-1).t, desde: sitio(-0.06, -1.30), fin: sitio(0.03, 0.145), rumbo: giro, rapido };
}

/* ---------- batear */
/** Medidas del bate para esta persona: largo, dónde agarra cada mano y dónde pega. */
const BATE = (p) => { const L = (p.ficha.brazo[0] + p.ficha.brazo[1]) * p.grupo.scale.y; return { largo: L * 1.62, abajo: 0.055 * L / 0.485 + 0.02, pega: L * 1.30 }; };
/** Cabeza grande y brazos cortos (niños): el bate espera más tumbado y hacia fuera, para no rozarla. */
const swingDe = (p) => { const F = p.ficha; const q = lim(((F.R * (F.esc || 1)) / (F.brazo[0] + F.brazo[1]) - 0.42) / 0.28); return SWING.map((c) => (c.t < -0.15 ? { ...c, az: mez(c.az, -112, q), el: mez(c.el, 30, q) } : { ...c })); };
export const largoDeBate = (p) => BATE(p).largo;
// az: hacia dónde apunta el bate desde las manos (grados; 0 al frente, + hacia quien lanza); el: cuánto sube. g: manos, en largos de brazo desde el centro de los hombros.
const SWING = [
  { t: -1.60, g: [-0.20, -0.14, 0.64], az: -138, el: 56, cad: [0, -0.07, 0], giro: 0.12, inclina: 0.12, cab: [0, 1.0, 0], pf: [-0.23, 0, 0, -0.05, 0], pa: [0.23, 0, 0, 0.35, 0], rf: [-0.25, 0.25, 1], ra: [0.25, 0.25, 1], emo: 'determinado' },
  { t: -0.80, g: [-0.20, -0.12, 0.64], az: -136, el: 58 },
  { t: -0.45, g: [-0.28, -0.12, 0.66], az: -142, el: 50, cad: [-0.06, -0.09, 0], giro: -0.02, tuerce: -0.14, cab: [0, 1.15, 0], pa: [0.17, 0.09, 0.02, 0.35, 0.15] },
  { t: -0.20, g: [-0.16, -0.22, 0.70], az: -128, el: 32, cad: [-0.01, -0.11, 0], giro: 0.12, tuerce: -0.10, pa: [0.30, 0, 0.02, 0.6, 0] },
  { t: -0.09, g: [0.06, -0.33, 0.80], az: -88, el: 6, cad: [0.03, -0.11, 0.01], giro: 0.38, tuerce: 0, cab: [0.12, 0.85, 0], pf: [-0.23, 0, 0, 0.35, 0.4], emo: 'esfuerzo' },
  { t: 0, g: [0.14, -0.40, 0.70], az: 0, el: -6, cad: [0.06, -0.10, 0.01], giro: 0.62, tuerce: 0.14, inclina: 0.10, cab: [0.16, 0.45, 0], pf: [-0.23, 0, 0, 0.7, 0.7] },
  { t: 0.08, g: [0.50, -0.32, 0.60], az: 72, el: 2, giro: 0.84, tuerce: 0.24 },
  { t: 0.09, mf: [-0.35, -0.20, 0.82], df: [-0.2, 0, 1], nf: [0.6, -0.8, 0], posef: 'agarre' },
  { t: 0.18, g: [0.74, -0.16, 0.20], az: 135, el: 16, cad: [0.09, -0.08, 0.01], giro: 1.02, tuerce: 0.32, inclina: 0.04, cab: [0, 0.15, 0], pf: [-0.21, 0, 0.02, 0.95, 0.9] },
  { t: 0.36, g: [0.76, -0.04, -0.04], az: 184, el: 32, posef: 'abierta', giro: 1.12, tuerce: 0.36, cab: [-0.06, 0.08, 0] },
  { t: 0.75, g: [0.76, -0.04, -0.04], az: 187, el: 34 },
  { t: 1.05, g: [0.74, -0.42, -0.30], az: 120, el: 4, giro: 1.12, mf: [-0.25, -0.60, 0.55], posef: 'relajada' },
  { t: 1.50, mf: [-0.23, -0.955, 0.16], df: CAIDO.d, nf: CAIDO.n, g: [0.62, -0.74, -0.34], az: 62, el: -28, cad: [0.05, -0.02, 0.03], giro: 1.0, tuerce: 0, inclina: 0.02, cab: [0, 0, 0], pf: [-0.10, 0, 0.10, 0.95, 0.15], emo: 'determinado' },
];
/** Eje del bate y punto medio de las manos, en metros desde el sitio del bateador. */
function bateEn(p, c) { const a = (c.az * Math.PI) / 180; const h = (c.el * Math.PI) / 180; const L = (p.ficha.brazo[0] + p.ficha.brazo[1]) * p.grupo.scale.y; return { eje: [Math.sin(a) * Math.cos(h), Math.sin(h), Math.cos(a) * Math.cos(h)], g: [c.g[0] * L, (p.alto + p.ficha.hombro[1]) * p.grupo.scale.y + c.g[1] * L, c.g[2] * L] }; }
/** Dónde le pega a la pelota: el `a` de quien la lanza. haciaLanzador: hacia dónde queda quien lanza [x, z], desde el bateador. */
export function puntoDeBateo(p, { en = [0, 0], lanzador = [1, 0], piso = 0, lado = 'D', radio = 0.037 } = {}) {
  const S = lado === 'I' ? -1 : 1; const dx = lanzador[0] - en[0]; const dz = lanzador[1] - en[1]; const g = Math.atan2(-dz * S, dx * S); const c = SWING.find((q) => q.t === 0); const { eje, g: m } = bateEn(p, c); const k = BATE(p); const q = m.map((v, i) => v + eje[i] * (k.pega - k.abajo)); q[0] += radio + 0.030; q[0] *= S; const w = girar([q[0], 0, q[2]], g); return [en[0] + w[0], piso + q[1], en[1] + w[2]];
}
/**
 * Batea la pelota de `viene` (que debe llegar a puntoDeBateo() con los mismos en, lanzador y lado) hacia `a`. bate: crearBate({ para: persona }), con el origen en el pomo y el eje hacia +y.
 * lado 'D': diestro, su hombro izquierdo mira a quien lanza. Sin `viene`, batea al aire en `t`. Devuelve el vuelo del batazo, más { golpe, falla }.
 */
export function batea(p, u, bate, bola, { en = [0, 0], lanzador = [1, 0], a, viene = null, t = viene?.llega ?? 2, alto = null, v = null, piso = 0, lado = 'D', falla = false, rebote = 0.5, cara } = {}) {
  const S = lado === 'I' ? -1 : 1; const giro = Math.atan2(-(lanzador[1] - en[1]) * S, (lanzador[0] - en[0]) * S); const k = BATE(p); const E = escalaDe(p); const o = { en, giro, piso, lado }; const base = correr(swingDe(p), t); if (cara) base.forEach((c) => { c.emo = cara; });
  // al rematar suelta la mano fuerte: con las dos, los antebrazos se cruzarían
  const claves = completa(base.map((c) => ({ posef: 'agarre', posea: 'agarre', ka: 1, ...c, kf: c.t - t > 0.12 ? 0 : 1 })), p); const c = pista(claves, u); const { eje, g } = bateEn(p, c); const A = V3(...eje).normalize(); const sep = 0.098 * E; // de una mano a la otra
  const previa = resolver(p, claves.map((q) => ({ ...q, kf: 0, ka: 0 })), u, { ...o, en: [0, 0], giro: 0, piso: 0, lado: 'D' }); const L = previa.L * p.grupo.scale.y; const H = [previa.manos.f.hombro, previa.manos.a.hombro]; const medio = H[0].clone().add(H[1]).multiplyScalar(0.5);
  // al pegar, el pecho gira sobre el brazo de delante: su codo sale hacia delante para que el antebrazo no entre en el cuerpo
  const x1 = u - t; const saca = suave((x1 + 0.22) / 0.12) * suave((0.47 - x1) / 0.22); const eje1 = H[1].clone().sub(H[0]).normalize(); const alFrente = eje1.clone().cross(V3(0, 1, 0)).normalize();
  const mano = (s, corre) => { const q = V3(...g).addScaledVector(A, corre); const S1 = H[s < 0 ? 0 : 1]; const k1 = s > 0 ? saca : 0; const polo = S1.clone().sub(medio).normalize().multiplyScalar(mez(0.75, 0.4, k1)).add(V3(0, mez(-0.8, -0.5, k1), 0)).addScaledVector(alFrente, 0.8 * k1); const codo = articula(S1, q, L * 0.51, L * 0.49, polo, 0.03).E; const d = q.clone().sub(codo); d.addScaledVector(A, -d.dot(A)).normalize(); const n = s < 0 ? A.clone().cross(d) : d.clone().cross(A); return { w: munecaPara(p, q.toArray(), d.toArray(), n.toArray(), s, HUECO), d: d.toArray(), n: n.toArray(), o: polo.applyQuaternion(previa.Q.clone().multiply(previa.qT).invert()).toArray() }; };
  const f = mano(-1, sep / 2); const b = mano(1, -sep / 2); const fijo = { wf: f.w, gf: f.d, hf: f.n, wa: b.w, ga: b.d, ha: b.n, of: f.o, oa: [-b.o[0], b.o[1], b.o[2]], libre: 1 };
  const R = aplicar(p, resolver(p, claves.map((q) => ({ ...q, ...fijo, ...(!q.kf && { of: [-1, 0, -0.2] }) })), u, o), u, Math.abs(u - t) < 0.4, t);
  const M = raizDe(bate); const ejeM = V3(...girar([A.x * S, A.y, A.z], giro)); M.quaternion.setFromUnitVectors(V3(0, 1, 0), ejeM); M.position.set(...R.mundo([g[0] * S, g[1], g[2]])).addScaledVector(ejeM, -(k.abajo + sep / 2)); M.updateMatrixWorld(true);
  const r = { golpe: t, falla, empieza: claves[0].t, acaba: claves.at(-1).t, giro, sujeta: c.kf > 0.97 ? ['I', 'D'] : ['I'], rapido: Math.abs(u - t) < 0.35 }; if (!bola || !viene) return r;
  if (falla) { if (u >= t) viene.poner(bola, u); return { ...viene, ...r }; } if (!a) throw new Error('batea: falta `a`, a dónde va la pelota (o falla: true)');
  const sale = vuelo({ de: viene.en(t), a, t0: t, alto: alto, v: v ?? (alto === null ? 14 : null), piso, radio: medidaDe(bola).radio, rebote }); if (u >= t) sale.poner(bola, u); return { ...sale, ...r };
}

/* ---------- caer y levantarse. En largos de pierna; la cadera a y = -1 descansa en el suelo sea cual sea su cuerpo */
const plano = (x, z, d = [0, -0.05, 1]) => ({ w: [x, 0.03, z], d, n: [0, -1, -0.05] });
const CAIDAS = {
  atras: { // el pie se le va hacia delante: sentón, espalda y cabeza
    cae: [{ t: 0, emo: 'calma' },
      { t: 0.16, cad: [0, -0.03, -0.05], vuelco: -0.14, inclina: 0.12, pf: [-0.12, 0.07, 0.34, -0.05, -0.5], mf: [-0.55, -0.30, 0.42], ma: [-0.55, -0.20, 0.50], df: [-0.4, 0.3, 0.9], da: [-0.4, 0.3, 0.9], nf: [0.1, -1, 0], na: [0.1, -1, 0], of: [-0.8, -0.5, -0.2], oa: [-0.8, -0.5, -0.2], posef: 'abierta', posea: 'abierta', emo: 'susto' },
      { t: 0.34, cad: [0, -0.30, -0.20], vuelco: -0.42, inclina: 0.20, pf: [-0.12, 0.24, 0.50, 0, -0.7], pa: [0.12, 0, 0.10, 0.1, -0.2], mf: [-0.60, 0.05, 0.40], ma: [-0.60, 0.12, 0.40] },
      { t: 0.56, golpe: true, cad: [0, -1, -0.42], vuelco: -0.62, inclina: 0.16, pf: [-0.14, 0.34, 0.36, 0, -0.9], pa: [0.13, 0.06, 0.32, 0.1, -0.5], rf: [-0.1, 1, 0.6], ra: [0.1, 1, 0.6], mf: [-0.62, -0.40, -0.10], ma: [-0.62, -0.40, -0.10], cab: [0.30, 0, 0] },
      { t: 0.80, golpe: true, vuelco: -1.52, inclina: 0, cad: [0, -1, -0.45], pf: [-0.15, 0.30, 0.38, 0, -1.0], pa: [0.14, 0.12, 0.42, 0.1, -0.9], cab: [0.34, 0, 0], kf: 1, ka: 1, brazos: true },
      { t: 1.02, golpe: true, cab: [-0.04, 0.10, 0], pf: [-0.17, 0, 0.42, -0.15, -1.1], pa: [0.16, 0, 0.45, 0.15, -1.25], emo: 'asco' },
      { t: 1.35, pf: [-0.17, 0, 0.43, -0.2, -1.2], pa: [0.17, 0, 0.45, 0.2, -1.3], cab: [-0.04, 0.25, 0.05] }],
    suelo: (P, h) => ({ f: plano(-0.56 * P, (-0.45 - 0.42 * h) * P, [-0.8, -0.05, -0.2]), a: plano(0.56 * P, (-0.45 - 0.36 * h) * P, [0.8, -0.05, 0.1]) }),
    sube: [{ t: 0, emo: 'cansado' },
      { t: 0.55, cad: [0, -1, -0.45], vuelco: -0.95, inclina: 0.35, cab: [0.25, 0, 0], pf: [-0.14, 0, 0.16, -0.05, 0], pa: [0.14, 0, 0.20, 0.05, 0], rf: [-0.2, 1, 0.5], ra: [0.2, 1, 0.5], apoya: 1, emo: 'esfuerzo' },
      { t: 1.00, cad: [0, -1, -0.42], vuelco: -0.24, inclina: 0.42, cab: [0, 0, 0], pf: [-0.15, 0, 0.05, -0.12, 0], pa: [0.15, 0, 0.07, 0.12, 0], kf: 0, ka: 0, mf: [-0.42, -0.62, 0.30], ma: [-0.42, -0.62, 0.30], df: [-0.2, -0.5, 0.8], da: [-0.2, -0.5, 0.8], nf: [0, -0.8, -0.5], na: [0, -0.8, -0.5], rf: [-0.35, 0.8, 0.7], ra: [0.35, 0.8, 0.7] },
      { t: 1.42, cad: [0, -0.70, -0.16], vuelco: 0, inclina: 0.80, cab: [-0.30, 0, 0], kf: 0, ka: 0, pf: [-0.15, 0, 0.05, -0.12, 0.12], pa: [0.15, 0, 0.07, 0.12, 0.12], mf: [-0.14, 0.22, 0.88], ma: [-0.14, 0.26, 0.86], df: [0, -0.1, 1], da: [0, -0.1, 1], nf: [0.3, -1, 0], na: [0.3, -1, 0], of: [-0.8, -0.5, -0.3], oa: [-0.8, -0.5, -0.3] },
      { t: 1.95, cad: [0, -0.22, 0.0], inclina: 0.52, cab: [-0.22, 0, 0], pf: [-0.15, 0, 0.05, -0.12, 0], pa: [0.15, 0, 0.07, 0.12, 0], mf: [-0.22, -0.30, 0.82], ma: [-0.22, -0.30, 0.82] },
      { t: 2.45, cad: [0, 0, 0.045], inclina: 0, cab: [0, 0, 0], rf: DE_PIE.rf, ra: DE_PIE.ra, pf: [-0.14, 0, 0.05, -0.1, 0], pa: [0.14, 0, 0.07, 0.1, 0], fin: true }],
    fin: [0, 0.045],
  },
  frente: { // tropieza: las manos frenan, luego rodillas y pecho
    cae: [{ t: 0, emo: 'calma' },
      { t: 0.15, cad: [0, -0.02, 0.10], vuelco: 0.16, inclina: 0.10, pf: [-0.12, 0.03, -0.06, 0, 0.7], mf: [-0.20, -0.45, 0.60], ma: [-0.20, -0.35, 0.66], df: [0, 0.5, 0.9], da: [0, 0.5, 0.9], nf: [0, -0.8, 0.5], na: [0, -0.8, 0.5], of: [-0.9, -0.3, -0.2], oa: [-0.9, -0.3, -0.2], posef: 'abierta', posea: 'abierta', emo: 'susto' },
      { t: 0.34, cad: [0, -0.18, 0.30], vuelco: 0.58, inclina: 0.14, cab: [-0.40, 0, 0], pf: [-0.12, 0.03, -0.14, 0, 1.2], pa: [0.12, 0, 0.0, 0, 0.9], mf: [-0.12, 0.18, 0.84], ma: [-0.12, 0.18, 0.84] },
      { t: 0.54, golpe: true, cad: [0, -0.56, 0.42], vuelco: 1.14, inclina: 0.08, cab: [-0.62, 0, 0], pf: [-0.13, 0, -0.14, 0, 1.6], pa: [0.13, 0, -0.10, 0, 1.5], rf: [-0.1, -0.6, 1], ra: [0.1, -0.6, 1], kf: 1, ka: 1, brazos: true },
      { t: 0.74, golpe: true, cad: [0, -1, 0.46], vuelco: 1.55, inclina: 0, cab: [-0.42, 0.35, 0], pf: [-0.14, 0.10, -0.38, 0, 2.3], pa: [0.14, 0.05, -0.39, 0, 2.3] },
      { t: 0.95, cab: [-0.30, 0.62, 0], pf: [-0.15, 0, -0.40, 0.15, 2.5], pa: [0.15, 0, -0.40, -0.15, 2.5], emo: 'asco' },
      { t: 1.35 }],
    suelo: (P, h) => ({ f: plano(-0.40 * P, (0.46 + 0.72 * h) * P, [0.12, -0.05, 1]), a: plano(0.40 * P, (0.46 + 0.72 * h) * P, [0.12, -0.05, 1]) }),
    sube: [{ t: 0, emo: 'cansado' },
      { t: 0.40, cad: [0, -0.86, 0.40], vuelco: 1.30, cab: [-0.45, 0.1, 0], emo: 'esfuerzo' },
      { t: 0.85, cad: [0, -0.48, 0.30], vuelco: 1.30, inclina: 0.12, cab: [-0.42, 0, 0], pf: [-0.13, 0, -0.16, 0, 2.2], pa: [0.13, 0, -0.16, 0, 2.2], rf: [-0.1, -0.5, 1], ra: [0.1, -0.5, 1] },
      { t: 1.25, cad: [0.02, -0.46, 0.30], vuelco: 0.70, inclina: 0.24, cab: [-0.36, 0, 0], pf: [-0.17, 0.05, 0.22, -0.1, 0.2], rf: [-0.4, 0.5, 1], pa: [0.13, 0, -0.16, 0, 1.9], ra: [0.1, -0.35, 1], kf: 0, ka: 0, mf: [-0.24, -0.30, 0.80], ma: [-0.24, -0.45, 0.72], df: [0, -0.4, 0.9], da: [0, -0.4, 0.9], nf: [0, -0.9, -0.4], na: [0, -0.9, -0.4] },
      { t: 1.62, cad: [0.01, -0.40, 0.34], vuelco: 0.10, inclina: 0.50, cab: [-0.22, 0, 0], pf: [-0.17, 0, 0.52, -0.1, 0], rf: [-0.2, 0.4, 1], pa: [0.12, 0, -0.14, 0, 1.25], kf: 0, ka: 0, mf: [-0.20, -0.10, 0.85], ma: [-0.30, -0.70, 0.30], df: [0.1, -0.5, 0.9], nf: [0, -0.9, -0.5], da: [0, -0.7, 0.7], na: [0.8, -0.4, -0.3], of: [-0.9, -0.2, -0.3], oa: [-0.9, -0.2, -0.3] },
      { t: 2.05, cad: [0, -0.14, 0.44], vuelco: 0, inclina: 0.36, pa: [0.13, 0.05, 0.20, 0, 0.6], ra: DE_PIE.ra, mf: [-0.22, -0.60, 0.60], ma: [-0.20, -0.88, 0.10] },
      { t: 2.50, cad: [0, 0, 0.51], inclina: 0, cab: [0, 0, 0], pf: [-0.13, 0, 0.52, -0.1, 0], pa: [0.13, 0, 0.52, 0.1, 0], rf: DE_PIE.rf, fin: true }],
    fin: [0, 0.51],
  },
  lado: { // se va de costado: cadera, antebrazo y hombro
    cae: [{ t: 0, emo: 'calma' },
      { t: 0.18, cad: [-0.09, -0.03, 0], rueda: 0.16, lado: -0.12, pa: [0.16, 0.08, 0.03, 0.1, 0.3], mf: [-0.70, -0.45, 0.22], ma: [-0.72, 0.10, 0.20], df: [-0.8, -0.3, 0.4], da: [-0.8, 0.4, 0.3], nf: [0, -1, -0.2], na: [0, -1, 0], of: [-0.4, -0.7, -0.6], oa: [-0.4, -0.8, -0.4], posef: 'abierta', posea: 'abierta', emo: 'susto' },
      { t: 0.38, cad: [-0.26, -0.34, 0], rueda: 0.62, lado: -0.10, pf: [-0.10, 0, 0.03, -0.1, 0.2], pa: [0.30, 0.16, 0.05, 0, 0.4], rf: [-0.5, 0.3, 1], ra: [0.1, 0.3, 1] },
      { t: 0.58, golpe: true, cad: [-0.42, -1, -0.02], rueda: 1.02, lado: 0, pf: [0.20, 0, 0.26, 0.5, 0.5], pa: [0.42, 0.14, 0.14, 0.4, 0.5], rf: [-0.4, 0.05, 1], ra: [-0.3, 0.3, 1], kf: 1, brazos: true, ka: 0, ma: [-0.25, -0.10, 0.80], cab: [0, 0, -0.3] },
      { t: 0.80, golpe: true, cad: [-0.44, -1, -0.02], rueda: 1.50, cab: [0.05, 0, -0.12], pf: [0.30, 0, 0.32, 1.0, 0.9], pa: [0.42, 0.10, 0.10, 1.0, 0.9], ma: [0.20, -0.52, 0.56], da: [0.5, -0.3, 0.8], na: [0.6, -0.8, 0], emo: 'asco' },
      { t: 1.35 }],
    suelo: (P, h) => ({ f: plano((-0.44 - 0.50 * h) * P, 0.42 * P, [-0.5, -0.05, 0.8]), a: null }),
    sube: [{ t: 0, emo: 'cansado' },
      { t: 0.50, cad: [-0.42, -1, -0.04], rueda: 0.95, inclina: 0.20, cab: [0, 0, -0.35], pf: [0.0, 0, 0.36, 0.4, 0.3], pa: [0.14, 0.04, 0.32, 0.3, 0.2], rf: [-0.3, 0.7, 1], ra: [-0.1, 0.9, 1], ka: 0, ma: [-0.10, 0.12, 0.88], emo: 'esfuerzo' },
      { t: 0.98, cad: [-0.34, -1, -0.06], rueda: 0.26, inclina: 0.46, cab: [0, 0, 0], pf: [-0.42, 0, 0.34, -0.1, 0], pa: [-0.14, 0, 0.36, 0.12, 0], rf: [-0.35, 0.8, 0.7], ra: [0.3, 0.8, 0.7], kf: 0, mf: [-0.42, -0.55, 0.40], df: [-0.2, -0.4, 0.9], nf: [0, -0.9, -0.4] },
      { t: 1.42, cad: [-0.29, -0.70, 0.16], rueda: 0, inclina: 0.80, cab: [-0.30, 0, 0], kf: 0, ka: 0, pf: [-0.43, 0, 0.34, -0.12, 0.12], pa: [-0.14, 0, 0.36, 0.12, 0.12], mf: [-0.14, 0.22, 0.88], ma: [-0.14, 0.26, 0.86], df: [0, -0.1, 1], da: [0, -0.1, 1], nf: [0.3, -1, 0], na: [0.3, -1, 0], of: [-0.8, -0.5, -0.3], oa: [-0.8, -0.5, -0.3] },
      { t: 1.95, cad: [-0.285, -0.22, 0.30], inclina: 0.52, cab: [-0.22, 0, 0], pf: [-0.43, 0, 0.34, -0.12, 0], pa: [-0.14, 0, 0.36, 0.12, 0], mf: [-0.22, -0.30, 0.82], ma: [-0.22, -0.30, 0.82] },
      { t: 2.45, cad: [-0.285, 0, 0.34], inclina: 0, cab: [0, 0, 0], rf: DE_PIE.rf, ra: DE_PIE.ra, fin: true }],
    fin: [-0.285, 0.34],
  },
};
/**
 * Se cae y, si se pide, se levanta. hacia: 'atras' (resbala), 'frente' (tropieza) o 'lado' (el de `lado`). t: cuándo pierde el equilibrio; levanta: segundo en que empieza a levantarse (al menos 1,1 s después), o null.
 * Devuelve { golpes: [{ t, que }], enSuelo, dePie, fin: [x, z] }: los golpes, para el sonido; fin, dónde queda parado.
 */
export function cae(p, u, { en = [0, 0], giro = 0, piso = 0, hacia = 'atras', t = 0.5, levanta = null, lado = 'D', cara, ritmo = 1 } = {}) {
  const C = CAIDAS[hacia]; if (!C) throw new Error(`cae: hacia «${hacia}»: hay ${Object.keys(CAIDAS).join(', ')}`); const e = p.grupo.scale.y; const P = p.alto * e; const F = p.ficha; const h = F.hombro[1] / p.alto; const S = C.suelo(P, h);
  const fija = (c) => { const { brazos, apoya, fin, ...q } = c; const r = { ...q }; if (brazos) for (const k of ['f', 'a']) if (S[k]) Object.assign(r, { [`w${k}`]: S[k].w, [`g${k}`]: S[k].d, [`h${k}`]: S[k].n });
    if (apoya) { const z = c.cad[2] - 0.30; Object.assign(r, { wf: [-0.30 * P, 0.03, z * P], wa: [0.30 * P, 0.03, z * P], gf: [-0.7, -0.05, 0.6], ga: [0.7, -0.05, 0.6], hf: [0, -1, 0], ha: [0, -1, 0], kf: 1, ka: 1, of: [-0.6, 0.2, -1], oa: [-0.6, 0.2, -1] }); }
    if (fin) Object.assign(r, { mf: CAIDO.m, ma: CAIDO.m, df: CAIDO.d, da: CAIDO.d, nf: CAIDO.n, na: CAIDO.n, of: CAIDO.o, oa: CAIDO.o, posef: 'relajada', posea: 'relajada', emo: 'alivio' }); return r; };
  const baja = correr(C.cae.map(fija), t); const enSuelo = baja.at(-1).t; let claves = baja; let dePie = null;
  if (levanta !== null) { const T = Math.max(levanta, enSuelo); const sube = correr(C.sube.map(fija), T, ritmo); claves = [...baja, ...sube.map((c, i) => (i ? c : { ...c, t: Math.max(c.t, enSuelo + 0.02) }))]; dePie = claves.at(-1).t; }
  claves = completa(claves, p); if (cara) claves.forEach((c) => { c.emo = cara; }); aplicar(p, resolver(p, claves, u, { en, giro, piso, lado }), u, u > t && u < t + 1.1, t);
  const z = lado === 'I' ? -1 : 1; const f = girar([C.fin[0] * z * P, 0, C.fin[1] * P], giro); return { golpes: baja.filter((c) => c.golpe).map((c, i) => ({ t: c.t, que: ({ atras: ['cadera', 'espalda', 'cabeza'], frente: ['manos', 'pecho'], lado: ['cadera', 'hombro'] })[hacia][i] })), enSuelo, dePie, fin: [en[0] + f[0], en[1] + f[2]], rapido: u > t && u < t + 1.1 };
}
export { ver as mirarPose, resolver, aplicar, completa, altoTobillo }; // lo demás, para ejercicios.js
