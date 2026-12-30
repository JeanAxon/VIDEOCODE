// Volúmenes del cuerpo que no son redondos: busto y barriga. Empujan hacia delante el torso ya vestido, así la ropa, los botones y las solapas los siguen.
import * as THREE from 'three';
import { V3, lim, suave } from './malla.js';

const campana = (d, a, b) => Math.exp(-((d / (d > 0 ? a : b)) ** 2));
export function crearMolde(F) {
  const busto = F.infantil ? 0 : lim(F.busto || 0); const barriga = lim(F.barriga || 0); const musculo = F.infantil ? 0 : lim(F.musculo || 0); const aire = !!F.alAire; const C = F.cuello; const ancho = F.hombro[0] / 0.225;
  /** Cuánto sale hacia delante un punto del cuerpo (medidas propias, desde la cadera). */
  const sale = (x, y, z) => {
    if (aire && z < 0) return -0.030 * campana(y + 0.01 * C, 0.13 * C, 0.10 * C) * campana(Math.abs(x) - 0.105 * ancho, 0.075 * ancho, 0.080 * ancho) * suave(lim(-z / 0.13)); /* de espaldas y sin ropa, la cadera no es plana */ if (z <= 0 || (!busto && !barriga && !musculo)) return 0; const q = suave(lim(z / 0.13)); let d = 0;
    if (busto) d += 0.072 * busto * campana(y - 0.60 * C, 0.20 * C, 0.13 * C) * campana(Math.max(0, Math.abs(x) - 0.05 * ancho), 0.115 * ancho, 1); /* un solo volumen suave: la tela hace puente */
    if (musculo) d += 0.034 * musculo * campana(y - 0.665 * C, 0.13 * C, 0.080 * C) * campana(Math.abs(x) - 0.110 * ancho, 0.090 * ancho, 0.085 * ancho); /* pecho firme: más marcado por abajo */
    if (barriga) d += 0.150 * barriga * campana(y - 0.21 * C, 0.29 * C, 0.21 * C) * campana(x, 0.23 * ancho, 0.23 * ancho); return d * q;
  };
  const frente = (y) => Math.max(sale(0, y, 1), sale(0.085 * ancho, y, 1)); const activo = busto > 0 || barriga > 0 || musculo > 0 || aire; const M = new THREE.Matrix4(); const I = new THREE.Matrix4(); const p = V3(); const n = V3(); const e = 0.004;
  /** Moldea las mallas de `grupo` que aún no lo estén. `base` es quien lleva las medidas del cuerpo (torso o raíz). */
  const moldear = (grupo, base, fuera = []) => {
    if (!activo) return; const visita = (o) => {
      if (fuera.includes(o)) return; for (const h of [...o.children]) visita(h); if (!o.isMesh || o.userData.moldeado === o.geometry.uuid) return; o.userData.moldeado = o.geometry.uuid; /* si una prenda cambia la malla, se vuelve a moldear */
      M.identity(); for (let k = o; k && k !== base; k = k.parent) { k.updateMatrix(); M.premultiply(k.matrix); } const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere();
      if (g.boundingSphere.radius * M.getMaxScaleOnAxis() < 0.035) { // botones y broches: se mueven enteros
        p.copy(g.boundingSphere.center).applyMatrix4(M); const d = V3(0, 0, sale(p.x, p.y, p.z)); I.copy(M).multiply(o.matrix.clone().invert()).invert(); o.position.add(d.applyMatrix3(new THREE.Matrix3().setFromMatrix4(I))); return; }
      I.copy(M).invert(); const a = g.attributes.position; const b = g.attributes.normal; const N = new THREE.Matrix3().getNormalMatrix(M); const R = new THREE.Matrix3().getNormalMatrix(I);
      for (let i = 0; i < a.count; i += 1) {
        p.fromBufferAttribute(a, i).applyMatrix4(M); const { x, y, z } = p; const d = sale(x, y, z); if (z <= -e && !aire) continue;
        const gx = (sale(x + e, y, z) - sale(x - e, y, z)) / (2 * e); const gy = (sale(x, y + e, z) - sale(x, y - e, z)) / (2 * e); const gz = (sale(x, y, z + e) - sale(x, y, z - e)) / (2 * e); if (!d && !gx && !gy && !gz) continue;
        p.z += d; p.applyMatrix4(I); a.setXYZ(i, p.x, p.y, p.z); if (b) { n.fromBufferAttribute(b, i).applyMatrix3(N).normalize(); const k = n.z / (1 + gz); n.set(n.x - gx * k, n.y - gy * k, k).applyMatrix3(R).normalize(); b.setXYZ(i, n.x, n.y, n.z); }
      }
      a.needsUpdate = true; if (b) b.needsUpdate = true; g.computeBoundingSphere(); }; visita(grupo);
  };
  return { sale, frente, moldear, activo };
}
