// Contacto de una mano con una superficie: se mide cuánto se hunde (o cuánto le falta) a lo largo de la normal y se corre la mano justo eso.
// Así el punto más hondo de la mano toca y ninguno atraviesa. Sirve para piel, pelo rizado, ropa y objetos.
import * as T from 'three';
import { MeshBVH } from 'three-mesh-bvh';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z); const arboles = new WeakMap(); const rayo = new T.Ray();
const arbol = (g) => { const v = g.attributes.position.version; let a = arboles.get(g); if (!a) { a = { b: new MeshBVH(g, { indirect: true }), v }; arboles.set(g, a); } if (a.v !== v) { a.b.refit(); a.v = v; } return a.b; };
const RIZO = 0.026; // cuánto abulta un rizo alrededor de su centro
/** Lo que se toca: objetos sueltos, ya colocados. Los rizos (instancias) cuentan como bolitas. */
export function superficie(objetos) {
  const mallas = []; const bolas = []; for (const o of objetos) { if (!o?.isObject3D) continue; o.updateMatrixWorld(true); o.traverseVisible((m) => { if (!m.isMesh || !m.geometry.attributes.position?.count || [].concat(m.material)[0].depthWrite === false) return; if (m.isInstancedMesh) { const e = V().setFromMatrixScale(m.matrixWorld).x; const q = new T.Matrix4(); for (let i = 0; i < m.count; i += 1) { m.getMatrixAt(i, q); bolas.push(V().setFromMatrixPosition(q).applyMatrix4(m.matrixWorld)); } bolas.r = RIZO * e; } else mallas.push({ m, inv: m.matrixWorld.clone().invert() }); }); }
  /** Hondura con signo de `q` bajo la superficie, mirando desde fuera (`N`) a `L` metros. */
  return (q, N, L) => {
    const O = q.clone().addScaledVector(N, L); const D = N.clone().negate(); let d = Infinity;
    for (const { m, inv } of mallas) { rayo.origin.copy(O).applyMatrix4(inv); rayo.direction.copy(D).transformDirection(inv); const h = arbol(m.geometry).raycastFirst(rayo, T.DoubleSide); if (h) d = Math.min(d, h.point.applyMatrix4(m.matrixWorld).distanceTo(O)); }
    for (const c of bolas) { const w = c.clone().sub(O); const a = w.dot(D); if (a < 0) continue; const f = bolas.r ** 2 - (w.lengthSq() - a * a); if (f > 0) d = Math.min(d, a - Math.sqrt(f)); }
    return L - d;
  };
}
/** Superficie del cuerpo de una persona ya posada. */
export const deTorso = (p) => { const no = new Set([p.torso, ...[...p.brazos, ...p.piernas].flatMap((b) => Object.values(b))]); return superficie([...p.torso.children.filter((o) => o !== p.cabeza && o !== p.cuello), ...p.grupo.children.filter((o) => !no.has(o))]); };
export const deCabeza = (p) => superficie([p.cabeza]);
/** Puntos de la piel de una mano en esa pose, en sus propias coordenadas (sin la muñeca, que se dobla con el brazo). */
const nubes = new WeakMap();
function puntosDe(p, s, pose, cada) { const M = p.brazos[s > 0 ? 1 : 0].mano; let c = nubes.get(M); if (!c) nubes.set(M, c = new Map()); const k = JSON.stringify([pose, cada]); if (c.has(k)) return c.get(k); if (Array.isArray(pose)) M.poner(...pose); else M.poner(pose || 'relajada'); const e = M.interior.scale; const r = []; M.interior.children.forEach((m) => { const a = m.geometry?.attributes.position; if (!a || !m.visible) return; m.updateMatrix(); for (let i = 0; i < a.count; i += cada) { const q = V().fromBufferAttribute(a, i).applyMatrix4(m.matrix).multiply(e); if (q.z > 0.012) r.push(q); } }); if (c.size > 60) c.clear(); c.set(k, r); return r; }
const marco = (m) => { const Z = V(...m.dedos).normalize(); const Y = V(...m.palma).negate(); Y.addScaledVector(Z, -Y.dot(Z)).normalize(); return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(Y.clone().cross(Z), Y, Z)); };
/** Gira una mano sobre sí misma: `a` cabecea, `b` ladea, `c` gira sobre la palma; `dx`, `dz` la deslizan (metros). Los valores salen de buscar el ajuste con menos hueco entre palma, yemas y superficie. */
export function acomodar(m, [a = 0, b = 0, c = 0, dx = 0, dz = 0], d = null) { const q = marco(m); const eje = (v, g) => new T.Quaternion().setFromAxisAngle(v, g); q.multiply(eje(V(0, 1, 0), c)).multiply(eje(V(1, 0, 0), a)).multiply(eje(V(0, 0, 1), b)); const o = V(dx, 0, dz).applyQuaternion(q); return { ...m, en: m.en.map((x, i) => x + o.getComponent(i)), dedos: V(0, 0, 1).applyQuaternion(q).toArray(), palma: V(0, -1, 0).applyQuaternion(q).toArray(), ...(d ? { pose: { d, p: POSE_P } } : {}) }; }
const POSE_P = [[0.84, -0.30, 0.42], [0.62, -0.46, 0.62]];
/**
 * La mano `m` (lado `s`) apoyada en `sup`: se corre a lo largo de su palma (o de `N`, en el mundo) hasta que su punto más hondo toca. La persona ya debe estar en su sitio.
 * `hunde`: metros que se aprieta. `soloFuera`: no la acerca, solo la saca si se mete (para el camino entre dos poses).
 */
export function asentar(p, s, m, sup, { N = null, hunde = 0.004, soloFuera = false, L = 0.45, cada = 7 } = {}) {
  const G = p.grupo; G.updateWorldMatrix(true, false); const e = G.getWorldScale(V()).x; const giro = G.getWorldQuaternion(new T.Quaternion()); const q = marco(m); if (m.loc) q.premultiply(giro); const n = N ? N.clone().normalize() : V(0, 1, 0).applyQuaternion(q); const o = V(...m.en); if (m.loc) G.localToWorld(o);
  let h = -Infinity; const v = V(); for (const x of puntosDe(p, s, m.pose, cada)) h = Math.max(h, sup(v.copy(x).multiplyScalar(e).applyQuaternion(q).add(o), n, L)); const d = h - hunde; if (!Number.isFinite(d) || (soloFuera && d <= 0)) return m;
  o.addScaledVector(n, d); if (m.loc) G.worldToLocal(o); return { ...m, en: o.toArray() };
}
/** Las celdas de abajo de la mano (palma y dedos, sin pulgar): lo que debería tocar. */
const huellas = new WeakMap();
function huella(p, s, pose) { const pts = puntosDe(p, s, pose, 7); if (huellas.has(pts)) return huellas.get(pts); const g = p.ficha.mano; const c = new Map(); for (const q of pts) { if (q.x * (s < 0 ? 1 : -1) > 0.040 * g) continue; const k = `${Math.floor(q.x / (0.013 * g))}_${Math.floor(q.z / (0.018 * g))}`; if (!c.has(k) || c.get(k).y > q.y) c.set(k, q); } const r = [...c.values()].filter((q) => q.y < 0); huellas.set(pts, r); return r; }
/** Como `asentar`, pero antes inclina la mano (hasta `max` radianes) para que palma y dedos sigan la curva de lo que tocan: al deslizarse no se despegan las yemas. */
export function amoldar(p, s, m, sup, { max = 0.6, vueltas = 5, ...o } = {}) {
  const G = p.grupo; let r = asentar(p, s, m, sup, o); const F = huella(p, s, m.pose); const lib = (x) => Math.max(-0.03, Math.min(0.10, x)); let A = 0; let B = 0;
  for (let i = 0; i < vueltas; i += 1) {
    const e = G.getWorldScale(V()).x; const q = marco(r); if (r.loc) q.premultiply(G.getWorldQuaternion(new T.Quaternion())); const C = V(...r.en); if (r.loc) G.localToWorld(C); const n = V(0, 1, 0).applyQuaternion(q); let k = 0; let X = 0; let Z = 0; let H = 0; const d = [];
    for (const f of F) { const x = f.clone().multiplyScalar(e); const h = lib(-sup(x.clone().applyQuaternion(q).add(C), n, 0.45)); d.push([x.x, x.z, h]); k += 1; X += x.x; Z += x.z; H += h; } X /= k; Z /= k; H /= k; let xx = 1e-6; let zz = 1e-6; let xz = 0; let xh = 0; let zh = 0; for (const [x, z, h] of d) { xx += (x - X) ** 2; zz += (z - Z) ** 2; xz += (x - X) * (z - Z); xh += (x - X) * (h - H); zh += (z - Z) * (h - H); } const D = xx * zz - xz * xz; const bx = (xh * zz - zh * xz) / D; const bz = (zh * xx - xh * xz) / D;
    const a2 = Math.max(-max, Math.min(max, A + 0.6 * Math.atan(bz))); const b2 = Math.max(-max, Math.min(max, B - 0.6 * Math.atan(bx))); r = acomodar(r, [a2 - A, b2 - B]); A = a2; B = b2; r = asentar(p, s, r, sup, o);
  } return r;
}
/** Una mano del mundo pasada a coordenadas del cuerpo colocado en `lugar`: al girar el cuerpo, el brazo va con él. */
export function aCuerpo(p, { pos, giro = 0 }, m) { const r = (v) => V(...v).applyAxisAngle(V(0, 1, 0), -giro).toArray(); return { ...m, loc: true, en: V(...r(V(...m.en).sub(V(...pos)).toArray())).divideScalar(p.grupo.scale.y).toArray(), dedos: r(m.dedos), palma: r(m.palma), codo: r(m.codo || [0, -1, 0]) }; }
