// Construye la casa sin navegador: que nada falle, que lo que se abre se mueva y que cada asa quede al alcance de la mano. npm run probar:casa
import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import * as THREE from 'three';

const pincel = new Proxy({}, { get: (_, k) => (k === 'createImageData' ? (w, h) => ({ data: new Uint8ClampedArray(4 * w * h) }) : k === 'createLinearGradient' ? () => ({ addColorStop() {} }) : () => {}), set: () => true });
globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => pincel }) };
// Los dibujos de los materiales no hacen falta aquí y son lo único lento.
registerHooks({ load(url, c, sigue) { const r = sigue(url, c); if (url.endsWith('/casa3d/materiales.js')) r.source = String(r.source).replace(/n: \d+/g, 'n: 4'); return r; } });
const { crearCasa, TEMAS } = await import('../libreria/casa3d/index.js');

const casa = crearCasa();
test('se construye con todos los temas y techos', () => { for (const tema of Object.keys(TEMAS)) assert.ok(crearCasa({ tema, techo: tema === 'barrio' ? 'tejas' : 'plano', jardin: tema !== 'moderna' }).grupo); });
test('sin números rotos y con peso razonable', () => { let tri = 0, mallas = 0; casa.grupo.traverse((o) => { if (!o.isMesh) return; mallas += 1; tri += (o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3; for (const n of ['position', 'normal']) { const a = o.geometry.attributes[n]?.array || []; for (let i = 0; i < a.length; i += 1) if (!Number.isFinite(a[i])) assert.fail(`${o.name}: ${n}`); } }); console.log(`   ${Math.round(tri / 1000)} mil triángulos, ${mallas} mallas`); assert.ok(tri < 900000 && mallas < 420); });
test('todo lo que se abre se mueve y vuelve a su sitio', () => {
  const forma = () => casa.grupo.updateMatrixWorld(true) || JSON.stringify(casa.grupo.children.flatMap((g) => { const l = []; g.traverse((o) => l.push(...o.matrixWorld.elements.map((x) => +x.toFixed(4)))); return l; }));
  casa.poner(); const quieta = forma(); for (const k of casa.abre) { if (/^cobija/.test(k)) continue; casa.poner({ [k]: k === 'cortinas' ? 0 : 1 }); assert.notEqual(forma(), quieta, k); } casa.poner(); assert.equal(forma(), quieta);
  assert.throws(() => casa.poner({ nevera: 1 }), /no se abre/);
});
test('todas las asas se alcanzan inclinándose o agachándose lo normal', () => {
  casa.poner(); const lejos = {}; for (const n of casa.sitios) { const s = casa.sitio(n); if (s.agarra && s.falta > 0.03) lejos[n] = s; } assert.deepEqual(lejos, {});
});
test('la misma mano sigue cada puerta mientras se abre, sin saltos de postura', () => {
  const mal = []; for (const n of casa.sitios) { casa.poner(); const s0 = casa.sitio(n), k = s0.agarra; if (!k || !casa.abre.includes(k)) continue; let antes = s0; for (let q = 0.02; q <= 0.7; q += 0.02) { casa.poner({ [k]: q }); const s = casa.sitio(n); if (s.falta > 0.03 || s.mano !== s0.mano || Math.abs(s.inclina - antes.inclina) > 0.08 || Math.abs(s.baja - antes.baja) > 0.06) mal.push(`${n} ${q.toFixed(2)}: ${JSON.stringify(s)}`); antes = s; } } casa.poner(); assert.deepEqual(mal, []);
});
test('centrar lleva un cuarto al centro del mundo, con sus sitios', () => { const antes = casa.sitio('estufa').en, c = casa.centro('cocina'); casa.centrar('cocina'); const s = casa.sitio('estufa').en; assert.ok(Math.hypot(s[0] - antes[0] + c[0], s[1] - antes[1] + c[2]) < 1e-6); casa.grupo.position.set(0, 0, 0); casa.poner(); });
test('mirar un punto pegado a la pared no quita la pared', () => { casa.ver([2.2, 1.5, -1.7], [3.1, 1.15, 0.3]); assert.deepEqual(casa.apartado(), []); });
test('girada y movida, todo sigue en su lugar', () => { const antes = casa.sitio('sofa'); casa.grupo.position.set(20, 0, 8); casa.grupo.rotation.y = Math.PI / 2; const s = casa.sitio('sofa'); assert.ok(Math.hypot(s.en[0] - 20 - antes.en[1], s.en[1] - 8 + antes.en[0]) < 1e-6); assert.ok(Math.abs(s.giro - antes.giro - Math.PI / 2) % (2 * Math.PI) < 1e-6); casa.grupo.position.set(0, 0, 0); casa.grupo.rotation.y = 0; });
test('`ver` aparta el muro que estorba y nada más', () => { casa.ver([-3, 1.5, 9], [-3, 1, 3]); assert.ok(casa.apartado().includes('frente')); assert.ok(!casa.apartado().includes('izquierda')); casa.ver([-0.6, 1.5, 0.6], [-3.6, 1, 3.6]); assert.ok(!casa.apartado().includes('frente'), casa.apartado().join()); });
