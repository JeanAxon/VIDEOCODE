// Mano suelta con su manga, para planos cercanos (la de `ella`: misma piel y mismo suéter). Tamaño real: 17 cm.
//   const mano = crearMano3(); m.grupo.add(mano);              // lado: 1 derecha, -1 izquierda
//   mano.agarrar(clavija, 'clavija', { gira, codo: [x,y,z] })  // la mano se coloca SOBRE el objeto y lo sigue; llámalo después de mover el objeto
//   mano.tocar([x,y,z], { hacia: [0,0,-1], codo })             // yema del índice en un punto; `hacia`: dirección en que empuja
//   mano.poner({ en, dedos, palma, pose, codo })               // libre: muñeca, hacia dónde apuntan dedos y palma
//   mano.soltar(k) 0..1 abre los dedos del último agarre (mézclalo al soltar)
// codo: punto del mundo de donde viene el brazo; ponlo fuera del cuadro. gira: giro del agarre alrededor del eje de la clavija.
// Agarres: 'cargador' | 'clavija' (su −Z va a la pared) | 'moneda' (acostada) | 'cable' (corre por X local).
import * as THREE from 'three';
import { crearMano, POSES_MANO, mate, crearTubo, paño, V3 } from '@libreria/piezas3d/index.js';
import { grupo, pieza } from './materiales.js';

export const COLOR_SUETER = '#8E6AA6'; export const COLOR_PIEL = '#d69a72'; const ESC = 0.88;
const PINZA_FINA = { d: [[0.62, 0.62, 0.30, 0.0], [0.72, 0.72, 0.36, -0.01], [0.95, 0.95, 0.45, -0.04], [1.05, 1.0, 0.55, -0.08]], p: [[0.38, -0.58, 0.72], [0.08, -0.20, 0.98]] };
// a: yema del índice (y corazón); b: yema del pulgar, en unidades de mano. El objeto queda en medio, su ancho va de a hacia b.
const AGARRES = {
  cargador: { pose: POSES_MANO.botella, a: [0.026, -0.078, 0.115], b: [0.096, -0.046, 0.059], fondo: 0.018 },
  clavija: { pose: POSES_MANO.pellizco, a: [0.030, -0.064, 0.094], b: [0.074, -0.018, 0.086], fondo: 0.026 },
  moneda: { pose: PINZA_FINA, a: [0.036, -0.060, 0.140], b: [0.058, -0.045, 0.098], fondo: 0 }, cable: { pose: POSES_MANO.puño, a: [0.004, -0.048, 0.086], b: [0.004, -0.030, 0.086], fondo: 0 },
};
const ABIERTA = POSES_MANO.suelta;
export function crearMano3({ lado = 1, escala = ESC } = {}) {
  const g = grupo(); const piel = mate(COLOR_PIEL, { roughness: 0.58, specularIntensity: 0.30, sheen: 0.12, sheenColor: new THREE.Color('#ff8a66') }); const mano = crearMano(piel, { lado, escala, muneca: 0.0265 }); g.add(mano);
  // Manga: sale de la muñeca y se ensancha hacia el codo; puño doblado de punto
  const tela = paño(COLOR_SUETER, { rx: 9, ry: 22 }); const manga = grupo(); g.add(manga); const largo = 0.75; const n = 90; const geo = new THREE.CylinderGeometry(1, 1, 1, 48, n, true); const p = geo.attributes.position;
  for (let i = 0; i < p.count; i += 1) { const v = p.getY(i) + 0.5; const a = Math.atan2(p.getZ(i), p.getX(i)); const s = v * largo; const r = 0.0385 + 0.030 * Math.min(1, s / 0.30) + 0.0022 * Math.exp(-(((s - 0.07) / 0.09) ** 2)) * Math.sin(s * 150 + 1.6 * Math.sin(a + 0.6)) + 0.0016 * Math.sin(s * 60 + a * 2) * Math.min(1, s / 0.1); p.setXYZ(i, Math.cos(a) * r, Math.sin(a) * r, -0.058 - s); }
  geo.computeVertexNormals(); tela.side = THREE.DoubleSide; manga.add(pieza(geo, tela)); const c = new THREE.CylinderGeometry(1, 1, 1, 192, 24, true); const q = c.attributes.position; for (let i = 0; i < q.count; i += 1) { const v = q.getY(i) + 0.5; const a = Math.atan2(q.getZ(i), q.getX(i)); const r = 0.0338 + 0.0070 * Math.sin(Math.min(1, v * 1.02) * Math.PI) ** 0.35 + 0.0007 * Math.cos(a * 38) * Math.sin(v * Math.PI); q.setXYZ(i, Math.cos(a) * r, Math.sin(a) * r, -0.030 - v * 0.040); } c.computeVertexNormals(); manga.add(pieza(c, tela)); 
  const inv = new THREE.Quaternion(); let ult = null;
  const brazo = (codo) => { const d = codo ? new THREE.Vector3(...(codo.isVector3 ? codo.toArray() : codo)).sub(mano.position).normalize() : V3(0, 0, -1).applyQuaternion(mano.quaternion); manga.position.copy(mano.position); inv.copy(mano.quaternion).invert(); const l = d.clone().applyQuaternion(inv); l.x *= 1; if (l.z > -0.15) { l.z = -0.15; l.normalize(); } mano.antebrazo(l); manga.quaternion.setFromUnitVectors(V3(0, 0, -1), l.clone().applyQuaternion(mano.quaternion)); };
  g.poner = ({ en, dedos = [0, 0, -1], palma = [0, -1, 0], pose = 'relajada', hacia = null, k = 0, codo = null }) => { mano.position.set(...(en.isVector3 ? en.toArray() : en)); mano.orientar(V3(...dedos), V3(...palma)); mano.poner(pose, hacia, k); brazo(codo); return g; };
  const marco = (A) => { const s = lado; const a = V3(A.a[0] * s, A.a[1], A.a[2]).multiplyScalar(escala); const b = V3(A.b[0] * s, A.b[1], A.b[2]).multiplyScalar(escala); const medio = a.clone().add(b).multiplyScalar(0.5); const X = b.clone().sub(a).normalize(); const Z = medio.clone().addScaledVector(X, -medio.dot(X)).normalize().negate(); const Y = Z.clone().cross(X); return new THREE.Matrix4().makeBasis(X, Y, Z).setPosition(medio.addScaledVector(Z, -A.fondo)); };
  const T = new THREE.Matrix4(); const G = new THREE.Matrix4(); const e = V3();
  g.agarrar = (obj, tipo = 'clavija', { gira = 0, inclina = 0, abre = 0, codo = null, en = [0, 0, 0] } = {}) => { const A = AGARRES[tipo]; obj.updateWorldMatrix(true, false); T.copy(obj.matrixWorld); T.multiply(G.makeTranslation(...en)); if (tipo === 'moneda') T.multiply(G.makeRotationY(gira - Math.PI / 2)).multiply(G.makeRotationX(-Math.PI / 2 - 0.6 + inclina)); else T.multiply(G.makeRotationZ(gira)).multiply(G.makeRotationX(inclina)); T.multiply(marco(A).invert()); const quat = new THREE.Quaternion(); T.decompose(mano.position, quat, e); mano.quaternion.copy(quat); mano.poner(A.pose, ABIERTA, abre); brazo(codo); ult = A; return g; };
  g.soltar = (k = 0) => { if (ult) mano.poner(ult.pose, ABIERTA, k); return g; };
  g.tocar = (punto, { hacia = [0, 0, -1], arriba = [0, 1, 0], codo = null } = {}) => { const d = V3(...hacia).normalize(); mano.orientar(d, V3(...arriba).negate()); mano.poner('uno'); mano.position.set(...(punto.isVector3 ? punto.toArray() : punto)).sub(V3(0.038 * lado, -0.002, 0.1905).multiplyScalar(escala).applyQuaternion(mano.quaternion)); brazo(codo); return g; };
  /** Palma abierta hacia arriba: devuelve el punto donde descansan las monedas. */
  g.ofrecer = ({ en, dedos = [0, 0, -1], codo = null }) => { g.poner({ en, dedos, palma: [0, 1, 0.12], pose: 'copa', codo }); return V3(0.004 * lado, -0.021, 0.074).multiplyScalar(escala).applyQuaternion(mano.quaternion).add(mano.position); };
  g.mano = mano; return g.poner({ en: [0, 0, 0] });
}
