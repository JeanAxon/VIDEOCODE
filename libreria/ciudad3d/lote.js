// Junta muchas formas en pocas mallas: una por material y capa de detalle. Así una manzana entera se dibuja con pocas órdenes.
import * as THREE from 'three';

/** Azar fijo: la misma semilla da siempre la misma ciudad. */
export function sorteo(semilla) {
  let s = (Math.imul(semilla + 1, 2654435761) ^ 0x9e3779b9) >>> 0;
  const r = () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  r.entre = (a, b) => a + (b - a) * r(); r.entero = (a, b) => Math.floor(r.entre(a, b + 1)); r.de = (l) => l[Math.floor(r() * l.length)];
  return r;
}

/** Planta rectangular; los puntos van en el orden que deja las caras mirando hacia fuera. */
export const planta = (w, d) => [[-w / 2, d / 2], [w / 2, d / 2], [w / 2, -d / 2], [-w / 2, -d / 2]];
/** Rectángulo con las esquinas cortadas en diagonal. */
export const plantaCortada = (w, d, c) => { const x = w / 2, z = d / 2; return [[-x + c, z], [x - c, z], [x, z - c], [x, -z + c], [x - c, -z], [-x + c, -z], [-x, -z + c], [-x, z - c]]; };
export const plantaRedonda = (rx, rz, n = 40) => Array.from({ length: n }, (_, i) => { const a = Math.PI / 2 + Math.PI / n - (i / n) * Math.PI * 2; return [Math.cos(a) * rx, Math.sin(a) * rz]; });

const v = [0, 1, 2, 3].map(() => new THREE.Vector3()), e1 = new THREE.Vector3(), e2 = new THREE.Vector3(), nor = new THREE.Vector3();
const colores = new Map();
const tinte = (c) => { if (!colores.has(c)) colores.set(c, new THREE.Color(c)); return colores.get(c); };

export class Lote {
  /** desde y hasta: capas que se guardan; lo demás se ignora, para no llenar la memoria con detalle que no se verá. */
  constructor(desde = 0, hasta = 2) { this.desde = desde; this.hasta = hasta; this.partes = new Map(); this.m = new THREE.Matrix4(); }

  /** Coloca lo que se dibuje dentro de `fn` en (x, y, z), girado `giro` radianes. */
  en(x, y, z, giro, fn) {
    const antes = this.m; this.m = antes.clone().multiply(new THREE.Matrix4().makeRotationY(giro).setPosition(x, y, z)); fn(); this.m = antes;
  }

  parte(capa, mat) {
    const k = `${capa}|${mat}`; let p = this.partes.get(k);
    if (!p) this.partes.set(k, p = { capa, mat, p: [], n: [], u: [], c: [], i: [] });
    return p;
  }

  /** Cuadrilátero a-b-c-d (antihorario visto desde fuera). uv: [u0, v0, u1, v1] o cuatro pares. */
  cuad(capa, mat, a, b, c, d, color, uv = [0, 0, 1, 1]) {
    if (capa < this.desde || capa > this.hasta) return;
    const q = this.parte(capa, mat), base = q.p.length / 3, k = tinte(color);
    [a, b, c, d].forEach((x, i) => v[i].set(x[0], x[1], x[2]).applyMatrix4(this.m));
    nor.crossVectors(e1.subVectors(v[2], v[0]), e2.subVectors(v[3], v[1])).normalize();
    const t = uv.length === 4 ? [uv[0], uv[1], uv[2], uv[1], uv[2], uv[3], uv[0], uv[3]] : uv;
    for (let i = 0; i < 4; i += 1) { q.p.push(v[i].x, v[i].y, v[i].z); q.n.push(nor.x, nor.y, nor.z); q.u.push(t[i * 2], t[i * 2 + 1]); q.c.push(k.r, k.g, k.b); }
    q.i.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }

  /** Caja apoyada en y (centro en x, z). `abajo` cierra también la base, para lo que se ve desde el suelo. */
  caja(capa, mat, x, y, z, w, h, d, color, abajo = false) {
    const a = x - w / 2, b = x + w / 2, c = z - d / 2, e = z + d / 2, t = y + h;
    this.cuad(capa, mat, [a, y, e], [b, y, e], [b, t, e], [a, t, e], color);
    this.cuad(capa, mat, [b, y, e], [b, y, c], [b, t, c], [b, t, e], color);
    this.cuad(capa, mat, [b, y, c], [a, y, c], [a, t, c], [b, t, c], color);
    this.cuad(capa, mat, [a, y, c], [a, y, e], [a, t, e], [a, t, c], color);
    this.cuad(capa, mat, [a, t, e], [b, t, e], [b, t, c], [a, t, c], color);
    if (abajo) this.cuad(capa, mat, [a, y, c], [b, y, c], [b, y, e], [a, y, e], color);
  }

  /** Viga recta de sección cuadrada entre dos puntos (cables, tirantes, brazos). */
  viga(capa, mat, a, b, g, color) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), f = B.clone().sub(A).normalize();
    const s = new THREE.Vector3(0, 1, 0).cross(f); if (s.lengthSq() < 1e-4) s.set(1, 0, 0); s.normalize().multiplyScalar(g / 2); const u = f.clone().cross(s);
    const P = (o, i, j) => { const q = o.clone().addScaledVector(s, i).addScaledVector(u, j); return [q.x, q.y, q.z]; };
    for (const [i, j, k, l] of [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]]) this.cuad(capa, mat, P(A, i, j), P(A, k, l), P(B, k, l), P(B, i, j), color);
  }

  /** Cuerpo con la planta dada. alto1 puede ser función (x, z) para techos inclinados. Las ventanas nunca se cortan en la esquina. */
  cuerpo(capa, mat, pts, y0, alto1, { color, techo = null, vano = 3.2, piso = 3.3, filas = 8, escala = 1, du = 0, dv = 0, lados = null, ciego = 'liso' } = {}) {
    const n = pts.length, alto = typeof alto1 === 'function' ? alto1 : () => alto1; let u = du;
    const arriba = pts.map(([x, z]) => [x * escala, alto(x, z), z * escala]);
    pts.forEach(([x, z], i) => {
      const j = (i + 1) % n, [x2, z2] = pts[j], vanos = Math.max(1, Math.round(Math.hypot(x2 - x, z2 - z) / vano)), con = !lados || lados[i];
      const A = arriba[i], B = arriba[j], vv = (y) => ((y - y0) / piso + dv) / filas, u0 = u / 8, u1 = (u + vanos) / 8;
      this.cuad(capa, con ? mat : ciego, [x, y0, z], [x2, y0, z2], B, A, color, [u0, dv / filas, u1, dv / filas, u1, vv(B[1]), u0, vv(A[1])]);
      u += vanos;
    });
    if (techo) for (let i = 1; i < n - 1; i += 2) this.cuad(capa, 'liso', arriba[0], arriba[i], arriba[i + 1], arriba[(i + 2) % n], techo);
    return arriba;
  }

  /** Añade una geometría de Three.js ya hecha. */
  geo(capa, mat, g, matriz, color) {
    if (capa < this.desde || capa > this.hasta) return;
    const q = this.parte(capa, mat), base = q.p.length / 3, M = this.m.clone().multiply(matriz), N = new THREE.Matrix3().getNormalMatrix(M), k = tinte(color), P = g.attributes.position, O = g.attributes.normal, U = g.attributes.uv;
    for (let i = 0; i < P.count; i += 1) { v[0].fromBufferAttribute(P, i).applyMatrix4(M); nor.fromBufferAttribute(O, i).applyMatrix3(N).normalize(); q.p.push(v[0].x, v[0].y, v[0].z); q.n.push(nor.x, nor.y, nor.z); q.u.push(U ? U.getX(i) : 0, U ? U.getY(i) : 0); q.c.push(k.r, k.g, k.b); }
    if (g.index) for (let i = 0; i < g.index.count; i += 1) q.i.push(base + g.index.getX(i)); else for (let i = 0; i < P.count; i += 1) q.i.push(base + i);
  }

  /** Mallas de una capa, listas para la escena. Sus medidas no cambian, así que no se recalculan en cada fotograma. */
  mallas(capa, materiales) {
    const salida = [];
    for (const [clave, q] of this.partes) {
      if (q.capa !== capa) continue;
      this.partes.delete(clave); // ya vive en la malla: no se guarda dos veces
      const g = new THREE.BufferGeometry();
      for (const [n, l, t] of [['position', q.p, 3], ['normal', q.n, 3], ['uv', q.u, 2], ['color', q.c, 3]]) g.setAttribute(n, new THREE.Float32BufferAttribute(l, t));
      g.setIndex(q.i); g.computeBoundingSphere(); g.computeBoundingBox();
      const mat = materiales[q.mat]; if (!mat) throw new Error(`[ciudad3d] No existe el material «${q.mat}»`);
      const m = new THREE.Mesh(g, mat), plano = Boolean(mat.userData.plano);
      m.name = `${capa}_${q.mat}`; m.castShadow = !plano; m.receiveShadow = !mat.userData.brilla; m.matrixAutoUpdate = false; salida.push(m);
    }
    return salida;
  }
}
