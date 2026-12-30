// npm run probar:ejercicios — la espalda que se dobla y las rutinas de ejercicio, medidas en el cuerpo real y sin navegador.
// Nadie se atraviesa ni se hunde, manos y pies no se despegan de donde se apoyan y no hay tirones. Una persona por proceso: QUIEN=nina
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';

const datos = (w, h) => ({ data: new Uint8ClampedArray(4 * w * h), width: w, height: h });
const pincel = new Proxy({}, { get: (_, k) => (k === 'createImageData' ? datos : k === 'getImageData' ? (_x, _y, w, h) => datos(w, h) : /Gradient/.test(String(k)) ? () => ({ addColorStop() {} }) : k === 'measureText' ? () => ({ width: 10 }) : () => {}), set: () => true });
globalThis.document = { createElement: () => ({ width: 0, height: 0, style: {}, getContext: () => pincel }) };
const pz = await import('../libreria/piezas3d/index.js'); const V = () => new THREE.Vector3();
function persona(quien, piel = false) {
  const p = pz.crearPersona(quien); p.grupo.updateMatrixWorld(true); const mide = p.cabeza.getWorldPosition(V()).y + p.ficha.R * (p.ficha.esc || 1) * 1.15; p.grupo.scale.setScalar((p.ficha.estatura || (p.ficha.infantil ? 1.2 : 1.65)) / mide); p.marco = new THREE.Group(); p.marco.add(p.grupo);
  if (!piel) { p.grupo.traverse((o) => { if (typeof o.poner === 'function' && !o.interior) o.poner = () => o; }); p.expresar = () => p; p.espalda.doblar = () => {}; } return p; // solo huesos: diez veces más rápido
}
const puntos = (g) => { const l = []; g.updateMatrixWorld(true); g.traverse((m) => { if (!m.isMesh) return; const q = m.geometry.attributes.position; const paso = Math.max(1, Math.floor(q.count / 160)); for (let i = 0; i < q.count; i += paso) l.push(V().fromBufferAttribute(q, i).applyMatrix4(m.matrixWorld)); }); return l; };
const pedido = process.env.QUIEN; const QUIENES = pedido ? pedido.split(',') : ['vecino', 'hija', 'suegra', 'nina'];

for (const quien of QUIENES) {
  const p = persona(quien);
  for (const nombre of pz.EJERCICIOS_HECHOS) test(`${quien}: ${nombre}`, () => {
    const o = nombre === 'peso_muerto' ? { barra: pz.crearBarra() } : nombre === 'dominada' ? { dominadas: pz.crearBarraDominadas({ alto: pz.altoDeDominada(p) }) } : ['curl', 'press', 'zancada'].includes(nombre) ? { mancuernas: [pz.crearMancuerna(), pz.crearMancuerna()] } : {};
    const mal = new Map(); const di = (que, h, u) => { if (!mal.has(que) || mal.get(que)[0] < h) mal.set(que, [h, u]); }; const hacer = (u) => pz.ejercicio(p, u, nombre, { reps: nombre === 'zancada' ? 2 : 1, cansa: 0, ...o }); const { fin } = hacer(0); let antes = null;
    for (let u = 0; u < fin + 0.1; u += 1 / 20) {
      hacer(u); p.marco.updateMatrixWorld(true); const C = pz.cuerpoDe(p); for (const { que, h } of pz.consigo(p, 0.04, C)) di(que, h, u); for (const { que, h } of pz.enElSuelo(p, 0, 0.015, C)) if (h > 0.03 || !/tronco|cabeza/.test(que)) /* la cápsula es más gruesa que la ropa; la malla la mide la prueba de apoyos */ di(`suelo: ${que}`, h, u); for (const { que, grados } of pz.forzadas(p)) di(`forzada: ${que}`, grados, u);
      for (const m of Object.values(p.deporte.manos)) if (m.clavada > 0.97 && m.falta > 0.015) di('la mano no llega', m.falta, u); p.piernas.forEach((m, i) => { const w = m.nudos.W.clone().applyMatrix4(p.grupo.matrixWorld).distanceTo(V().set(...p.deporte.pies[i].en)); if (w > 0.015) di('el pie no llega', w, u); });
      if (o.barra) { const l = puntos(o.barra.grupo); for (const { que, h } of pz.conCosa(p, l, { desde: 0.025, salvo: ['I', 'D'], C })) di(`barra en ${que}`, h, u); const y = Math.min(...l.map((v) => v.y)); if (y < -0.01) di('barra bajo el suelo', -y, u); }
      if (o.mancuernas) for (const q of o.mancuernas) for (const { que, h } of pz.conCosa(p, puntos(q.grupo), { desde: 0.03, salvo: ['I', 'D'], C })) di(`mancuerna en ${que}`, h, u);
      const l = [p.cabeza.getWorldPosition(V()), ...[...p.brazos, ...p.piernas].map((m) => m.nudos.W.clone().applyMatrix4(p.grupo.matrixWorld))]; if (antes) { const v = Math.max(...l.map((x, i) => x.distanceTo(antes[i]) * 20)); if (v > 7) di('tirón (m/s)', v, u); } antes = l;
    }
    assert.deepEqual([...mal].map(([q, [h, u]]) => `${q} · ${h.toFixed(3)} a los ${u.toFixed(2)} s`), []);
  });
  test(`${quien}: el mismo segundo da la misma pose y después camina como siempre`, () => {
    const f = (u) => { pz.ejercicio(p, u, 'burpee'); return JSON.stringify(p.brazos.map((m) => m.mano.position.toArray())); }; const a = f(1.1); f(3); f(0.2); assert.equal(f(1.1), a); p.posar({}); assert.equal(p.espalda.doblez, null); assert.equal(p.pecho.position.length(), 0);
  });
}
/** Altura sobre el suelo de lo más bajo de cada parte, con la ropa y la piel de verdad. */
function alturas(p) {
  p.marco.updateMatrixWorld(true); const r = {}; const v = V(); const l = V(); const c = V(); const inv = p.grupo.matrixWorld.clone().invert(); const recto = p.pecho.matrixWorld.clone().invert(); const dentro = (o, a) => { for (let k = o; k; k = k.parent) if (k === a) return true; return false; }; const ve = (o) => { for (let k = o; k; k = k.parent) if (!k.visible) return false; return true; };
  const huesos = [...p.brazos.map((m, i) => ['ID'[1 - i], m, 'codo']), ...p.piernas.map((m, i) => ['ID'[1 - i], m, 'pierna'])].flatMap(([s, m, q]) => [[`${q} ${s}`, m.nudos.E, m.nudos.W], [q === 'pierna' ? `muslo ${s}` : `brazo ${s}`, m.nudos.S, m.nudos.E]]); const L = new THREE.Line3();
  p.grupo.traverse((o) => { if (!o.isMesh || !ve(o) || p.piernas.some((m) => m.sombra === o) || o.name === 'sombra_apoyo') return; let que = o === p.asiento ? 'cadera' : dentro(o, p.cine?.pelo) ? 'pelo' : dentro(o, p.cabeza) ? 'cabeza' : dentro(o, p.torso) ? 'tronco' : null;
    p.brazos.forEach((m, i) => { if (dentro(o, m.mano)) que = `mano ${'DI'[i]}`; }); p.piernas.forEach((m, i) => { if (dentro(o, m.pie)) que = `pie ${'DI'[i]}`; }); const q = o.geometry.attributes.position;
    for (let i = 0; i < q.count; i += 1) { v.fromBufferAttribute(q, i).applyMatrix4(o.matrixWorld); let k = que; if (k === 'tronco') { l.copy(v).applyMatrix4(recto); k = l.y > p.ficha.hombro[1] * 0.62 ? 'espalda' : 'camisa'; } if (!k) { l.copy(v).applyMatrix4(inv); let d = Infinity; for (const [n, a, b] of huesos) { L.set(a, b).closestPointToPoint(l, true, c); const x = c.distanceTo(l); if (x < d) { d = x; k = n; } } } if (!(k in r) || v.y < r[k]) r[k] = v.y; }
  }); return r;
}
const MANOS = ['mano I', 'mano D']; const PIES = ['pie I', 'pie D']; const TUMBADO = ['cadera', 'espalda', 'cabeza', ...PIES];
/** Qué debe tocar el suelo en cada momento (fracción de la repetición). Lo demás puede ir en el aire, pero nada se hunde. */
const APOYOS = { sentadilla: [[0, PIES], [0.5, PIES]], zancada: [[0, PIES], [0.5, PIES]], curl: [[0.5, PIES]], press: [[0.5, PIES]], peso_muerto: [[0, PIES], [0.5, PIES]], plancha: [[0.3, [...MANOS, ...PIES]]], lagartija: [[0, [...MANOS, ...PIES]], [0.5, [...MANOS, ...PIES]]], abdominal: [[0, TUMBADO], [0.25, ['cadera', ...PIES]], [0.5, ['cadera', ...PIES]]], abdominal_corto: [[0, TUMBADO], [0.5, ['cadera', ...PIES]]],
  puente: [[0, [...TUMBADO, ...MANOS]], [0.25, ['espalda', 'cabeza', ...MANOS, ...PIES]], [0.5, ['espalda', 'cabeza', ...MANOS, ...PIES]]], gato_vaca: [0, 0.5].map((x) => [x, [...MANOS, ...PIES, 'pierna I', 'pierna D']]), burpee: [[0, PIES], [0.22, [...MANOS, ...PIES]], [0.4, [...MANOS, ...PIES]]] };
const CEDE = { pelo: 0.30, camisa: 0.08, cabeza: 0.012, espalda: 0.02 }; // lo blando se aplasta contra el suelo y no se ve; lo demás, un centímetro y medio
for (const quien of QUIENES) test(`${quien}: lo que se apoya toca el suelo de verdad`, () => {
  const p = persona(quien, true); const mal = [];
  for (const [n, momentos] of Object.entries(APOYOS)) { const { fin } = pz.ejercicio(p, 0, n, { reps: 1, cansa: 0 }); for (const [x, toca] of momentos) { pz.ejercicio(p, x * fin, n, { reps: 1, cansa: 0 }); const h = alturas(p);
    for (const q of toca) { const y = h[q] ?? (q === 'cadera' ? Math.min(h['muslo I'], h['muslo D']) : Infinity); const pelo = q === 'cabeza' && h.pelo < 0.01 ? 0.045 : 0.012; if (y > pelo) mal.push(`${n} ${x}: ${q} flota ${(y * 100).toFixed(1)} cm`); } if (!/vestido|falda/.test(p.ficha.ropa || quien.ropa || '')) for (const [q, y] of Object.entries(h)) if (y < -(CEDE[q] ?? 0.015)) mal.push(`${n} ${x}: ${q} se hunde ${(-y * 100).toFixed(1)} cm`); } }
  assert.deepEqual(mal, []);
});
test('recta no cambia ni un vértice; doblada, vuelve exacta y la cabeza sigue al pecho', () => {
  const p = persona(QUIENES[0], true); const foto = () => { const l = []; p.torso.traverse((o) => { if (o.isMesh) l.push(o.geometry.attributes.position.array.slice()); }); return l; }; p.posar({}); const A = foto(); const y = p.cabeza.getWorldPosition(V()).y;
  p.posar({ curva: [0.9, 0.2, 0.2] }); p.marco.updateMatrixWorld(true); assert.ok(foto().some((v, i) => v.some((x, j) => Math.abs(x - A[i][j]) > 0.05))); assert.ok(p.cabeza.getWorldPosition(V()).y < y - 0.05); p.posar({}); assert.deepEqual(foto(), A);
});
test('un ejercicio que no existe se dice', () => { assert.throws(() => pz.ejercicio(persona(QUIENES[0]), 0, 'nadar'), /Hay: sentadilla/); });
