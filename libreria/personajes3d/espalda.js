// La espalda se dobla: el tronco se curva en arco entre la cadera y el pecho, y con él la ropa, los botones, la columna y las costillas.
//   persona.posar({ curva: [flexion, lado, giro] })   radianes que suma el pecho sobre la cadera: + redondea hacia delante, - arquea hacia atrás.
// `inclina`, `lado` y `tuerce` siguen girando el tronco entero desde la cadera; `curva` se añade. Recta (lo normal) no calcula ni cambia nada.
// Cabeza, cuello y hombros cuelgan de `persona.pecho`: la parte alta, que no se dobla. Medidas propias del tronco (y = 0 en la cadera).
import * as THREE from 'three';
import { V3, lim } from './malla.js';

const suave = (x) => { const k = lim(x); return k * k * (3 - 2 * k); }; const NODOS = 40; const RAMPA = 0.22; // la curva empieza y acaba suave: sin quiebre en la cintura ni bajo el pecho
/** Lo más que se dobla cada una: más allá, la tela de la barriga se plegaría sobre sí misma. */
export const TOPE = [[-0.75, 1.25], [-0.75, 0.75], [-0.85, 0.85]];

/** Doblez para esa ficha, o null si va recta. cola: radianes que el faldón de atrás se queda pegado a los glúteos al inclinar el tronco; sin ella sale en punta. */
export function crearDoblez(F, curva, cola = 0) {
  if (!curva) { if (!cola) return null; curva = [0, 0, 0]; } const [fx, lz, ty] = [0, 1, 2].map((i) => lim(curva[i] || 0, ...TOPE[i])); if (Math.abs(fx) + Math.abs(lz) + Math.abs(ty) < 1e-5 && Math.abs(cola) < 1e-3) return null;
  const y0 = 0.05 * F.cuello; const y1 = 0.60 * F.cuello; const paso = (y1 - y0) / NODOS; const area = 1 - RAMPA;
  const peso = (u) => { const s = Math.min(u, 1 - u); const q = (x) => (x < RAMPA ? (x * x) / (2 * RAMPA) : x - RAMPA / 2); return s === u ? q(u) / area : 1 - q(1 - u) / area; };
  const giro = (u) => new THREE.Quaternion().setFromEuler(new THREE.Euler(fx * peso(u), ty * peso(u), lz * peso(u), 'YXZ'));
  const Q = Array.from({ length: NODOS + 1 }, (_, i) => giro(i / NODOS)); const C = [V3(0, y0, 0)]; for (let i = 0; i < NODOS; i += 1) C.push(C[i].clone().addScaledVector(V3(0, 1, 0).applyQuaternion(giro((i + 0.5) / NODOS)), paso));
  // cuánto cambia el giro por metro en cada nodo, visto desde el propio nodo: estira o encoge la tela y orienta su normal
  const O = Q.map((q, i) => { const a = Q[Math.max(0, i - 1)]; const b = Q[Math.min(NODOS, i + 1)]; const d = a.clone().invert().multiply(b); if (d.w < 0) d.set(-d.x, -d.y, -d.z, -d.w); return V3(d.x, d.y, d.z).multiplyScalar(2 / (paso * (Math.min(NODOS, i + 1) - Math.max(0, i - 1)))); }); O[0].set(0, 0, 0); O[NODOS].set(0, 0, 0);
  const alto = C[NODOS]; const pecho = new THREE.Matrix4().makeRotationFromQuaternion(Q[NODOS]).setPosition(alto.clone().sub(V3(0, y1, 0).applyQuaternion(Q[NODOS]))); const q = new THREE.Quaternion(); const o = V3(); const c = V3();
  const en = (y) => { const x = lim((y - y0) / paso, 0, NODOS); const i = Math.min(NODOS - 1, Math.floor(x)); q.slerpQuaternions(Q[i], Q[i + 1], x - i); c.lerpVectors(C[i], C[i + 1], x - i); o.lerpVectors(O[i], O[i + 1], x - i); };
  return {
    curva: [fx, lz, ty], pecho, giro: Q[NODOS],
    /** Lleva un punto del tronco recto al doblado (y su normal, si se da). Cambia el vector que recibe. */
    punto(v, n = null) {
      if (cola && v.z < 0 && v.y < 0.16) { const g = -cola * suave((0.16 - v.y) / 0.20) * suave(-v.z / 0.12); const c = Math.cos(g); const s = Math.sin(g); v.set(v.x, v.y * c - v.z * s, v.y * s + v.z * c); if (n) n.set(n.x, n.y * c - n.z * s, n.y * s + n.z * c); }
      if (v.y <= y0) return v; if (v.y >= y1) { if (n) n.applyQuaternion(Q[NODOS]); return v.applyMatrix4(pecho); }
      en(v.y); if (n) { const tx = o.y * v.z; const ty1 = Math.max(0.2, 1 + o.z * v.x - o.x * v.z); const tz = -o.y * v.x; n.set(n.x, (n.y - n.x * tx - n.z * tz) / ty1, n.z).normalize().applyQuaternion(q); }
      return v.setY(0).applyQuaternion(q).add(c);
    },
    /** Giro del tronco a esa altura. */
    giroEn(y) { en(y); return q.clone(); },
  };
}

/** Espalda de una persona. poner(curva) coloca el pecho; doblar() curva lo que cuelga del tronco, después de posarlo recto; enderezar() lo devuelve. */
export function crearEspalda(p) {
  const hechas = new Map(); const mias = new WeakSet(); let D = null; const v = V3(); const n = V3(); const M = new THREE.Matrix4(); const I = new THREE.Matrix4(); const N = new THREE.Matrix3(); const NI = new THREE.Matrix3(); const X = new THREE.Matrix4();
  const delTronco = (o, l, huesos) => { for (const h of o.children) if (h !== p.pecho) { if (h.isMesh && h.geometry?.attributes.position && !!h.userData.hueso === huesos && !h.userData.cristal) l.push(h); delTronco(h, l, huesos); } return l; };
  const hasta = (o) => { X.identity(); for (let k = o; k && k !== p.torso; k = k.parent) { if (k.matrixAutoUpdate) k.updateMatrix(); X.premultiply(k.matrix); } return X; };
  return {
    get doblez() { return D; },
    poner(curva, cola = 0) { D = crearDoblez(p.ficha, curva, cola); p.pecho.matrix.copy(D ? D.pecho : X.identity()); p.pecho.matrix.decompose(p.pecho.position, p.pecho.quaternion, p.pecho.scale); return D; },
    enderezar(huesos = null) {
      for (const [k, h] of hechas) { if (huesos !== null && h.hueso !== huesos) continue; if (h.inst) { k.instanceMatrix.array.set(h.inst); k.instanceMatrix.needsUpdate = true; } else { const a = k.attributes; a.position.array.set(h.pos); a.position.needsUpdate = true; if (h.nor) { a.normal.array.set(h.nor); a.normal.needsUpdate = true; } k.boundingSphere = h.esfera; } hechas.delete(k); }
    },
    doblar(huesos = false) {
      if (!D || globalThis.RELOJ_TELA?.repaso != null) return;
      for (const o of delTronco(p.torso, [], huesos)) {
        M.copy(hasta(o)); I.copy(M).invert();
        if (o.isInstancedMesh) { if (hechas.has(o)) continue; const A = o.instanceMatrix; hechas.set(o, { inst: A.array.slice(), hueso: huesos }); for (let i = 0; i < o.count; i += 1) { o.getMatrixAt(i, X); X.premultiply(M); v.setFromMatrixPosition(X); const g = new THREE.Matrix4().makeRotationFromQuaternion(D.giroEn(v.y)); D.punto(v); X.setPosition(0, 0, 0).premultiply(g).setPosition(v).premultiply(I); o.setMatrixAt(i, X); } A.needsUpdate = true; continue; }
        // moldes que comparten varias personas o varios botones: cada uno se queda con su copia la primera vez
        const ya = hechas.get(o.geometry); if (ya && ya.M.equals(M)) continue; if (ya || (huesos && !mias.has(o.geometry))) { const g = o.geometry.clone(); if (ya) { g.attributes.position.array.set(ya.pos); if (ya.nor) g.attributes.normal.array.set(ya.nor); } if (o.userData.moldeado === o.geometry.uuid) o.userData.moldeado = g.uuid; o.geometry = g; }
        const g = o.geometry; mias.add(g); const a = g.attributes.position; const b = g.attributes.normal; if (!g.boundingSphere) g.computeBoundingSphere(); const esfera = g.boundingSphere; hechas.set(g, { pos: a.array.slice(), nor: b?.array.slice(), esfera, M: M.clone(), hueso: huesos }); N.getNormalMatrix(M); NI.getNormalMatrix(I);
        for (let i = 0; i < a.count; i += 1) { v.fromBufferAttribute(a, i).applyMatrix4(M); if (b) n.fromBufferAttribute(b, i).applyMatrix3(N).normalize(); D.punto(v, b ? n : null); v.applyMatrix4(I); a.setXYZ(i, v.x, v.y, v.z); if (b) { n.applyMatrix3(NI).normalize(); b.setXYZ(i, n.x, n.y, n.z); } }
        a.needsUpdate = true; if (b) b.needsUpdate = true; g.boundingSphere = null; g.computeBoundingSphere();
      }
    },
  };
}
