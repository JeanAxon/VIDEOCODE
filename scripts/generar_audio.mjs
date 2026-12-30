// Generación incremental de voces con Qwen3-TTS y mezcla final voz + música + SFX.
// Uso: node scripts/generar_audio.mjs --proyecto=<id> [--forzar] [--forzar-beats=beat_04,beat_11]
//      [--desfase-semilla=<entero>] [--python=<ruta>] [--json] [--json-progreso]
// Nota: Nunca modifica proyectos/<id>/proyecto.json; las duraciones reales viven en
//       salida/<id>/audio_tiempos.json y el caché por beat en salida/<id>/cache_audio/.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { crearEmisorProgreso } from './progreso.mjs';
import { actualizarMapaSilencioso } from './actualizar_mapa.mjs';
import { sincronizarEstadoPlanSilencioso } from './estado_plan.mjs';
import {
  RAIZ_REPO as RAIZ,
  leerJsonEstricto as leerJson,
  leerJsonOpcional,
  resolverRutasProyecto,
  rutaRelativaRepo as rutaRelativa,
} from './nucleo_proyectos.mjs';
import { normalizarEfecto, resolverEfecto } from './efectos_sonido.mjs';
import { cargarLimitesDuros } from './limites_duros.mjs';
import { resolverMotorVoz } from './proveedores_voz/registro.mjs';
import { exigirPermisoLocal } from './equipo_local.mjs';
import { textoParaVoz } from './pausas_voz.mjs';
import { esManual, esperaRevision, ordenRevisar } from './pasos.mjs';
import {
  cargarActuaciones,
  normalizarSegmentos,
  segmentosParaHash,
  calcularHashSegmento,
  construirFiltroSegmento,
  construirFiltroConcatenacion,
  ffmpegTieneRubberband,
  MICRO_CROSSFADE_SEG,
} from './actuaciones.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Resuelve el intérprete Python de Qwen3-TTS sin depender de un proyecto externo.
 * Orden: `VIDEOCODE_PYTHON_TTS` → `.venv_qwen3` dentro del repo → `python` (PATH).
 */
function pythonTtsDefecto() {
  const candidatos = [
    process.env.VIDEOCODE_PYTHON_TTS,
    path.join(RAIZ, '.venv_qwen3', 'bin', 'python'),
    path.join(RAIZ, '.venv_qwen3', 'Scripts', 'python.exe'),
    path.join(RAIZ, '.venv', 'bin', 'python'),
    path.join(RAIZ, '.venv', 'Scripts', 'python.exe'),
  ].filter(Boolean);
  for (const candidato of candidatos) {
    try {
      if (fs.existsSync(candidato)) return candidato;
    } catch {
      // continuar
    }
  }
  return process.env.VIDEOCODE_PYTHON_TTS || (process.platform === 'win32' ? 'python' : 'python3');
}

const PYTHON_DEFECTO = pythonTtsDefecto();
const MODELO_DEFECTO = process.env.VIDEOCODE_TTS_MODEL || 'Qwen/Qwen3-TTS-12Hz-0.6B-Base';
const VERSION_CACHE = 'generar_audio/2';
const FORMATO_AUDIO = 'aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo';
const IDIOMAS = {
  es: 'Spanish',
  esp: 'Spanish',
  español: 'Spanish',
  spanish: 'Spanish',
  en: 'English',
  english: 'English',
  fr: 'French',
  french: 'French',
  de: 'German',
  german: 'German',
  pt: 'Portuguese',
  portuguese: 'Portuguese',
  it: 'Italian',
  italian: 'Italian',
  ja: 'Japanese',
  japanese: 'Japanese',
  zh: 'Chinese',
  chinese: 'Chinese',
};

function esInvocacionDirecta() {
  return Boolean(process.argv[1]) && path.resolve(process.argv[1]) === path.join(__dirname, 'generar_audio.mjs');
}

/** En modo --json o --json-progreso, todos los logs humanos van a stderr para dejar stdout limpio. */
function crearSalida(modoJson, modoProgreso) {
  return {
    log: (...partes) => console.error(...partes),
    warn: (...partes) => console.error(...partes),
    error: (...partes) => console.error(...partes),
    json: (evento) => {
      if (modoJson && !modoProgreso) console.log(JSON.stringify(evento));
    },
  };
}

function parsearArgs(argv) {
  const valores = {};
  for (const arg of argv) {
    if (
      arg === '--json' ||
      arg === '--json-progreso' ||
      arg === '--forzar' ||
      arg === '--no-sincronizar'
    ) {
      valores[arg] = '1';
      continue;
    }
    const pos = arg.indexOf('=');
    if (!arg.startsWith('--') || pos === -1) continue;
    valores[arg.slice(0, pos)] = arg.slice(pos + 1).trim();
  }
  const sfxRaw = valores['--sfx'];
  let modoSfx = null;
  if (sfxRaw === 'cc0') modoSfx = 'cc0';
  else if (sfxRaw !== undefined && sfxRaw !== null) modoSfx = sfxRaw;
  const forzarBeatsRaw = valores['--forzar-beats'] || '';
  const forzarBeats = forzarBeatsRaw
    ? forzarBeatsRaw
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    : [];
  const desfaseRaw = valores['--desfase-semilla'];
  const desfaseSemilla =
    desfaseRaw !== undefined && desfaseRaw !== null && desfaseRaw !== '' && Number.isFinite(Number(desfaseRaw))
      ? Math.trunc(Number(desfaseRaw))
      : 0;
  return {
    proyecto: valores['--proyecto'] || 'armado_mesa',
    forzar: valores['--forzar'] === '1',
    forzarBeats,
    desfaseSemilla,
    motor: valores['--motor'] || null,
    python: valores['--python'] || PYTHON_DEFECTO,
    sfx: modoSfx,
    json: valores['--json'] === '1',
    jsonProgreso: valores['--json-progreso'] === '1',
  };
}

function rutaDesdeRaiz(valor) {
  if (typeof valor !== 'string' || !valor.trim()) return null;
  return path.isAbsolute(valor) ? path.normalize(valor) : path.resolve(RAIZ, valor);
}

function traducirIdioma(valor) {
  const limpio = String(valor || 'es').trim().toLowerCase();
  return IDIOMAS[limpio] || limpio;
}

function numero(valor, defecto = 0) {
  const resultado = Number(valor);
  return Number.isFinite(resultado) ? resultado : defecto;
}

function segundosFijos(valor) {
  return Math.max(0, valor).toFixed(6);
}

function milisegundos(valor) {
  return Math.max(0, Math.round(Math.max(0, valor) * 1000));
}

/** Serialización JSON determinista con llaves ordenadas para hashes reproducibles. */
function serializarCanonico(valor) {
  if (Array.isArray(valor)) {
    return `[${valor.map((item) => serializarCanonico(item)).join(',')}]`;
  }
  if (valor && typeof valor === 'object') {
    const llaves = Object.keys(valor).sort();
    return `{${llaves
      .filter((k) => valor[k] !== undefined)
      .map((k) => `${JSON.stringify(k)}:${serializarCanonico(valor[k])}`)
      .join(',')}}`;
  }
  return JSON.stringify(valor);
}

function ejecutarBinario(comando, argumentos, timeout = 15000) {
  const respuesta = spawnSync(comando, argumentos, {
    encoding: 'utf8',
    timeout,
    windowsHide: true,
    maxBuffer: 4 * 1024 * 1024,
  });
  if (respuesta.error || respuesta.status !== 0) return null;
  return respuesta.stdout;
}

/** Ejecuta FFmpeg y devuelve stderr, donde ebur128 escribe su informe final. */
function ejecutarFfmpegMedicion(argumentos, timeout = 60000) {
  const respuesta = spawnSync('ffmpeg', argumentos, {
    encoding: 'utf8',
    timeout,
    windowsHide: true,
    maxBuffer: 4 * 1024 * 1024,
  });
  if (respuesta.error || respuesta.status !== 0) return null;
  return respuesta.stderr || '';
}

/** Mide sonoridad integrada, rango dinámico y pico verdadero de la mezcla final. */
function medirMaestro(ruta) {
  const informe = ejecutarFfmpegMedicion([
    '-hide_banner',
    '-nostats',
    '-i',
    ruta,
    '-filter_complex',
    'ebur128=peak=true',
    '-f',
    'null',
    '-',
  ]);
  if (!informe) return null;

  // FFmpeg republica el resumen al terminar: se conserva la última aparición.
  const partes = informe.split(/Integrated loudness:/i);
  const resumen = `Integrated loudness:${partes[partes.length - 1] || ''}`;
  const leer = (expresion) => Number.parseFloat((resumen.match(expresion) || [])[1]);

  const lufs = leer(/I:\s*(-?[\d.]+)\s*LUFS/i);
  if (!Number.isFinite(lufs)) return null;

  const medicion = {
    lufsIntegradas: Number(lufs.toFixed(2)),
  };
  const umbral = leer(/Threshold:\s*(-?[\d.]+)\s*LUFS/i);
  const rango = leer(/LRA:\s*(-?[\d.]+)\s*LU\b/i);
  const pico = leer(/Peak:\s*(-?[\d.]+)\s*dBFS/i);
  if (Number.isFinite(umbral)) medicion.umbralLufs = Number(umbral.toFixed(2));
  if (Number.isFinite(rango)) medicion.rangoDinamicoLu = Number(rango.toFixed(2));
  if (Number.isFinite(pico)) medicion.picoVerdaderoDbfs = Number(pico.toFixed(2));
  return medicion;
}

function medirDuracion(ruta) {
  const salida = ejecutarBinario('ffprobe', [
    '-v',
    'error',
    '-show_entries',
    'format=duration',
    '-of',
    'default=noprint_wrappers=1:nokey=1',
    ruta,
  ]);
  const duracion = Number.parseFloat((salida || '').trim().split(/\r?\n/)[0]);
  if (!Number.isFinite(duracion)) throw new Error(`ffprobe no pudo medir: ${rutaRelativa(ruta)}`);
  return duracion;
}

/** Resuelve la referencia de texto: escrita directa o dentro del JSON de referencia.
 *  No es fatal si el JSON de referencia falta o es inválido: se usa x_vector_only (solo voz). */
function resolverTextoReferencia(voz, salida) {
  if (typeof voz.textoReferencia === 'string' && voz.textoReferencia.trim()) {
    return voz.textoReferencia.trim();
  }
  const rutaJson = rutaDesdeRaiz(voz.referenciaJson);
  if (!rutaJson) return '';
  let datos;
  try {
    datos = leerJsonOpcional(rutaJson);
  } catch {
    datos = null;
  }
  if (!datos) {
    salida.warn(`[audio] No se pudo leer ${rutaRelativa(rutaJson)}; Qwen3-TTS usará x_vector_only.`);
    return '';
  }
  const texto = datos.texto_referencia ?? datos.textoReferencia ?? '';
  if (typeof texto !== 'string' || !texto.trim()) {
    salida.warn(`[audio] ${rutaRelativa(rutaJson)} no contiene texto_referencia; Qwen3-TTS usará x_vector_only.`);
    return '';
  }
  // Eliminar caracteres de reemplazo / no imprimibles que degradan el tokenizador.
  return texto.replace(/\uFFFD/g, '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim();
}

/** Busca un SFX primero en el proyecto, luego en el banco CC0 (si --sfx=cc0) y después en la biblioteca compartida. */
function resolverSfx(nombre, carpetaProyecto, modoSfx = null) {
  const limpio = String(nombre || '').trim();
  if (!limpio) return null;
  const conExtension = path.extname(limpio) ? limpio : `${limpio}.wav`;
  const carpetas = [
    path.join(carpetaProyecto, 'audio', 'sfx'),
  ];
  if (modoSfx === 'cc0') {
    carpetas.push(path.join(RAIZ, 'libreria', 'audio', 'sfx', 'banco_cc0'));
  }
  carpetas.push(path.join(RAIZ, 'libreria', 'audio', 'sfx'));
  for (const carpeta of carpetas) {
    const ruta = path.resolve(carpeta, conExtension);
    if (fs.existsSync(ruta) && fs.statSync(ruta).isFile()) return ruta;
  }
  return null;
}

/**
 * Divide un beat en oraciones completas (`.`, `?`, `!`, `…`) para sintetizar frase por frase
 * sin partir cifras ni abreviaturas comunes, garantizando dicción limpia y pausas reales.
 */
export function dividirEnFrases(texto) {
  const limpio = String(texto || '').trim().replace(/\s+/g, ' ');
  if (!limpio) return [];
  const abrev = /\b(?:Sr|Sra|Srta|Dr|Dra|Ing|Lic|Prof|Art|Inc|Núm|etc|ej|p\.ej)\.$/i;
  const partes = [];
  let actual = '';
  for (let i = 0; i < limpio.length; i += 1) {
    const ch = limpio[i];
    actual += ch;
    const esFin = ch === '.' || ch === '?' || ch === '!' || ch === '…';
    if (!esFin) continue;
    const sig = limpio[i + 1] || '';
    const sig2 = limpio[i + 2] || '';
    // No cortar decimales ni separadores de miles ($12.000, 1.5)
    if (ch === '.' && /\d/.test(limpio[i - 1] || '') && /\d/.test(sig)) continue;
    // Esperar cierre de comillas/paréntesis si acompaña al signo
    if (/[»"')\]”]/.test(sig)) continue;
    // Solo cortar si hay espacio seguido de inicio de nueva frase o fin de cadena
    if (sig && !/\s/.test(sig)) continue;
    if (abrev.test(actual.trim())) continue;
    if (!sig || /[A-ZÁÉÍÓÚÜÑ¿¡0-9«"“'(\[]/.test(sig2)) {
      const f = actual.trim();
      if (f) partes.push(f);
      actual = '';
    }
  }
  if (actual.trim()) partes.push(actual.trim());
  return partes;
}

/** Concatena los WAV de frases de un beat insertando una pausa limpia exacta entre oraciones. */
function concatenarFrasesBeat({ archivos, destino, pausaSeg = 0.18 }) {
  if (archivos.length === 1) {
    if (path.resolve(archivos[0]) !== path.resolve(destino)) fs.copyFileSync(archivos[0], destino);
    return;
  }
  const pausa = Math.max(0.05, Number(pausaSeg) || 0.18);
  const args = ['-y', '-v', 'error'];
  const filtros = [];
  const concatInputs = [];
  for (let i = 0; i < archivos.length; i += 1) {
    args.push('-i', archivos[i]);
    const dur = Math.max(0.08, medirDuracion(archivos[i]));
    const fadeOutSt = Math.max(0, dur - 0.012);
    filtros.push(
      `[${i}:a]${FORMATO_AUDIO},afade=t=in:st=0:d=0.008,afade=t=out:st=${fadeOutSt.toFixed(4)}:d=0.012[f${i}]`
    );
    concatInputs.push(`[f${i}]`);
    if (i < archivos.length - 1) {
      filtros.push(`anullsrc=r=48000:cl=stereo:d=${pausa.toFixed(4)}[sil${i}]`);
      concatInputs.push(`[sil${i}]`);
    }
  }
  filtros.push(`${concatInputs.join('')}concat=n=${concatInputs.length}:v=0:a=1[out]`);
  args.push('-filter_complex', filtros.join(';'), '-map', '[out]', '-c:a', 'pcm_s16le', '-ar', '48000', '-ac', '2', destino);
  ejecutarFfmpegSimple(args, `concat frases ${path.basename(destino)}`);
}

const CLAVES_OPCIONALES_LOTE_VOZ = [
  'semilla',
  'temperatura',
  'topP',
  'penalizacionRepeticion',
  'maxTokens',
  'recortarSilencio',
  'vozKokoro',
  'velocidadBase',
  'rutaModeloKokoro',
];

function extraerOpcionalesLoteVoz(voz) {
  const extra = {};
  if (!voz || typeof voz !== 'object') return extra;
  for (const clave of CLAVES_OPCIONALES_LOTE_VOZ) {
    if (voz[clave] !== undefined) {
      extra[clave] = voz[clave];
    }
  }
  return extra;
}

function resolverRutaReferenciaVoz(valor, catalogoAudio = null) {
  const limpio = String(valor || '').trim();
  if (!limpio) return null;
  if (catalogoAudio?.voces?.[limpio]?.referenciaWav) {
    return rutaDesdeRaiz(catalogoAudio.voces[limpio].referenciaWav);
  }
  if (!limpio.includes('/') && !limpio.includes('\\')) {
    const nombreWav = limpio.toLowerCase().endsWith('.wav') ? limpio : `${limpio}.wav`;
    return path.join(RAIZ, 'libreria', 'audio', 'voces', nombreWav);
  }
  return rutaDesdeRaiz(limpio);
}

function leerTextoReferenciaDeWav(rutaWav, salida = null) {
  if (!rutaWav) return '';
  const rutaJson = rutaWav.replace(/\.wav$/i, '.json');
  const datos = leerJsonOpcional(rutaJson);
  if (!datos) {
    if (salida) salida.warn(`[audio] No se encontró transcripción de referencia en ${rutaRelativa(rutaJson)}`);
    return '';
  }
  return String(datos.texto_referencia ?? datos.textoReferencia ?? '').trim();
}

/**
 * Resuelve la configuración de voz efectiva de un beat concreto.
 * Si el beat no declara `emocion` ni `referenciaWav`, devuelve exactamente `configuracionVoz`
 * sin alterar su hash SHA-256 (0 % invalidación de caché en proyectos existentes).
 */
export function resolverConfigVozBeat({ beat, voz, configuracionVoz, catalogoAudio = null, salida = null }) {
  const emocion = typeof beat?.emocion === 'string' ? beat.emocion.trim() : '';
  const refDirecta = typeof beat?.referenciaWav === 'string' ? beat.referenciaWav.trim() : '';
  const mapaEmociones =
    voz?.referenciasEmocion && typeof voz.referenciasEmocion === 'object' ? voz.referenciasEmocion : null;

  let refValor = refDirecta || null;
  if (!refValor && emocion && mapaEmociones && mapaEmociones[emocion]) {
    refValor = String(mapaEmociones[emocion]).trim();
  }

  if (!refValor) {
    return {
      configuracionVozBeat: configuracionVoz,
      referenciaWav: null,
      textoReferencia: null,
    };
  }

  const rutaRef = resolverRutaReferenciaVoz(refValor, catalogoAudio);
  const textoRef =
    typeof beat?.textoReferencia === 'string' && beat.textoReferencia.trim()
      ? beat.textoReferencia.trim()
      : leerTextoReferenciaDeWav(rutaRef, salida);

  const configuracionVozBeat = {
    ...configuracionVoz,
    referenciaWav: rutaRef ? rutaRelativa(rutaRef).split(path.sep).join('/') : configuracionVoz.referenciaWav,
    textoReferencia: textoRef,
    ...(emocion ? { emocion } : {}),
  };

  return {
    configuracionVozBeat,
    referenciaWav: rutaRef,
    textoReferencia: textoRef,
  };
}

/** Normaliza la configuración de voz para que el hash refleje cualquier parámetro relevante. */
export function normalizarConfigVoz({ voz, modelo, idioma, rutaReferencia, textoReferencia }) {
  const copia = { ...(voz || {}) };
  // velocidadVoz es solo post-proceso (atempo sobre el wav ya sintetizado):
  // no cambia la síntesis y por tanto NO debe entrar al hash de caché.
  delete copia.velocidadVoz;
  // Igual que velocidadVoz: la nivelación de ritmo por beat y sus topes son post-proceso `atempo`.
  delete copia.nivelarRitmoPorBeat;
  delete copia.wpmObjetivoBeat;
  delete copia.velocidadMaxBeat;
  delete copia.velocidadMinBeat;
  // El mapa global de emociones no debe invalidar beats que no declaran `emocion`.
  delete copia.referenciasEmocion;
  // Síntesis frase por frase activa por defecto en el motor (solo se desactiva con sintetizarPorFrase: false)
  const sintetizarPorFrase = copia.sintetizarPorFrase !== false;
  const pausaEntreFrasesSeg = numero(copia.pausaEntreFrasesSeg, 0.18);
  return {
    ...copia,
    motor: copia.motor || 'qwen3tts',
    modelo,
    idioma,
    sintetizarPorFrase,
    pausaEntreFrasesSeg,
    referenciaWav: rutaReferencia ? rutaRelativa(rutaReferencia).split(path.sep).join('/') : '',
    textoReferencia: textoReferencia || '',
  };
}

/** Normaliza los parámetros de SFX de un beat para el cálculo de hash SHA-256. */
/**
 * Calcula el hash SHA-256 de la voz de un beat combinando texto + configuración de voz.
 * `velocidadVoz` NO entra (post-proceso `atempo`, no cambia la síntesis).
 * `semillaBeat` solo entra si el beat declara explícitamente `beat.semilla` (retrocompatibilidad bit a bit).
 * Los SFX se mezclan después en FFmpeg y no requieren re-sintetizar la voz en GPU.
 */
export function calcularHashBeat({ texto, configuracionVoz, segmentos, semillaBeat }) {
  const tieneSemillaBeat = semillaBeat !== undefined && semillaBeat !== null && semillaBeat !== '';
  const contenido = serializarCanonico({
    version: VERSION_CACHE,
    texto: String(texto || '').trim(),
    voz: configuracionVoz,
    ...(tieneSemillaBeat ? { semillaBeat } : {}),
    // Micro-segmentos + parámetros efectivos de sus presets entran al hash; `velocidadVoz` global NO (no re-sintetiza Qwen3-TTS).
    ...(Array.isArray(segmentos) && segmentos.length > 0 ? { segmentos } : {}),
  });
  return crypto.createHash('sha256').update(contenido, 'utf8').digest('hex');
}

/**
 * Describe la voz con la que se sintetiza un beat, para dejar constancia junto a su WAV en hashes_audio.json.
 * La firma solo cubre lo que cambia el sonido: ni pausas, ni velocidad, ni notas del catálogo, ni el equipo
 * donde se sintetiza (`motor` local o Colab con el mismo modelo).
 */
export function describirVozBeat(configuracionVoz, semillaBeat) {
  const { modelo = '', idioma = '', referenciaWav = '', textoReferencia = '' } = configuracionVoz || {};
  const contenido = serializarCanonico({
    modelo,
    idioma,
    referenciaWav,
    textoReferencia,
    opcionales: extraerOpcionalesLoteVoz(configuracionVoz),
    ...(semillaBeat !== undefined && semillaBeat !== null && semillaBeat !== '' ? { semillaBeat } : {}),
  });
  return {
    modelo,
    idioma,
    referenciaWav,
    firma: crypto.createHash('sha256').update(contenido, 'utf8').digest('hex'),
  };
}

/**
 * Voz que consta para el WAV de un beat ya generado, o `null` si no se sabe.
 * Los manifiestos antiguos no la guardan por beat: vale la voz global con la que terminó aquella corrida.
 */
export function vozRegistradaBeat(manifiesto, id) {
  const entrada = manifiesto?.beats?.[id];
  if (!entrada) return null;
  return entrada.voz || manifiesto.voz || null;
}

/** Solo es la misma voz si consta; ante un dato que falta, no lo es. */
export function esMismaVoz(registrada, actual) {
  if (!registrada || !actual) return false;
  if (registrada.firma) return registrada.firma === actual.firma;
  // Registro antiguo sin firma: basta con modelo, idioma y referencia. Sin referencia (Kokoro) no consta qué voz era.
  return (
    Boolean(registrada.referenciaWav) &&
    registrada.referenciaWav === actual.referenciaWav &&
    registrada.modelo === actual.modelo &&
    registrada.idioma === actual.idioma
  );
}

/** Copia las entradas previas anotando su voz, para que una corrida interrumpida no les atribuya la voz nueva. */
export function heredarEntradasConVoz(manifiesto) {
  return Object.fromEntries(
    Object.entries(manifiesto?.beats || {}).map(([id, entrada]) => {
      const voz = vozRegistradaBeat(manifiesto, id);
      return [id, voz ? { ...entrada, voz } : entrada];
    })
  );
}

/**
 * Busca un WAV ya sintetizado que siga sirviendo aunque el hash del beat haya cambiado por algo que no se oye.
 * Exige el mismo texto y que conste la misma voz; si no, devuelve `null` y el beat se vuelve a sintetizar.
 */
export function buscarWavHeredado({ id, texto, vozActual, manifiestoPrevio, tiemposPrevios, rutaWav, carpetaSalida }) {
  const beatPrevio = Array.isArray(tiemposPrevios?.beats) ? tiemposPrevios.beats.find((b) => b && b.id === id) : null;
  if (!beatPrevio || typeof beatPrevio.texto !== 'string' || beatPrevio.texto.trim() !== texto) return null;
  // El texto sale de audio_tiempos.json y la voz del manifiesto: deben hablar de la misma síntesis.
  const hashPrevio = manifiestoPrevio?.beats?.[id]?.hash;
  if (!hashPrevio || beatPrevio.hash !== hashPrevio) return null;
  if (!esMismaVoz(vozRegistradaBeat(manifiestoPrevio, id), vozActual)) return null;

  // Nunca heredar un derivado `atempo` (`<id>__v1.050.wav`) como voz base: se aceleraría dos veces.
  // Primero la base limpia de cache_audio, luego la ruta heredada solo si no es un derivado.
  const archivoPrevio = beatPrevio.archivoVoz ? rutaDesdeRaiz(beatPrevio.archivoVoz) : null;
  const esDerivadoAtempo = (ruta) => /__v\d+(\.\d+)?\.wav$/i.test(String(ruta || ''));
  const candidatos = [
    rutaWav,
    archivoPrevio && !esDerivadoAtempo(archivoPrevio) ? archivoPrevio : null,
    path.join(carpetaSalida, 'audio', 'beats', `${id}.wav`),
  ].filter(Boolean);
  return candidatos.find((ruta) => fs.existsSync(ruta) && fs.statSync(ruta).isFile()) || null;
}

/**
 * Resuelve la semilla determinista efectiva para una tarea de síntesis de un beat.
 * Solo modifica la semilla cuando el beat declara `beat.semilla` o se fuerza con `--forzar-beats` + `--desfase-semilla`.
 */
export function resolverSemillaTareaBeat({
  beat,
  id,
  hashBase,
  forzadoBeat = false,
  desfaseSemilla = 0,
}) {
  const tieneSemillaBeat = beat?.semilla !== undefined && beat?.semilla !== null && beat?.semilla !== '';
  const desfase = forzadoBeat || tieneSemillaBeat ? Math.trunc(Number(desfaseSemilla) || 0) : 0;

  if (tieneSemillaBeat) {
    const crudo = beat.semilla;
    const num = typeof crudo === 'number' ? crudo : /^-?\d+$/.test(String(crudo).trim()) ? Number(crudo) : NaN;
    if (Number.isFinite(num)) {
      return (Math.trunc(num) + desfase) & 0x7fffffff;
    }
    const s = String(crudo).trim();
    if (s.toLowerCase() === 'auto' && desfase === 0) return 'auto';
    const digest = crypto.createHash('sha256').update(`${s}:${id}:${hashBase}`, 'utf8').digest('hex');
    return (Number.parseInt(digest.slice(0, 8), 16) + desfase) & 0x7fffffff;
  }

  if (forzadoBeat && desfase !== 0) {
    const baseNum = Number.parseInt(String(hashBase || '').slice(0, 8) || '0', 16) || 0;
    return (baseNum + desfase) & 0x7fffffff;
  }

  return undefined;
}

function invocarPython({
  python,
  rutaWorker = path.join(__dirname, 'tts_qwen3.py'),
  motorNombre = 'Qwen3-TTS',
  rutaLote,
  salida,
  alProgresar,
}) {
  return new Promise((resolver, rechazar) => {
    const proceso = spawn(python, [rutaWorker, '--entrada', rutaLote], {
      stdio: ['ignore', 'pipe', 'pipe'],
      windowsHide: true,
    });

    let resto = '';
    let colaErrores = '';
    const generados = new Set();
    const fallidos = new Set();

    const procesarLinea = (linea) => {
      const limpia = linea.trim();
      if (!limpia) return;
      let mensaje;
      try {
        mensaje = JSON.parse(limpia);
      } catch {
        salida.warn(`[audio][python] ${limpia}`);
        return;
      }
      if (mensaje.tipo === 'beat_ok') {
        generados.add(mensaje.id);
        salida.log(`[audio] Voz generada: ${mensaje.id} (${mensaje.archivo})`);
        alProgresar(mensaje.id, 'sintetizado');
      } else if (mensaje.tipo === 'beat_error') {
        fallidos.add(mensaje.id);
        salida.warn(`[audio][python] Fallo en beat ${mensaje.id}: ${mensaje.mensaje || ''}`);
      }
    };

    proceso.stdout.setEncoding('utf8');
    proceso.stdout.on('data', (fragmento) => {
      resto += fragmento;
      const partes = resto.split(/\r?\n/);
      resto = partes.pop();
      for (const parte of partes) procesarLinea(parte);
    });

    proceso.stderr.setEncoding('utf8');
    proceso.stderr.on('data', (fragmento) => {
      colaErrores = (colaErrores + fragmento).slice(-8000);
      process.stderr.write(fragmento);
    });

    proceso.on('error', (error) => {
      rechazar(
        new Error(
          `No se pudo ejecutar Python (${python}): ${error.message}. ` +
            `Define VIDEOCODE_PYTHON_TTS=<ruta python> o pasa --python=<ruta>; ` +
            `el intérprete debe tener \`qwen_tts\`, \`torch\`, \`soundfile\`, \`numpy\`, \`faster_whisper\`.`
        )
      );
    });

    proceso.on('close', (codigo) => {
      if (resto.trim()) procesarLinea(resto);
      if (codigo !== 0) {
        const listaFallidos = [...fallidos];
        const pista = listaFallidos.length
          ? `\nBeats que fallaron: ${listaFallidos.join(', ')}. Los beats que sí se generaron quedan en caché (cache_audio/); ` +
            `al reintentar ` +
            `\`npm run audio\` NO se re-sintetizan. NO reintentes a ciegas: revisa la causa (CUDA/VRAM, modelo, referencia, texto) en stderr.`
          : '';
        rechazar(
          new Error(`Python ${motorNombre} terminó con código ${codigo}.${pista}\n${colaErrores.trim()}`)
        );
        return;
      }
      resolver(generados);
    });
  });
}

function ejecutarFfmpegSimple(argumentos, contexto) {
  const r = spawnSync('ffmpeg', argumentos, {
    encoding: 'utf8',
    timeout: 120000,
    windowsHide: true,
    maxBuffer: 4 * 1024 * 1024,
  });
  if (r.error || r.status !== 0) {
    throw new Error(`FFmpeg falló (${contexto}): ${(r.stderr || r.error?.message || '').slice(-2000)}`);
  }
}

/** Sample rate real del audio (ffprobe). */
function medirSampleRate(ruta) {
  const s = ejecutarBinario('ffprobe', [
    '-v', 'error',
    '-select_streams', 'a:0',
    '-show_entries', 'stream=sample_rate',
    '-of', 'default=noprint_wrappers=1:nokey=1',
    ruta,
  ]);
  const n = Number.parseInt((s || '').trim().split(/\r?\n/)[0], 10);
  return Number.isFinite(n) && n > 0 ? n : 48000;
}

/**
 * Beats con micro-segmentos:
 *  1. sintetiza CADA segmento con `narrador_principal` (Qwen3-TTS) cacheando su voz base por segmento;
 *  2. aplica DSP por segmento en UNA sola pasada: velocidadFinal = velocidadVozGlobal * preset.velocidadRelativa,
 *     tonoSemitonos, preset.filtroFfmpeg + nivelación LUFS; NUNCA doble `atempo`;
 *  3. concatena respetando pausaPostSeg (silencio exacto) o micro-crossfade de 15 ms;
 *  4. escribe el mismo WAV final de beat (`cache_audio/<id>.wav`, 48000 Hz estéreo PCM16) que consumen
 *     mezcla.wav, audio_tiempos.json, generar_anclas_palabras.mjs y mezcla_pro.mjs.
 * Cambiar `velocidadVoz` global NO re-sintetiza Qwen3-TTS (caché por segmento intacta); solo re-aplica DSP.
 */
async function procesarBeatsSegmentados({
  beatsPreparados,
  carpetaCache,
  configuracionVoz,
  proveedorVoz,
  opcionalesLote,
  rutaReferencia,
  textoReferencia,
  idioma,
  modelo,
  python,
  salida,
  velocidadVoz,
  informarProgreso,
}) {
  const segmentados = beatsPreparados.filter((b) => b.esSegmentado && Array.isArray(b.segmentos));
  if (segmentados.length === 0) return;

  const rubberband = ffmpegTieneRubberband();
  const carpetaSegBase = path.join(carpetaCache, 'segmentos');
  fs.mkdirSync(carpetaSegBase, { recursive: true });
  salida.log(
    `[audio] ${segmentados.length} beat(s) con micro-segmentos; ` +
      `DSP una pasada (rubberband=${rubberband ? 'sí' : 'no'}, micro-crossfade=${MICRO_CROSSFADE_SEG * 1000}ms); velocidadVoz=${velocidadVoz.toFixed(4)}.`
  );

  for (const beat of segmentados) {
    const id = beat.id;
    const segs = beat.segmentos;
    const rutaFinal = path.join(carpetaCache, `${id}.wav`);
    const carpetaTmp = fs.mkdtempSync(path.join(os.tmpdir(), `videcode_seg_${id}_`));
    let hizoQwen = false;
    try {
      // 1) síntesis base por segmento (caché por segmento; NO incluye velocidadVoz ni DSP).
      const bases = segs.map((seg, k) => {
        const hashSeg = calcularHashSegmento({
          texto: seg.texto,
          configuracionVoz,
          version: `${VERSION_CACHE}/segmento`,
        });
        const base = path.join(carpetaSegBase, `${id}__seg${k}.wav`);
        const sidecar = `${base}.hash`;
        let reusar = false;
        try {
          reusar = fs.existsSync(base) && fs.readFileSync(sidecar, 'utf8').trim() === hashSeg;
        } catch {
          reusar = false;
        }
        return { k, base, hashSeg, reusar };
      });

      const pendientes = bases
        .filter((b) => !b.reusar)
        .map((b) => ({
          id: `${id}__seg${b.k}`,
          texto: segs[b.k].texto,
          hash: b.hashSeg,
          idioma,
          salidaWav: b.base,
        }));

      if (pendientes.length > 0) {
        hizoQwen = true;
        const rutaLoteTmp = path.join(carpetaTmp, 'lote_segmentos.json');
        const lote = {
          modelo,
          ...(proveedorVoz?.requiereReferencia !== false
            ? { referenciaWav: rutaReferencia, textoReferencia }
            : {}),
          idioma,
          ...opcionalesLote,
          tareas: pendientes,
        };
        fs.writeFileSync(rutaLoteTmp, `${JSON.stringify(lote, null, 2)}\n`, 'utf8');
        await invocarPython({
          python,
          rutaWorker: proveedorVoz?.rutaScript,
          motorNombre: proveedorVoz?.nombre,
          rutaLote: rutaLoteTmp,
          salida,
          alProgresar: () => {},
        });
        for (const p of pendientes) {
          try {
            fs.writeFileSync(`${p.salidaWav}.hash`, p.hash);
          } catch {
            // sidecar best-effort
          }
        }
      }

      // 2) DSP por segmento en una sola pasada.
      const procesados = [];
      const pausas = [];
      for (let k = 0; k < segs.length; k += 1) {
        const seg = segs[k];
        const base = bases[k].base;
        const sr = medirSampleRate(base);
        const preset = seg.preset;
        const velocidadFinal = velocidadVoz * (Number(preset.velocidadRelativa) || 1);
        const filtro = construirFiltroSegmento({
          sr,
          preset,
          velocidadFinal,
          rubberband,
          formatoAudio: FORMATO_AUDIO,
        });
        const out = path.join(carpetaTmp, `seg_${k}.wav`);
        ejecutarFfmpegSimple(
          ['-y', '-v', 'error', '-i', base, '-af', filtro, '-c:a', 'pcm_s16le', '-ar', '48000', '-ac', '2', out],
          `segmento ${id}#${k}`
        );
        procesados.push(out);
        pausas.push(Number(seg.pausaPostSeg) || 0);
      }

      // 3) concatenación (silencio exacto pausaPostSeg o micro-crossfade 15 ms).
      const { filtro: filtroConcat, etiquetaSalida } = construirFiltroConcatenacion(segs.length, pausas, 48000);
      const args = ['-y', '-v', 'error'];
      for (const p of procesados) args.push('-i', p);
      args.push('-filter_complex', filtroConcat, '-map', etiquetaSalida, '-c:a', 'pcm_s16le', '-ar', '48000', '-ac', '2', rutaFinal);
      ejecutarFfmpegSimple(args, `concat segmentos ${id}`);

      beat.archivoVoz = rutaFinal;
      beat.reutilizado = !hizoQwen;
      salida.log(
        `[audio] Beat ${id} segmentado: ${segs.length} segmento(s)` +
          `${hizoQwen ? ' (Qwen3-TTS por segmento)' : ' (caché por segmento)'} -> ${rutaRelativa(rutaFinal)}`
      );
      informarProgreso(id, hizoQwen ? 'sintetizado' : 'cache');
    } finally {
      fs.rmSync(carpetaTmp, { recursive: true, force: true });
    }
  }
}

async function mezclarAudio({
  beatsTiempo,
  sfxTiempo,
  musica,
  musicaRuta,
  duracionTotalSeg,
  rutaMezcla,
  carpetaSalida,
  salida,
}) {
  const entradas = [];
  const filtros = [];
  const etiquetasVoz = [];
  const etiquetasSfx = [];
  const total = segundosFijos(duracionTotalSeg);

  // Bus de voz: cada beat con texto se retarda a su inicio exacto más la pausa previa.
  beatsTiempo.forEach((beat, indice) => {
    if (!beat.archivoVoz) return;
    const indiceEntrada = entradas.length / 2;
    entradas.push('-i', beat.archivoVoz);
    const retardo = milisegundos(beat.inicioSeg + beat.pausaPreSeg);
    filtros.push(
      `[${indiceEntrada}:a]${FORMATO_AUDIO},highpass=f=70,loudnorm=I=-16:TP=-1.5:LRA=11,` +
        `aresample=48000,adelay=${retardo}:all=1[v${indice}]`
    );
    etiquetasVoz.push(`[v${indice}]`);
  });

  if (etiquetasVoz.length > 0) {
    // sidechaincompress sigue la duración de su entrada lateral: se rellena el bus
    // de voz con silencio hasta el total para que la música no se corte antes.
    filtros.push(
      `${etiquetasVoz.join('')}amix=inputs=${etiquetasVoz.length}:duration=longest:normalize=0,` +
        `alimiter=limit=0.95,apad,atrim=end=${total},asetpts=PTS-STARTPTS[voz]`
    );
  } else {
    // Sin voces también hay bus de voz (silencio) para alimentar el ducking.
    filtros.push(`anullsrc=r=48000:cl=stereo,atrim=end=${total},asetpts=PTS-STARTPTS[voz]`);
  }

  // Bus de SFX: enSeg es absoluto en el guion global y relativo al beat si está dentro de él.
  sfxTiempo.forEach((sfx, indice) => {
    const indiceEntrada = entradas.length / 2;
    entradas.push('-i', sfx.rutaAbsoluta);
    const retardo = milisegundos(sfx.enSeg);
    filtros.push(
      `[${indiceEntrada}:a]${FORMATO_AUDIO},volume=${numero(sfx.volumenDb, 0).toFixed(2)}dB,` +
        `adelay=${retardo}:all=1[sfx${indice}]`
    );
    etiquetasSfx.push(`[sfx${indice}]`);
  });

  // Bus de música: loop opcional, recorte, volumen, fades y ducking por la voz.
  if (musicaRuta) {
    const indiceEntrada = entradas.length / 2;
    if (musica.loop === true) {
      entradas.push('-stream_loop', '-1', '-t', total, '-i', musicaRuta);
    } else {
      entradas.push('-i', musicaRuta);
    }
    const ganancia = numero(musica.volumenDb, 0).toFixed(2);
    let cadena =
      `[${indiceEntrada}:a]${FORMATO_AUDIO},atrim=start=0:end=${total},` +
      `asetpts=PTS-STARTPTS,volume=${ganancia}dB`;

    const fadeIn = Math.min(numero(musica.fadeInSeg, 0.3), duracionTotalSeg);
    const fadeOut = Math.min(numero(musica.fadeOutSeg, 0.5), duracionTotalSeg);
    if (fadeIn > 0) cadena += `,afade=t=in:st=0:d=${segundosFijos(fadeIn)}`;
    if (fadeOut > 0) {
      cadena += `,afade=t=out:st=${segundosFijos(duracionTotalSeg - fadeOut)}:d=${segundosFijos(fadeOut)}`;
    }
    filtros.push(`${cadena}[musica_limpia]`);

    const ducking = musica.ducking || {};
    filtros.push(`[voz]asplit=2[voz_mix][voz_sc]`);
    filtros.push(
      `[musica_limpia][voz_sc]sidechaincompress=threshold=${numero(ducking.threshold, 0.03)}:` +
        `ratio=${numero(ducking.ratio, 6)}:attack=${numero(ducking.attack, 20)}:` +
        `release=${numero(ducking.release, 300)},alimiter=limit=0.95,` +
        `apad,atrim=end=${total},asetpts=PTS-STARTPTS[musica]`
    );
  } else {
    filtros.push(`anullsrc=r=48000:cl=stereo,atrim=end=${total},asetpts=PTS-STARTPTS[musica]`);
  }

  const etiquetaVozFinal = musicaRuta ? '[voz_mix]' : '[voz]';
  const etiquetasFinales = [etiquetaVozFinal, '[musica]', ...etiquetasSfx];
  filtros.push(
    `${etiquetasFinales.join('')}amix=inputs=${etiquetasFinales.length}:duration=longest:normalize=0,` +
      `alimiter=limit=0.95,atrim=end=${total},asetpts=PTS-STARTPTS[mezcla]`
  );

  const rutaFiltro = path.join(carpetaSalida, '.tmp_filtros_audio.txt');
  fs.writeFileSync(rutaFiltro, `${filtros.join(';')}\n`, 'utf8');
  salida.log(`[audio] Filtros FFmpeg: ${filtros.length} cadenas | Entradas: ${etiquetasFinales.length} buses`);

  const argumentos = [
    '-y',
    ...entradas,
    '-/filter_complex',
    rutaFiltro,
    '-map',
    '[mezcla]',
    '-ar',
    '48000',
    '-ac',
    '2',
    '-c:a',
    'pcm_s16le',
    rutaMezcla,
  ];

  try {
    await new Promise((resolver, rechazar) => {
      const proceso = spawn('ffmpeg', argumentos, {
        stdio: ['ignore', 'ignore', 'pipe'],
        windowsHide: true,
      });
      let colaErrores = '';
      proceso.stderr.setEncoding('utf8');
      proceso.stderr.on('data', (fragmento) => {
        colaErrores = (colaErrores + fragmento).slice(-8000);
      });
      proceso.on('error', rechazar);
      proceso.on('close', (codigo) => {
        if (codigo === 0) resolver();
        else rechazar(new Error(`FFmpeg falló al mezclar (código ${codigo}).\n${colaErrores.trim()}`));
      });
    });
  } finally {
    fs.rmSync(rutaFiltro, { force: true });
  }
}

/** Nombres de efectos que se consideran "whoosh" para rotar entre 4 grabaciones CC0. */
const WHOOSH_CC0 = [
  'whoosh_aire_01.wav',
  'whoosh_aire_02.wav',
  'whoosh_corto_01.wav',
  'whoosh_rapido_01.wav',
];

function esWhoosh(nombre) {
  const n = String(nombre || '').toLowerCase();
  return n.includes('whoosh');
}

/** Extrae y posiciona los SFX globales y los SFX declarados dentro de cada beat.
 *  Cuando modoSfx === 'cc0', los whoosh rotan entre 4 grabaciones del banco CC0
 *  para que nunca suene el mismo dos veces seguidas (norma del kit-estudio-stickman).
 */
function construirSfxTiempo(guion, beatsTiempo, duracionTotalSeg, carpetaProyecto, salida, modoSfx = null) {
  const resultado = [];
  const faltantes = [];
  let indiceWhoosh = 0; // índice rotativo entre los 4 whoosh CC0

  const registrar = (sfx, beat) => {
    const efecto = normalizarEfecto(sfx, { duracionSeg: beat ? beat.duracionSeg : duracionTotalSeg });
    const nombre = efecto.nombre;
    if (!nombre) { faltantes.push(JSON.stringify(sfx)); return; }

    let nombreFinal = String(nombre);
    let ruta = resolverSfx(nombreFinal, carpetaProyecto, modoSfx) || resolverEfecto(nombreFinal, carpetaProyecto);

    // Rotación de whoosh CC0: nunca el mismo dos veces seguidas
    if (modoSfx === 'cc0' && esWhoosh(nombreFinal)) {
      const siguiente = WHOOSH_CC0[indiceWhoosh % WHOOSH_CC0.length];
      indiceWhoosh += 1;
      const rutaRotada = resolverSfx(siguiente, carpetaProyecto, modoSfx);
      if (rutaRotada) {
        nombreFinal = siguiente;
        ruta = rutaRotada;
      }
    }

    if (!ruta) {
      faltantes.push(String(nombre));
      salida.warn(`[audio] SFX no encontrado: ${nombre}`);
      return;
    }
    const enSeg = efecto.enSeg + (beat ? beat.inicioSeg : 0);
    resultado.push({
      nombre: nombreFinal,
      beatId: beat ? beat.id : null,
      ruta: rutaRelativa(ruta),
      rutaAbsoluta: ruta,
      enSeg: Math.min(duracionTotalSeg, Math.max(0, enSeg)),
      volumenDb: numero(efecto.volumenDb, 0),
    });
  };

  for (const sfx of guion.sfx || []) registrar(sfx, null);
  for (const beatGuion of guion.beats || []) {
    const tiempo = beatsTiempo.find((beat) => beat.id === beatGuion.id);
    if (!tiempo) continue;
    for (const efecto of beatGuion.sfx || []) registrar(efecto, tiempo);
  }
  return { resultado, faltantes };
}

export async function generarAudio(opciones = {}) {
  const args = { ...parsearArgs([]), ...opciones };
  const {
    proyecto: proyectoRaw,
    forzar,
    forzarBeats = [],
    desfaseSemilla = 0,
    motor = null,
    python,
    sfx: modoSfx,
    json: modoJson,
    jsonProgreso,
  } = args;
  const setForzarBeats = new Set(
    (Array.isArray(forzarBeats) ? forzarBeats : String(forzarBeats || '').split(','))
      .map((s) => String(s || '').trim())
      .filter(Boolean)
  );
  const salida = crearSalida(modoJson, jsonProgreso);
  const progreso = crearEmisorProgreso(jsonProgreso);
  const inicioProceso = Date.now();

  const rutas = resolverRutasProyecto(proyectoRaw, RAIZ);
  const proyecto = rutas.id;
  const carpetaProyecto = rutas.carpetaProyecto;
  if (!fs.existsSync(carpetaProyecto) || !fs.statSync(carpetaProyecto).isDirectory()) {
    throw new Error(`No existe el proyecto: proyectos/${proyecto}`);
  }

  if (esperaRevision(proyecto, 'guion')) throw new Error(`El dueño aún no ha aprobado el texto de «${proyecto}»: ${ordenRevisar(proyecto, 'guion')}`);
  if (esManual(proyecto, 'voz')) throw new Error(`La voz de «${proyecto}» la pone el dueño y no se genera: npm run manual -- --proyecto=${proyecto} --paso=voz`);

  const carpetaSalida = rutas.carpetaSalida;
  const carpetaCache = rutas.carpetaCacheAudio;
  const rutaHashes = rutas.archivoHashesAudio;
  const rutaGuion = rutas.archivoGuionJson;
  const rutaProyecto = rutas.archivoProyectoJson;
  const rutaTiempos = rutas.archivoAudioTiempos;
  const rutaMezcla = rutas.archivoMezcla;

  const guion = leerJson(rutaGuion, 'guion.json');
  fs.mkdirSync(carpetaCache, { recursive: true });
  // proyecto.json es estrictamente de solo lectura (manifiesto de configuración e intención).
  const proyectoDatos = leerJsonOpcional(rutaProyecto) || {};
  const manifiestoHashesPrevio = leerJsonOpcional(rutaHashes);
  const tiemposPrevios = leerJsonOpcional(rutaTiempos);
  const catalogoAudio = leerJsonOpcional(path.join(RAIZ, 'libreria', 'audio', 'catalogo.json')) || {};
  // Catálogo cerrado de actuaciones vocales por micro-segmentos (libreria/audio/actuaciones.json).
  const actuacionesVocales = cargarActuaciones(RAIZ);

  // Resolver perfil de voz desde libreria/audio/catalogo.json (con retrocompatibilidad)
  const vozCruda = guion.voz || {};
  const idPerfilVoz = vozCruda.perfil || (!vozCruda.referenciaWav ? catalogoAudio.vozPorDefecto : null);
  const perfilVoz = idPerfilVoz ? catalogoAudio.voces?.[idPerfilVoz] || null : null;
  const voz = perfilVoz ? { ...perfilVoz, ...vozCruda } : vozCruda;

  // Resolver pista de música desde libreria/audio/catalogo.json (con retrocompatibilidad)
  const musicaCruda = guion.musica || {};
  const idPistaMusica = musicaCruda.pista || (!musicaCruda.archivo && !musicaCruda.ruta ? catalogoAudio.musicaPorDefecto : null);
  const perfilMusica = idPistaMusica ? catalogoAudio.musica?.[idPistaMusica] || null : null;
  const musica = perfilMusica ? { ...perfilMusica, ...musicaCruda } : musicaCruda;

  const beatsGuion = Array.isArray(guion.beats) ? guion.beats : [];
  if (beatsGuion.length === 0) throw new Error('guion.json no contiene beats[]');

  const proveedorVoz = resolverMotorVoz(voz, motor);
  const fps = numero(proyectoDatos.fps, 30) > 0 ? numero(proyectoDatos.fps, 30) : 30;
  const modelo =
    voz.modelo || (proveedorVoz.id === 'kokoro' ? 'kokoro-v1.0.onnx' : MODELO_DEFECTO);
  const idioma = traducirIdioma(voz.idioma || 'es');
  const rutaReferencia = proveedorVoz.requiereReferencia
    ? rutaDesdeRaiz(voz.referenciaWav || 'libreria/audio/voces/narrador_principal.wav')
    : null;
  const textoReferencia = proveedorVoz.requiereReferencia ? resolverTextoReferencia(voz, salida) : '';
  const opcionalesLote = extraerOpcionalesLoteVoz(voz);
  const configuracionVoz = normalizarConfigVoz({
    voz,
    modelo,
    idioma,
    rutaReferencia,
    textoReferencia,
  });

  if (proveedorVoz.requiereReferencia && (!rutaReferencia || !fs.existsSync(rutaReferencia))) {
    salida.warn(`[audio] Referencia de voz no encontrada: ${rutaReferencia || '(sin ruta)'}`);
  }

  const etiquetaForzar = forzar
    ? ' | --forzar'
    : setForzarBeats.size > 0
      ? ` | --forzar-beats=${[...setForzarBeats].join(',')}${desfaseSemilla ? ` (desfase=${desfaseSemilla})` : ''}`
      : '';
  salida.log(
    `[audio] Proyecto: ${proyecto} | Beats: ${beatsGuion.length} | fps: ${fps} | Motor: ${proveedorVoz.id} | Modelo: ${modelo}${etiquetaForzar}`
  );
  salida.json({
    tipo: 'inicio',
    proyecto,
    archivo: rutaRelativa(rutaMezcla),
    beats: beatsGuion.length,
    fps,
  });
  progreso('preparacion', 0, beatsGuion.length, `Evaluando caché de ${beatsGuion.length} beats`);

  const tareasPendientes = [];
  let completados = 0;
  const informarProgreso = (id, origen = 'cache') => {
    completados += 1;
    salida.json({
      tipo: 'progreso',
      beat: id,
      completados,
      total: beatsGuion.length,
      porcentaje: Math.round((completados / beatsGuion.length) * 100),
    });
    progreso(
      'sintesis',
      completados,
      beatsGuion.length,
      `Beat ${id} (${origen === 'sintetizado' ? 'sintetizado' : origen === 'sin_texto' ? 'sin texto' : 'caché'})`
    );
  };

  const sintetizarPorFrase = configuracionVoz.sintetizarPorFrase !== false;
  const pausaEntreFrasesSeg = configuracionVoz.pausaEntreFrasesSeg ?? 0.18;
  const carpetaFrases = path.join(carpetaCache, 'frases');
  if (sintetizarPorFrase) fs.mkdirSync(carpetaFrases, { recursive: true });

  const beatsPreparados = beatsGuion.map((beat) => {
    const id = String(beat.id || '');
    if (!id) throw new Error('Hay un beat sin id en guion.json');
    const texto = typeof beat.texto === 'string' ? beat.texto.trim() : '';
    const textoVoz = textoParaVoz({ texto, pausas: beat.pausas });
    const rutaWav = path.join(carpetaCache, `${id}.wav`);
    // Micro-segmentos opcionales: valida contra el catálogo cerrado y normaliza. `null` si no hay `segmentos`.
    const segmentosNorm = normalizarSegmentos(beat, actuacionesVocales);
    const refBeat = resolverConfigVozBeat({
      beat,
      voz,
      configuracionVoz,
      catalogoAudio,
      salida,
    });
    const configVozEfectiva = refBeat.configuracionVozBeat;
    const semillaBeatExplicita =
      beat.semilla !== undefined && beat.semilla !== null && beat.semilla !== ''
        ? beat.semilla
        : undefined;
    const hash = calcularHashBeat({
      texto: textoVoz,
      configuracionVoz: configVozEfectiva,
      ...(semillaBeatExplicita !== undefined ? { semillaBeat: semillaBeatExplicita } : {}),
      // SFX no entra en el hash: se remezcla sin re-sintetizar.
      // Micro-segmentos + presets efectivos SÍ entran; `velocidadVoz` global NO re-sintetiza Qwen3-TTS.
      segmentos: segmentosParaHash(segmentosNorm),
    });
    const forzadoBeat = forzar || setForzarBeats.has(id);
    const semillaTarea = resolverSemillaTareaBeat({
      beat,
      id,
      hashBase: hash,
      forzadoBeat,
      desfaseSemilla,
    });
    const maxTokensTarea =
      beat.maxTokens !== undefined && beat.maxTokens !== null
        ? beat.maxTokens
        : voz.maxTokens !== undefined && voz.maxTokens !== null
          ? voz.maxTokens
          : undefined;
    const extrasParamsTarea = {
      ...(semillaTarea !== undefined ? { semilla: semillaTarea } : {}),
      ...(maxTokensTarea !== undefined ? { maxTokens: maxTokensTarea } : {}),
    };

    const resultado = {
      id,
      texto,
      archivoVoz: null,
      hash,
      reutilizado: false,
      pausaPreSeg: numero(beat.pausaPreSeg, 0),
      pausaPostSeg: numero(beat.pausaPostSeg, 0),
      duracionMinSeg: numero(beat.duracionMinSeg, 0),
      esSegmentado: Boolean(segmentosNorm),
      segmentos: segmentosNorm,
      configVozEfectiva,
      voz: describirVozBeat(configVozEfectiva, semillaBeatExplicita),
      referenciaWavBeat: refBeat.referenciaWav,
      textoReferenciaBeat: refBeat.textoReferencia,
    };

    if (!texto) {
      fs.rmSync(rutaWav, { force: true });
      salida.log(`[audio] Beat ${id} sin texto: queda sin voz.`);
      informarProgreso(id, 'sin_texto');
      return resultado;
    }

    // Beat con micro-segmentos: síntesis por segmento + DSP en una pasada; no entra al flujo monolítico.
    if (segmentosNorm) return resultado;

    const entradaPrevia = manifiestoHashesPrevio?.beats?.[id] || null;
    const hashAnterior = typeof entradaPrevia?.hash === 'string' ? entradaPrevia.hash : null;
    let reusable = !forzadoBeat && hashAnterior === hash && fs.existsSync(rutaWav);

    // Migración automática de caché heredada solo si NO está activa la síntesis frase por frase
    // y consta que ese WAV se hizo con la misma voz.
    if (!reusable && !forzadoBeat && !sintetizarPorFrase) {
      const wavHeredado = buscarWavHeredado({
        id,
        texto: textoVoz,
        vozActual: resultado.voz,
        manifiestoPrevio: manifiestoHashesPrevio,
        tiemposPrevios,
        rutaWav,
        carpetaSalida,
      });
      if (wavHeredado) {
        if (path.resolve(wavHeredado) !== path.resolve(rutaWav)) {
          fs.copyFileSync(wavHeredado, rutaWav);
        }
        reusable = true;
        salida.log(`[audio] Beat ${id} migrado desde caché previa (${rutaRelativa(wavHeredado)}).`);
      }
    }

    if (reusable) {
      resultado.archivoVoz = rutaWav;
      resultado.reutilizado = true;
      salida.log(`[audio] Beat ${id} desde caché (${hash.slice(0, 12)}).`);
      informarProgreso(id, 'cache');
      return resultado;
    }

    resultado.archivoVoz = rutaWav;
    const frases = sintetizarPorFrase ? dividirEnFrases(textoVoz) : [textoVoz];
    const extrasRefTarea =
      refBeat.referenciaWav
        ? { referenciaWav: refBeat.referenciaWav, textoReferencia: refBeat.textoReferencia || '' }
        : {};
    if (sintetizarPorFrase && frases.length > 1) {
      const listaFrases = frases.map((frase, idxF) => {
        const hashF = calcularHashBeat({
          texto: frase,
          configuracionVoz: configVozEfectiva,
          ...(semillaBeatExplicita !== undefined ? { semillaBeat: semillaBeatExplicita } : {}),
        });
        const wavF = path.join(carpetaFrases, `${id}__f${idxF}.wav`);
        const sidecarF = `${wavF}.hash`;
        let okF = false;
        try {
          okF = !forzadoBeat && fs.existsSync(wavF) && fs.readFileSync(sidecarF, 'utf8').trim() === hashF;
        } catch {
          okF = false;
        }
        if (!okF) {
          tareasPendientes.push({
            id: `${id}__f${idxF}`,
            esFraseDe: id,
            texto: frase,
            hash: hashF,
            idioma,
            salidaWav: wavF,
            sidecarHash: sidecarF,
            ...extrasRefTarea,
            ...extrasParamsTarea,
          });
        }
        return { wav: wavF, hash: hashF, reutilizada: okF };
      });
      resultado.frasesBeat = listaFrases;
      return resultado;
    }

    tareasPendientes.push({
      id,
      texto: textoVoz,
      hash,
      idioma,
      salidaWav: rutaWav,
      ...extrasRefTarea,
      ...extrasParamsTarea,
    });
    return resultado;
  });

  // Beats con micro-segmentos también necesitan la referencia `narrador_principal` (síntesis por segmento).
  if (
    proveedorVoz.requiereReferencia &&
    (tareasPendientes.length > 0 || beatsPreparados.some((b) => b.esSegmentado)) &&
    (!rutaReferencia || !fs.existsSync(rutaReferencia))
  ) {
    throw new Error(`No se puede generar voz sin la referencia: ${rutaReferencia || '(sin ruta)'}`);
  }

  if (tareasPendientes.length > 0) {
    if (proveedorVoz.id !== 'qwen3tts_colab') exigirPermisoLocal(`síntesis de voz con ${proveedorVoz.nombre}`);
    if (proveedorVoz.requiereReferencia && (!rutaReferencia || !fs.existsSync(rutaReferencia))) {
      throw new Error(`No se puede generar voz sin la referencia: ${rutaReferencia || '(sin ruta)'}`);
    }
    const pythonEsRuta = path.isAbsolute(python) || python.includes('/') || python.includes('\\');
    if (pythonEsRuta && !fs.existsSync(python)) {
      throw new Error(
        `No se encontró el Python de Qwen3-TTS: ${python}. ` +
          `Define VIDEOCODE_PYTHON_TTS=<ruta python.exe> o pasa --python=<ruta>, ` +
          `o usa \`python\` resuelto por PATH con el paquete \`qwen_tts\` instalado. ` +
          `Modelo requerido: ${modelo} (Qwen3-TTS-12Hz-0.6B-Base; cacheado en HF o VIDEOCODE_TTS_MODEL=<ruta local>). ` +
          `GPU CUDA recomendada; hay respaldo CPU (VIDEOCODE_TTS_DEVICE=cpu).`
      );
    }

    const rutaLote = path.join(carpetaSalida, '.tmp_tts_lote.json');
    const lote = {
      modelo,
      ...(proveedorVoz.requiereReferencia ? { referenciaWav: rutaReferencia, textoReferencia } : {}),
      idioma,
      ...opcionalesLote,
      tareas: tareasPendientes,
    };
    fs.writeFileSync(rutaLote, `${JSON.stringify(lote, null, 2)}\n`, 'utf8');
    salida.log(
      `[audio] Generando ${tareasPendientes.length} voces con ${proveedorVoz.nombre} (${python}).`
    );

    const hashesProgresivos = {
      version: VERSION_CACHE,
      proyecto,
      actualizadoEn: new Date().toISOString(),
      voz: {
        motor: configuracionVoz.motor,
        modelo: configuracionVoz.modelo,
        idioma: configuracionVoz.idioma,
        referenciaWav: configuracionVoz.referenciaWav,
      },
      beats: heredarEntradasConVoz(manifiestoHashesPrevio),
    };
    for (const beat of beatsPreparados) {
      if (beat.reutilizado && beat.archivoVoz) {
        hashesProgresivos.beats[beat.id] = {
          hash: beat.hash,
          voz: beat.voz,
          archivo: rutaRelativa(beat.archivoVoz),
          sinTexto: false,
          actualizadoEn:
            manifiestoHashesPrevio?.beats?.[beat.id]?.actualizadoEn || new Date().toISOString(),
        };
      }
    }
    fs.writeFileSync(rutaHashes, `${JSON.stringify(hashesProgresivos, null, 2)}\n`, 'utf8');

    try {
      await invocarPython({
        python,
        rutaWorker: proveedorVoz.rutaScript,
        motorNombre: proveedorVoz.nombre,
        rutaLote,
        salida,
        alProgresar: (id, origen) => {
          const tareaBeat = tareasPendientes.find((t) => t.id === id);
          if (tareaBeat?.esFraseDe) {
            if (origen === 'sintetizado' && tareaBeat.sidecarHash && fs.existsSync(tareaBeat.salidaWav)) {
              try { fs.writeFileSync(tareaBeat.sidecarHash, tareaBeat.hash, 'utf8'); } catch {}
            }
            return;
          }
          informarProgreso(id, origen);
          if (origen === 'sintetizado') {
            if (tareaBeat && fs.existsSync(tareaBeat.salidaWav)) {
              hashesProgresivos.actualizadoEn = new Date().toISOString();
              hashesProgresivos.beats[id] = {
                hash: tareaBeat.hash,
                voz: beatsPreparados.find((b) => b.id === id)?.voz,
                archivo: rutaRelativa(tareaBeat.salidaWav),
                sinTexto: false,
                actualizadoEn: hashesProgresivos.actualizadoEn,
              };
              fs.writeFileSync(rutaHashes, `${JSON.stringify(hashesProgresivos, null, 2)}\n`, 'utf8');
            }
          }
        },
      });
    } finally {
      fs.rmSync(rutaLote, { force: true });
    }
  } else if (beatsPreparados.some((b) => b.esSegmentado)) {
    salida.log('[audio] Sin beats monolíticos pendientes; los micro-segmentos se sintetizan/procesan aparte.');
  } else if (!beatsPreparados.some((b) => Array.isArray(b.frasesBeat))) {
    salida.log('[audio] Caché completa (100% reutilizada): no se invoca Python.');
  }

  // Ensamblar beats sintetizados frase por frase (pausa limpia exacta entre oraciones)
  const beatsPorFrase = beatsPreparados.filter((b) => Array.isArray(b.frasesBeat) && b.frasesBeat.length > 1);
  if (beatsPorFrase.length > 0) {
    const hashesEnsamblado = leerJsonOpcional(rutaHashes) || {
      version: VERSION_CACHE,
      proyecto,
      actualizadoEn: new Date().toISOString(),
      voz: {
        motor: configuracionVoz.motor,
        modelo: configuracionVoz.modelo,
        idioma: configuracionVoz.idioma,
        referenciaWav: configuracionVoz.referenciaWav,
      },
      beats: {},
    };
    for (const beat of beatsPorFrase) {
      concatenarFrasesBeat({
        archivos: beat.frasesBeat.map((f) => f.wav),
        destino: beat.archivoVoz,
        pausaSeg: pausaEntreFrasesSeg,
      });
      hashesEnsamblado.actualizadoEn = new Date().toISOString();
      hashesEnsamblado.beats[beat.id] = {
        hash: beat.hash,
        voz: beat.voz,
        archivo: rutaRelativa(beat.archivoVoz),
        sinTexto: false,
        frases: beat.frasesBeat.length,
        actualizadoEn: hashesEnsamblado.actualizadoEn,
      };
      informarProgreso(beat.id, beat.frasesBeat.every((f) => f.reutilizada) ? 'cache' : 'sintetizado');
    }
    fs.writeFileSync(rutaHashes, `${JSON.stringify(hashesEnsamblado, null, 2)}\n`, 'utf8');
    salida.log(
      `[audio] Síntesis frase por frase ensamblada en ${beatsPorFrase.length} beat(s) (pausa interna ${pausaEntreFrasesSeg.toFixed(2)} s).`
    );
  }

  // Ajuste de velocidad de voz (voz.velocidadVoz o voz.nivelarRitmoPorBeat → filtro atempo de FFmpeg).
  // Se deriva un wav por beat desde el caché limpio de TTS: no re-sintetiza nada en GPU,
  // no entra al hash de caché (la síntesis no depende de este factor) y preserva el tono.
  // Límites y valor objetivo salen de reglas/limites_duros.json (voz.velocidadMin/Max/Objetivo).
  const limitesVoz = cargarLimitesDuros()?.voz || {};
  const velMin = Number.isFinite(Number(limitesVoz.velocidadMin)) ? Number(limitesVoz.velocidadMin) : 0.98;
  const velMax = Number.isFinite(Number(limitesVoz.velocidadMax)) ? Number(limitesVoz.velocidadMax) : 1.12;
  const velDefecto = numero(voz.velocidadVoz, numero(guion.voz?.velocidadVoz, 1));
  const velocidadVoz = Math.min(velMax, Math.max(velMin, velDefecto));
  const nivelarRitmoPorBeat = Boolean(voz.nivelarRitmoPorBeat ?? guion.voz?.nivelarRitmoPorBeat ?? false);
  const wpmObjetivoBeat = numero(voz.wpmObjetivoBeat, numero(guion.voz?.wpmObjetivoBeat, 192));
  // Tope de `atempo` por beat al nivelar: respeta limites_duros.json (voz.velocidadMin/Max) y permite
  // un tope más estricto por proyecto (voz.velocidadMaxBeat). Acelerar >1.12 deforma la dicción del TTS.
  const velMaxBeat = Math.min(velMax, numero(voz.velocidadMaxBeat, numero(guion.voz?.velocidadMaxBeat, velMax)));
  const velMinBeat = Math.max(velMin, numero(voz.velocidadMinBeat, numero(guion.voz?.velocidadMinBeat, velMin)));

  // Beats con micro-segmentos: síntesis por segmento + DSP + concatenación (velocidadFinal ya incluye velocidadVoz global).
  await procesarBeatsSegmentados({
    beatsPreparados,
    carpetaCache,
    configuracionVoz,
    proveedorVoz,
    opcionalesLote,
    rutaReferencia,
    textoReferencia,
    idioma,
    modelo,
    python,
    salida,
    velocidadVoz,
    informarProgreso,
  });

  for (const beat of beatsPreparados) {
    beat.archivoVozBase = beat.archivoVoz;
    beat.duracionVozSeg = beat.archivoVozBase ? medirDuracion(beat.archivoVozBase) : 0;
  }

  if (nivelarRitmoPorBeat) {
    let nivelados = 0;
    let wpmBaseMin = Infinity;
    let wpmBaseMax = 0;
    let wpmNiveladoMin = Infinity;
    let wpmNiveladoMax = 0;

    for (const beat of beatsPreparados) {
      if (!beat.archivoVozBase) continue;
      // Beats con micro-segmentos ya aplicaron velocidad dentro del DSP por segmento (CERO doble `atempo`).
      if (beat.esSegmentado) {
        beat.archivoVoz = beat.archivoVozBase;
        continue;
      }

      const palabras = String(beat.texto || '')
        .trim()
        .split(/\s+/)
        .filter((p) => /[A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9]/.test(p)).length;

      let velBeat = 1;
      let wpmBase = 0;
      if (beat.duracionVozSeg > 0.3 && palabras >= 4) {
        wpmBase = palabras / (beat.duracionVozSeg / 60);
        velBeat = Math.min(velMaxBeat, Math.max(velMinBeat, wpmObjetivoBeat / wpmBase));
        if (wpmBase < wpmBaseMin) wpmBaseMin = wpmBase;
        if (wpmBase > wpmBaseMax) wpmBaseMax = wpmBase;
      } else if (velocidadVoz > 1.001 || velocidadVoz < 0.999) {
        velBeat = velocidadVoz;
      }

      if (velBeat > 1.001 || velBeat < 0.999) {
        const destino = path.join(carpetaCache, `${beat.id}__v${velBeat.toFixed(3)}.wav`);
        const resultado = spawnSync(
          'ffmpeg',
          ['-y', '-v', 'error', '-i', beat.archivoVozBase, '-af', `atempo=${velBeat.toFixed(4)}`, '-c:a', 'pcm_s16le', destino],
          { encoding: 'utf8', timeout: 60000, windowsHide: true }
        );
        if (resultado.status !== 0 || !fs.existsSync(destino)) {
          throw new Error(`atempo (nivelación) falló en ${beat.id}: ${resultado.stderr || '(sin salida)'}`);
        }
        beat.archivoVoz = destino;
        beat.duracionVozSeg = medirDuracion(destino);
        nivelados += 1;
      } else {
        beat.archivoVoz = beat.archivoVozBase;
      }

      if (beat.duracionVozSeg > 0.3 && palabras >= 4) {
        const wpmFinal = palabras / (beat.duracionVozSeg / 60);
        if (wpmFinal < wpmNiveladoMin) wpmNiveladoMin = wpmFinal;
        if (wpmFinal > wpmNiveladoMax) wpmNiveladoMax = wpmFinal;
      }
    }

    const rangoNivelado =
      Number.isFinite(wpmNiveladoMin) && wpmNiveladoMax > 0
        ? `${wpmNiveladoMin.toFixed(1)}..${wpmNiveladoMax.toFixed(1)} WPM`
        : 'sin medición';
    const rangoBase =
      Number.isFinite(wpmBaseMin) && wpmBaseMax > 0
        ? ` (base ${wpmBaseMin.toFixed(1)}..${wpmBaseMax.toFixed(1)} WPM)`
        : '';
    salida.log(
      `[audio] Ritmo nivelado por beat (objetivo ${wpmObjetivoBeat} WPM) en ${nivelados} beat(s): ${rangoNivelado}${rangoBase}; caché TTS intacto.`
    );
  } else if (velocidadVoz > 1.001 || velocidadVoz < 0.999) {
    let acelerados = 0;
    for (const beat of beatsPreparados) {
      if (!beat.archivoVozBase) continue;
      // Beats con micro-segmentos YA aplicaron velocidadVoz dentro del DSP por segmento (CERO doble `atempo`).
      if (beat.esSegmentado) {
        beat.archivoVoz = beat.archivoVozBase;
        continue;
      }
      const destino = path.join(carpetaCache, `${beat.id}__v${velocidadVoz.toFixed(3)}.wav`);
      const resultado = spawnSync(
        'ffmpeg',
        ['-y', '-v', 'error', '-i', beat.archivoVozBase, '-af', `atempo=${velocidadVoz.toFixed(4)}`, '-c:a', 'pcm_s16le', destino],
        { encoding: 'utf8', timeout: 60000, windowsHide: true }
      );
      if (resultado.status !== 0 || !fs.existsSync(destino)) {
        throw new Error(`atempo falló en ${beat.id}: ${resultado.stderr || '(sin salida)'}`);
      }
      beat.archivoVoz = destino;
      beat.duracionVozSeg = medirDuracion(destino);
      acelerados += 1;
    }
    salida.log(
      `[audio] Voz acelerada x${velocidadVoz.toFixed(3)} con atempo en ${acelerados} beat(s); caché TTS intacto.`
    );
  }

  const beatsTiempo = [];
  const mapaHashesNuevo = {};
  const ahoraIso = new Date().toISOString();
  let inicioFrame = 0;

  for (const beat of beatsPreparados) {
    const duracionVozSeg = Number.isFinite(beat.duracionVozSeg)
      ? beat.duracionVozSeg
      : beat.archivoVoz
        ? medirDuracion(beat.archivoVoz)
        : 0;
    const minimo = Math.max(
      beat.pausaPreSeg + duracionVozSeg + beat.pausaPostSeg,
      beat.duracionMinSeg || 0
    );
    const frames = Math.max(1, Math.ceil(minimo * fps));
    const inicioSeg = inicioFrame / fps;
    const duracionSeg = frames / fps;

    const archivoBase = beat.archivoVozBase || beat.archivoVoz;
    const entradaPrevia = manifiestoHashesPrevio?.beats?.[beat.id];
    mapaHashesNuevo[beat.id] = {
      hash: beat.hash,
      ...(archivoBase ? { voz: beat.voz } : {}),
      archivo: archivoBase ? rutaRelativa(archivoBase) : null,
      duracionVozSeg: Number(duracionVozSeg.toFixed(6)),
      sinTexto: !archivoBase,
      actualizadoEn:
        beat.reutilizado && entradaPrevia?.actualizadoEn
          ? entradaPrevia.actualizadoEn
          : ahoraIso,
    };

    beatsTiempo.push({
      ...beat,
      duracionVozSeg,
      inicioFrame,
      frames,
      inicioSeg,
      duracionSeg,
      finSeg: (inicioFrame + frames) / fps,
    });
    inicioFrame += frames;
  }

  const manifiestoHashes = {
    version: VERSION_CACHE,
    proyecto,
    actualizadoEn: ahoraIso,
    voz: {
      motor: configuracionVoz.motor,
      modelo: configuracionVoz.modelo,
      idioma: configuracionVoz.idioma,
      referenciaWav: configuracionVoz.referenciaWav,
    },
    beats: mapaHashesNuevo,
  };
  fs.writeFileSync(rutaHashes, `${JSON.stringify(manifiestoHashes, null, 2)}\n`, 'utf8');

  const duracionTotalSeg = inicioFrame / fps;
  salida.log(
    `[audio] Tiempos: ${inicioFrame} frames a ${fps} fps = ${duracionTotalSeg.toFixed(6)} s`
  );

  const rutaMusica = rutaDesdeRaiz(musica.archivo || musica.ruta);
  const musicaDisponible = rutaMusica && fs.existsSync(rutaMusica) ? rutaMusica : null;
  if (rutaMusica && !musicaDisponible) {
    salida.warn(`[audio] Música no encontrada: ${rutaRelativa(rutaMusica)}`);
  }

  const { resultado: sfxTiempo, faltantes: sfxFaltantes } = construirSfxTiempo(
    guion,
    beatsTiempo,
    duracionTotalSeg,
    carpetaProyecto,
    salida,
    modoSfx
  );

  progreso('mezcla', 0, 1, 'Ensamblando mezcla.wav con FFmpeg');
  await mezclarAudio({
    beatsTiempo,
    sfxTiempo,
    musica,
    musicaRuta: musicaDisponible,
    duracionTotalSeg,
    rutaMezcla,
    carpetaSalida,
    salida,
  });
  progreso('mezcla', 1, 1, 'Mezcla final ensamblada');

  const duracionMezclaSeg = medirDuracion(rutaMezcla);
  const medicionMaestra = medirMaestro(rutaMezcla);
  if (medicionMaestra) {
    salida.log(
      `[audio] Medición maestra: ${medicionMaestra.lufsIntegradas} LUFS` +
        ` | pico ${medicionMaestra.picoVerdaderoDbfs ?? 'n/d'} dBFS` +
        ` | LRA ${medicionMaestra.rangoDinamicoLu ?? 'n/d'} LU`
    );
  } else {
    salida.warn('[audio] No se pudo medir la sonoridad de la mezcla con ebur128.');
  }
  const generados = beatsTiempo.filter((beat) => beat.archivoVoz && !beat.reutilizado).length;
  const reutilizados = beatsTiempo.filter((beat) => beat.reutilizado).length;

  const informe = {
    version: VERSION_CACHE,
    proyecto,
    fps,
    modelo,
    idioma,
    python: rutaRelativa(python).includes('..') ? python : rutaRelativa(python),
    velocidadVoz,
    sfxModo: modoSfx || null,
    duracionTotalSeg,
    framesTotales: inicioFrame,
    duracionMezclaSeg,
    medicion: medicionMaestra,
    mezcla: rutaRelativa(rutaMezcla),
    carpetaCache: rutaRelativa(carpetaCache),
    manifiestoHashes: rutaRelativa(rutaHashes),
    cache: {
      generados,
      reutilizados,
      sinVoz: beatsTiempo.filter((beat) => !beat.archivoVoz).length,
      sfxFaltantes,
    },
    musica: musicaDisponible
      ? {
          archivo: rutaRelativa(musicaDisponible),
          loop: musica.loop === true,
          volumenDb: numero(musica.volumenDb, 0),
        }
      : null,
    beats: beatsTiempo.map((beat) => ({
      id: beat.id,
      texto: beat.texto,
      hash: beat.hash,
      archivoVoz: beat.archivoVoz ? rutaRelativa(beat.archivoVoz) : null,
      desdeCache: beat.reutilizado,
      duracionVozSeg: Number(beat.duracionVozSeg.toFixed(6)),
      pausaPreSeg: beat.pausaPreSeg,
      pausaPostSeg: beat.pausaPostSeg,
      duracionMinSeg: beat.duracionMinSeg,
      inicioFrame: beat.inicioFrame,
      frames: beat.frames,
      inicioSeg: Number(beat.inicioSeg.toFixed(6)),
      duracionSeg: Number(beat.duracionSeg.toFixed(6)),
      finSeg: Number(beat.finSeg.toFixed(6)),
    })),
    sfx: sfxTiempo.map(({ rutaAbsoluta: _ignorar, ...sfx }) => ({
      ...sfx,
      enSeg: Number(sfx.enSeg.toFixed(6)),
    })),
  };

  fs.writeFileSync(rutaTiempos, `${JSON.stringify(informe, null, 2)}\n`, 'utf8');
  actualizarMapaSilencioso();
  sincronizarEstadoPlanSilencioso(proyecto);

  salida.log(
    `[audio] Mezcla escrita en ${rutaRelativa(rutaMezcla)} | proyecto.json intacto (solo audio_tiempos.json).`
  );
  progreso(
    'completado',
    beatsGuion.length,
    beatsGuion.length,
    `Audio listo (${reutilizados} caché, ${generados} sintetizados)`
  );
  salida.json({
    tipo: 'fin',
    archivo: rutaRelativa(rutaMezcla),
    duracionSeg: Number(duracionMezclaSeg.toFixed(6)),
    duracionTotalSeg: Number(duracionTotalSeg.toFixed(6)),
    medicion: medicionMaestra,
    frames: inicioFrame,
    generados,
    reutilizados,
    duracionProcesoSg: Number(((Date.now() - inicioProceso) / 1000).toFixed(3)),
  });

  return {
    mezcla: rutaMezcla,
    tiempos: informe,
    rutaTiempos,
    rutaHashes,
    carpetaCache,
  };
}

function manejarErrorCLI(error, modoJson) {
  if (modoJson) console.log(JSON.stringify({ tipo: 'error', mensaje: error.message }));
  console.error('[audio] Error fatal:', error.message);
  if (error.stack && !modoJson) console.error(error.stack);
  process.exitCode = 1;
}

async function ejecutarCLI() {
  const argv = process.argv.slice(2);
  let args;
  try {
    args = parsearArgs(argv);
  } catch (error) {
    manejarErrorCLI(error, argv.includes('--json'));
    return;
  }
  try {
    await generarAudio(args);
  } catch (error) {
    manejarErrorCLI(error, args.json === true && !args.jsonProgreso);
  }
}

if (esInvocacionDirecta()) {
  ejecutarCLI();
}
