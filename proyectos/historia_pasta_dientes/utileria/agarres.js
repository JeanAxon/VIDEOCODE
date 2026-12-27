// Cómo se sujeta cada cosa. El objeto se cuelga de la mano ya posada: así el contacto no se rompe en ningún fotograma.
// Uso: p.posar({ manoI: { …, pose: AGARRE.llaves.pose } }); sujetar(p, 'I', llaves, 'llaves')
import * as THREE from 'three';
import { V3, aV3 } from './malla.js';
/** en: punto del objeto dentro de la mano (unidades de la mano). arriba y frente: hacia dónde miran +Y y +Z del objeto, en la mano. */
export const AGARRE = {
  llaves: { pose: 'pinza', en: [0.036, -0.0675, 0.0865], cuelga: true },
  botella: { pose: 'botella', en: [0.0, -0.0605, 0.080], arriba: [1, 0, 0], frente: [0, -1, 0] },
  vaso: { pose: 'vaso', en: [0.0, -0.0675, 0.080], arriba: [1, 0, 0], frente: [0, -1, 0] },
  celular: { pose: 'celular', en: [0.010, -0.0315, 0.078], arriba: [1, 0, 0], frente: [0, -1, 0] },
  escribir: { pose: 'escribir', en: [0.002, -0.0275, 0.145], arriba: [0.24, 0, 1], frente: [0, -1, 0] },
  volante: { pose: 'volante', en: [0.0, -0.038, 0.092] },
  cepillo: { pose: 'agarre', en: [0.0, -0.047, 0.084], arriba: [1, 0, 0], frente: [0, -1, 0] },
  copa: { pose: 'agarre', en: [0.0, -0.050, 0.084], arriba: [1, 0, 0], frente: [0, -1, 0] },
  palma: { pose: 'ofrecer', en: [0.004, -0.029, 0.016], cuelga: false, arriba: [0, 0, -1], frente: [0, -1, 0] },
};
const base = (Y, Z) => { const z = Z.clone().normalize(); const y = Y.clone().addScaledVector(z, -Y.dot(z)).normalize(); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(y.clone().cross(z), y, z)); };
/** Lleva `obj` a la mano. bam: balanceo en radianes de lo que cuelga; mira: hacia dónde da la cara lo que cuelga. */
export function sujetar(persona, lado, obj, tipo, { bam = 0, mira = null } = {}) {
  const A = AGARRE[tipo]; const m = persona.brazos[lado === 'I' ? 1 : 0].mano; m.updateWorldMatrix(true, true); const g = m.interior; const w = (v) => aV3(v).transformDirection(g.matrixWorld);
  obj.position.copy(g.localToWorld(aV3(A.en)));
  if (A.cuelga) { const f = mira ? aV3(mira) : w([0, 0, 1]); f.y = 0; if (f.z < 0) f.negate(); obj.quaternion.copy(base(V3(0, 1, 0), f)); obj.rotateZ(bam); } else obj.quaternion.copy(base(w(A.arriba), w(A.frente)));
  obj.updateMatrixWorld(true); return obj;
}
/** Muñeca necesaria para que el punto de agarre caiga en `punto`. lado: 'D' o 'I'; escala: ficha.mano. */
export function muñecaPara(tipo, punto, { dedos, palma, lado, escala }) {
  const Z = aV3(dedos).normalize(); const Y = aV3(palma).multiplyScalar(-1); Y.addScaledVector(Z, -Y.dot(Z)).normalize(); const M = new THREE.Matrix4().makeBasis(Y.clone().cross(Z), Y, Z); const q = AGARRE[tipo].en;
  return aV3(punto).sub(V3(q[0] * (lado === 'D' ? 1 : -1), q[1], q[2]).multiplyScalar(escala).applyMatrix4(M)).toArray();
}
/** Mano completa lista para `posar`, colocada por el objeto y no por la muñeca. */
export const manoCon = (persona, lado, tipo, punto, dedos, palma, codo) => ({ en: muñecaPara(tipo, punto, { dedos, palma, lado, escala: persona.ficha.mano }), dedos, palma, codo, pose: AGARRE[tipo].pose });
