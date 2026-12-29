// Prueba de lectura, medición y revisión de efectos de sonido, con audio sintético: npm run probar:efectos
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { TIPOS, fabricar } from './fabricar_sonido.mjs';
import { hay, licenciaLibre, pareceAjeno, esLibre, registrar, extraerAmbiente, extraerSucesos, puntuar } from './buscar_efectos.mjs';
import {
  usaMezclaAnterior, compararConFondo, gananciaNivelado, huellaEfectos, medirBandas, nombreInforme, normalizarEfecto, resolverEfecto,
  reunirEfectos, revisarEfectos, sonidosQueFaltan, sha256Archivo, variantesDe,
} from './efectos_sonido.mjs';
import { revisarMusicaAjena } from './limites_duros.mjs';

const SR = 48000;
const tono = (hz, seg, amp) => Float32Array.from({ length: Math.round(SR * seg) }, (_, i) => amp * Math.sin((2 * Math.PI * hz * i) / SR));

test('entiende todas las formas de escribir un efecto', () => {
  for (const s of [
    { nombre: 'pop_titulo', enSeg: 1.5, volumenDb: -6 }, { archivo: 'pop_titulo.wav', enSeg: 1.5, volDb: -6 },
    { nombre: 'pop_titulo', tiempoSeg: 1.5, volumenDb: -6 }, { nombre: 'pop_titulo', tSeg: 1.5, volDb: -6 },
    { nombre: 'pop_titulo', offsetSeg: 1.5, volumenDb: -6 }, { tipo: 'pop_titulo', tRel: 1.5, vol: 0.501187 },
    { nombre: 'pop_titulo', enProgreso: 0.25, volumenDb: -6 },
  ]) {
    const e = normalizarEfecto(s, { duracionSeg: 6 });
    assert.deepEqual([e.nombre, e.enSeg, Math.round(e.volumenDb * 100) / 100, e.sinTiempo], ['pop_titulo', 1.5, -6, false], JSON.stringify(s));
  }
  assert.equal(normalizarEfecto('pop_titulo').sinTiempo, true);
});

test('encuentra el archivo y nunca pierde un efecto en silencio', () => {
  assert.ok(resolverEfecto('whoosh_aire_01')?.includes('banco_cc0'));
  const r = reunirEfectos({
    guion: { beats: [{ id: 'b1', sfx: [{ nombre: 'click_ui', enSeg: 1 }, { nombre: 'no_existe', enSeg: 2 }] }] },
    tiempos: { beats: [{ id: 'b1', inicioSeg: 10, duracionSeg: 5 }] },
  });
  assert.equal(r.efectos[0].tAbs, 11);
  assert.deepEqual(r.faltantes, ['b1: no_existe']);
});

test('las variantes existen y significan lo mismo', () => {
  for (const n of ['pop_titulo', 'whoosh_entrada', 'barrido_papel']) for (const v of variantesDe(n)) assert.ok(resolverEfecto(v), v);
  assert.ok(!variantesDe('pop_titulo').includes('pluma_firma'));
  assert.ok(resolverEfecto('caja_registradora')?.endsWith('caja_registradora_01.wav'));
  assert.deepEqual(variantesDe('caja_registradora_02').slice(0, 2), ['caja_registradora_02', 'caja_registradora_01']);
  assert.deepEqual(variantesDe('bomba_riser_hit'), ['bomba_riser_hit']);
});

test('iguala volúmenes y distingue tapado, audible y excesivo', () => {
  const flojo = tono(1500, 0.2, 0.02), fuerte = tono(1500, 0.2, 0.5);
  const dif = gananciaNivelado(flojo, flojo) - gananciaNivelado(fuerte, fuerte);
  assert.ok(Math.abs(dif - 20 * Math.log10(25)) < 0.5, `diferencia ${dif}`);
  const voz = tono(500, 2, 0.2), fondo = medirBandas(voz, voz);
  const medir = (hz, amp) => { const x = tono(hz, 0.2, amp); return compararConFondo(medirBandas(x, x), fondo, 1, 0.2, true); };
  assert.ok(medir(500, 0.02).audible < 0, 'mismo tono, mucho más bajo: tapado');
  assert.ok(medir(8000, 0.05).audible > 0, 'más bajo pero en otra banda: se oye');
  assert.ok(medir(500, 0.9).exceso > 6, 'muy por encima de la voz: excesivo');
});

test('la revisión falla con efectos tapados, excesivos o una mezcla anticuada', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vc-efectos-'));
  try {
    const guion = { beats: [{ id: 'b1', sfx: [{ nombre: 'click_ui', enSeg: 1 }, { nombre: 'pop_titulo', enSeg: 2 }] }] };
    const tiempos = { beats: [{ id: 'b1', inicioSeg: 0, duracionSeg: 5 }] };
    const revisar = (g = guion) => revisarEfectos({ guion: g, tiempos, dirSalida: dir });
    assert.match(revisar().errores.join(), /mezcla final falta/);
    const wav = path.join(dir, 'mezcla_pro.wav');
    fs.writeFileSync(wav, 'audio');
    const escribir = (a, b) => fs.writeFileSync(path.join(dir, nombreInforme()), JSON.stringify({
      mezclaSha256: sha256Archivo(wav), huella: huellaEfectos(reunirEfectos({ guion, tiempos })),
      efectos: [a, b].map((m, i) => ({ beatId: 'b1', nombre: 'x', tAbs: i, ...m })),
    }));
    const bien = { audible: 4, exceso: -5 };
    escribir(bien, bien); assert.equal(revisar().ok, true);
    escribir(bien, { audible: -9, exceso: -20 }); assert.match(revisar().errores.join(), /tapados/);
    escribir(bien, { audible: 20, exceso: 9 }); assert.match(revisar().errores.join(), /más fuertes que la voz/);
    escribir(bien, bien);
    const movido = structuredClone(guion); movido.beats[0].sfx[0].enSeg = 3;
    assert.match(revisar(movido).errores.join(), /no corresponde/);
    fs.writeFileSync(wav, 'otro audio'); assert.match(revisar().errores.join(), /no corresponde/);
    assert.equal(revisar({ beats: [] }).ok, true); // un video sin efectos es una decisión válida
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('los videos anteriores conservan su mezcla; los nuevos exigen diseño de sonido y tramos válidos', () => {
  assert.equal(usaMezclaAnterior('policoria_dos_pupilas'), true);
  assert.equal(usaMezclaAnterior('un_video_nuevo'), false);
  assert.equal(revisarEfectos({ proyecto: 'policoria_dos_pupilas' }).ok, true);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vc-sonidos-'));
  try {
    const base = { proyecto: 'un_video_nuevo', guion: { beats: [] }, tiempos: { beats: [{ id: 'b1', inicioSeg: 0, duracionSeg: 5 }] }, dirProyecto: dir, dirSalida: dir };
    assert.match(revisarEfectos(base).errores.join(), /Falta sonidos\.json/);
    fs.writeFileSync(path.join(dir, 'sonidos.json'), JSON.stringify({ ambientes: [{ nombre: 'ambiente_lluvia', desde: 'b1', hasta: 'b9' }] }));
    assert.match(revisarEfectos(base).errores.join(), /tramo de beats no válido/);
    fs.writeFileSync(path.join(dir, 'sonidos.json'), '{"ambientes":[]}');
    assert.equal(revisarEfectos(base).ok, true);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('el buscador solo acepta licencias reutilizables y recorta el suceso, no el silencio', () => {
  assert.deepEqual(['CC0 1.0', 'Dominio público', 'Propio', 'CC BY', 'CC BY (YouTube)', undefined].map(esLibre), [true, true, true, false, false, false]);
  assert.throws(() => registrar([['banco_ampliado/no_existe_prueba', { archivo: 'banco_ampliado/no_existe_prueba.wav', licencia: 'CC BY' }]]), /pide créditos/);
  for (const [k, v] of Object.entries(JSON.parse(fs.readFileSync('libreria/audio/sfx/catalogo_sfx.json', 'utf8')).sfx)) assert.ok(esLibre(v.licencia), k);
  assert.deepEqual(['CC0', 'Public domain', 'CC BY 4.0', 'CC BY-SA 4.0', 'CC BY-NC 3.0', 'GFDL', ''].map(licenciaLibre), ['CC0 1.0', 'Dominio público', null, null, null, null, null]);
  assert.equal(licenciaLibre('http://creativecommons.org/publicdomain/zero/1.0/'), 'CC0 1.0');
  assert.equal(licenciaLibre('https://creativecommons.org/licenses/by-nc/4.0/'), null);
  assert.deepEqual([pareceAjeno('Samsung notification sound'), pareceAjeno('Coins drop on table')], [true, false]);
  const c = (titulo) => ({ titulo, etiquetas: [], licencia: 'CC0 1.0', duracionSeg: 2 });
  assert.ok(puntuar(c('Coins drop on table'), 'coins drop') > puntuar(c('Coins drop music remix'), 'coins drop'));
  const x = new Float32Array(SR * 4);
  x.set(tono(900, 0.3, 0.5), SR); x.set(tono(900, 0.3, 0.4), SR * 3);
  const s = extraerSucesos({ L: x, R: x, n: x.length }, { cuantos: 3 });
  assert.equal(s.length, 2);
  assert.ok(s[0].n / SR > 0.28 && s[0].n / SR < 0.45, `dura ${s[0].n / SR}`);
  assert.throws(() => extraerSucesos({ L: new Float32Array(SR), R: new Float32Array(SR), n: SR }), /silencio/);
  const r = Float32Array.from({ length: SR * 16 }, (_, i) => Math.sin(i * 12.9898) * 0.1);
  assert.equal(extraerAmbiente({ L: r, R: r, n: r.length }).n, SR * 12);
});

test('avisa de lo que se nombra y no suena', () => {
  const guion = { beats: [{ id: 'a', texto: 'Tu vecino te roba una gallina.' }, { id: 'b', texto: 'La piedra te cae en la cabeza.' }] };
  assert.equal(sonidosQueFaltan({ guion, efectos: [] }).length, 2);
  assert.deepEqual(sonidosQueFaltan({ guion, efectos: [{ nombre: 'banco_ampliado/gallina_cacareo_01' }, { nombre: 'banco_ampliado/quejido_gracioso_01' }] }), []);
});

test('fabrica todos los tipos: suenan, no saturan y salen siempre iguales', () => {
  for (const tipo of TIPOS) for (const forma of ['sube', 'baja']) {
    const s = fabricar({ nombre: 'p', tipo, forma, tono: 'agudo', seg: 0.6 });
    let pico = 0, e = 0;
    for (const x of s.L) { assert.ok(Number.isFinite(x), tipo); pico = Math.max(pico, Math.abs(x)); e += x * x; }
    assert.ok(pico <= 0.81 && Math.sqrt(e / s.n) > 0.01, `${tipo} ${pico} ${Math.sqrt(e / s.n)}`);
  }
  assert.deepEqual(fabricar({ nombre: 'q', tipo: 'vidrio' }).L, fabricar({ nombre: 'q', tipo: 'vidrio' }).L);
  assert.throws(() => fabricar({ nombre: 'grito', tipo: 'grito' }), /se buscan, no se fabrican/);
});

test('el banco contesta en pocas líneas', () => {
  const l = hay(['gallinas', 'xyzxyz']);
  assert.match(l[0], /gallina_cacareo_01 \(2 tomas\)/);
  assert.equal(l[1], 'xyzxyz: nada');
});

test('la música de otro canal sigue bloqueada salvo la que el dueño autoriza en ese guion, y siempre con aviso', () => {
  const pista = 'stupy_doo_audio_1_original', archivo = `libreria/audio/musica/${pista}.wav`;
  assert.equal(revisarMusicaAjena({ pista, archivo }).autorizada, false);
  assert.equal(revisarMusicaAjena({ pista, archivo, autorizadaPorDueno: 'true' }).autorizada, false);
  const si = revisarMusicaAjena({ pista, archivo, autorizadaPorDueno: true });
  assert.equal(si.autorizada, true); assert.match(si.aviso, /MONETIZACIÓN/);
  assert.equal(revisarMusicaAjena({ pista, archivo, autorizadaPorDueno: true }, 'libreria/audio/musica/stupy_doo_audio_2_original.wav').autorizada, false);
  assert.equal(revisarMusicaAjena({ pista: 'otra_cancion', autorizadaPorDueno: true }).autorizada, false);
  assert.equal(revisarMusicaAjena({ pista: 'misterio' }).ajena, false);
});
