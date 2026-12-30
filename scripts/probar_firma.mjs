// Pruebas de la música que se adapta al guion («Misterio» y la firma «Salto»): npm run probar:firma
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { RAIZ_REPO } from './nucleo_proyectos.mjs';
import { compilarBorradorAGuion, parsearBorradorMarkdown } from './compilar_guion.mjs';
import { huellaEfectos } from './efectos_sonido.mjs';
import { SALTO, PULSOS, componerFirma, esFirma, tramosDeMusica } from './firma_sonora.mjs';
import { componerMisterio, mapaMisterio } from './musica_misterio.mjs';
import { choquesHistoria, mapaHistoria, revisarHistoria } from './musica_historia.mjs';
import { musicaDirecto, sonidosDirecto } from './directo_musica.mjs';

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

/* Misterio */
const palabra = (txt, t0, t1) => ({ txt, t0, t1 });
const anclasM = {
  beat_02: { palabras: [palabra('Pero', 0.1, 0.4), palabra('columna.', 1.4, 2), palabra('Revisa', 2.6, 3)] },
  beat_03: { palabras: [palabra('El', 0.1, 0.2), palabra('acero', 4, 4.4), palabra('se', 4.4, 4.6), palabra('oxida.', 4.6, 5)] },
  beat_04: { palabras: [palabra('Mándaselo', 0.1, 1), palabra('construye.', 4, 4.8)] },
};
/** Voz falsa: suena entre los segundos indicados. */
const vozFalsa = (...partes) => { const v = new Float32Array(30 * 48000); for (const [a, z] of partes) for (let i = Math.round(a * 48000); i < z * 48000; i += 1) v[i] = 0.2 * Math.sin(i / 20); return v; };

test('Misterio: el golpe espera a que la voz termine y la música calla antes', () => {
  const voz = vozFalsa([0, 20.4], [20.4, 21.25], [24, 28.8]); // «oxida» acaba 0,25 s después de su ancla
  const m = mapaMisterio({ tiempos, anclas: anclasM, voz, escritos: [{ energia: 'maximo', beat: 'beat_03', palabra: 'oxida', golpe: true, calla: 'acero' }, { energia: 'tension', beat: 'beat_02' }, { energia: 'cierre', beat: 'beat_04' }] });
  assert.deepEqual(m.tramos.map((t) => t.energia), ['gancho', 'tension', 'maximo', 'cierre']);
  assert.ok(Math.abs(m.tramos[2].ini - 21.25) < 0.03, String(m.tramos[2].ini));
  assert.equal(m.tramos[1].suena, 20);
  assert.equal(m.tramos[1].fin, m.tramos[2].ini);
  assert.ok(m.final <= 29.65);
});

test('Misterio: un error de escritura en sonidos.json se avisa', () => {
  const con = (e) => () => mapaMisterio({ tiempos, anclas: anclasM, escritos: [e] });
  assert.throws(con({ energia: 'fiesta', beat: 'beat_02' }), /energía no válida/);
  assert.throws(con({ energia: 'ritmo', beat: 'beat_09' }), /no existe el beat/);
  assert.throws(con({ energia: 'fuerte', beat: 'beat_02', palabra: 'luna', golpe: true }), /no se dice/);
  assert.throws(con({ energia: 'fuerte', beat: 'beat_02', golpe: true }), /necesita su "palabra"/);
});

test('Misterio: sin lista escrita sale del texto, con golpes separados y cierre en el último beat', () => {
  const momentos = tramosDeMusica({ guion, tiempos, anclas: anclasM });
  for (const anclas of [anclasM, null]) {
    const m = mapaMisterio({ tiempos, anclas, momentos: anclas ? momentos : tramosDeMusica({ guion, tiempos }) });
    assert.equal(m.tramos[0].ini, 0);
    assert.equal(m.tramos.at(-1).energia, 'cierre');
    assert.ok(m.tramos.at(-1).ini >= 23.4);
    const g = m.tramos.filter((t) => t.golpe).map((t) => t.ini);
    assert.ok(g.length >= 2 && g.every((t, i) => !i || t - g[i - 1] >= 7 || i === 1), JSON.stringify(g));
    m.tramos.forEach((t, i) => { assert.ok(t.suena > t.ini && t.suena <= t.fin, JSON.stringify(t)); if (i) assert.equal(t.ini, m.tramos[i - 1].fin); });
  }
});

test('Misterio: compone siempre lo mismo, a la medida, con silencio antes del golpe', () => {
  const mapa = { total: 9, final: 8.6, tramos: [{ energia: 'gancho', ini: 0, suena: 4, fin: 5, golpe: true }, { energia: 'maximo', ini: 5, suena: 8.6, fin: 8.6, golpe: true }] };
  const a = componerMisterio({ ...mapa, muestras: 48000 * 10 }), b = componerMisterio({ ...mapa, muestras: 48000 * 10 });
  assert.deepEqual(a.L, b.L);
  const nivel = (x, z) => { let e = 0; for (let i = Math.round(x * 48000); i < z * 48000; i += 1) e += a.L[i] ** 2; return 10 * Math.log10(e / ((z - x) * 48000) + 1e-12); };
  assert.ok(nivel(5, 5.25) - nivel(4.4, 4.7) > 20, `${nivel(4.4, 4.7)} → ${nivel(5, 5.25)}`);
  assert.ok(nivel(9.01, 9.9) < -100);
});

test('historia: el remate espera la palabra, el tramo siguiente no se pierde y los errores se explican', () => {
  const tiempos = { proyecto: 'x', duracionTotalSeg: 12, beats: [{ id: 'a', inicioSeg: 0, finSeg: 5 }, { id: 'b', inicioSeg: 5, finSeg: 12 }] };
  const anclas = { a: { palabras: [{ txt: 'su', t0: 4, t1: 4.3 }, { txt: 'casa.', t0: 4.3, t1: 4.8 }] }, b: { palabras: [{ txt: 'Fin.', t0: 1, t1: 6 }] } };
  const historia = { tonica: 're', pulso: 120, instrumentos: { bajo: 'cello' }, tramos: [{ beat: 'a', siente: 'x', emocion: 'calma' }, { beat: 'a', palabra: 'casa', calla: 'su', siente: 'x', emocion: 'ridiculo', remate: 'torpe' }, { beat: 'b', siente: 'x', emocion: 'solemne' }] };
  const m = mapaHistoria({ historia, tiempos, anclas });
  assert.deepEqual(m.tramos.map((t) => [t.emocion, t.ini, t.suena]), [['calma', 0, 4], ['ridiculo', 4.8, 5.8], ['solemne', 5.8, 11]]);
  assert.equal(revisarHistoria(historia).length, 0);
  assert.match(revisarHistoria({ ...historia, tramos: [{ beat: 'a', emocion: 'feliz', remate: 'seco' }] }).join(' '), /feliz.*siente.*palabra/);
});

test('historia: con imagen el remate cae donde se ve, y avisa de los efectos que le pisan', () => {
  const tiempos = { proyecto: 'x', duracionTotalSeg: 12, beats: [{ id: 'a', inicioSeg: 0, finSeg: 5 }, { id: 'b', inicioSeg: 5, finSeg: 12 }] };
  const efectos = [{ nombre: 'banco/explosion_01', beatId: 'b', tAbs: 7 }, { nombre: 'golpe_seco_01', beatId: 'b', tAbs: 7.4 }, { nombre: 'fanfarria_02', beatId: 'a', tAbs: 3 }, { nombre: 'tijeras_01', beatId: 'a', tAbs: 1 }];
  const historia = { tonica: 're', pulso: 120, instrumentos: { bajo: 'cello' }, tema: { notas: [0, 2, 4], tiempos: [1, 1, 1] }, tramos: [{ beat: 'a', siente: 'x', emocion: 'tristeza', tema: 'lento' }, { beat: 'b', imagen: 'explosion_01', siente: 'x', emocion: 'silencio', remate: 'boom' }] };
  const m = mapaHistoria({ historia, tiempos, efectos });
  assert.deepEqual(m.tramos.map((t) => [t.emocion, t.ini, t.suena, t.tema]), [['tristeza', 0, 6.65, 'lento'], ['silencio', 7, 11.65, undefined]]);
  const c = choquesHistoria({ tramos: m.tramos, efectos });
  assert.equal(c.length, 2); assert.match(c[0], /golpe_seco_01.*0\.40 s/); assert.match(c[1], /fanfarria_02.*tristeza/);
  assert.throws(() => mapaHistoria({ historia, tiempos, efectos: [] }), /no suena el efecto/);
  assert.match(revisarHistoria({ ...historia, tema: undefined }).join(' '), /falta "tema"/);
});

test('historia: motor ia admite prompt sin paleta y esFirma reconoce ia', () => {
  const tiempos = { proyecto: 'x', duracionTotalSeg: 12, beats: [{ id: 'a', inicioSeg: 0, finSeg: 12 }] };
  const hIa = { motor: 'ia', prompt: 'warm jazz trio with upright bass and brush drums', pulso: 100, tramos: [{ beat: 'a', siente: 'intriga nocturna', emocion: 'intriga' }] };
  assert.equal(revisarHistoria(hIa).length, 0);
  const m = mapaHistoria({ historia: hIa, tiempos, cacheDir: '/tmp/cache_test' });
  assert.equal(m.motor, 'ia');
  assert.equal(m.prompt, hIa.prompt);
  assert.equal(m.cache_dir, '/tmp/cache_test');
  assert.equal(esFirma('ia'), true);
  assert.match(revisarHistoria({ ...hIa, motor: 'magico' }).join(' '), /motor/);
});

test('modo directo: video nuevo con Stupy Doo, el empezado conserva la suya y los golpes van a su beat', () => {
  assert.deepEqual([musicaDirecto({}).pista, musicaDirecto({}).volumenDb, musicaDirecto({}).duckingVozDb], ['stupy_doo_audio_1_original', -10, -5.5]);
  assert.equal(musicaDirecto({}, { musica: { pista: 'fondo_casita_v1' } }).pista, 'fondo_casita_v1');
  assert.deepEqual([musicaDirecto({ musica: 'fondo_hielo_v1' }).volumenDb, musicaDirecto({ musica: 'fondo_hielo_v1' }).duckingVozDb], [-16, undefined]);
  const partes = [{ texto: 'a' }, { texto: 'b', musica: { energia: 'fuerte', palabra: 'b', golpe: true } }];
  assert.deepEqual(sonidosDirecto({ partes }, { ambientes: [1], musica: ['vieja'] }), { ambientes: [1], musica: [{ energia: 'fuerte', palabra: 'b', golpe: true, beat: 'beat_02' }] });
  assert.equal(sonidosDirecto({ partes: [{ texto: 'a' }] }, { musica: ['vieja'] }).musica, undefined);
});

test('el guion nuevo usa Stupy Doo; el que nombra otra pista la conserva', () => {
  const md = (extra) => `---\nperfil: stupy_doo\n${extra}---\n\n## Beat 01 | EL COCO\nCon un coco puedes hacer aceite.\n`;
  const g = compilarBorradorAGuion(parsearBorradorMarkdown(md('')));
  assert.equal(g.musica.pista, 'stupy_doo_audio_1_original');
  assert.equal(g.musica.autorizadaPorDueno, true);
  assert.equal(g.musica.archivo, 'libreria/audio/musica/stupy_doo_audio_1_original.wav');
  assert.deepEqual([g.musica.volumenDb, g.musica.duckingVozDb, g.musica.duckingPausaDb], [-10, -5.5, -1.5]);
  assert.equal(compilarBorradorAGuion(parsearBorradorMarkdown(md('musica_pista: salto_calida\n'))).musica.duckingVozDb, undefined);
  assert.equal(compilarBorradorAGuion(parsearBorradorMarkdown(md('musica_pista: fondo_adictivo_v1\n'))).musica.pista, 'fondo_adictivo_v1');
});

test('cambiar los momentos invalida la mezcla y las demás pistas conservan su huella', () => {
  assert.equal(huellaEfectos({ efectos: [], ambientes: [] }), huellaEfectos({ efectos: [], ambientes: [], musica: null }));
  assert.notEqual(huellaEfectos({ efectos: [], musica: ['salto_calida', null] }), huellaEfectos({ efectos: [], musica: ['salto_calida', [{ momento: 'duda', beat: 'b' }]] }));
  assert.equal(esFirma('fondo_adictivo_v1'), false);
});

test('las cuatro pistas están permitidas, en el catálogo y en disco', () => {
  const lim = JSON.parse(fs.readFileSync(path.join(RAIZ_REPO, 'reglas/limites_duros.json'), 'utf8')).musica;
  const cat = JSON.parse(fs.readFileSync(path.join(RAIZ_REPO, 'libreria/audio/catalogo.json'), 'utf8')).musica;
  for (const p of ['misterio', ...Object.keys(PULSOS)]) {
    assert.ok(lim.pistasPermitidas.includes(p) && lim.archivosPermitidos.includes(cat[p].archivo), p);
    assert.ok(fs.existsSync(path.join(RAIZ_REPO, cat[p].archivo)), cat[p].archivo);
  }
});
