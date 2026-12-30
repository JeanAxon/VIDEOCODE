// Muestra en movimiento: el teléfono sube a la oreja, hablan y se asustan; el pelo cede y los dientes se ven bien con la boca muy abierta.
import * as THREE from 'three';
import { crearActuacion } from '@libreria/actuacion3d/index.js';
import { crearObjeto } from '@libreria/objetos3d/index.js';

const R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.setSize(720, 1280); R.setPixelRatio(window.devicePixelRatio); R.toneMapping = THREE.ACESFilmicToneMapping; R.shadowMap.enabled = true; document.getElementById('app').appendChild(R.domElement);
const MUJER = { base: 'mujer', piel: '#c98d68', pelo: '#6a3a22', peinado: 'melena' }; const NINA = { ...MUJER, base: 'nina', peinado: 'trenzas' }; const LARGA = { ...MUJER, peinado: 'larga' };
const suave = (x) => { const k = Math.min(1, Math.max(0, x)); return k * k * k * (k * (k * 6 - 15) + 10); };
const voz = (t) => 0.13 + 0.12 * Math.sin(t * 15) + 0.08 * Math.sin(t * 9.3 + 1);
/** A veces una pieza faltaba en un fotograma suelto: se vuelven a enviar sus datos a la gráfica y se exige que dos dibujos seguidos coincidan. */
const huella = () => { const gl = R.getContext(); const W = gl.drawingBufferWidth; const H = gl.drawingBufferHeight; const q = new Uint8Array(W * H * 4); gl.finish(); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, q); return q; };
const cambia = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 12) n += 1; return n; };
function seguro(w) { let antes = null; for (let i = 0; i < 6; i += 1) { w.p.grupo.traverse((m) => { if (m.isMesh && i) for (const x of Object.values(m.geometry.attributes)) x.needsUpdate = true; }); R.render(w.e, w.c); const q = huella(); if (antes && cambia(antes, q) < 200) return; if (antes) console.warn('dibujo distinto, repito'); antes = q; } }
/** Un plano con su mundo propio. */
const plano = (ficha, actua, { d, giro = 0.65, el = 0, alto = 0 }) => { let w; return (t) => {
  if (!w) { const e = new THREE.Scene(); const c = new THREE.PerspectiveCamera(28, 720 / 1280, 0.03, 80); const A = crearActuacion({ escena: e, camara: c, renderizador: R, luces: true }); w = { e, c, A, p: A.persona(ficha, {}), cel: A.pieza(crearObjeto('celular', {})) }; w.cel = w.cel.isObject3D ? w.cel : w.cel.g || w.cel.grupo; }
  const { A, p, cel } = w; A.plano(1, 0, (s, u) => { const conCel = actua.telefono; A.mundo({ luz: 'manana', fondo: '#bfd3df', ver: conCel ? [p, cel] : [p] }); actua(A, p, cel, u, giro); w.y ??= p.punto('boca').y; A.toma(u, { mira: [0, w.y + alto, 0], d, az: 0, el, rollo: 0, fov: 28 }); }, t); seguro(w); }; };
const M4 = () => new THREE.Matrix4(); const V = (a) => new THREE.Vector3(...a);
/** El teléfono sube de la cintura a la oreja entre t0 y t0 + 0.7, siempre en la mano, y se queda hablando. */
const llama = (final, tFinal) => { const f = (A, p, cel, u, giro) => {
  const cara = u < 1.2 ? A.cara('calma') : A.cara('calma', voz(u)); A.alOido(p, u, cel, [{ en: [0, 0], giro, cara }, { t: tFinal, cara: A.cara(final), cabeza: [-0.06, 0.12, 0] }], { lado: 'D' });
  const k = suave((u - 0.45) / 0.7); if (k >= 1) return;
  const mano = p.brazos[0].mano; mano.updateWorldMatrix(true, true); const junto = M4().copy(mano.matrixWorld).invert().multiply(cel.matrixWorld); const o = p.hecho.manoD; const g = (x, y, z) => [x * Math.cos(giro) + z * Math.sin(giro), y, z * Math.cos(giro) - x * Math.sin(giro)];
  const e = p.grupo.scale.y; const alto = p.punto('boca').y; const bajo = { en: g(-0.20 * e, alto - 0.42 * e, 0.27 * e), dedos: g(0.15, 0.65, 0.75), palma: g(0.25, 0.75, -0.6) }; const mez = (a, b) => V(a).lerp(V(b), k); const en = mez(bajo.en, o.en).add(V(g(-0.10 * e * Math.sin(Math.PI * k), 0, 0.05 * e * Math.sin(Math.PI * k))));
  p.posar({ ...p.hecho, manoD: { ...o, en: en.toArray(), dedos: mez(bajo.dedos, o.dedos).normalize().toArray(), palma: mez(bajo.palma, o.palma).normalize().toArray() } });
  mano.updateWorldMatrix(true, true); M4().multiplyMatrices(mano.matrixWorld, junto).decompose(cel.position, cel.quaternion, cel.scale); cel.updateMatrixWorld(true); p.peinar(cel);
}; f.telefono = true; return f; };
const cabeza = (A, p, cel, u, giro) => A.gente(p, u, [{ en: [0, 0], giro, cara: A.cara('calma') }, { t: 0.5, gesto: 'manos a la cabeza', pausa: 3 }]);
const PLANOS = [
  [4.2, plano(MUJER, llama('susto', 2.7), { d: 1.75 })],
  [4.0, plano(NINA, llama('risa', 2.4), { d: 1.65 })],
  [2.9, plano(NINA, cabeza, { d: 1.5, giro: 0.3 })],
  [2.9, plano(LARGA, cabeza, { d: 2.0, giro: 0.4 })],
];
window.irAFrame = async (f, fps) => { let t = f / fps; for (const [i, [dura, dibuja]] of PLANOS.entries()) { if (t < dura - 1e-6 || i === PLANOS.length - 1) { dibuja(t); return; } t -= dura; } };
await window.irAFrame(0, 30);
window.__VIDEOCODE_LISTO__ = true;
