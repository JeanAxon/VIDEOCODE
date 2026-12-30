// Subtítulos de Flash 3D: frases cortadas por sentido, palabra que manda y cuáles van detrás del personaje.
import test from 'node:test';
import assert from 'node:assert/strict';
import { buscarPalabra, cortarFrases, elegirDetras, palabraFuerte } from '../.agents/skills/vc-directo/base/web/frases.js';
import { montar } from './directo_montar.mjs';
import { huellas } from '../.agents/skills/vc-directo/base/planos.mjs';

const dice = (texto, t0 = 0) => texto.split(' ').map((w, i) => [w, t0 + i * .4, t0 + i * .4 + .38]);
const voz = { dur: 40, lines: [{ id: 'beat_01', words: dice('Tu esposo murió debiendo, y ahora te llaman a ti.') }, { id: 'beat_02', words: dice('El cobrador llega hasta tu puerta y te pide un abono hoy, para frenar los intereses.', 5) }] };
const texto = (g) => g.map((q) => q[0]).join(' ');

test('las frases no pierden palabras, caben y nunca acaban en una palabra vacía', () => {
  for (const l of voz.lines) {
    const f = cortarFrases(l.words); assert.deepEqual(f.flat(), l.words);
    for (const g of f) { assert.ok(texto(g).length <= 26, texto(g)); assert.doesNotMatch(texto(g), /(?:^| )(de|la|un|los|te|su|y)$/); }
  }
});
test('manda la palabra con significado; la que se pide, siempre; y una cifra gana', () => {
  const g = cortarFrases(voz.lines[0].words)[0]; assert.equal(g[palabraFuerte(g)][0], 'debiendo,');
  assert.equal(g[palabraFuerte(g, new Set([g[1]]))][0], 'esposo'); const n = dice('pagas 900 completos'); assert.equal(palabraFuerte(n), 1);
  assert.equal(buscarPalabra(voz.lines, [1, 'murio'])[0], 'murió'); assert.equal(buscarPalabra(voz.lines, [1, 'nada']), null);
});
test('detrás van pocas, solo en planos cercanos de una persona y sin repetir un letrero', () => {
  assert.deepEqual(elegirDetras(voz, []), []); const t = buscarPalabra(voz.lines, [2, 'cobrador'])[1];
  assert.deepEqual(elegirDetras(voz, [{ ini: t - .5, fin: t + 2 }]), [[2, 'cobrador', 1]]); assert.ok(!elegirDetras(voz, [{ ini: t - .5, fin: t + 2 }], ['EL COBRADOR']).flat().includes('cobrador'));
  assert.ok(elegirDetras({ dur: 60, lines: Array.from({ length: 12 }, (_, i) => ({ id: `beat_${i + 1}`, words: dice('firmas un contrato peligroso', i * 5) })) }, [{ ini: 0, fin: 60 }]).length <= 5);
});
test('se piden en planos.json; mal pedidas se explican, y un video anterior no las lleva', () => {
  const voz = { dur: 12, lines: [{ id: 'beat_01', words: dice('Hoy firmas un contrato larguísimo y mañana te llaman a ti.') }] };
  const o = () => ({ casa: {}, reparto: { ana: 'madre' }, planos: [{ cuenta: 'la llaman para cobrarle a ella', con: ['ana'], en: [1], cuarto: 'sala', camara: 'medio 10 5', gente: { ana: { en: 'sofa' } } }] });
  assert.match(montar({ ...o(), subtitulos: { detras: [[1, 'llaman']] } }, { voz, subtitulos: true }).escenas, /subtitulos: \{ detras: \[\[1, "?'?llaman/);
  assert.match(montar(o(), { voz, subtitulos: true }).escenas, /subtitulos: \{ detras: \[\[/); assert.doesNotMatch(montar(o(), { voz }).escenas, /subtitulos/);
  for (const [s, dicho] of [[{ detras: [[1, 'perro']] }, 'perro'], [{ detras: ['llaman'] }, 'lista de'], [{ grandes: [] }, 'grandes']]) assert.ok(montar({ ...o(), subtitulos: s }, { voz, subtitulos: true }).errores.some((e) => e.includes(dicho)), dicho);
  assert.ok(montar({ ...o(), subtitulos: { detras: [] } }, { voz }).errores.some((e) => e.includes('antes de los subtítulos')));
});
test('si una frase cruza un corte, cambiar un plano rehace también el otro', () => {
  const armar = (b) => `function planos({ at, add }) {\n  add(0, (t, u) => { uno(); });\n  add(2, (t, u) => { ${b}(); });\n  add(4, (t, u) => { tres(); });\n}`, cuerpos = (b) => ['(t, u) => { uno(); }', `(t, u) => { ${b}(); }`, '(t, u) => { tres(); }'];
  const h = (b) => huellas({ codigo: armar(b), comun: 'x', info: { voz: { subtitulos: [{ palabras: [['hola', 1.8, 2.1]], fin: 2.5 }], volumen: Array(200).fill(0) }, planos: cuerpos(b).map((codigo, i) => ({ codigo, inicio: i * 2, desde: i * 60, hasta: i * 60 + 60 })) } });
  const a = h('dos'), b = h('otro'); assert.deepEqual(a.map((x, i) => x === b[i]), [false, false, true]);
});
