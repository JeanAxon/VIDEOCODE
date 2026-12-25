// Cinturón de tres puntos. Se ciñe al cuerpo ya posado buscando su superficie, así no lo atraviesa. Sirve delante y atrás.
// Uso: const ci = cinturon(p, 'conductora'); grupo.add(ci); … p.posar(…); ci.poner();  // después de cada posar
import * as THREE from 'three';
import { V3, aV3, malla, mate, caja, mez, lim, suave } from './malla.js';
import { PUESTO } from './cabina.js';

const ANCHO = 0.050; const GROSOR = 0.0035;
/** Cinta plana con grosor. pts: [{ p, w, n }] centro, lado y normal. */
function crearCinta(mat, n) {
  const g = new THREE.BufferGeometry(); const P = new Float32Array(n * 8 * 3); const I = []; for (let i = 0; i < n - 1; i += 1) for (let c = 0; c < 4; c += 1) { const a = (i * 8) + c * 2; I.push(a, a + 1, a + 8, a + 1, a + 9, a + 8); }
  g.setIndex(I); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); const m = malla(g, mat); m.frustumCulled = false;
  m.poner = (pts) => { pts.forEach(({ l, r, n: N }, i) => { const e = [l.clone().addScaledVector(N, GROSOR), r.clone().addScaledVector(N, GROSOR), r, l]; for (let k = 0; k < 4; k += 1) { const A = e[k]; const B = e[(k + 1) % 4]; P.set([A.x, A.y, A.z, B.x, B.y, B.z], (i * 8 + k * 2) * 3); } }); g.attributes.position.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere(); return m; };
  return m;
}
const rayo = new THREE.Raycaster();

export function cinturon(persona, puesto = 'copiloto', { color = '#858b98' } = {}) {
  const g = new THREE.Group(); const s = PUESTO[puesto][0] > 0 ? 1 : -1; const atras = puesto.startsWith('atras'); const el = persona.tipo === 'el';
  const mat = mate(color, { roughness: 0.62, sheen: 0.3, side: THREE.DoubleSide }); const crom = new THREE.MeshStandardMaterial({ color: '#cfd5da', roughness: 0.28, metalness: 0.75 }); const osc = mate('#17171c', { roughness: 0.5 });
  const NP = 64; const NC = 48; const NL = 24; const pecho = crearCinta(mat, NP); const cadera = crearCinta(mat, NC); const libre = crearCinta(mat, NL); const baja = crearCinta(mat, NL); g.add(pecho, cadera, libre, baja);
  /* anclaje alto en el pilar, con su aro; anclaje bajo junto al asiento */
  const alto = atras ? V3(s * 0.90, 1.52, -1.74) : V3(s * 0.965, 1.60, -0.43); const bajo = atras ? V3(PUESTO[puesto][0] + s * 0.34, 0.47, -1.46) : V3(PUESTO[puesto][0] + s * 0.345, 0.44, -0.20);
  const aro = new THREE.Group(); aro.position.copy(alto); /* aro: marco metálico por el que pasa la cinta (x = hacia el pecho, z = ancho), sujeto con un perno al pilar */ aro.add(caja(0.014, 0.012, 0.080, crom, 0, 0, 0, 0.005), caja(0.036, 0.014, 0.012, crom, -0.014, 0, 0.036, 0.005), caja(0.036, 0.014, 0.012, crom, -0.014, 0, -0.036, 0.005), caja(0.018, 0.016, 0.082, osc, -0.030, 0, 0, 0.007)); const placa = new THREE.Group(); placa.position.copy(alto); placa.add(caja(0.045, 0.17, 0.075, osc, s * 0.030, 0.015, 0, 0.018)); { const p = malla(new THREE.CylinderGeometry(0.016, 0.016, 0.034, 24), crom, s * 0.012, 0.014, 0); p.rotation.z = Math.PI / 2; placa.add(p); } if (!atras) { const b = crearCinta(mat, 2); const q = (y, x) => ({ n: V3(-s, 0, 0), l: V3(x, y, -ANCHO / 2), r: V3(x, y, ANCHO / 2) }); b.poner([q(-0.02, s * 0.006), q(-0.50, s * 0.050)]); placa.add(b); } g.add(aro, placa, caja(0.026, 0.045, 0.060, crom, bajo.x, bajo.y, bajo.z, 0.008));
  /* hebilla con su botón y su tallo, que baja entre el asiento y la consola; la lengüeta es la pieza donde se juntan las dos cintas */
  const hebilla = new THREE.Group(); hebilla.add(caja(0.046, 0.080, 0.026, osc, 0, -0.040, 0, 0.008), caja(0.034, 0.016, 0.029, mate('#d2281e', { roughness: 0.35 }), 0, -0.012, 0, 0.004), caja(0.022, 0.15, 0.010, osc, 0, -0.145, 0, 0.004)); g.add(hebilla);
  const lengua = new THREE.Group(); lengua.add(caja(0.068, 0.028, 0.019, osc, 0, 0, 0, 0.007), caja(0.052, 0.0045, 0.0205, crom, 0, 0.0045, 0, 0.002), caja(0.036, 0.040, 0.0045, crom, 0, -0.026, 0, 0.0018)); g.add(lengua);

  /** Busca la piel de la ropa desde fuera: pasa por el punto interior c con dirección d. */
  const busca = (mallas, c, d) => { rayo.set(c.clone().addScaledVector(d, 0.30), d.clone().negate()); rayo.far = 0.30; /* corto: el tronco nunca pasa de 0,25, y más lejos solo está la manga */ const h = rayo.intersectObjects(mallas, false); return h.length ? h[0].point.clone() : null; };
  /** guia: [[punto interior, dirección hacia fuera]] en el espacio de `marco`. Devuelve la cinta tensada, en el mundo. */
  const ceñir = (mallas, marco, guia, n) => {
    const cC = new THREE.CatmullRomCurve3(guia.map((q) => aV3(q[0])), false, 'centripetal'); const cD = new THREE.CatmullRomCurve3(guia.map((q) => aV3(q[1]).normalize().multiplyScalar(1)), false, 'centripetal'); const M = marco.matrixWorld;
    const C = []; const D = []; const h = []; for (let i = 0; i < n; i += 1) { const u = i / (n - 1); const c = cC.getPoint(u).applyMatrix4(M); const d = cD.getPoint(u).transformDirection(M); C.push(c); D.push(d); const p = busca(mallas, c, d); h.push(p ? p.sub(c).dot(d) : null); }
    for (let i = 0; i < n; i += 1) if (h[i] === null) h[i] = h[i - 1] ?? h.find((v) => v !== null) ?? 0.1;
    const P = () => h.map((v, i) => C[i].clone().addScaledVector(D[i], v)); const piso = h.slice();
    for (let k = 0; k < 90; k += 1) { const p = P(); for (let i = 1; i < n - 1; i += 1) { const m = p[i - 1].clone().add(p[i + 1]).multiplyScalar(0.5).sub(C[i]).dot(D[i]); h[i] = Math.max(piso[i], Math.min(piso[i] + 0.011, mez(h[i], m, 0.8))); } } // tensa: cruza los huecos pequeños en línea recta, sin despegarse del cuerpo
    const p = P(); return p.map((q, i) => { const t = p[Math.min(n - 1, i + 1)].clone().sub(p[Math.max(0, i - 1)]).normalize(); const N = D[i].clone().addScaledVector(t, -D[i].dot(t)).normalize(); const W = t.clone().cross(N); const orilla = (k) => { const e = q.clone().addScaledVector(W, (k * ANCHO) / 2); const c = e.clone().addScaledVector(N, -0.20); const z = busca(mallas, c, N); const a = z ? lim(z.sub(e).dot(N), -0.004, 0.012) : 0; return a; }; return { q, N, W, a: orilla(-1), b: orilla(1) }; }).map(({ q, N, W, a, b }, i) => { const e = marco === persona.torso ? 0.0100 : 0.0045; /* la del pecho siempre pasa por encima de la de la cadera */ /* en el pecho la orilla de fuera va un poco alzada: de perfil se ve cinta y no un cable */ const alza = marco === persona.torso ? 0.015 * suave((i / n - 0.12) / 0.15) * suave((0.80 - i / n) / 0.25) : 0; const la = W.x * s > 0; return { p: q.clone().addScaledVector(N, e + alza / 2), n: N, l: q.clone().addScaledVector(W, -ANCHO / 2).addScaledVector(N, e + a + (la ? 0 : alza)), r: q.clone().addScaledVector(W, ANCHO / 2).addScaledVector(N, e + b + (la ? alza : 0)) }; });
  };
  /** Tramo libre entre el extremo de una cinta y un anclaje (centro y lado del anclaje). */
  const tenso = (x, B, WB, n) => Array.from({ length: n }, (_, i) => { const u = i / (n - 1); const p = x.p.clone().lerp(B, u); const W0 = x.r.clone().sub(x.l).normalize(); if (W0.dot(WB) < 0) WB = WB.clone().negate(); const W = W0.lerp(WB, u).normalize(); const t = B.clone().sub(x.p).normalize(); W.addScaledVector(t, -W.dot(t)).normalize(); let N = t.clone().cross(W).normalize(); if (N.dot(x.n) < 0) N = N.negate(); return { p, n: N, l: p.clone().addScaledVector(W, -ANCHO / 2), r: p.clone().addScaledVector(W, ANCHO / 2) }; });

  /** Lleva el último tramo de una cinta a la lengüeta, sin quiebre. desde: dónde empieza (0 a 1). */
  const remata = (pts, T, W, N, desde, alza) => pts.map((q, i) => { const k = suave((i / (pts.length - 1) - desde) / (1 - desde)); if (k <= 0) return q; const p = q.p.clone().lerp(T.clone().addScaledVector(N, alza), k); const w = q.r.clone().sub(q.l).normalize(); const w2 = w.dot(W) < 0 ? W.clone().negate() : W; w.lerp(w2, k).normalize(); const n = q.n.clone().lerp(N, k).normalize(); return { p, n, l: q.l.clone().lerp(p.clone().addScaledVector(w, -ANCHO / 2), k), r: q.r.clone().lerp(p.clone().addScaledVector(w, ANCHO / 2), k) }; });

  /** abrochado: false lo deja recogido junto al pilar (solo con el carro apagado). */
  g.poner = ({ abrochado = true } = {}) => {
    pecho.visible = cadera.visible = lengua.visible = abrochado; const lado = V3(0, 0, 1);
    if (!abrochado) { const a = { p: alto.clone(), n: V3(-s, 0, 0), l: alto.clone().add(V3(0, 0, -ANCHO / 2)), r: alto.clone().add(V3(0, 0, ANCHO / 2)) }; const med = alto.clone().lerp(bajo, 0.45); libre.poner(tenso(a, med, lado, NL)); baja.poner(tenso({ ...a, p: med }, bajo, lado, NL)); hebilla.position.set(PUESTO[puesto][0] - s * 0.27, 0.60, PUESTO[puesto][2] - 0.03); hebilla.quaternion.identity(); return g; }
    const { grupo, torso, telas } = persona; grupo.updateWorldMatrix(true, true); for (const m of [...telas.torso, ...telas.cadera]) { m.geometry.computeBoundingSphere(); m.geometry.boundingBox = null; }
    const k = el ? 1.18 : 1; const w = el ? 0.155 : 0.105; const yH = el ? 0.70 : 0.66;
    const pe = ceñir(telas.torso, torso, [[[s * w * 1.12, yH - 0.03, -0.045], [s * 0.10, 0.80, -0.62]], [[s * w, yH - 0.04, -0.01], [s * 0.05, 1, 0.15]], [[s * w * 0.82, yH - 0.095, 0], [0, 0.45, 0.9]], [[-s * 0.010, 0.50, 0], [-s * 0.12, 0.05, 1]], [[-s * 0.080 * k, 0.345, 0], [-s * 0.55, 0, 0.84]], [[-s * 0.100 * k, 0.215, 0.010], [-s * 0.86, 0, 0.50]], [[-s * 0.10 * k, 0.095, 0.025], [-s * 0.97, 0, 0.28]]], NP);
    const ca = ceñir([...telas.cadera, ...telas.torso], grupo, [[[-s * 0.10 * k, 0.062, 0.035], [-s, 0.10, 0.12]], [[-s * 0.085, 0.030, 0.035], [-s * 0.70, 0.62, 0.42]], [[0, 0.01, 0.04], [0, 0.80, 0.60]], [[s * 0.08, 0.02, 0.02], [s * 0.62, 0.62, 0.50]], [[s * 0.10 * k, 0.03, 0.0], [s, 0.12, 0.25]]], NC);
    /* las dos cintas acaban dentro de la lengüeta: nunca hay un extremo suelto */ const N = ca[0].n.clone(); const T = ca[0].p.clone().addScaledVector(N, 0.006); const a = V3(0, -1, -0.22).addScaledVector(N, 0.10); a.addScaledVector(N, -a.dot(N) * 0.9).normalize(); const W = a.clone().cross(N).normalize(); const Z = W.clone().cross(a.clone().negate()).normalize();
    const pe2 = remata(pe, T, W, N, 0.80, 0.003); const ca2 = remata(ca.slice().reverse(), T, W, N, 0.80, -0.003).reverse(); const Q = new THREE.Matrix4().makeBasis(W, a.clone().negate(), Z); lengua.position.copy(T); lengua.quaternion.setFromRotationMatrix(Q); hebilla.position.copy(T).addScaledVector(a, 0.036); hebilla.quaternion.copy(lengua.quaternion);
    pecho.poner(pe2); cadera.poner(ca2); { /* el aro gira con la cinta: llega con todo su ancho y sigue por el pilar */ const fin = alto.clone().add(V3(-s * 0.012, -0.012, 0)); const t = fin.clone().sub(pe[0].p).normalize(); const W = pe[0].r.clone().sub(pe[0].l).normalize(); W.addScaledVector(t, -W.dot(t)).normalize(); if (W.z < 0) W.negate(); W.lerp(lado, 0.25).addScaledVector(t, -W.dot(t)).normalize(); const c = tenso(pe[0], fin, W, NL); libre.poner(c); const N = c[NL - 1].n.clone(); aro.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(t.clone().negate(), N, t.clone().negate().cross(N))); aro.position.copy(fin); } baja.poner(tenso(ca[NC - 1], bajo, lado, NL));
    g.updateMatrixWorld(true); return g;
  };
  return g;
}
