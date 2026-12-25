// Pruebas de la orden de fotos (sin red ni navegador): npm run probar:fotos
import test from 'node:test';
import assert from 'node:assert/strict';
import { hacerTandas, leerMomentos, leerRecorte, sonPiezas } from './fotos.mjs';

const tiempos = { fps: 30, beats: [{ id: 'beat_01', inicioSeg: 0, duracionSeg: 5 }, { id: 'beat_02', inicioSeg: 5, duracionSeg: 4 }] };
const anclas = { beat_02: { palabras: [{ txt: 'Ella', t0: 0 }, { txt: '«teléfono».', t0: 1.2 }] } };
const leer = (t) => leerMomentos(t, { tiempos, anclas });

test('entiende segundos, palabras, rangos, beats enteros, páginas sueltas y vistas', () => {
  assert.deepEqual(leer('02:1.5'), [{ grupo: 'beat_02', seg: 6.5, nombre: '02_1.5' }]);
  assert.equal(leer('2:telefono:mano')[0].seg.toFixed(2), '6.30');
  assert.equal(leer('2:telefono:mano')[0].nombre, 'mano');
  assert.deepEqual(leer('01:1..2x3').map((m) => m.seg), [1, 1.5, 2]);
  assert.equal(leer('beat_01').length, 5);
  assert.deepEqual(leerMomentos('s:2,v:cara').map((m) => m.seg ?? m.vista), [2, 'cara']);
});

test('el final de un beat no enseña el siguiente', () => assert.ok(Math.round(leer('01:5')[0].seg * 30) < 150));

test('avisa de lo que no existe y nunca pisa una foto con otra', () => {
  for (const [t, m] of [['9:1', /no existe el beat/], ['01:7', /dura 5 s/], ['02:carro', /Dice: Ella/], ['', /Falta/], ['01:0..4x99', /entre 2 y 48/], ['01:0..4x40,02:0..3x40', /máximo 48/], ['s:', /falta el segundo/]]) assert.throws(() => leer(t), m, t);
  assert.throws(() => leerMomentos('01:1'), /tiempos de voz/);
  const n = leer('01:1:../a b,01:2:../a b').map((m) => m.nombre);
  assert.equal(new Set(n).size, 2);
  assert.ok(n.every((x) => !/[/\s]/.test(x)));
});

test('reparte todas las fotos una vez y junta las de cada beat', () => {
  const m = leer('01:0..4x12,02:1,02:2');
  const tandas = hacerTandas(m, 6);
  assert.deepEqual(new Set(tandas.flat()), new Set(m));
  assert.equal(tandas.flat().length, m.length);
  assert.ok(tandas.every((x) => new Set(x.map((y) => y.grupo)).size === 1));
  assert.ok(tandas.length >= 4 && tandas.length <= 6);
});

test('las piezas y los detalles se juzgan completos, no en la hoja', () => {
  assert.equal(sonPiezas({ pagina: '' }, leer('01:1..2x4')), false);
  assert.equal(sonPiezas({ pagina: 'muestras/oreja' }, []), false);
  assert.equal(sonPiezas({ pagina: 'banco' }, []), true);
  assert.equal(sonPiezas({ pagina: '', recorte: leerRecorte('0,0,10,10') }, []), true);
  assert.equal(sonPiezas({ pagina: '' }, leerMomentos('v:cara')), true);
});

test('el recorte no se sale del cuadro', () => {
  assert.deepEqual(leerRecorte('10,20,300,400'), { x: 10, y: 20, width: 300, height: 400 });
  for (const x of ['1,2,3', '700,0,100,10', 'a,b,c,d', '0,0,0,0']) assert.throws(() => leerRecorte(x));
});
