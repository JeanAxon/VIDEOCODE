// npm run probar:deportes — lanzar, atrapar, patear, batear, caer y levantarse, medidos en el cuerpo real y sin navegador:
// nadie se atraviesa, los pies no se hunden, las manos llegan y la pelota sale justo de donde la tocan. Una persona por proceso: --quien=vecino
import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import * as THREE from 'three';

const RAIZ = new URL('../', import.meta.url).href;
registerHooks({ resolve: (s, c, sigue) => sigue(s.startsWith('@libreria/') ? `${RAIZ}libreria/${s.slice(10)}` : s.startsWith('@motor/') ? `${RAIZ}motor/${s.slice(7)}` : s, c) });
const datos = (w, h) => ({ data: new Uint8ClampedArray(4 * w * h), width: w, height: h });
const pincel = new Proxy({}, { get: (_, k) => (k === 'createImageData' ? datos : k === 'getImageData' ? (_x, _y, w, h) => datos(w, h) : /Gradient/.test(String(k)) ? () => ({ addColorStop() {} }) : k === 'measureText' ? () => ({ width: 10 }) : () => {}), set: () => true });
globalThis.document = { createElement: () => ({ width: 0, height: 0, style: {}, getContext: () => pincel }) };
const pz = await import('../libreria/piezas3d/index.js');

const V = () => new THREE.Vector3();
function persona(quien) {
  const p = pz.crearPersona(quien, { cabeza: 'cine' }); p.grupo.updateMatrixWorld(true); const mide = p.cabeza.getWorldPosition(V()).y + p.ficha.R * (p.ficha.esc || 1) * 1.15;
  p.grupo.scale.setScalar((p.ficha.estatura || (p.ficha.infantil ? 1.2 : 1.65)) / mide); p.marco = new THREE.Group(); p.marco.add(p.grupo); p.nombre = quien;
  p.grupo.traverse((o) => { if (typeof o.poner === 'function' && !o.interior) o.poner = () => o; }); p.expresar = () => p; return p; // solo importan los huesos: sin rehacer la piel va diez veces más rápido
}
const superficie = (o) => { const l = []; o.updateMatrixWorld(true); o.traverse((m) => { if (!m.isMesh) return; const q = m.geometry.attributes.position; const paso = Math.max(1, Math.floor(q.count / 240)); for (let i = 0; i < q.count; i += paso) l.push(V().fromBufferAttribute(q, i).applyMatrix4(m.matrixWorld)); }); return l; };
const pelota = (tipo, p) => pz.crearPelota({ tipo, ...(tipo === 'futbol' && p.ficha.infantil && { radio: 0.08 }) });
const centro = (b) => b.bola.getWorldPosition(V());

/** Recorre el movimiento y junta lo que esté mal, con el segundo. */
function mirar(p, hasta, poner, { bola, bate, paso = 1 / 15 } = {}) {
  const mal = new Map(); const di = (que, h, u) => { if (!mal.has(que) || mal.get(que)[0] < h) mal.set(que, [h, u]); };
  for (let u = 0; u < hasta; u += paso) {
    const r = poner(u); p.marco.updateMatrixWorld(true); const C = pz.cuerpoDe(p);
    for (const { que, h } of pz.consigo(p, 0.04, C)) di(`se atraviesa: ${que}`, h, u); for (const { que, h } of pz.enElSuelo(p, 0, 0.03, C)) di(`en el suelo: ${que}`, h, u); for (const { que, grados } of pz.forzadas(p)) di(`forzada: ${que}`, grados, u);
    for (const m of Object.values(p.deporte.manos)) if (m.clavada > 0.97 && m.falta > 0.03) di('la mano no llega', m.falta, u);
    p.piernas.forEach((m, i) => { const w = m.nudos.W.clone().applyMatrix4(p.grupo.matrixWorld).distanceTo(V().set(...p.deporte.pies[i].en)); if (w > 0.03) di('el pie no llega', w, u); }); const y = Math.min(...p.piernas.flatMap((m) => superficie(m.pie).map((v) => v.y))); if (y < -0.015) di('zapato bajo el suelo', -y, u);
    const lados = ['I', 'D']; if (bate) { const l = superficie(bate.grupo); for (const { que, h } of pz.conCosa(p, l, { desde: 0.03, salvo: lados, C })) di(`bate en ${que}`, h, u); if (Math.min(...l.map((v) => v.y)) < 0) di('bate en el suelo', 1, u); }
    if (bola) { const l = superficie(bola.grupo); for (const { que, h } of pz.conCosa(p, l, { desde: 0.03, salvo: lados, C })) di(`pelota en ${que}`, h, u); if (Math.min(...l.map((v) => v.y)) < -0.01) di('pelota bajo el suelo', 1, u); } void r;
  }
  assert.deepEqual([...mal].map(([q, [h, u]]) => `${q} · ${h.toFixed(3)} a los ${u.toFixed(2)} s`), []);
}
/** La pelota no salta al pasar de la mano (o el pie) al aire. */
function continua(poner, b, t, v) { poner(t - 1e-4); const A = centro(b); poner(t + 1e-4); assert.ok(A.distanceTo(centro(b)) < 0.012 + v * 2e-4, `salta ${(A.distanceTo(centro(b)) * 100).toFixed(1)} cm`); }

test('vuelo: pasa por donde se le pide, cae a 9,8 y acaba quieta en el suelo', () => {
  const v = pz.vuelo({ de: [0, 1.5, 0], a: [4, 1.2, 1], t0: 1, v: 8 }); v.en(v.llega).forEach((x, i) => assert.ok(Math.abs(x - [4, 1.2, 1][i]) < 1e-9)); const [a, b, c] = [0, 0.05, 0.1].map((k) => v.en(1.1 + k)[1]); assert.ok(Math.abs((a - 2 * b + c) / 0.0025 + 9.8) < 1e-6);
  assert.deepEqual(v.en(v.para + 1), v.en(v.para + 9)); assert.ok(Math.abs(v.en(v.para)[1] - 0.037) < 1e-9); for (let t = 1; t < v.para; t += 0.01) assert.ok(v.en(t)[1] >= 0.037 - 1e-9);
});

const pedido = process.argv.find((x) => x.startsWith('--quien='))?.slice(8) || process.env.QUIEN; for (const quien of pedido ? pedido.split(',') : ['vecino', 'hija', 'suegra', 'nina']) {
  const p = persona(quien);
  for (const [nombre, tipo, o] of [['recoge y lanza', 'beisbol', { recoge: true }], ['lanza con la izquierda', 'beisbol', { lado: 'I' }], ['lanza por abajo', 'tenis', { estilo: 'abajo' }], ['lanza con las dos manos', 'futbol', {}], ['tira suave con las dos', 'futbol', { estilo: 'abajo' }]]) test(`${quien}: ${nombre}`, () => {
    const b = pelota(tipo, p); const f = (u) => pz.lanza(p, u, b, { t: 2.9, a: [0.4, 1.2, 4], ...o }); mirar(p, 4.2, f, { bola: b }); const r = f(2.9); continua(f, b, 2.9, r.velocidad); f(r.llega); assert.ok(centro(b).distanceTo(V().set(0.4, 1.2, 4)) < 0.005);
  });
  test(`${quien}: atrapa`, () => { for (const altura of ['pecho', 'abajo']) { const b = pelota('futbol', p); const v = pz.vuelo({ de: [0, 1.3, 4], a: pz.puntoDeAtrapar(p, { altura }), t0: 0.6, v: 7, radio: b.radio }); const f = (u) => { v.poner(b, u); return pz.atrapa(p, u, b, { viene: v, altura }); }; mirar(p, 2.4, f, { bola: b }); continua(f, b, v.llega, 7); } });
  test(`${quien}: patea con cada pie`, () => { for (const lado of ['D', 'I']) { const b = pelota('futbol', p); const f = (u) => pz.patea(p, u, b, { t: 1.3, a: [1, 1, 7], lado }); mirar(p, 2.7, f, { bola: b }); continua(f, b, 1.3, 12); f(1.3); const pie = p.piernas[lado === 'I' ? 1 : 0].pie; const cerca = Math.min(...superficie(pie).map((v) => v.distanceTo(centro(b)))) - b.radio; assert.ok(Math.abs(cerca) < 0.035, `el pie queda a ${(cerca * 100).toFixed(1)} cm`); } });
  test(`${quien}: batea, diestro y zurdo`, () => { for (const lado of ['D', 'I']) { const b = pelota('beisbol', p); const bate = pz.crearBate({ para: p }); const o = { lanzador: [5, 1], lado }; const v = pz.vuelo({ de: [5, 1.4, 1], a: pz.puntoDeBateo(p, o), t0: 1.3, v: 9 }); const f = (u) => { v.poner(b, u); return pz.batea(p, u, bate, b, { ...o, viene: v, a: [8, 3, -3] }); }; mirar(p, 3.8, f, { bola: b, bate }); continua(f, b, v.llega, 15); f(v.llega); const cerca = Math.min(...superficie(bate.grupo).map((x) => x.distanceTo(centro(b)))) - b.radio; assert.ok(Math.abs(cerca) < 0.03, `el bate queda a ${(cerca * 100).toFixed(1)} cm`); } });
  test(`${quien}: juega con otra persona: lanza, le atrapan, patea y le batean`, () => {
    const q = persona(quien === 'vecino' ? 'hija' : 'vecino'); const b = pelota('beisbol', p); const A = [0, -1.7]; const Q = [0.6, 1.8]; const g = Math.atan2(0.6, 3.5); const meta = pz.puntoDeAtrapar(q, { en: Q, giro: g + Math.PI });
    const f = (u) => pz.atrapa(q, u, b, { en: Q, giro: g + Math.PI, viene: pz.lanza(p, u, b, { en: A, giro: g, t: 1.2, a: meta }) }); mirar(q, 2.8, f, { bola: b }); continua(f, b, pz.lanza(p, 0, b, { en: A, giro: g, t: 1.2, a: meta }).llega, 9);
    const c = pelota('futbol', p); const h = (u) => pz.atrapa(q, u, c, { en: [0, 6], giro: Math.PI, viene: pz.patea(p, u, c, { a: pz.puntoDeAtrapar(q, { en: [0, 6], giro: Math.PI }) }) }); mirar(q, 3, h, { bola: c });
    const bate = pz.crearBate({ para: q }); const o = { en: [0, 0], lanzador: [1, 5] }; const k = (u) => pz.batea(q, u, bate, b, { ...o, a: [3, 5, 12], viene: pz.lanza(p, u, b, { en: [1, 5], t: 1.2, v: 9, giro: Math.atan2(-1, -5), a: pz.puntoDeBateo(q, o) }) }); mirar(q, 3, k, { bola: b, bate });
  });
  for (const hacia of ['atras', 'frente', 'lado']) test(`${quien}: cae hacia ${hacia} y se levanta`, () => { const f = (u) => pz.cae(p, u, { hacia, t: 0.3, levanta: 1.8 }); mirar(p, 4.6, f); const r = f(9); const c = p.cabeza.getWorldPosition(V()); assert.ok(c.y > p.alto * p.grupo.scale.y, 'no acaba de pie'); assert.ok(Math.hypot(c.x - r.fin[0], c.z - r.fin[1]) < 0.12, 'no acaba en fin'); f(1.7); assert.ok(p.cabeza.getWorldPosition(V()).y < 0.6, 'no llega al suelo'); });
  test(`${quien}: sin tirones, ni al empezar ni al volver`, () => {
    const b = pelota('beisbol', p); const c = pelota('futbol', p); const bate = pz.crearBate({ para: p }); const o = { lanzador: [1, 5] }; const v = pz.vuelo({ de: [0, 1.4, 5], a: pz.puntoDeAtrapar(p), t0: 0.8, v: 7 }); const w = pz.vuelo({ de: [1, 1.4, 5], a: pz.puntoDeBateo(p, o), t0: 0.8, v: 9 }); const a = [0, 1.2, 4];
    const casos = { recoge: (u) => pz.lanza(p, u, b, { t: 2.9, a, recoge: true }), lanza: (u) => pz.lanza(p, u, b, { t: 1.6, a }), abajo: (u) => pz.lanza(p, u, b, { t: 1.6, a, estilo: 'abajo' }), 'dos manos': (u) => pz.lanza(p, u, c, { t: 1.6, a }), atrapa: (u) => pz.atrapa(p, u, b, { viene: v }), patea: (u) => pz.patea(p, u, c, { a }), batea: (u) => pz.batea(p, u, bate, b, { ...o, viene: w, a }), ...Object.fromEntries(['atras', 'frente', 'lado'].map((hacia) => [`cae ${hacia}`, (u) => pz.cae(p, u, { hacia, t: 0.4, levanta: 2 })])) };
    const mal = []; for (const [nombre, f] of Object.entries(casos)) { let antes = null; let quien2 = null; for (let u = 0; u < 4.6; u += 1 / 30) { const r = f(u); const rapido = r.rapido; p.marco.updateMatrixWorld(true); const l = [p.cabeza.getWorldPosition(V()), ...[...p.brazos, ...p.piernas].map((m) => m.nudos.W.clone().applyMatrix4(p.grupo.matrixWorld))]; if (antes) { const m = Math.max(...l.map((x, i) => x.distanceTo(antes[i]) * 30)); const tope = rapido || quien2 ? 13 : 4.5; if (m > tope) mal.push(`${nombre}: ${m.toFixed(1)} m/s a los ${u.toFixed(2)}`); } antes = l; quien2 = rapido; } }
    assert.deepEqual(mal, []);
  });
  test(`${quien}: después de un deporte camina como siempre`, () => { const camina = () => { p.posar(pz.andar(p, 0.5, { de: [-1.5, 0], a: [2, 0] })); p.marco.updateMatrixWorld(true); return p.cabeza.getWorldPosition(V()).toArray().concat(p.cabeza.getWorldQuaternion(new THREE.Quaternion()).toArray()); }; const q = persona(quien); q.posar(pz.andar(q, 0.5, { de: [-1.5, 0], a: [2, 0] })); q.marco.updateMatrixWorld(true); const limpio = q.cabeza.getWorldPosition(V()); pz.cae(p, 1.2, { giro: 2, en: [3, 1], hacia: 'frente' }); const l = camina(); assert.ok(limpio.distanceTo(V().set(...l.slice(0, 3))) < 1e-6); assert.deepEqual(p.piernas.map((m) => m.sombra?.visible), q.piernas.map((m) => m.sombra?.visible)); });
  test(`${quien}: el mismo segundo da la misma pose, en cualquier orden`, () => { const f = (u) => { pz.cae(p, u, { hacia: 'frente', t: 0.3, levanta: 1.8 }); return JSON.stringify([...p.marco.quaternion.toArray(), ...p.brazos.flatMap((m) => m.mano.position.toArray())]); }; const a = f(0.9); f(3); f(0.1); assert.equal(f(0.9), a); });
}
test('cruces: avisa cuando dos se atraviesan y calla cuando no', () => {
  const [a, b] = ['vecino', 'hija'].map(persona); a.posar(); b.posar(); b.marco.position.set(0.15, 0, 0); for (const q of [a, b]) q.marco.updateMatrixWorld(true); assert.ok(pz.conOtro(a, b).length > 0); b.marco.position.set(0.9, 0, 0); b.marco.updateMatrixWorld(true); assert.deepEqual(pz.conOtro(a, b), []); assert.deepEqual(pz.consigo(a, 0.04), []);
  a.posar({ manoD: { loc: true, en: [0, 0.35, 0], dedos: [1, 0, 0], palma: [0, 0, 1] } }); a.marco.updateMatrixWorld(true); assert.ok(pz.consigo(a, 0.04).some((q) => /tronco/.test(q.que)));
});
