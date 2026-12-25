// Pruebas unitarias puras para el inspector pre-render unificado, paginas_paralelas y mezcla_pro.
// No lanza Chromium ni Vite real ni toca archivos reales del proyecto (usa fixtures mínimos en os.tmpdir()).
import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { abrirProyecto, repartir } from './paginas_paralelas.mjs';
import { construirPlanInspeccion, ejecutarInspeccionPrevia } from './inspector_previo.mjs';
import {
  CADENA_VOZ_PRO,
  VERSION_CACHE_VOZ_PRO,
  claveCacheVozPro,
  ejecutarFfmpegAsync,
  leerAudioFloat32Async,
  procesarVozBeatAsync,
} from './mezcla_pro.mjs';

/** Genera un archivo WAV PCM 16-bit estéreo 48 kHz sintético en disco (tono de 440 Hz). */
function crearWavSintetico(ruta, duracionSeg = 0.1, sr = 48000) {
  const n = Math.round(duracionSeg * sr);
  const bytesDatos = n * 4;
  const buf = Buffer.alloc(44 + bytesDatos);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + bytesDatos, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(sr, 24);
  buf.writeUInt32LE(sr * 4, 28);
  buf.writeUInt16LE(4, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(bytesDatos, 40);
  for (let i = 0; i < n; i += 1) {
    const muestra = Math.round(Math.sin((2 * Math.PI * 440 * i) / sr) * 0.25 * 32767);
    buf.writeInt16LE(muestra, 44 + i * 4);
    buf.writeInt16LE(muestra, 44 + i * 4 + 2);
  }
  fs.writeFileSync(ruta, buf);
}

test('construirPlanInspeccion agrupa pasos con navegador, salta aprobados y fusiona ritmo+visual', () => {
  const pasos = [
    { id: 'pre_vuelo', navegador: false },
    { id: 'ritmo', navegador: true, aplica: true },
    { id: 'visual', navegador: true, aplica: true },
    { id: 'piezas', navegador: true, aplica: false },
    { id: 'juez_direccion', navegador: true, aplica: true, aprobado: true },
    { id: 'contraste', navegador: true },
    { id: 'ver_beats', navegador: true },
    { id: 'mezcla', navegador: false },
    { id: 'preview', navegador: true },
  ];

  // 1) Ambos (ritmo y visual) faltan → se fusionan en ritmo_y_visual; contraste ya aprobado en mapa.
  const plan = construirPlanInspeccion({
    pasosPendientes: pasos,
    aprobados: { contraste: true },
    juntasRitmoVisual: true,
  });
  assert.equal(plan.fusionaRitmoVisual, true);
  assert.deepEqual(plan.tareas.map((t) => t.id), ['ritmo_y_visual', 'ver_beats', 'preview']);
  assert.deepEqual(plan.idsPendientes, ['ritmo', 'visual', 'ver_beats', 'preview']);
  assert.deepEqual(
    plan.omitidos,
    [
      { id: 'pre_vuelo', motivo: 'sin_navegador' },
      { id: 'piezas', motivo: 'no_aplica' },
      { id: 'juez_direccion', motivo: 'aprobado' },
      { id: 'contraste', motivo: 'aprobado' },
      { id: 'mezcla', motivo: 'sin_navegador' },
    ]
  );

  // 2) Si ritmo ya está aprobado sin motivos, visual corre sola sin fusionar.
  const soloVisual = construirPlanInspeccion({
    pasosPendientes: pasos,
    aprobados: { ritmo: true, contraste: true, ver_beats: true, preview: true },
  });
  assert.equal(soloVisual.fusionaRitmoVisual, false);
  assert.deepEqual(soloVisual.tareas.map((t) => t.id), ['visual']);

  // 3) Si ritmo figura aprobado pero motivos() detecta desfase, vuelve a incluirse y se fusiona con visual.
  const conMotivos = construirPlanInspeccion({
    pasosPendientes: [
      { id: 'ritmo', navegador: true, motivos: () => ['Los beats cambiaron'] },
      { id: 'visual', navegador: true },
    ],
    aprobados: { ritmo: true },
  });
  assert.equal(conMotivos.fusionaRitmoVisual, true);
  assert.deepEqual(conMotivos.tareas.map((t) => t.id), ['ritmo_y_visual']);

  // 4) Con juntasRitmoVisual: false no fusiona aunque ambos falten.
  const separadas = construirPlanInspeccion({
    pasosPendientes: [{ id: 'ritmo', navegador: true }, { id: 'visual', navegador: true }],
    juntasRitmoVisual: false,
  });
  assert.equal(separadas.fusionaRitmoVisual, false);
  assert.deepEqual(separadas.tareas.map((t) => t.id), ['ritmo', 'visual']);
});

test('ejecutarInspeccionPrevia retorna [] sin abrir navegador cuando no hay pasos pendientes', async () => {
  const res = await ejecutarInspeccionPrevia({
    proyecto: 'proyecto_inexistente_prueba',
    pasosPendientes: [],
  });
  assert.deepEqual(res, []);
});

test('repartir con cerrarPaginas: true cierra todas las páginas y preserva orden de resultados', async () => {
  const abiertas = [];
  const cerradas = [];
  let seq = 0;

  const abrir = async () => {
    seq += 1;
    const id = seq;
    const pagina = {
      id,
      cerrada: false,
      async close() {
        this.cerrada = true;
        cerradas.push(id);
      },
    };
    abiertas.push(pagina);
    return pagina;
  };

  // Las primeras tareas tardan más que las últimas para forzar finalización desordenada.
  const tareas = [
    { valor: 'A', demoraMs: 45 },
    { valor: 'B', demoraMs: 10 },
    { valor: 'C', demoraMs: 30 },
    { valor: 'D', demoraMs: 5 },
    { valor: 'E', demoraMs: 15 },
  ];

  const resultados = await repartir(
    tareas,
    abrir,
    async (pagina, tarea, indice) => {
      await new Promise((r) => setTimeout(r, tarea.demoraMs));
      return `${indice}:${tarea.valor}`;
    },
    3,
    { cerrarPaginas: true }
  );

  assert.deepEqual(resultados, ['0:A', '1:B', '2:C', '3:D', '4:E']);
  assert.equal(abiertas.length, 3);
  assert.equal(cerradas.length, 3);
  assert.deepEqual([...cerradas].sort((a, b) => a - b), [1, 2, 3]);
  assert.equal(abiertas.every((p) => p.cerrada), true);

  // Con cerrarPaginas: false (valor por defecto), no cierra las páginas.
  const abiertasSinCerrar = [];
  const resSinCerrar = await repartir(
    ['x', 'y'],
    async () => {
      const p = { cerrada: false, async close() { this.cerrada = true; } };
      abiertasSinCerrar.push(p);
      return p;
    },
    async (_p, t) => t.toUpperCase(),
    2
  );
  assert.deepEqual(resSinCerrar, ['X', 'Y']);
  assert.equal(abiertasSinCerrar.every((p) => !p.cerrada), true);

  // Ante una excepción dentro de una tarea, cerrarPaginas: true cierra igualmente las páginas abiertas.
  const abiertasError = [];
  await assert.rejects(
    () => repartir(
      [1, 2],
      async () => {
        const p = { cerrada: false, async close() { this.cerrada = true; } };
        abiertasError.push(p);
        return p;
      },
      async (_p, t) => {
        if (t === 1) throw new Error('fallo simulado');
        return t;
      },
      2,
      { cerrarPaginas: true }
    ),
    /fallo simulado/
  );
  assert.equal(abiertasError.length, 2);
  assert.equal(abiertasError.every((p) => p.cerrada), true);
});

test('abrirProyecto inyecta __VIDEOCODE_OMITIR_FRAME_INICIAL__ solo cuando omitirFrameInicial es true', async () => {
  const crearNavegadorFalso = () => {
    const scripts = [];
    return {
      scripts,
      async newPage() {
        return {
          async addInitScript(fn, arg) { scripts.push({ fn: fn.toString(), arg }); },
          async goto() {},
          async waitForFunction() {},
        };
      },
    };
  };

  const navCon = crearNavegadorFalso();
  await abrirProyecto(navCon, { url: 'http://127.0.0.1:1/demo', omitirFrameInicial: true });
  assert.equal(navCon.scripts.some((s) => s.fn.includes('__VIDEOCODE_OMITIR_FRAME_INICIAL__')), true);

  const navSin = crearNavegadorFalso();
  await abrirProyecto(navSin, { url: 'http://127.0.0.1:1/demo' });
  assert.equal(navSin.scripts.some((s) => s.fn.includes('__VIDEOCODE_OMITIR_FRAME_INICIAL__')), false);
});

test('claveCacheVozPro y procesarVozBeatAsync respetan formato binario .f32 y dan 100 % hit en caché', async () => {
  const dirTmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vc_prueba_cache_voz_'));
  const dirCache = path.join(dirTmp, 'cache_voz');
  const rutaWav = path.join(dirTmp, 'beat_sintetico.wav');
  const rutaWav2 = path.join(dirTmp, 'beat_sintetico_distinto.wav');

  try {
    crearWavSintetico(rutaWav, 0.1);
    crearWavSintetico(rutaWav2, 0.12);

    // Verificar SHA-256 exacto de (VERSION_CACHE_VOZ_PRO | CADENA_VOZ_PRO | bytes)
    const esperada = crypto
      .createHash('sha256')
      .update(`${VERSION_CACHE_VOZ_PRO}|${CADENA_VOZ_PRO}|`)
      .update(fs.readFileSync(rutaWav))
      .digest('hex');
    const clave = claveCacheVozPro(rutaWav);
    assert.equal(clave, esperada);
    assert.notEqual(clave, claveCacheVozPro(rutaWav2));

    const rutaBinario = path.join(dirCache, `${clave.slice(0, 24)}.f32`);
    const hayFfmpeg = spawnSync('ffmpeg', ['-version'], { stdio: 'ignore' }).status === 0;

    let llamadasFfmpeg = 0;
    let llamadasDecod = 0;

    const ejecutarContado = hayFfmpeg
      ? async (args) => {
          llamadasFfmpeg += 1;
          return ejecutarFfmpegAsync(args);
        }
      : async () => {
          llamadasFfmpeg += 1;
          return '{"input_i":"-18.5","input_tp":"-3.1","input_lra":"4.2","input_thresh":"-28.5","target_offset":"0.4"}';
        };

    const leerContado = hayFfmpeg
      ? async (ruta, filtro) => {
          llamadasDecod += 1;
          return leerAudioFloat32Async(ruta, filtro);
        }
      : async () => {
          llamadasDecod += 1;
          const n = 4800;
          const L = new Float32Array(n);
          const R = new Float32Array(n);
          for (let i = 0; i < n; i += 1) {
            L[i] = Math.sin(i * 0.05) * 0.25;
            R[i] = Math.cos(i * 0.05) * 0.2;
          }
          return { L, R, n };
        };

    // 1.ª llamada: ejecuta las 2 pasadas y escribe el binario .f32 atómicamente.
    const primero = await procesarVozBeatAsync(rutaWav, {
      dirCache,
      usarCache: true,
      ejecutarFfmpegFn: ejecutarContado,
      leerAudioFn: leerContado,
    });
    assert.equal(llamadasFfmpeg, 1);
    assert.equal(llamadasDecod, 1);
    assert.ok(primero.n > 0);
    assert.equal(primero.L.length, primero.n);
    assert.equal(primero.R.length, primero.n);
    assert.equal(fs.existsSync(rutaBinario), true);

    // Verificar cabecera binaria exacta: magic 'VCP1' + uint32LE(n) + 8*n bytes de Float32Array L y R.
    const raw = fs.readFileSync(rutaBinario);
    assert.equal(raw.subarray(0, 4).toString('ascii'), 'VCP1');
    assert.equal(raw.readUInt32LE(4), primero.n);
    assert.equal(raw.byteLength, 8 + primero.n * 8);

    // 2.ª llamada: 100 % hit de caché (0 procesos ffmpeg) y arrays bit a bit idénticos.
    const segundo = await procesarVozBeatAsync(rutaWav, {
      dirCache,
      usarCache: true,
      ejecutarFfmpegFn: ejecutarContado,
      leerAudioFn: leerContado,
    });
    assert.equal(llamadasFfmpeg, 1);
    assert.equal(llamadasDecod, 1);
    assert.equal(segundo.n, primero.n);
    assert.equal(
      Buffer.from(segundo.L.buffer, segundo.L.byteOffset, segundo.L.byteLength).equals(
        Buffer.from(primero.L.buffer, primero.L.byteOffset, primero.L.byteLength)
      ),
      true
    );
    assert.equal(
      Buffer.from(segundo.R.buffer, segundo.R.byteOffset, segundo.R.byteLength).equals(
        Buffer.from(primero.R.buffer, primero.R.byteOffset, primero.R.byteLength)
      ),
      true
    );

    // Si el archivo de caché está truncado o corrupto, se ignora y se vuelve a generar sin fallar.
    fs.writeFileSync(rutaBinario, Buffer.from('VCP1\x10\x00\x00\x00truncado'));
    const recuperado = await procesarVozBeatAsync(rutaWav, {
      dirCache,
      usarCache: true,
      ejecutarFfmpegFn: ejecutarContado,
      leerAudioFn: leerContado,
    });
    assert.equal(llamadasFfmpeg, 2);
    assert.equal(llamadasDecod, 2);
    assert.equal(recuperado.n, primero.n);
  } finally {
    fs.rmSync(dirTmp, { recursive: true, force: true });
  }
});
