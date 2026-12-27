// Pruebas de la firma sonora del canal: npm run probar:firma
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { RAIZ_REPO } from './nucleo_proyectos.mjs';
import { compilarBorradorAGuion, parsearBorradorMarkdown } from './compilar_guion.mjs';
import { huellaEfectos } from './efectos_sonido.mjs';
import { SALTO, PULSOS, componerFirma, elegirVersion, esFirma, tramosDeMusica } from './firma_sonora.mjs';

const beat = (n, texto, inicioSeg, duracionSeg) => ({ id: `beat_0${n}`, texto, inicioSeg, duracionSeg, pausaPreSeg: 0.1, duracionVozSeg: duracionSeg - 0.4 });
const beats = [
  beat(1, 'Tu casa tiembla y la pared se abre.', 0, 6), beat(2, 'Pero nadie mira la columna. Revisa la varilla antes de pintar.', 6, 10),
  beat(3, 'El agua entra por la grieta. El acero se oxida.', 16, 8), beat(4, 'Mándaselo a quien construye.', 24, 6),
];
const tiempos = { duracionTotalSeg: 30, beats }, guion = { beats };

test('el motivo aprobado no cambia', () => {
  assert.deepEqual(SALTO.map(([m]) => m), [69, 72, 79, 77]);
  assert.deepEqual(Object.keys(PULSOS), ['salto_intriga', 'salto_calida', 'salto_juguetona']);
});

test('elige la versión por el tema', () => {
  assert.equal(elegirVersion('El banco congela tu tarjeta y el cajero no entrega dinero'), 'salto_intriga');
  assert.equal(elegirVersion('Tu mamá te llama y te pide dinero. Es un fraude con su voz clonada. Avisa a tu familia y a tu papá'), 'salto_intriga');
  assert.equal(elegirVersion('La suegra le dijo al novio que sus nietos y sus hijos saldrían bajitos'), 'salto_calida');
  assert.equal(elegirVersion('Con un coco puedes hacer aceite y leche'), 'salto_juguetona');
});

test('la música sigue el texto: gancho, duda y respuesta con silencio antes', () => {
  const t = tramosDeMusica({ guion, tiempos });
  assert.deepEqual(t.map((x) => x.momento), ['gancho', 'duda', 'respuesta']);
  assert.ok(Math.abs(t[2].desde - t[1].hasta - 0.46) < 1e-6);
  assert.equal(t.at(-1).hasta, 30);
});

test('sonidos.json manda y un error de escritura se avisa', () => {
  const anclas = { beat_03: { palabras: [{ txt: 'El', t0: 0.1 }, { txt: 'agua', t0: 0.3 }, { txt: 'grieta.', t0: 1.5 }] } };
  const t = tramosDeMusica({ guion, tiempos, anclas, escritos: [{ momento: 'respuesta', beat: 'beat_03', palabra: 'grieta' }, { momento: 'duda', beat: 'beat_02' }] });
  assert.deepEqual(t.map((x) => [x.momento, +x.desde.toFixed(2)]), [['gancho', 0], ['duda', 6.1], ['respuesta', 17.5]]);
  assert.throws(() => tramosDeMusica({ guion, tiempos, anclas, escritos: [{ momento: 'duda', beat: 'beat_09' }] }), /no existe el beat/);
  assert.throws(() => tramosDeMusica({ guion, tiempos, anclas, escritos: [{ momento: 'duda', beat: 'beat_03', palabra: 'luna' }] }), /no se dice/);
  assert.throws(() => tramosDeMusica({ guion, tiempos, escritos: [{ momento: 'susto', beat: 'beat_03' }] }), /momento no válido/);
});

test('compone siempre lo mismo, con el nivel fijo y silencio real antes de la respuesta', () => {
  const tramos = [{ momento: 'gancho', desde: 0, hasta: 2 }, { momento: 'duda', desde: 2, hasta: 5.54 }, { momento: 'respuesta', desde: 6, hasta: 9 }];
  for (const version of Object.keys(PULSOS)) {
    const a = componerFirma({ version, tramos, muestras: 48000 * 9 }), b = componerFirma({ version, tramos, muestras: 48000 * 9 });
    assert.deepEqual(a.L, b.L);
    let e = 0, pico = 0, hueco = 0;
    for (let i = 0; i < a.n; i += 1) { e += a.L[i] ** 2 + a.R[i] ** 2; pico = Math.max(pico, Math.abs(a.L[i]), Math.abs(a.R[i])); }
    for (let i = Math.round(5.7 * 48000); i < 5.99 * 48000; i += 1) hueco = Math.max(hueco, Math.abs(a.L[i]));
    assert.ok(Math.abs(10 * Math.log10(e / (2 * a.n)) + 15.65) < 0.05, version);
    assert.ok(pico < 1, `${version} pico ${pico}`);
    assert.equal(hueco, 0, version);
  }
});

test('el guion nuevo usa la firma; el que nombra otra pista la conserva', () => {
  const md = (extra) => `---\nperfil: stupy_doo\n${extra}---\n\n## Beat 01 | EL COCO\nCon un coco puedes hacer aceite.\n`;
  const g = compilarBorradorAGuion(parsearBorradorMarkdown(md('')));
  assert.equal(g.musica.pista, 'salto_juguetona');
  assert.equal(g.musica.archivo, 'libreria/audio/musica/salto_juguetona.wav');
  assert.equal(compilarBorradorAGuion(parsearBorradorMarkdown(md('musica_pista: fondo_adictivo_v1\n'))).musica.pista, 'fondo_adictivo_v1');
});

test('cambiar los momentos invalida la mezcla y las demás pistas conservan su huella', () => {
  assert.equal(huellaEfectos({ efectos: [], ambientes: [] }), huellaEfectos({ efectos: [], ambientes: [], musica: null }));
  assert.notEqual(huellaEfectos({ efectos: [], musica: ['salto_calida', null] }), huellaEfectos({ efectos: [], musica: ['salto_calida', [{ momento: 'duda', beat: 'b' }]] }));
  assert.equal(esFirma('fondo_adictivo_v1'), false);
});

test('las tres pistas están permitidas, en el catálogo y en disco', () => {
  const lim = JSON.parse(fs.readFileSync(path.join(RAIZ_REPO, 'reglas/limites_duros.json'), 'utf8')).musica;
  const cat = JSON.parse(fs.readFileSync(path.join(RAIZ_REPO, 'libreria/audio/catalogo.json'), 'utf8')).musica;
  for (const p of Object.keys(PULSOS)) {
    assert.ok(lim.pistasPermitidas.includes(p) && lim.archivosPermitidos.includes(cat[p].archivo), p);
    assert.ok(fs.existsSync(path.join(RAIZ_REPO, cat[p].archivo)), cat[p].archivo);
  }
});
