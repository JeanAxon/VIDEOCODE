// Hombre y mujer no se confunden: cuerpo, cara y pelo salen del sexo de la ficha, no del peinado. Y los trajes de baño. Sin navegador: npm run probar:cuerpos
import test from 'node:test';
import assert from 'node:assert/strict';

const pincel = new Proxy({}, { get: (o, k) => (k in o ? o[k] : /Gradient$/.test(String(k)) ? () => ({ addColorStop() {} }) : /ImageData$/.test(String(k)) ? (a, b, w, h) => ({ data: new Uint8ClampedArray(4 * (w ?? a) * (h ?? b)) }) : k === 'measureText' ? () => ({ width: 10 }) : () => {}), set: (o, k, v) => { o[k] = v; return true; } });
globalThis.document = { createElement: () => ({ width: 0, height: 0, style: {}, getContext: () => pincel }) };
const { resolverFicha: ficha, FICHAS } = await import('../libreria/personajes3d/fichas.js');
const { rasgosDe, crearCabezaCine } = await import('../libreria/piezas3d/cabeza_cine.js');
const { crearPersona } = await import('../libreria/personajes3d/persona.js');
const { rayosX } = await import('../libreria/personajes3d/rayos_x.js');
const cintura = (F) => Math.min(...F.torso.filter(([, y]) => y > 0.15 * F.cuello && y < 0.6 * F.cuello).map(([x]) => x)) / F.hombro[0];

test('una ficha sin base se deduce de lo que pide', () => {
  for (const q of [{ peinado: 'melena' }, { peinado: 'mono' }, { peinado: 'trenzas' }, { labio: '#a33' }, { aretes: true }, { ropa: 'vestido' }, { rasgos: { peinado: 'cola' } }]) assert.equal(ficha(q).sexo, 'mujer', JSON.stringify(q));
  for (const q of [{}, { peinado: 'corto' }, { peinado: 'melena', barba: 1 }, { peinado: 'cola', bigote: true }]) assert.equal(ficha(q).sexo, 'hombre', JSON.stringify(q));
});
test('el sexo pedido manda sobre la base, y uno que no existe se dice', () => {
  assert.equal(ficha({ base: 'hombre', sexo: 'mujer' }).sexo, 'mujer'); assert.equal(ficha({ base: 'nina', sexo: 'hombre' }).infantil, true); assert.equal(ficha({ base: 'mayor', sexo: 'hombre' }).sexo, 'hombre');
  assert.throws(() => ficha({ sexo: 'femenino' }), /'hombre' o 'mujer'/);
});
test('todo el elenco tiene sexo y su cuerpo: la mujer, más cintura; el hombre, más cuello y manos', () => {
  const adultos = Object.keys(FICHAS).filter((q) => !FICHAS[q].infantil).map((q) => [q, ficha(q)]); const M = adultos.filter(([, F]) => F.sexo === 'mujer'); const H = adultos.filter(([, F]) => F.sexo === 'hombre'); assert.ok(M.length > 5 && H.length > 4);
  const h = Math.min(...H.map(([, F]) => F.rCuello / F.hombro[0])); for (const [q, F] of M) { assert.ok(F.busto > 0, q); assert.ok(F.rCuello / F.hombro[0] <= h, q); assert.ok(F.mano < Math.min(...H.map(([, G]) => G.mano)), q); }
  assert.ok(cintura(ficha({ base: 'mujer' })) < cintura(ficha({ base: 'hombre' })) * 0.97); assert.equal(ficha('otra').sexo, 'mujer');
});
test('la cara sigue al sexo con cualquier silueta', () => {
  for (const forma of ['corazon', 'cuadrada', 'larga', 'redonda']) {
    const de = (base) => crearCabezaCine({ ...rasgosDe(ficha({ base })), forma }).C; const m = de('mujer'); const h = de('hombre');
    assert.ok(m.labio > h.labio, `labios ${forma}`); assert.ok(m.ceja < h.ceja, `cejas ${forma}`); assert.ok(m.arco < h.arco, `arco ${forma}`); assert.ok(m.menton[0] < h.menton[0], `mentón ${forma}`); assert.ok(m.ojo.arriba > h.ojo.arriba, `ojos ${forma}`); assert.ok(m.pestana > h.pestana, `pestañas ${forma}`);
  }
  assert.equal(rasgosDe(ficha({ base: 'nina' })).pestanas, true); assert.equal(rasgosDe(ficha({ base: 'nina' })).peinado, 'trenzas'); assert.equal(rasgosDe(ficha({ base: 'nino' })).pestanas, false);
});
test('un hombre de pelo largo lleva barba, salvo que se pida sin ella', () => { assert.ok(ficha({ base: 'hombre', peinado: 'melena' }).rasgos.barba > 1); assert.equal(ficha({ base: 'hombre', peinado: 'melena', barba: 0 }).rasgos.barba, 0); });
test('los niños no llevan medidas de adulto ni bañador ceñido', () => {
  for (const base of ['nina', 'nino']) for (const ropa of ['bano', 'bano_dos_piezas']) { const p = crearPersona({ base, ropa, musculo: 1, busto: 1 }); assert.equal(p.ficha.musculo, 0); assert.ok(!p.ficha.alAire); assert.ok(p.piernas.every((m) => !m.entera && m.muslo.visible)); }
});
test('el vestido de noche llega al tobillo, no pisa el suelo y es solo de adultas', () => {
  const p = crearPersona('valeria'); const t = p.ficha.tobillo; const baja = () => { let m = 9; p.grupo.traverse((o) => { if (o.geometry?.type !== 'LatheGeometry' || o.parent !== p.grupo) return; const a = o.geometry.attributes.position; for (let i = 0; i < a.count; i += 1) { assert.ok(Number.isFinite(a.getX(i) + a.getY(i) + a.getZ(i))); m = Math.min(m, a.getY(i) + p.grupo.position.y); } }); return m; };
  for (const pose of [{}, { pies: [[-0.13, t, 0.3], [0.13, t, -0.3]], pos: [0, p.alto - 0.06, 0] }, { pos: [0, 0.62, 0], asiento: 0.5, pies: [[-0.15, t, 0.6], [0.15, t, 0.6]] }]) { p.posar(pose); const y = baja(); assert.ok(y >= 0 && y < 0.25, `bajo a ${y}`); }
  assert.equal(p.ficha.sexo, 'mujer'); const n = crearPersona({ base: 'nina', ropa: 'vestido_noche' }); let largo = 0; n.grupo.traverse((o) => { if (o.geometry?.type === 'LatheGeometry') { o.geometry.computeBoundingBox(); largo = Math.min(largo, o.geometry.boundingBox.min.y); } }); assert.ok(largo > -0.8);
});
test('el traje de baño aguanta de pie, sentado, inclinado y con rayos X', () => {
  for (const o of [{ base: 'hombre', ropa: 'bano', musculo: 1 }, { base: 'mujer', ropa: 'bano' }, { base: 'mujer', ropa: 'bano_dos_piezas', complexion: 1.2, cadera: 1.3 }, { base: 'abuelo', ropa: 'bano', barriga: 1 }]) {
    const p = crearPersona(o); const alto = p.alto; const t = p.ficha.tobillo;
    for (const pose of [{}, { inclina: 0.5, tuerce: 0.3 }, { pos: [0, 0.62, 0], pies: [[-0.15, t, 0.6], [0.15, t, 0.6]] }, { pies: [[-0.15, t, 0.4], [0.15, t, -0.4]], pos: [0, alto - 0.1, 0] }]) {
      p.posar(pose); let malos = 0; let lejos = 0; p.grupo.traverse((m) => { const a = m.geometry?.attributes?.position; if (!a) return; for (let i = 0; i < a.array.length; i += 1) if (!Number.isFinite(a.array[i])) malos += 1; if (m.geometry.attributes.aRep) for (let i = 0; i < a.count; i += 1) if (Math.hypot(a.getX(i), a.getY(i), a.getZ(i)) > 1.6) lejos += 1; }); assert.equal(malos, 0, JSON.stringify([o, pose])); assert.equal(lejos, 0, JSON.stringify([o, pose]));
    }
    assert.doesNotThrow(() => { rayosX(p, 1); rayosX(p, 0); });
  }
});
