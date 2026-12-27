// Pruebas de la caché de voz al cambiar de voz de referencia, sin sintetizar nada.
// Uso: node --test scripts/probar_cache_voz.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {
  buscarWavHeredado,
  calcularHashBeat,
  describirVozBeat,
  heredarEntradasConVoz,
  normalizarConfigVoz,
} from './generar_audio.mjs';
import { RAIZ_REPO } from './nucleo_proyectos.mjs';

const TEXTO = 'Lavar el pollo reparte las bacterias por toda la cocina.';

function configurar(nombreVoz, extras = {}) {
  return normalizarConfigVoz({
    voz: { motor: 'qwen3tts', sintetizarPorFrase: false, semilla: 'auto', ...extras },
    modelo: 'Qwen/Qwen3-TTS-12Hz-0.6B-Base',
    idioma: 'Spanish',
    rutaReferencia: path.join(RAIZ_REPO, 'libreria', 'audio', 'voces', `${nombreVoz}.wav`),
    textoReferencia: `Texto de ${nombreVoz}`,
  });
}

/** Deja en una carpeta temporal lo que habría dejado una corrida anterior con `config`. */
function prepararCorridaPrevia(t, config, { antiguo = false } = {}) {
  const carpetaSalida = fs.mkdtempSync(path.join(os.tmpdir(), 'videocode_cache_voz_'));
  t.after(() => fs.rmSync(carpetaSalida, { recursive: true, force: true }));
  const rutaWav = path.join(carpetaSalida, 'cache_audio', 'beat_01.wav');
  fs.mkdirSync(path.dirname(rutaWav), { recursive: true });
  fs.writeFileSync(rutaWav, 'wav previo');
  const hash = calcularHashBeat({ texto: TEXTO, configuracionVoz: config });
  const { modelo, idioma, referenciaWav, motor } = config;
  return {
    carpetaSalida,
    rutaWav,
    manifiestoPrevio: {
      voz: { motor, modelo, idioma, referenciaWav },
      beats: { beat_01: { hash, ...(antiguo ? {} : { voz: describirVozBeat(config) }) } },
    },
    tiemposPrevios: { modelo, idioma, beats: [{ id: 'beat_01', texto: TEXTO, hash, archivoVoz: rutaWav }] },
  };
}

const buscar = (previo, config, semillaBeat) =>
  buscarWavHeredado({ id: 'beat_01', texto: TEXTO, vozActual: describirVozBeat(config, semillaBeat), ...previo });

for (const antiguo of [false, true]) {
  const tipo = antiguo ? 'manifiesto antiguo' : 'manifiesto nuevo';

  test(`${tipo}: la misma voz reutiliza el WAV aunque cambie algo que no se oye`, (t) => {
    const previo = prepararCorridaPrevia(t, configurar('narrador_principal'), { antiguo });
    const cambios = { notas: 'otra nota', pausaEntreFrasesSeg: 0.4, velocidadVoz: 1.1, motor: 'qwen3tts_colab' };
    const actual = configurar('narrador_principal', cambios);
    assert.notEqual(
      calcularHashBeat({ texto: TEXTO, configuracionVoz: actual }),
      previo.manifiestoPrevio.beats.beat_01.hash,
      'El caso debe pasar por la migración, no por el hash'
    );
    assert.equal(buscar(previo, actual), previo.rutaWav);
  });

  test(`${tipo}: otra voz de referencia no reutiliza el WAV`, (t) => {
    const previo = prepararCorridaPrevia(t, configurar('narrador_principal'), { antiguo });
    assert.equal(buscar(previo, configurar('voz_propia')), null);
  });
}

test('si no consta con qué voz se hizo, no se reutiliza', (t) => {
  const config = configurar('narrador_principal');
  const previo = prepararCorridaPrevia(t, config, { antiguo: true });
  assert.equal(buscar({ ...previo, manifiestoPrevio: null }, config), null, 'Sin manifiesto');
  const sinVoz = { beats: previo.manifiestoPrevio.beats };
  assert.equal(buscar({ ...previo, manifiestoPrevio: sinVoz }, config), null, 'Manifiesto sin voz');
  const kokoro = { ...config, referenciaWav: '', vozKokoro: 'em_alex' };
  const previoKokoro = prepararCorridaPrevia(t, kokoro, { antiguo: true });
  assert.equal(buscar(previoKokoro, { ...kokoro, vozKokoro: 'ef_dora' }), null, 'Kokoro no guardaba qué voz era');
});

test('si el texto y la voz constan de síntesis distintas, no se reutiliza', (t) => {
  const config = configurar('narrador_principal');
  const previo = prepararCorridaPrevia(t, config);
  previo.manifiestoPrevio.beats.beat_01.hash = 'otra_sintesis';
  assert.equal(buscar(previo, config), null);
});

test('cambiar un parámetro de síntesis o la semilla del beat no reutiliza el WAV', (t) => {
  const previo = prepararCorridaPrevia(t, configurar('narrador_principal'));
  assert.equal(buscar(previo, configurar('narrador_principal', { temperatura: 0.5 })), null);
  assert.equal(buscar(previo, configurar('narrador_principal'), 7), null);
});

test('una corrida interrumpida con la voz nueva no se la atribuye a los WAV viejos', (t) => {
  const vieja = configurar('narrador_principal');
  const nueva = configurar('voz_propia');
  const previo = prepararCorridaPrevia(t, vieja, { antiguo: true });
  // Así queda hashes_audio.json si la síntesis falla antes de terminar el primer beat.
  previo.manifiestoPrevio = {
    voz: { modelo: nueva.modelo, idioma: nueva.idioma, referenciaWav: nueva.referenciaWav },
    beats: heredarEntradasConVoz(previo.manifiestoPrevio),
  };
  assert.equal(buscar(previo, nueva), null);
  assert.equal(buscar(previo, vieja), previo.rutaWav, 'Al volver a la voz vieja, su WAV sigue valiendo');
});

test('velocidadVoz no entra al hash y la voz de referencia sí', () => {
  const hash = (config) => calcularHashBeat({ texto: TEXTO, configuracionVoz: config });
  const base = hash(configurar('narrador_principal'));
  assert.equal(hash(configurar('narrador_principal', { velocidadVoz: 1.1 })), base);
  assert.notEqual(hash(configurar('voz_propia')), base);
});
