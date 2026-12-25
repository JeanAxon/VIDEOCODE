// Pruebas unitarias puras para la caché incremental SHA-256 de faster_whisper en generar_anclas_palabras.mjs.
// Uso: node --test scripts/probar_anclas_cache.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { calcularHashWav, planificarTranscripcionWhisper } from './generar_anclas_palabras.mjs';

/** Construye un buffer WAV PCM 16-bit mono mínimo para fixtures temporales en disco. */
function crearBufferWavSintetico(muestras, frecuencia = 24000) {
  const cantidad = muestras.length;
  const tamanoDatos = cantidad * 2;
  const buffer = Buffer.alloc(44 + tamanoDatos);
  buffer.write('RIFF', 0, 'ascii');
  buffer.writeUInt32LE(36 + tamanoDatos, 4);
  buffer.write('WAVE', 8, 'ascii');
  buffer.write('fmt ', 12, 'ascii');
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20); // PCM lineal
  buffer.writeUInt16LE(1, 22); // 1 canal
  buffer.writeUInt32LE(frecuencia, 24);
  buffer.writeUInt32LE(frecuencia * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36, 'ascii');
  buffer.writeUInt32LE(tamanoDatos, 40);
  for (let i = 0; i < cantidad; i += 1) {
    buffer.writeInt16LE(muestras[i], 44 + i * 2);
  }
  return buffer;
}

function crearCarpetaTemporal(t) {
  const carpeta = fs.mkdtempSync(path.join(os.tmpdir(), 'videocode_anclas_cache_'));
  t.after(() => {
    fs.rmSync(carpeta, { recursive: true, force: true });
  });
  return carpeta;
}

test('calcularHashWav es estable para el mismo archivo y cambia al modificar el WAV', (t) => {
  const carpeta = crearCarpetaTemporal(t);
  const rutaWavA = path.join(carpeta, 'beat_01.wav');
  const rutaWavCopia = path.join(carpeta, 'beat_01_copia.wav');

  const muestrasIniciales = [0, 1200, -1200, 3400, -3400, 500];
  fs.writeFileSync(rutaWavA, crearBufferWavSintetico(muestrasIniciales));
  fs.writeFileSync(rutaWavCopia, crearBufferWavSintetico(muestrasIniciales));

  const hashInicial1 = calcularHashWav(rutaWavA);
  const hashInicial2 = calcularHashWav(rutaWavA);
  const hashCopia = calcularHashWav(rutaWavCopia);

  assert.match(hashInicial1, /^[a-f0-9]{64}$/, 'Debe devolver un SHA-256 hexadecimal de 64 caracteres');
  assert.equal(hashInicial1, hashInicial2, 'El hash debe ser estable entre lecturas consecutivas');
  assert.equal(hashInicial1, hashCopia, 'Archivos con idéntico contenido WAV deben producir el mismo hash');

  // Modificar una sola muestra PCM del WAV
  fs.writeFileSync(rutaWavA, crearBufferWavSintetico([0, 1200, -1200, 3401, -3400, 500]));
  const hashModificado = calcularHashWav(rutaWavA);
  assert.notEqual(hashModificado, hashInicial1, 'El hash debe cambiar cuando cambia el contenido del WAV');
});

test('planificarTranscripcionWhisper reutiliza todos los beats cuando hashes_whisper.json coincide', (t) => {
  const carpeta = crearCarpetaTemporal(t);
  const rutaBeat1 = path.join(carpeta, 'beat_01.wav');
  const rutaBeat2 = path.join(carpeta, 'beat_02.wav');
  const rutaBeat3 = path.join(carpeta, 'beat_03.wav');

  fs.writeFileSync(rutaBeat1, crearBufferWavSintetico([100, 200, 300, 400]));
  fs.writeFileSync(rutaBeat2, crearBufferWavSintetico([500, -500, 900, -900]));
  fs.writeFileSync(rutaBeat3, crearBufferWavSintetico([10, 20, 30, 40, 50]));

  const palabrasBeat1 = [{ word: 'Hola', start: 0.05, end: 0.35 }];
  const palabrasBeat2 = [{ word: 'mundo', start: 0.08, end: 0.48 }];
  const palabrasBeat3 = [{ word: 'final', start: 0.04, end: 0.42 }];

  const hash1 = calcularHashWav(rutaBeat1);
  const hash2 = calcularHashWav(rutaBeat2);
  const hash3 = calcularHashWav(rutaBeat3);

  const cachePrevio = {
    version: 'whisper_small/1',
    idioma: 'es',
    beats: {
      beat_01: { hashWav: hash1, words: palabrasBeat1 },
      beat_02: { hashWav: hash2, words: palabrasBeat2 },
      beat_03: { hashWav: hash3, words: palabrasBeat3 },
    },
  };

  const elementos = [
    { id: 'beat_01', wav: rutaBeat1 },
    { id: 'beat_02', wav: rutaBeat2 },
    { id: 'beat_03', wav: rutaBeat3 },
  ];

  const plan = planificarTranscripcionWhisper(elementos, cachePrevio, 'es');
  assert.deepEqual(plan.pendientes, [], 'No debe haber beats pendientes cuando toda la caché coincide');
  assert.deepEqual(plan.reutilizados, {
    beat_01: palabrasBeat1,
    beat_02: palabrasBeat2,
    beat_03: palabrasBeat3,
  });
  assert.deepEqual(plan.hashesPorBeat, {
    beat_01: hash1,
    beat_02: hash2,
    beat_03: hash3,
  });
});

test('planificarTranscripcionWhisper detecta solo el beat modificado e invalida todo si cambia idioma o version', (t) => {
  const carpeta = crearCarpetaTemporal(t);
  const rutaBeat1 = path.join(carpeta, 'beat_01.wav');
  const rutaBeat2 = path.join(carpeta, 'beat_02.wav');
  const rutaBeat3 = path.join(carpeta, 'beat_03.wav');

  fs.writeFileSync(rutaBeat1, crearBufferWavSintetico([111, 222, 333]));
  fs.writeFileSync(rutaBeat2, crearBufferWavSintetico([444, 555, 666]));
  fs.writeFileSync(rutaBeat3, crearBufferWavSintetico([777, 888, 999]));

  const palabrasBeat1 = [{ word: 'Uno', start: 0.0, end: 0.25 }];
  const palabrasBeat2 = [{ word: 'Dos', start: 0.0, end: 0.3 }];
  const palabrasBeat3 = [{ word: 'Tres', start: 0.0, end: 0.35 }];

  const hash1 = calcularHashWav(rutaBeat1);
  const hash2Original = calcularHashWav(rutaBeat2);
  const hash3 = calcularHashWav(rutaBeat3);

  const cachePrevio = {
    version: 'whisper_small/1',
    idioma: 'es',
    beats: {
      beat_01: { hashWav: hash1, words: palabrasBeat1 },
      beat_02: { hashWav: hash2Original, words: palabrasBeat2 },
      beat_03: { hashWav: hash3, words: palabrasBeat3 },
    },
  };

  // Cambiar únicamente el WAV de beat_02
  fs.writeFileSync(rutaBeat2, crearBufferWavSintetico([444, -999, 1234, -1234]));
  const hash2Nuevo = calcularHashWav(rutaBeat2);
  assert.notEqual(hash2Nuevo, hash2Original);

  const elementos = [
    { id: 'beat_01', wav: rutaBeat1 },
    { id: 'beat_02', wav: rutaBeat2 },
    { id: 'beat_03', wav: rutaBeat3 },
  ];

  const planParcial = planificarTranscripcionWhisper(elementos, cachePrevio, 'es');
  assert.deepEqual(planParcial.reutilizados, {
    beat_01: palabrasBeat1,
    beat_03: palabrasBeat3,
  });
  assert.deepEqual(planParcial.pendientes, [
    { id: 'beat_02', wav: rutaBeat2, hashWav: hash2Nuevo },
  ]);
  assert.equal(planParcial.hashesPorBeat.beat_02, hash2Nuevo);

  // Actualizar la caché con el nuevo hash de beat_02 para probar invalidación global por idioma y versión
  const cacheActualizado = {
    version: 'whisper_small/1',
    idioma: 'es',
    beats: {
      beat_01: { hashWav: hash1, words: palabrasBeat1 },
      beat_02: { hashWav: hash2Nuevo, words: palabrasBeat2 },
      beat_03: { hashWav: hash3, words: palabrasBeat3 },
    },
  };

  const planCambioIdioma = planificarTranscripcionWhisper(elementos, cacheActualizado, 'en');
  assert.deepEqual(planCambioIdioma.reutilizados, {}, 'Cambiar idioma debe invalidar todos los beats cacheados');
  assert.equal(planCambioIdioma.pendientes.length, 3);
  assert.deepEqual(
    planCambioIdioma.pendientes.map((p) => p.id),
    ['beat_01', 'beat_02', 'beat_03']
  );

  const cacheOtraVersion = { ...cacheActualizado, version: 'whisper_small/0' };
  const planCambioVersion = planificarTranscripcionWhisper(elementos, cacheOtraVersion, 'es');
  assert.deepEqual(planCambioVersion.reutilizados, {}, 'Cambiar version debe invalidar todos los beats cacheados');
  assert.equal(planCambioVersion.pendientes.length, 3);
  assert.deepEqual(
    planCambioVersion.pendientes.map((p) => p.id),
    ['beat_01', 'beat_02', 'beat_03']
  );
});
