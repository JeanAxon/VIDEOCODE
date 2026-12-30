// Pruebas de la planeación de Flash, sin red ni navegador: npm run probar:cierre
import test from 'node:test';
import assert from 'node:assert/strict';
import { EJEMPLO_PLAN, auditarGuion3d, elegirMomentos, hacerDireccion, planDePrueba as planDe, revisarFuentes, revisarPlan } from './plan_flash.mjs';

const TEXTOS = ['Tu vecino guarda el pan en la nevera cada noche.', 'Pero ahí se pone duro mucho antes que en la mesa.', 'Mándaselo a tu familia antes de que compren más pan.'];
const dice = (plan, textos = TEXTOS) => revisarPlan(plan, textos).map((e) => e.mensaje).join('\n');

test('plan: uno completo calla, y el ejemplo sin rellenar no pasa', () => {
  assert.equal(dice(planDe(TEXTOS)), '');
  assert.notEqual(dice(EJEMPLO_PLAN), '');
  assert.match(dice(undefined), /Falta "plan"/);
});

test('plan: gancho que no se dice, repetido o con apertura gastada', () => {
  const p = planDe(TEXTOS);
  assert.match(dice({ ...p, elegido: 1 }), /no empieza con el gancho elegido/);
  assert.match(dice({ ...p, ganchos: [TEXTOS[0], TEXTOS[0], p.ganchos[2]] }), /casi iguales/);
  const gastado = ['En este video vas a aprender a guardar el pan de tu casa.', ...TEXTOS.slice(1)];
  assert.match(dice(planDe(gastado), gastado), /comodín/);
});

test('plan: lo que debe entenderse, con sus partes; un plan de antes no lo lleva', () => {
  const p = planDe(TEXTOS);
  assert.match(dice({ ...p, puntos: [] }), /debe entender/);
  assert.match(dice({ ...p, puntos: [{ punto: 'por qué se pone duro', partes: [9] }] }), /donde se explica/);
  const { puntos, ...viejo } = p;
  assert.equal(dice(viejo), '');
  assert.match(hacerDireccion(p), /Lo que debe entenderse/);
  assert.doesNotMatch(hacerDireccion(viejo), /Lo que debe entenderse/);
});

test('plan: mapa incompleto, sin giro o que repite, y frases clave que no están en el guion', () => {
  const p = planDe(TEXTOS);
  assert.match(dice({ ...p, mapa: p.mapa.slice(1) }), /una fila por beat/);
  assert.match(dice({ ...p, mapa: p.mapa.map((m) => ({ ...m, tipo: m.tipo === 'giro' ? 'prueba' : m.tipo })) }), /ningún "giro"/);
  assert.match(dice({ ...p, mapa: p.mapa.map((m) => ({ ...m, entrega: 'lo mismo de siempre' })) }), /Entrega lo mismo/);
  const a = structuredClone(p); a.direccion.alternativas[0].frase = 'esto no se dice';
  assert.match(dice(a), /no se dice así/);
});

test('guion 3D: comas y diálogos valen; «casi nadie» no', () => {
  assert.deepEqual(auditarGuion3d(['Don Julio protesta: a mí nadie me midió las orejas, ni de muchacho.', '¿Y entonces quién las midió cuando era joven?', 'El peluquero mira su calva y contesta que ni un milagro.']).errores, []);
  assert.match(auditarGuion3d(['Esto casi nadie lo sabe cuando compra el pan.']).errores.map((e) => e.mensaje).join(), /casi nadie/);
});

test('bocetos: pocos, con el primero, el último y los importantes', () => {
  const m = Array.from({ length: 40 }, (_, i) => ({ i, importa: i === 23 }));
  const van = elegirMomentos(m).map((x) => x.i);
  assert.equal(van.length, 8);
  assert.ok([0, 23, 39].every((i) => van.includes(i)));
  assert.equal(elegirMomentos(m.slice(0, 5)).length, 5);
});

test('documentos: la dirección marca lo elegido y las fuentes incompletas se dicen', () => {
  assert.match(hacerDireccion(planDe(TEXTOS)), /2\. Tu vecino.*← elegido/);
  assert.equal(revisarFuentes([{ dato: 'x', url: 'https://www.ejemplo.com/a' }]).length, 0);
  assert.equal(revisarFuentes([{ dato: 'x', url: 'ejemplo' }]).length, 1);
  assert.equal(revisarFuentes([]).length, 1);
});
