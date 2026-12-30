// El pelo no atraviesa manos, mangas ni teléfono, con ningún peinado: npm run probar:pelo. Sin navegador, menos de un minuto.
import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import * as THREE from 'three';

const RAIZ = new URL('../', import.meta.url).href;
registerHooks({ resolve: (s, c, sigue) => sigue(s.startsWith('@libreria/') ? `${RAIZ}libreria/${s.slice(10)}` : s.startsWith('@motor/') ? `${RAIZ}motor/${s.slice(7)}` : s, c) });
const datos = (w, h) => ({ data: new Uint8ClampedArray(4 * w * h), width: w, height: h });
const pincel = new Proxy({}, { get: (_, k) => (k === 'createImageData' ? datos : k === 'getImageData' ? (_x, _y, w, h) => datos(w, h) : /Gradient/.test(String(k)) ? () => ({ addColorStop() {} }) : k === 'measureText' ? () => ({ width: 10 }) : () => {}), set: () => true });
globalThis.document = { createElement: () => ({ width: 0, height: 0, style: {}, getContext: () => pincel }) };
globalThis.fetch = async () => ({ ok: true, arrayBuffer: async () => new ArrayBuffer(8), blob: async () => new Blob([]) });
globalThis.FileReader ??= class { readAsDataURL() { this.result = 'data:,'; queueMicrotask(() => this.onload?.()); } };
const { crearActuacion } = await import('../libreria/actuacion3d/index.js');
const pz = await import('../libreria/piezas3d/index.js');
const A = crearActuacion({ escena: new THREE.Scene(), camara: new THREE.PerspectiveCamera(30, 9 / 16, 0.1, 60), renderizador: {} });
const V = (...a) => new THREE.Vector3(...a);

/** Puntos de una malla en el mundo. */
const puntos = (m) => { m.updateWorldMatrix(true, false); const a = m.geometry.attributes.position; return Array.from({ length: a.count }, (_, i) => V().fromBufferAttribute(a, i).applyMatrix4(m.matrixWorld)); };
const peloDe = (p) => p.cine.pelo.children.filter((m) => m.userData.pelo).flatMap(puntos);
/** Cápsulas de dedos, palma y antebrazo, y del brazo si está levantado. */
function estorbos(p) {
  const l = []; const e = p.grupo.getWorldScale(V()).y; for (const m of p.brazos) {
    const g = m.mano.interior; g.updateWorldMatrix(true, false); const k = g.getWorldScale(V()).y; const H = m.mano.huesos(); for (const D of [...H.dedos, H.pulgar]) for (let i = 1; i < D.pts.length; i += 1) l.push(['mano', g.localToWorld(D.pts[i - 1].clone()), g.localToWorld(D.pts[i].clone()), Math.min(D.r[i - 1], D.r[i]) * k]);
    const w = (v) => v.clone().applyMatrix4(p.grupo.matrixWorld); const { S, E, W } = m.nudos; l.push(['antebrazo', w(E), w(W), p.ficha.rBrazo[2] * e]); if (E.y > S.y - p.ficha.brazo[0] * 0.35) l.push(['brazo', w(S.clone().lerp(E, 0.45)), w(E), p.ficha.rBrazo[1] * e]);
  } return l;
}
const eje = V(); const q = V(); const hondura = (x, [, a, b, r]) => { eje.copy(b).sub(a); const t = Math.min(1, Math.max(0, q.copy(x).sub(a).dot(eje) / eje.lengthSq())); return r - q.copy(a).addScaledVector(eje, t).distanceTo(x); };
/** Centímetros que se mete el pelo en cada cosa. */
function cruces(p, cel) {
  const r = { mano: 0, antebrazo: 0, brazo: 0, telefono: 0 }; const P = peloDe(p); const E = estorbos(p); for (const x of P) for (const c of E) r[c[0]] = Math.max(r[c[0]], hondura(x, c) * 100);
  if (cel) { cel.updateMatrixWorld(true); const inv = cel.matrixWorld.clone().invert(); for (const x of P) { q.copy(x).applyMatrix4(inv); r.telefono = Math.max(r.telefono, 100 * Math.min(0.038 - Math.abs(q.x), 0.079 - Math.abs(q.y), 0.0045 - Math.abs(q.z))); } } return Object.fromEntries(Object.entries(r).map(([k, v]) => [k, +v.toFixed(2)]));
}
const cel = A.pieza(new THREE.Mesh(new THREE.BoxGeometry(0.076, 0.158, 0.009, 8, 16, 2)));
const quien = {}; const de = (n, f) => (quien[n] ??= A.persona(f, {})); const plano = (p, f) => A.plano(1, 0, (t, u) => { A.mundo({ ver: [p, cel] }); f(u); A.toma(u, A.enc(p, 'medio')); }, 1.6);
const M = (peinado, o = {}) => ({ base: 'mujer', peinado, ...o });
const GENTE = { melena: M('melena'), larga: M('larga'), media: M('media'), cola: M('cola'), mono: M('mono'), pixie: M('corto'), trenzas: M('trenzas', { base: 'nina' }), rizos: M('rizos'), lado: { base: 'hombre', peinado: 'lado' }, nino: { base: 'nino' } };
const NOTAS = process.env.VER ? (...a) => console.log(...a) : () => {};

for (const [n, f] of Object.entries(GENTE)) test(`teléfono en la oreja: ${n}`, () => {
  const p = de(n, f); for (const [lado, pose] of [['D', {}], ['I', { ve: [2, 1.4, 1.5] }]]) {
    plano(p, (u) => A.alOido(p, u, cel, [{ en: [0, 0], giro: 0.3, cara: A.cara('calma'), ...pose }], { lado })); const r = cruces(p, cel); NOTAS(n, lado, JSON.stringify(r), p.cine.pelo ? '' : 'sin pelo');
    for (const [k, h] of Object.entries(r)) assert.ok(h < 0.6, `${n} ${lado}: el pelo se mete ${h} cm en ${k}`); assert.equal(p.falta[lado], 0); assert.deepEqual(pz.forzadas(p), []);
    const C = p.cine; const inv = C.g.matrixWorld.clone().invert(); const e = C.g.matrixWorld.getMaxScaleOnAxis(); let piel = Infinity; for (const x of puntos(cel)) { x.applyMatrix4(inv); piel = Math.min(piel, C.sdf(x.x, x.y, x.z) * e * 100); } assert.ok(piel > -0.4 && piel < 6, `${n} ${lado}: el teléfono a ${piel} cm de la piel`);
    const I = cel.matrixWorld.clone().invert(); let dedo = 0; for (const x of puntos(p.brazos[lado === 'I' ? 1 : 0].mano.interior.children[0])) { x.applyMatrix4(I); dedo = Math.max(dedo, 100 * Math.min(0.038 - Math.abs(x.x), 0.079 - Math.abs(x.y), 0.0045 - Math.abs(x.z))); } NOTAS('   piel', piel.toFixed(1), 'dedos en el teléfono', dedo.toFixed(2)); assert.ok(dedo < 0.25, `${n} ${lado}: los dedos entran ${dedo} cm en el teléfono`);
  }
});
for (const gesto of ['manos a la cabeza', 'pensar', 'limpiarse la frente', 'saludar', 'celebrar']) test(`gesto: ${gesto}`, () => {
  for (const n of ['melena', 'larga', 'media', 'trenzas']) { const p = de(n, GENTE[n]); plano(p, (u) => A.gente(p, u, [{ en: [0, 0], giro: 0, cara: A.cara('calma') }, { t: 0.05, gesto, pausa: 3 }])); const r = cruces(p); NOTAS(gesto, n, JSON.stringify(r)); for (const [k, h] of Object.entries(r)) assert.ok(h < 0.8, `${n}: el pelo se mete ${h} cm en ${k}`); }
});
test('al bajar la mano el pelo vuelve a su sitio, y cada fotograma sale igual en cualquier orden', () => {
  const p = de('melena', GENTE.melena); const foto = () => peloDe(p).filter((_, i) => i % 23 === 0).map((x) => x.toArray().map((v) => +v.toFixed(6))).flat(); const quieta = () => plano(p, (u) => A.gente(p, u, [{ en: [0, 0], giro: 0, cara: A.cara('calma') }])); const habla = () => plano(p, (u) => A.alOido(p, u, cel, [{ en: [0, 0], giro: 0, cara: A.cara('calma') }]));
  quieta(); const a = foto(); habla(); const b = foto(); assert.notDeepEqual(a, b); quieta(); assert.deepEqual(foto(), a); habla(); assert.deepEqual(foto(), b);
});
