// Catálogo cerrado de actuaciones vocales por micro-segmentos.
//
// `libreria/audio/actuaciones.json` es la fuente única de presets. Cada preset es
// DSP puro (post-proceso FFmpeg): `velocidadRelativa`, `tonoSemitonos`,
// `filtroFfmpeg`. NO contiene `tts`: `scripts/tts_qwen3.py` no reenvía parámetros
// de muestreo/prosodia a `Qwen/Qwen3-TTS-12Hz-0.6B-Base` (modelo base de
// clonación por audio de referencia; no hay `instruct`), y no se crean perfiles
// nuevos de voz: siempre se conserva `narrador_principal`.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';

export const NOMBRE_ACTUACION_NORMAL = 'normal';
export const PAUSA_POST_SEG_MIN = 0;
export const PAUSA_POST_SEG_MAX = 0.5;
// Micro-crossfade aplicado entre segmentos cuando `pausaPostSeg` es 0 u omitido.
export const MICRO_CROSSFADE_SEG = 0.015;
// Frecuencia de trabajo del pipeline de mezcla (coincide con FORMATO_AUDIO en generar_audio.mjs).
export const SR_TRABAJO = 48000;

export function rutaActuaciones(RAIZ) {
  return path.join(RAIZ, 'libreria', 'audio', 'actuaciones.json');
}

/** Preset neutro por defecto si el catálogo no puede leerse. */
export const PRESET_NORMAL = Object.freeze({
  velocidadRelativa: 1.0,
  tonoSemitonos: 0,
  filtroFfmpeg: '',
});

/**
 * Carga el catálogo cerrado de actuaciones.
 * @returns {Record<string, {velocidadRelativa:number, tonoSemitonos:number, filtroFfmpeg:string}>}
 */
export function cargarActuaciones(RAIZ) {
  try {
    const datos = JSON.parse(fs.readFileSync(rutaActuaciones(RAIZ), 'utf8'));
    if (datos && typeof datos === 'object') {
      const catalogo = datos.actuaciones && typeof datos.actuaciones === 'object' ? datos.actuaciones : datos;
      const limpio = {};
      for (const [nombre, preset] of Object.entries(catalogo)) {
        if (nombre.startsWith('_') || nombre === 'version' || nombre === 'descripcion' || nombre === 'notasTts') continue;
        if (!preset || typeof preset !== 'object') continue;
        limpio[nombre] = {
          velocidadRelativa: numero(preset.velocidadRelativa, 1),
          tonoSemitonos: numero(preset.tonoSemitonos, 0),
          filtroFfmpeg: typeof preset.filtroFfmpeg === 'string' ? preset.filtroFfmpeg : '',
        };
      }
      if (Object.keys(limpio).length > 0) return limpio;
    }
  } catch {
    // catálogo ilegible: caer al preset neutro
  }
  return { [NOMBRE_ACTUACION_NORMAL]: { ...PRESET_NORMAL } };
}

function numero(valor, defecto = 0) {
  const n = Number(valor);
  return Number.isFinite(n) ? n : defecto;
}

/** Serialización JSON determinista con llaves ordenadas para hashes reproducibles. */
function serializarCanonico(valor) {
  if (Array.isArray(valor)) return `[${valor.map((item) => serializarCanonico(item)).join(',')}]`;
  if (valor && typeof valor === 'object') {
    const llaves = Object.keys(valor).sort();
    return `{${llaves
      .filter((k) => valor[k] !== undefined)
      .map((k) => `${JSON.stringify(k)}:${serializarCanonico(valor[k])}`)
      .join(',')}}`;
  }
  return JSON.stringify(valor);
}

export function hashSha256(contenido) {
  return crypto.createHash('sha256').update(String(contenido), 'utf8').digest('hex');
}

/** Extrae palabras (letras/números, Unicode) en minúsculas; ignora puntuación y espacios. */
export function tokensPalabra(texto) {
  return (String(texto ?? '').toLowerCase().match(/[\p{L}\p{N}]+/gu) || []);
}

/** ¿La concatenación normalizada de segmentos[].texto coincide con beat.texto? Sin pérdida ni añadido. */
export function coincidenConcatenacionSegmentos(segmentos, textoBeat) {
  const concat = tokensPalabra((segmentos || []).map((s) => s?.texto || '').join(' '));
  const beat = tokensPalabra(textoBeat);
  if (concat.length !== beat.length) return false;
  for (let i = 0; i < concat.length; i += 1) if (concat[i] !== beat[i]) return false;
  return true;
}

/** Parámetros efectivos del preset que entran al hash SHA-256 del beat (no incluye velocidadVoz global). */
export function parametrosEfectivosPreset(actuacion, actuaciones) {
  const preset = (actuaciones && actuaciones[actuacion]) || (actuaciones && actuaciones[NOMBRE_ACTUACION_NORMAL]) || PRESET_NORMAL;
  return {
    actuacion,
    velocidadRelativa: numero(preset.velocidadRelativa, 1),
    tonoSemitonos: numero(preset.tonoSemitonos, 0),
    filtroFfmpeg: typeof preset.filtroFfmpeg === 'string' ? preset.filtroFfmpeg : '',
  };
}

/**
 * Valida el campo opcional `segmentos` de un beat.
 * @returns {string[]} lista de errores (vacía si OK / no hay segmentos).
 */
export function validarSegmentosBeat(beat, actuaciones) {
  const errores = [];
  const segmentos = beat?.segmentos;
  if (segmentos === undefined || segmentos === null) return errores;
  const idBeat = String(beat?.id ?? '(sin id)');
  if (!Array.isArray(segmentos)) {
    errores.push(`beat ${idBeat}: "segmentos" debe ser un array.`);
    return errores;
  }
  if (segmentos.length === 0) {
    errores.push(`beat ${idBeat}: "segmentos" no puede estar vacío.`);
    return errores;
  }
  segmentos.forEach((seg, i) => {
    const pref = `beat ${idBeat} segmentos[${i}]`;
    if (!seg || typeof seg !== 'object') {
      errores.push(`${pref}: debe ser un objeto.`);
      return;
    }
    if (typeof seg.texto !== 'string' || !seg.texto.trim()) {
      errores.push(`${pref}: "texto" es obligatorio y no puede estar vacío.`);
    }
    const actuacion = seg.actuacion === undefined ? NOMBRE_ACTUACION_NORMAL : seg.actuacion;
    if (typeof actuacion !== 'string' || !actuacion.trim()) {
      errores.push(`${pref}: "actuacion" debe ser un string no vacío.`);
    } else if (!actuaciones || !Object.prototype.hasOwnProperty.call(actuaciones, actuacion)) {
      const disponibles = actuaciones ? Object.keys(actuaciones).join(', ') : '';
      errores.push(`${pref}: actuación "${actuacion}" no existe en libreria/audio/actuaciones.json (disponibles: ${disponibles}).`);
    }
    if (seg.pausaPostSeg !== undefined && seg.pausaPostSeg !== null) {
      const p = Number(seg.pausaPostSeg);
      if (!Number.isFinite(p) || p < PAUSA_POST_SEG_MIN || p > PAUSA_POST_SEG_MAX) {
        errores.push(`${pref}: "pausaPostSeg"=${seg.pausaPostSeg} fuera de rango seguro [${PAUSA_POST_SEG_MIN}..${PAUSA_POST_SEG_MAX}] s.`);
      }
    }
  });
  // Concatenación normalizada debe coincidir con beat.texto (fuente única; sin pérdida ni añadido de palabras).
  if (typeof beat?.texto !== 'string' || !beat.texto.trim()) {
    errores.push(`beat ${idBeat}: "texto" completo del beat es obligatorio aunque haya segmentos.`);
  } else if (segmentos.every((s) => s && typeof s.texto === 'string')) {
    if (!coincidenConcatenacionSegmentos(segmentos, beat.texto)) {
      errores.push(
        `beat ${idBeat}: la concatenación normalizada de segmentos[].texto no coincide con beat.texto ` +
          `(sin pérdida ni añadido de palabras). Esperado: "${beat.texto.trim()}".`
      );
    }
  }
  return errores;
}

/**
 * Normaliza los segmentos de un beat para síntesis/DSP y hash. Lanza Error si inválido.
 * Devuelve `null` si el beat no tiene segmentos.
 */
export function normalizarSegmentos(beat, actuaciones) {
  const segmentos = beat?.segmentos;
  if (segmentos === undefined || segmentos === null) return null;
  const errores = validarSegmentosBeat(beat, actuaciones);
  if (errores.length > 0) throw new Error(errores.join(' | '));
  return segmentos.map((seg) => {
    const actuacion = seg.actuacion === undefined ? NOMBRE_ACTUACION_NORMAL : seg.actuacion;
    return {
      texto: seg.texto.trim(),
      actuacion,
      pausaPostSeg: seg.pausaPostSeg === undefined || seg.pausaPostSeg === null ? 0 : numero(seg.pausaPostSeg, 0),
      preset: parametrosEfectivosPreset(actuacion, actuaciones),
    };
  });
}

/** Forma canónica de los segmentos para el hash SHA-256 (incluye texto, actuación, pausaPostSeg y preset efectivo). */
export function segmentosParaHash(segmentosNorm) {
  return (segmentosNorm || []).map((s) => ({
    texto: s.texto,
    actuacion: s.actuacion,
    pausaPostSeg: s.pausaPostSeg,
    velocidadRelativa: s.preset.velocidadRelativa,
    tonoSemitonos: s.preset.tonoSemitonos,
    filtroFfmpeg: s.preset.filtroFfmpeg,
  }));
}

/** Hash SHA-256 de un segmento individual para caché de síntesis base de Qwen3-TTS. NO incluye velocidadVoz ni DSP. */
export function calcularHashSegmento({ texto, configuracionVoz, version }) {
  return hashSha256(
    serializarCanonico({
      version: version || 'segmento/1',
      texto: String(texto || '').trim(),
      voz: configuracionVoz,
    })
  );
}

/** factor de tono: 2^(tonoSemitonos/12). */
export function factorTono(tonoSemitonos) {
  return Math.pow(2, (Number(tonoSemitonos) || 0) / 12);
}

/** Cadena `atempo` que multiplica tempo total = `factorTempo`, encadenando pasos dentro de 0.5..2.0. */
export function cadenaAtempo(factorTempo) {
  const objetivo = Number(factorTempo);
  if (!Number.isFinite(objetivo) || Math.abs(objetivo - 1) < 1e-6) return '';
  const partes = [];
  let resto = objetivo;
  // cada `atempo` acepta 0.5..2.0; encadenar para factores fuera de rango.
  while (resto > 2.0 + 1e-9) {
    partes.push(2.0);
    resto /= 2.0;
  }
  while (resto < 0.5 - 1e-9) {
    partes.push(0.5);
    resto /= 0.5;
  }
  partes.push(resto);
  return partes.map((p) => `atempo=${p.toFixed(6)}`).join(',');
}

/** ¿ffmpeg tiene el filtro `rubberband`? (se cachea; en este entorno ffmpeg 8.1-full sí lo trae). */
let _rubberbandCache = null;
export function ffmpegTieneRubberband() {
  if (_rubberbandCache !== null) return _rubberbandCache;
  try {
    const r = spawnSync('ffmpeg', ['-hide_banner', '-filters'], { encoding: 'utf8', timeout: 15000, windowsHide: true });
    _rubberbandCache = r.status === 0 && /\brubberband\b/.test(r.stdout || '');
  } catch {
    _rubberbandCache = false;
  }
  return _rubberbandCache;
}

/**
 * Cadena DSP por segmento (UNA sola pasada de velocidad; preserva tono salvo tonoSemitonos).
 * velocidadFinal = velocidadVozGlobal * preset.velocidadRelativa (NO se vuelve a aplicar `atempo` después).
 * `factor` = 2^(tonoSemitonos/12).
 */
export function construirFiltroSegmento({ sr, preset, velocidadFinal, rubberband, formatoAudio }) {
  const factor = factorTono(preset.tonoSemitonos);
  const v = Number.isFinite(Number(velocidadFinal)) && Number(velocidadFinal) > 0 ? Number(velocidadFinal) : 1;
  const sampleRate = Number.isFinite(Number(sr)) && Number(sr) > 0 ? Math.round(Number(sr)) : SR_TRABAJO;
  const partes = [`aformat=channel_layouts=stereo,aresample=${sampleRate}`];

  if (rubberband) {
    // rubberband aplica tono + tempo en una sola pasada.
    partes.push(`rubberband=pitch=${factor.toFixed(6)}:tempo=${v.toFixed(6)}`);
  } else {
    // Fallback sin rubberband: asetrate (tono+velocidad) + aresample + atempo (tempo = velocidadFinal/factor).
    partes.push(`asetrate=${Math.round(sampleRate * factor)},aresample=${sampleRate}`);
    const tempo = v / factor;
    const atempo = cadenaAtempo(tempo);
    if (atempo) partes.push(atempo);
  }

  // Filtro propio del preset (p. ej. highpass/equalizer/lowshelf).
  const filtroPreset = String(preset.filtroFfmpeg || '').trim();
  if (filtroPreset) partes.push(filtroPreset);

  // Nivelar volumen entre segmentos (normalización LUFS consistente) para evitar saltos dentro del beat.
  partes.push('loudnorm=I=-16:TP=-1.5:LRA=11');

  // Salida estándar del pipeline (48000 Hz estéreo float).
  partes.push(formatoAudio || `aformat=sample_fmts=fltp:sample_rates=${SR_TRABAJO}:channel_layouts=stereo,aresample=${SR_TRABAJO}`);
  return partes.join(',');
}

/**
 * Construye el filter_complex de concatenación.
 * Entre segmentos: silencio exacto `pausaPostSeg` (s) si >0; si no, micro-crossfade de 15 ms.
 * `nSeg` = número de segmentos ya procesados (inputs 0..nSeg-1); `pausas[k]` = pausaPostSeg del segmento k.
 */
export function construirFiltroConcatenacion(nSeg, pausas, sr = SR_TRABAJO) {
  if (nSeg <= 1) return { filtro: `[0:a]anull[salida]`, etiquetaSalida: '[salida]' };
  const filtros = [];
  let acc = `[0:a]`;
  for (let k = 1; k < nSeg; k += 1) {
    const pausaAnterior = Number(pausas[k - 1]) || 0;
    const salida = `c${k}`;
    if (pausaAnterior > 0) {
      const sil = `sil${k}`;
      filtros.push(`anullsrc=r=${sr}:cl=stereo,atrim=end=${pausaAnterior.toFixed(6)},asetpts=PTS-STARTPTS[${sil}]`);
      filtros.push(`${acc}[${sil}][${k}:a]concat=n=3:v=0:a=1[${salida}]`);
    } else {
      filtros.push(`${acc}[${k}:a]acrossfade=d=${MICRO_CROSSFADE_SEG}[${salida}]`);
    }
    acc = `[${salida}]`;
  }
  return { filtro: filtros.join(';'), etiquetaSalida: acc };
}
