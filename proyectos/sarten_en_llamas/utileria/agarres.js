// Manos que tocan de verdad: cada función da { manoD, manoI } para A.gente, A.sienta o A.camina. Primero se coloca el objeto; después se piden las manos.
import * as THREE from 'three';
import * as pz from '@libreria/piezas3d/index.js';
import { ASA } from './jarra_agua.js';
import { GIRO_PERILLA } from './sarten_carmen.js';

const signo = (lado) => (lado === 'I' ? 1 : -1), V = (a) => new THREE.Vector3(...a), gira = (v, a) => V(v).applyAxisAngle(new THREE.Vector3(0, 1, 0), a).toArray();
/** Muñeca para que el punto `q` de la mano (sin escala; dedos +z, palma -y, pulgar +x) caiga en `punto`. dedos y palma, en el mundo. */
export function manoEn(p, lado, punto, { dedos, palma, q = [0, -0.052, 0.08], pose = 'agarre', codo }) {
  const c = pz.centroPuño({ en: [0, 0, 0], dedos, palma, escala: pz.escalaDe(p), lado: -signo(lado) }, q);
  return { en: [punto[0] - c.x, punto[1] - c.y, punto[2] - c.z], dedos, palma, pose, ...(codo && { codo }) };
}
/** Palma plana bajo la base y dedos que doblan justo al pasar el canto: la sostienen a la vista. */
const SOSTIENE = { d: [[0.02, 0.78, 0.42, 0.10], [0.0, 0.74, 0.40, 0.03], [0.02, 0.78, 0.42, -0.05], [0.06, 0.86, 0.46, -0.14]], p: [[0.92, -0.10, 0.36], [0.50, -0.62, 0.60]] };
/** Jarra: derecha en el asa, izquierda sosteniendo la base. `giro` es el de la persona; `soloAsa` deja libre la izquierda. */
export function manosJarra(p, jarra, giro, { soloAsa = false, asa = 'D' } = {}) {
  jarra.grupo.updateMatrixWorld(true); const m = new THREE.Matrix3().setFromMatrix4(jarra.grupo.matrixWorld), local = (v) => V(v).applyMatrix3(m).normalize().toArray(), s = signo(asa), otra = asa === 'D' ? 'I' : 'D';
  const r = { [`mano${asa}`]: manoEn(p, asa, jarra.punto(ASA), { dedos: local([-s * 0.10, -0.06, 1]), palma: local([-s, -0.04, -0.10]), codo: gira([s * 0.75, -0.75, -0.35], giro) }) };
  if (!soloAsa) r[`mano${otra}`] = manoEn(p, otra, jarra.punto([-s * 0.006, 0, 0.004]), { dedos: local([s * 0.62, -0.10, 0.78]), palma: local([0, 1, 0.08]), q: [0, -0.0215, 0.076], pose: SOSTIENE, codo: gira([-s * 0.8, -0.8, -0.2], giro) });
  return r;
}
/** Perilla: pulgar e índice pellizcan la barra y giran con ella. k: 0 apagada, 1 encendida. `suelta` 0..1 separa la mano hacia atrás. */
const PINZA_PERILLA = { d: [[0.78, 0.82, 0.35, -0.02], [0.50, 0.56, 0.28, 0.06], [0.64, 0.72, 0.34, -0.05], [0.78, 0.86, 0.40, -0.18]], p: [[0.28, -0.50, 0.84], [-0.18, -0.90, 0.26]] };
export function manoPerilla(p, perilla, k, { lado = 'D', suelta = 0, ladea = 0.42 } = {}) {
  const P = perilla.punto(), a = GIRO_PERILLA * k, N = V([-1, 0, 0]), T = V([0, Math.sin(a), -Math.cos(a)]), C = Math.cos(ladea), S = Math.sin(ladea);
  return manoEn(p, lado, [P[0] + 0.008 + 0.10 * suelta, P[1] - 0.03 * suelta, P[2] + 0.04 * suelta], { dedos: T.clone().multiplyScalar(C).addScaledVector(N, S).toArray(), palma: N.clone().multiplyScalar(C).addScaledVector(T, -S).toArray(), q: [0.034, -0.070, 0.0955], pose: PINZA_PERILLA, codo: [0.35, -0.8, 0.75] });
}
/** Tapa por el pomo, con la palma encima. `hacia`: dirección de los dedos (radianes, en el eje de la tapa); sin ella, desde el cuerpo hacia el pomo (posa antes a la persona). */
export function manoTapa(p, tapa, { lado = 'D', hacia = null, codo = [0.3, -0.6, 0.6] } = {}) {
  if (hacia === null) { const h = p.grupo.getWorldPosition(new THREE.Vector3()), k = tapa.pomo(); hacia = Math.atan2(k[0] - h.x, k[2] - h.z) - tapa.grupo.rotation.y; } // desde el cuerpo hacia el pomo
  const m = new THREE.Matrix3().setFromMatrix4(tapa.grupo.matrixWorld), n = new THREE.Vector3(0, 1, 0).applyMatrix3(m).normalize(), d = new THREE.Vector3(Math.sin(hacia), 0, Math.cos(hacia)).applyMatrix3(m).normalize();
  return manoEn(p, lado, tapa.pomo(), { dedos: d.addScaledVector(n, 0.10).normalize().toArray(), palma: n.clone().negate().toArray(), q: [0.004, -0.050, 0.084], codo });
}
/** Rodear algo delgado. Va como objeto: `A.camina` no conoce el nombre 'vaso'. */
const VASO = { d: [[0.82, 0.46, 0.44, 0.03], [0.84, 0.46, 0.44, 0.0], [0.82, 0.46, 0.44, -0.03], [0.74, 0.46, 0.42, -0.06]], p: [[0.45, -0.88, -0.12], [0.05, -0.95, 0.30]] };
/** Vaso, salero o cualquier cosa vertical y delgada: la mano lo rodea a la altura `y`. `en`: base del objeto. */
export function manoVertical(p, lado, en, giro, { y = 0.026, radio = 0.022, pose = VASO } = {}) {
  const s = signo(lado); return manoEn(p, lado, [en[0], en[1] + y, en[2]], { dedos: gira([-s * 0.42, 0.04, 1], giro), palma: gira([-s, 0, -0.42], giro), q: [0.006, -0.020 - radio * 1.25, 0.082], pose, codo: gira([s * 0.7, -0.8, -0.3], giro) });
}
/** Medio pan: dedos por debajo y pulgar encima. */
export function manoPan(p, lado, punto, giro) {
  const s = signo(lado); return manoEn(p, lado, punto, { dedos: gira([-s * 0.75, 0.10, 0.70], giro), palma: gira([-s * 0.55, 0.62, -0.50], giro), q: [0.010, -0.046, 0.095], pose: 'suelta', codo: gira([s * 0.8, -0.8, -0.1], giro) });
}
/** Mide el contacto: distancia mínima (mm) entre la mano y las mallas de `objetos`, y cuántos milímetros entra. Solo para el banco. */
export function medirContacto(p, lado, objetos) {
  const mano = p.brazos[lado === 'I' ? 1 : 0].mano, v = new THREE.Vector3(), r = new THREE.Raycaster(), pts = [], mallas = []; mano.updateWorldMatrix(true, true); mano.interior.traverse((o) => { if (o.isMesh && o.visible) { const a = o.geometry.attributes.position, n = Math.max(1, Math.floor(a.count / 1500)); for (let i = 0; i < a.count; i += n) pts.push(v.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld).clone()); } });
  for (const o of objetos) { o.updateWorldMatrix(true, true); o.traverse((q) => { if (q.isMesh && !q.isInstancedMesh) mallas.push(q); }); }
  const puntas = [], K = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()]; for (const q of mallas) { const g = q.geometry, a = g.attributes.position, I = g.index, n = I ? I.count : a.count; for (let i = 0; i < n; i += 3) { for (let j = 0; j < 3; j += 1) K[j].fromBufferAttribute(a, I ? I.getX(i + j) : i + j).applyMatrix4(q.matrixWorld); const m = Math.min(10, Math.ceil(Math.max(K[0].distanceTo(K[1]), K[1].distanceTo(K[2]), K[2].distanceTo(K[0])) / 0.003)); for (let x = 0; x <= m; x += 1) for (let y = 0; y <= m - x; y += 1) puntas.push(new THREE.Vector3().addScaledVector(K[0], x / m).addScaledVector(K[1], y / m).addScaledVector(K[2], (m - x - y) / m)); } }
  while (puntas.length > 40000) puntas.splice(0, puntas.length, ...puntas.filter((_, i) => i % 2));
  let cerca = 1e9; for (const a of pts) for (const b of puntas) { const d = a.distanceToSquared(b); if (d < cerca) cerca = d; }
  let hondo = 0, dentro = 0; const D = new THREE.Vector3(0.31, 0.87, 0.38).normalize(); for (const a of pts) { r.set(a, D); r.near = 0; r.far = 0.6; const viejo = mallas.map((q) => q.material.side); mallas.forEach((q) => { q.material.side = THREE.DoubleSide; }); const n = new Set(r.intersectObjects(mallas, false).map((h) => h.distance.toFixed(4))).size; mallas.forEach((q, i) => { q.material.side = viejo[i]; }); if (n % 2) { dentro += 1; let m = 1e9; for (const b of puntas) m = Math.min(m, a.distanceToSquared(b)); hondo = Math.max(hondo, m); } }
  return { separa_mm: +(Math.sqrt(cerca) * 1000).toFixed(1), entra_mm: +(Math.sqrt(hondo) * 1000).toFixed(1), puntos_dentro: `${dentro}/${pts.length}`, brazo_corto_cm: p.falta?.[lado] ?? null };
}
