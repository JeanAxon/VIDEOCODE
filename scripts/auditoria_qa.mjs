// Auditoría automática de calidad (QA) de proyectos VIDEOCODE.
// Genera salida/<id>/qa_resultados.json con resumen global y reglas detalladas (globales y por beat).
// Uso: node scripts/auditoria_qa.mjs --proyecto=<id> [--solo-guion-audio] [--python=<ruta>] [--json] [--json-progreso]
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { crearEmisorProgreso } from './progreso.mjs';
import { actualizarMapaSilencioso } from './actualizar_mapa.mjs';
import { sincronizarEstadoPlanSilencioso } from './estado_plan.mjs';
import { auditarAudio } from './auditar_audio.mjs';
import {
  cargarLimitesDuros,
  resolverPerfilProyecto,
  estimarDuracionGuion,
  auditarSfxGuion,
} from './limites_duros.mjs';
import { cargarActuaciones, validarSegmentosBeat } from './actuaciones.mjs';
import { esCalificacion, escribirCalificaciones, construirRetroalimentacion } from './motor_calificador.mjs';
import {
  RAIZ_REPO as RAIZ,
  cargarTiemposProyecto,
  leerJsonOpcional,
  resolverRutasProyecto,
  rutaRelativaRepo as rutaRelativa,
} from './nucleo_proyectos.mjs';
import { resolverPythonTts } from './util_python.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PYTHON_DEFECTO = resolverPythonTts();

function esInvocacionDirecta() {
  return Boolean(process.argv[1]) && path.resolve(process.argv[1]) === path.join(__dirname, 'auditoria_qa.mjs');
}

function parsearArgs(argv) {
  const args = {
    proyecto: null,
    python: PYTHON_DEFECTO,
    soloGuionAudio: false,
    json: false,
    jsonProgreso: false,
  };
  for (const a of argv) {
    if (a === '--json') args.json = true;
    else if (a === '--json-progreso') args.jsonProgreso = true;
    else if (a === '--solo-guion-audio') args.soloGuionAudio = true;
    else if (a.startsWith('--proyecto=')) args.proyecto = a.slice('--proyecto='.length).trim();
    else if (a.startsWith('--python=')) args.python = a.slice('--python='.length).trim();
    else if (!a.startsWith('--') && !args.proyecto) args.proyecto = a.trim();
  }
  return args;
}

function crearSalida(modoJson, modoProgreso) {
  const redirigirStderr = modoJson || modoProgreso;
  return {
    log: (...partes) => (redirigirStderr ? console.error(...partes) : console.log(...partes)),
    warn: (...partes) => (redirigirStderr ? console.error(...partes) : console.warn(...partes)),
    error: (...partes) => console.error(...partes),
  };
}

function medirImagenPreview(rutaPng, pythonEjecutable) {
  if (!fs.existsSync(rutaPng)) return null;
  const script = [
    'import sys, json',
    'from PIL import Image',
    'import numpy as np',
    'img = Image.open(sys.argv[1]).convert("RGB")',
    'arr = np.asarray(img, dtype=np.float32) / 255.0',
    'r, g, b = arr[:,:,0], arr[:,:,1], arr[:,:,2]',
    'luma = 0.299 * r + 0.587 * g + 0.114 * b',
    'cmax = np.max(arr, axis=2)',
    'cmin = np.min(arr, axis=2)',
    'sat = np.where(cmax > 1e-6, (cmax - cmin) / np.maximum(cmax, 1e-6), 0.0)',
    'verde_mask = (g > 1.15 * r) & (g > 1.15 * b) & (g > (80.0 / 255.0))',
    'brillo = round(float(np.mean(luma)), 4)',
    'contraste = round(float(np.std(luma)), 4)',
    'saturacion = round(float(np.mean(sat)), 4)',
    'pct_verde = round(float(np.mean(verde_mask)), 4)',
    'if 0.40 <= brillo <= 0.50:',
    '    modo = "zona_muerta"',
    'elif brillo > 0.45 and pct_verde >= 0.08:',
    '    modo = "toon_verde"',
    'elif brillo > 0.50:',
    '    modo = "pastel_claro"',
    'elif brillo < 0.20:',
    '    modo = "oscuro_diagrama"',
    'else:',
    '    modo = "oscuro_intermedio"',
    'print(json.dumps({"brillo": brillo, "contraste": contraste, "saturacion": saturacion, "pct_verde": pct_verde, "modo_visual": modo}))',
  ].join('\n');

  const candidatos = [pythonEjecutable, 'python', 'python3'].filter(Boolean);
  for (const py of candidatos) {
    if (path.isAbsolute(py) && !fs.existsSync(py)) continue;
    const res = spawnSync(py, ['-c', script, rutaPng], {
      encoding: 'utf8',
      windowsHide: true,
      timeout: 20000,
    });
    if (res.status === 0 && res.stdout) {
      try {
        return JSON.parse(res.stdout.trim().split(/\r?\n/).pop());
      } catch {
        // Intentar siguiente intérprete si la salida no fue JSON válido.
      }
    }
  }
  return null;
}

function crearRegla({ id_regla, nombre, es_puerta, estado, valor_actual, objetivo, alcance, mensaje }) {
  return {
    id_regla,
    nombre,
    es_puerta: Boolean(es_puerta),
    estado,
    valor_actual,
    objetivo,
    alcance,
    mensaje,
  };
}

/**
 * Ejecuta la auditoría QA completa de un proyecto y guarda `salida/<id>/qa_resultados.json`.
 */
export async function auditarProyecto(opciones = {}) {
  const args = { ...parsearArgs([]), ...opciones };
  const { proyecto, python, soloGuionAudio, json: modoJson, jsonProgreso } = args;
  if (!proyecto) {
    throw new Error('Debes indicar --proyecto=<id> para ejecutar la auditoría QA.');
  }

  const salida = crearSalida(modoJson, jsonProgreso);
  const progreso = crearEmisorProgreso(jsonProgreso);

  const rutas = resolverRutasProyecto(proyecto, RAIZ);
  const idProyecto = rutas.id;
  const carpetaProyecto = rutas.carpetaProyecto;
  if (!fs.existsSync(carpetaProyecto)) {
    throw new Error(`No existe el proyecto: proyectos/${idProyecto}`);
  }

  const carpetaSalida = rutas.carpetaSalida;
  fs.mkdirSync(carpetaSalida, { recursive: true });
  const rutaResultados = soloGuionAudio
    ? path.join(carpetaSalida, 'qa_guion_audio.json')
    : rutas.archivoQa;

  progreso('lectura', 0, 1, `Cargando guion, tiempos y manifiesto de ${idProyecto}`);

  const guion = leerJsonOpcional(rutas.archivoGuionJson);
  const manifiestoProyecto = leerJsonOpcional(rutas.archivoProyectoJson);
  // Prioridad estricta: salida/<id>/audio_tiempos.json -> respaldo proyectos/<id>/proyecto.json
  const tiempos = cargarTiemposProyecto(idProyecto, RAIZ);
  const rutaPreview = rutas.archivoPreview;

  progreso('lectura', 1, 1, `Tiempos cargados desde ${tiempos?.fuente || 'sin_tiempos'}`);
  let visual = null;
  if (!soloGuionAudio) {
    progreso('analisis_visual', 0, 1, 'Analizando brillo, contraste y saturación de preview.png');
    visual = medirImagenPreview(rutaPreview, python);
    progreso(
      'analisis_visual',
      1,
      1,
      visual ? 'Métricas visuales medidas correctamente' : 'preview.png no disponible o sin PIL/numpy'
    );
  }

  const beatsGuion = Array.isArray(guion?.beats) ? guion.beats : [];
  const beatsTiempos = Array.isArray(tiempos?.beats) ? tiempos.beats : [];
  const mapaTiemposPorId = new Map(beatsTiempos.map((b) => [b.id, b]));
  const mapaGuionPorId = new Map(beatsGuion.map((b) => [String(b.id), b]));

  const idsBeats =
    beatsGuion.length > 0
      ? beatsGuion.map((b) => String(b.id))
      : beatsTiempos.length > 0
        ? beatsTiempos.map((b) => b.id)
        : (manifiestoProyecto?.beats || []).map((b) => String(b.id));

  const tieneGuion = beatsGuion.length > 0;
  const textoCompleto = beatsGuion.map((b) => b.texto || '').join(' ');
  const palabrasArr = textoCompleto.trim() ? textoCompleto.trim().split(/\s+/).filter(Boolean) : [];
  const frasesArr = textoCompleto
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const palabras = palabrasArr.length;
  const frases = Math.max(1, frasesArr.length);
  const palabrasPorFrase = tieneGuion ? palabras / frases : null;

  const duracionSeg = tiempos?.duracionTotalSeg ?? 0;
  const minutos = duracionSeg > 0 ? duracionSeg / 60 : 0;
  const wpm = tieneGuion && minutos > 0 ? palabras / minutos : null;

  const pausasPorBeat = beatsGuion.map((b) => (Number(b.pausaPreSeg) || 0) + (Number(b.pausaPostSeg) || 0));
  const pausaMedia =
    pausasPorBeat.length > 0
      ? pausasPorBeat.reduce((acc, v) => acc + v, 0) / pausasPorBeat.length
      : null;
  const pausaMax = pausasPorBeat.length > 0 ? Math.max(...pausasPorBeat) : null;

  const primerBeatId = idsBeats[0] || 'beat_01';
  const ultimoBeatId = idsBeats[idsBeats.length - 1] || primerBeatId;
  const ganchoSeg = mapaTiemposPorId.get(primerBeatId)?.duracionSeg ?? beatsTiempos[0]?.duracionSeg ?? 0;

  const sfxLista =
    tiempos?.fuente === 'audio_tiempos.json' && tiempos.sfx.length > 0
      ? tiempos.sfx
      : beatsGuion.flatMap((b) => b.sfx || []);
  const sfxTotal = sfxLista.length;
  const sfxPorMin = tieneGuion && minutos > 0 ? sfxTotal / minutos : null;
  const sfxPorBeat = tieneGuion && beatsGuion.length > 0 ? sfxTotal / beatsGuion.length : null;

  let cortesConSfx = 0;
  for (const b of beatsGuion) {
    const tieneInicio = (b.sfx || []).some((s) => {
      if (s.enSeg !== undefined && s.enSeg !== null) return Number(s.enSeg) <= 0.25;
      if (s.enProgreso !== undefined && s.enProgreso !== null) return Number(s.enProgreso) <= 0.05;
      return true;
    });
    if (tieneInicio) cortesConSfx += 1;
  }
  const cortesConSfxPct = tieneGuion ? (cortesConSfx / Math.max(1, beatsGuion.length)) * 100 : null;

  const palabrasMinus = palabrasArr.map((w) => w.toLowerCase().replace(/[^a-záéíóúñü]/g, ''));
  const conectores = palabrasMinus.filter((w) => w === 'pero' || w === 'entonces').length;
  const conectoresPct = tieneGuion ? (conectores / Math.max(1, palabras)) * 100 : null;

  const ultimoTexto = (beatsGuion[beatsGuion.length - 1]?.texto || '').toLowerCase();
  const cierreRitual = tieneGuion ? /felicidades|ya puedes/.test(ultimoTexto) : null;

  const reglas = [];
  const pasosEvaluacion = (soloGuionAudio ? 15 : 19) + idsBeats.length + 1;
  let pasoActual = 0;
  const avanzarEvaluacion = (detalle) => {
    pasoActual += 1;
    progreso('evaluacion', pasoActual, pasosEvaluacion, detalle);
  };

  // Límites duros y perfil de estilo desde la fuente única (reglas/limites_duros.json).
  let limitesBase = {};
  try {
    limitesBase = cargarLimitesDuros() || {};
  } catch {
    limitesBase = {};
  }
  const {
    nombrePerfil,
    origenPerfil,
    perfil: perfilQa,
    limitesEfectivos: limitesQa,
  } = resolverPerfilProyecto({ guion, proyectoJson: manifiestoProyecto, limites: limitesBase });

  const vozLim = limitesQa?.voz || {};
  const sfxLim = limitesQa?.sfx || {};
  const reglasStupyDoo = limitesQa?.reglasStupyDooLiterales || {};
  const wpmMinQa = Number.isFinite(Number(vozLim.wpmMin)) ? Number(vozLim.wpmMin) : 175;
  const wpmMaxQa = Number.isFinite(Number(vozLim.wpmMax)) ? Number(vozLim.wpmMax) : 208;
  const durLim = limitesQa?.duracion_total || {};
  const palLim = limitesQa?.palabras_totales || {};
  const exigirDuracion = durLim.exigir === true || vozLim.exigirLimitesDuracion === true;
  const exigirPalabras = palLim.exigir === true || vozLim.exigirLimitesDuracion === true;
  const exigirLimitesDuracion = exigirDuracion || exigirPalabras;
  const durTotalMin = Number.isFinite(Number(durLim.min)) ? Number(durLim.min) : 136;
  const durTotalMax = Number.isFinite(Number(durLim.max)) ? Number(durLim.max) : 177;
  const palTotalMin = Number.isFinite(Number(palLim.min)) ? Number(palLim.min) : 436;
  const palTotalMax = Number.isFinite(Number(palLim.max)) ? Number(palLim.max) : 559;
  const estimacionPreTts = tieneGuion ? estimarDuracionGuion(guion, limitesQa) : null;
  const duracionEvaluadaSeg = duracionSeg > 0 ? duracionSeg : estimacionPreTts?.duracionProyectadaSeg ?? 0;

  // Reglas que el perfil exige como puerta bloqueante (no deben degradarse a calificación).
  const puertasForzadasPorPerfil = new Set();
  if (exigirDuracion) puertasForzadasPorPerfil.add('duracion_total');
  if (exigirPalabras) puertasForzadasPorPerfil.add('palabras_totales');

  // --- 15 Puertas globales de la Fórmula Stupy Doo ---
  const evaluarPuertaNumerica = ({ id_regla, nombre, valor, min = null, max = null, objetivo, alcance = 'global', unidad = '', condicionPersonalizada = null, mensajeFaltante = 'Dato no disponible.' }) => {
    if (valor === null || valor === undefined || !Number.isFinite(valor)) {
      reglas.push(
        crearRegla({
          id_regla,
          nombre,
          es_puerta: true,
          estado: 'alerta',
          valor_actual: null,
          objetivo,
          alcance,
          mensaje: mensajeFaltante,
        })
      );
      avanzarEvaluacion(`${id_regla}: alerta`);
      return;
    }

    const ok =
      typeof condicionPersonalizada === 'function'
        ? condicionPersonalizada(valor)
        : (min === null || valor >= min) && (max === null || valor <= max);

    const sufijo = unidad ? ` ${unidad}` : '';
    const mensaje = ok
      ? `${nombre} en rango (${valor}${sufijo}; objetivo ${objetivo}).`
      : `${nombre} fuera de rango (${valor}${sufijo}; objetivo ${objetivo}).`;

    reglas.push(
      crearRegla({
        id_regla,
        nombre,
        es_puerta: true,
        estado: ok ? 'aprobado' : 'fallo',
        valor_actual: valor,
        objetivo,
        alcance,
        mensaje,
      })
    );
    avanzarEvaluacion(`${id_regla}: ${ok ? 'aprobado' : 'fallo'}`);
  };

  if (exigirDuracion) {
    evaluarPuertaNumerica({
      id_regla: 'duracion_total',
      nombre: 'Duración total (s)',
      valor: duracionEvaluadaSeg > 0 ? Number(duracionEvaluadaSeg.toFixed(2)) : null,
      min: durTotalMin,
      max: durTotalMax,
      objetivo: `${durTotalMin}–${durTotalMax} s (perfil ${nombrePerfil})`,
      unidad: 's',
      mensajeFaltante: 'No se pudo determinar la duración (falta audio_tiempos.json y guion.json).',
    });
  } else {
    // Sin límite de duración: el guion dura lo que necesite. Informamos, no bloqueamos.
    reglas.push(
      crearRegla({
        id_regla: 'duracion_total',
        nombre: 'Duración total (s)',
        es_puerta: false,
        estado: 'aprobado',
        valor_actual: duracionSeg > 0 ? Number(duracionSeg.toFixed(2)) : null,
        objetivo: 'sin límite (cualquier duración)',
        alcance: 'global',
        mensaje: `Duración total ${duracionSeg > 0 ? Number(duracionSeg.toFixed(2)) : 'n/d'} s; perfil "${nombrePerfil}" sin límite duro.`,
      })
    );
    avanzarEvaluacion('duracion_total: sin límite');
  }

  evaluarPuertaNumerica({
    id_regla: 'ritmo_wpm',
    nombre: 'Velocidad de narración (WPM)',
    valor: wpm !== null ? Number(wpm.toFixed(1)) : null,
    min: wpmMinQa,
    max: wpmMaxQa,
    objetivo: `${wpmMinQa}–${wpmMaxQa} WPM`,
    unidad: 'WPM',
    mensajeFaltante: 'Requiere guion.json y duración válida para medir WPM.',
  });

  if (exigirPalabras) {
    evaluarPuertaNumerica({
      id_regla: 'palabras_totales',
      nombre: 'Palabras totales',
      valor: tieneGuion ? palabras : null,
      min: palTotalMin,
      max: palTotalMax,
      objetivo: `${palTotalMin}–${palTotalMax} palabras (perfil ${nombrePerfil})`,
      unidad: 'palabras',
      mensajeFaltante: 'No existe guion.json con texto para contar palabras.',
    });
  } else {
    // Sin límite de longitud. `ritmo_wpm` sigue evaluando el pace; `palabras_por_frase` el estilo.
    reglas.push(
      crearRegla({
        id_regla: 'palabras_totales',
        nombre: 'Palabras totales',
        es_puerta: false,
        estado: 'aprobado',
        valor_actual: tieneGuion ? palabras : null,
        objetivo: 'sin límite (cualquier longitud)',
        alcance: 'global',
        mensaje: `${tieneGuion ? palabras : 'n/d'} palabras; perfil "${nombrePerfil}" sin límite duro.`,
      })
    );
    avanzarEvaluacion('palabras_totales: sin límite');
  }

  // exigirLimitesDuracion: si false (defecto), `palabras_por_frase` informa pero no bloquea.
  if (exigirLimitesDuracion) {
    evaluarPuertaNumerica({
      id_regla: 'palabras_por_frase',
      nombre: 'Palabras por frase',
      valor: palabrasPorFrase !== null ? Number(palabrasPorFrase.toFixed(2)) : null,
      min: 10.7,
      max: 15.9,
      objetivo: '10.7–15.9',
      mensajeFaltante: 'No existe guion.json para calcular palabras por frase.',
    });
  } else {
    reglas.push(
      crearRegla({
        id_regla: 'palabras_por_frase',
        nombre: 'Palabras por frase',
        es_puerta: false,
        estado: 'aprobado',
        valor_actual: palabrasPorFrase !== null ? Number(palabrasPorFrase.toFixed(2)) : null,
        objetivo: 'sin límite (cualquier longitud)',
        alcance: 'global',
        mensaje: `${palabrasPorFrase !== null ? Number(palabrasPorFrase.toFixed(2)) : 'n/d'} palabras/frase; no hay límite duro.`,
      })
    );
    avanzarEvaluacion('palabras_por_frase: sin límite');
  }

  evaluarPuertaNumerica({
    id_regla: 'pausa_maxima',
    nombre: 'Pausa máxima (s)',
    valor: pausaMax !== null ? Number(pausaMax.toFixed(3)) : null,
    max: 0.62,
    objetivo: '<= 0.62 s',
    unidad: 's',
    mensajeFaltante: 'No existe guion.json para medir pausas.',
  });

  evaluarPuertaNumerica({
    id_regla: 'pausa_media',
    nombre: 'Pausa media (s)',
    valor: pausaMedia !== null ? Number(pausaMedia.toFixed(3)) : null,
    min: 0.37,
    max: 0.47,
    objetivo: '0.37–0.47 s',
    unidad: 's',
    mensajeFaltante: 'No existe guion.json para medir pausa media.',
  });

  // Micro-segmentos vocales opcionales por beat (`segmentos`):
  //  - toda `actuacion` existe en libreria/audio/actuaciones.json;
  //  - concatenación normalizada de segmentos[].texto coincide con beat.texto (sin pérdida ni añadido);
  //  - `pausaPostSeg` en rango seguro [0..0.5] s. Beats sin segmentos no cambian; puertas globales intactas.
  const actuacionesVocales = cargarActuaciones(RAIZ);
  const erroresSegmentos = [];
  for (const b of beatsGuion) {
    for (const e of validarSegmentosBeat(b, actuacionesVocales)) erroresSegmentos.push(e);
  }
  reglas.push(
    crearRegla({
      id_regla: 'guion_segmentos',
      nombre: 'Micro-segmentos vocales',
      es_puerta: true,
      estado: erroresSegmentos.length > 0 ? 'fallo' : 'aprobado',
      valor_actual: erroresSegmentos.length,
      objetivo: '0 errores',
      alcance: 'global',
      mensaje:
        erroresSegmentos.length > 0
          ? erroresSegmentos.slice(0, 5).join(' | ')
          : 'Segmentos válidos (actuación existente, concatenación coincide, pausaPostSeg 0..0.5) o sin segmentos.',
    })
  );
  avanzarEvaluacion(`guion_segmentos: ${erroresSegmentos.length > 0 ? 'fallo' : 'aprobado'}`);

  evaluarPuertaNumerica({
    id_regla: 'duracion_gancho',
    nombre: 'Duración del gancho (beat 1)',
    valor: ganchoSeg > 0 ? Number(ganchoSeg.toFixed(2)) : null,
    min: 3.2,
    max: 6.9,
    objetivo: '3.2–6.9 s',
    alcance: primerBeatId,
    unidad: 's',
    mensajeFaltante: `Sin duración registrada para ${primerBeatId}.`,
  });

  const sfxDensMin = Number.isFinite(Number(sfxLim.densidadMin)) ? Number(sfxLim.densidadMin) : 36.8;
  const sfxDensMax = Number.isFinite(Number(sfxLim.densidadMax)) ? Number(sfxLim.densidadMax) : 66.4;
  const sfxBeatMin = Number.isFinite(Number(sfxLim.porBeatMin)) ? Number(sfxLim.porBeatMin) : 3.5;
  const sfxBeatMax = Number.isFinite(Number(sfxLim.porBeatMax)) ? Number(sfxLim.porBeatMax) : 6.5;
  const cortesMinPct = Number.isFinite(Number(sfxLim.cortesConSfxMinPct)) ? Number(sfxLim.cortesConSfxMinPct) : 50;

  if (sfxLim.exigirDensidad !== false) {
    evaluarPuertaNumerica({
      id_regla: 'densidad_sfx_minuto',
      nombre: 'Densidad de SFX por minuto',
      valor: sfxPorMin !== null ? Number(sfxPorMin.toFixed(1)) : null,
      min: sfxDensMin,
      max: sfxDensMax,
      objetivo: `${sfxDensMin}–${sfxDensMax} SFX/min`,
      unidad: 'SFX/min',
      mensajeFaltante: 'Requiere guion.json o audio_tiempos.json con SFX.',
    });
  } else {
    reglas.push(
      crearRegla({
        id_regla: 'densidad_sfx_minuto',
        nombre: 'Densidad de SFX por minuto',
        es_puerta: false,
        estado: 'aprobado',
        valor_actual: sfxPorMin !== null ? Number(sfxPorMin.toFixed(1)) : null,
        objetivo: `${sfxDensMin}–${sfxDensMax} SFX/min (referencia perfil ${nombrePerfil})`,
        alcance: 'global',
        mensaje: `Densidad ${sfxPorMin !== null ? Number(sfxPorMin.toFixed(1)) : 'n/d'} SFX/min (no bloqueante en perfil "${nombrePerfil}").`,
      })
    );
    avanzarEvaluacion('densidad_sfx_minuto: opcional');
  }

  if (sfxLim.exigirSfxPorBeat !== false) {
    evaluarPuertaNumerica({
      id_regla: 'sfx_por_beat',
      nombre: 'Promedio de SFX por beat',
      valor: sfxPorBeat !== null ? Number(sfxPorBeat.toFixed(2)) : null,
      min: sfxBeatMin,
      max: sfxBeatMax,
      objetivo: `${sfxBeatMin}–${sfxBeatMax} SFX/beat`,
      mensajeFaltante: 'Requiere guion.json con beats y SFX.',
    });
  } else {
    reglas.push(
      crearRegla({
        id_regla: 'sfx_por_beat',
        nombre: 'Promedio de SFX por beat',
        es_puerta: false,
        estado: 'aprobado',
        valor_actual: sfxPorBeat !== null ? Number(sfxPorBeat.toFixed(2)) : null,
        objetivo: `${sfxBeatMin}–${sfxBeatMax} SFX/beat (referencia perfil ${nombrePerfil})`,
        alcance: 'global',
        mensaje: `Promedio ${sfxPorBeat !== null ? Number(sfxPorBeat.toFixed(2)) : 'n/d'} SFX/beat (no bloqueante en perfil "${nombrePerfil}").`,
      })
    );
    avanzarEvaluacion('sfx_por_beat: opcional');
  }

  evaluarPuertaNumerica({
    id_regla: 'cortes_con_sfx',
    nombre: 'Cortes con SFX (%)',
    valor: cortesConSfxPct !== null ? Number(cortesConSfxPct.toFixed(1)) : null,
    min: cortesMinPct,
    objetivo: `>= ${cortesMinPct} %`,
    unidad: '%',
    mensajeFaltante: 'Requiere guion.json para evaluar cortes con SFX.',
  });

  // --- Auditoría semántica, de existencia, repetición y anti-relleno de SFX ---
  if (tieneGuion) {
    const audSfx = auditarSfxGuion({ guion, perfil: perfilQa, dirProyecto: carpetaProyecto });
    reglas.push(
      crearRegla({
        id_regla: 'sfx_existencia_catalogo',
        nombre: 'Existencia de SFX en librería',
        es_puerta: true,
        estado: audSfx.inexistentes.length > 0 ? 'fallo' : 'aprobado',
        valor_actual: audSfx.inexistentes.length,
        objetivo: '0 SFX inexistentes',
        alcance: 'global',
        mensaje:
          audSfx.inexistentes.length > 0
            ? `SFX inexistentes en libreria/audio/sfx/: ${audSfx.inexistentes.slice(0, 6).map((x) => `${x.beat}:${x.nombre}`).join(', ')}.`
            : 'Todos los SFX declarados existen en libreria/audio/sfx/.',
      })
    );

    const repEsPuerta = sfxLim.repeticionEsPuerta === true;
    reglas.push(
      crearRegla({
        id_regla: 'sfx_repeticion_excesiva',
        nombre: 'Repetición excesiva de un mismo SFX',
        es_puerta: repEsPuerta,
        estado: audSfx.repetidos.length > 0 ? 'alerta' : 'aprobado',
        valor_actual: audSfx.repetidos.length,
        objetivo: `<= ${audSfx.resumen.maxRepeticiones} usos y <= ${Math.round(audSfx.resumen.maxPorcentajeBeats * 100)}% de beats por SFX`,
        alcance: 'global',
        mensaje:
          audSfx.repetidos.length > 0
            ? `SFX repetidos en exceso: ${audSfx.repetidos.slice(0, 5).map((r) => `${r.nombre} (${r.veces}× / ${r.pctBeats}% beats)`).join(', ')}.`
            : 'Sin repetición excesiva de SFX.',
      })
    );

    if (Array.isArray(sfxLim.prohibirCategorias) && sfxLim.prohibirCategorias.length > 0) {
      reglas.push(
        crearRegla({
          id_regla: 'sfx_pertinencia_semantica',
          nombre: 'Pertinencia semántica de SFX para el perfil',
          es_puerta: true,
          estado: audSfx.incompatibles.length > 0 ? 'alerta' : 'aprobado',
          valor_actual: audSfx.incompatibles.length,
          objetivo: `0 SFX de categorías prohibidas (${sfxLim.prohibirCategorias.join(', ')})`,
          alcance: 'global',
          mensaje:
            audSfx.incompatibles.length > 0
              ? `Perfil "${nombrePerfil}" usa ${audSfx.incompatibles.length} SFX incoherente(s): ${audSfx.incompatibles.slice(0, 6).map((i) => `${i.beat}:${i.nombre} [${i.categoria}]`).join(', ')}.`
              : `Todos los SFX son coherentes con el perfil "${nombrePerfil}".`,
        })
      );
    }

    const escEsPuerta = sfxLim.escaleraEsPuerta === true;
    reglas.push(
      crearRegla({
        id_regla: 'sfx_anti_relleno_escalera',
        nombre: 'Anti-relleno de SFX en escalera (enProgreso uniforme)',
        es_puerta: escEsPuerta,
        estado: audSfx.escalera.detectado ? 'alerta' : 'aprobado',
        valor_actual: `${audSfx.escalera.beatsEscalera.length}/${audSfx.resumen.totalBeats} beats (${audSfx.escalera.pctBeatsEscalera}%)`,
        objetivo: `< ${audSfx.escalera.umbralBeats} beats con enProgreso en escalera`,
        alcance: 'global',
        mensaje: audSfx.escalera.detectado
          ? `Relleno artificial de SFX detectado: ${audSfx.escalera.beatsEscalera.length}/${audSfx.resumen.totalBeats} beats usan enProgreso casi uniforme sin anclaje temporal/narrativo.`
          : 'Sin patrón artificial de SFX en escalera.',
      })
    );
  }

  if (!soloGuionAudio) {
    evaluarPuertaNumerica({
      id_regla: 'brillo_visual',
      nombre: 'Brillo visual (0–1)',
      valor: visual ? visual.brillo : null,
      objetivo: '< 0.20 o > 0.55',
      condicionPersonalizada: (v) => v < 0.2 || v > 0.55,
      mensajeFaltante: `No se pudo analizar ${rutaRelativa(rutaPreview)} (genera preview primero).`,
    });

    evaluarPuertaNumerica({
      id_regla: 'contraste_visual',
      nombre: 'Contraste visual (0–1)',
      valor: visual ? visual.contraste : null,
      max: 0.25,
      objetivo: '<= 0.25',
      mensajeFaltante: `No se pudo analizar ${rutaRelativa(rutaPreview)} (genera preview primero).`,
    });

    evaluarPuertaNumerica({
      id_regla: 'saturacion_visual',
      nombre: 'Saturación visual (0–1)',
      valor: visual ? visual.saturacion : null,
      min: 0.17,
      max: 0.42,
      objetivo: '0.17–0.42',
      mensajeFaltante: `No se pudo analizar ${rutaRelativa(rutaPreview)} (genera preview primero).`,
    });

    // Riqueza: variedad de composición entre beats (no permitir el mismo objeto repetido en todos los beats).
    const informeRiqueza = leerJsonOpcional(path.join(rutas.carpetaSalida, 'ver_beats_congelamiento.json'));
    const riqueza = informeRiqueza?.riqueza;
    const paresSimilares = Array.isArray(riqueza?.paresSimilares) ? riqueza.paresSimilares : [];
    const beatsRepetitivos = Array.isArray(riqueza?.beatsRepetitivos) ? riqueza.beatsRepetitivos : [];
    const umbralSimilitudMax = Number(limitesQa?.riquezaVisual?.similitudMaxEntreBeats ?? 0.78);
    const variedadBaja = riqueza?.variedadBaja === true;
    const sinMedicionRiqueza = !informeRiqueza || !riqueza;
    const okComposicion = !sinMedicionRiqueza && paresSimilares.length === 0 && !variedadBaja;
    reglas.push(
      crearRegla({
        id_regla: 'variedad_composicion',
        nombre: 'Variedad de composición entre beats',
        es_puerta: true,
        estado: sinMedicionRiqueza ? 'alerta' : okComposicion ? 'aprobado' : 'fallo',
        valor_actual: sinMedicionRiqueza
          ? 'Sin medición'
          : paresSimilares.length === 0
            ? (variedadBaja ? `Variedad baja (${riqueza.variedadEntreBeats})` : 'Sin repeticiones')
            : `${paresSimilares.length} par(es) similares`,
        objetivo: `Cero pares de beats con similitud >= ${umbralSimilitudMax} y variedad >= ${riqueza?.umbrales?.variedadEntreBeatsMin ?? 0.08}`,
        alcance: 'global',
        mensaje: sinMedicionRiqueza
          ? 'Falta ver_beats_congelamiento.json (corre `npm run ver:beats`).'
          : okComposicion
            ? 'Cada beat usa una composición visual distinta.'
            : `Monotonía visual detectada (${paresSimilares.length} par(es) similares; variedad=${riqueza.variedadEntreBeats}). Beats repetitivos: ${beatsRepetitivos.join(', ')}. Pares más similares: ${paresSimilares.slice(0, 5).map((p) => `${p.beatA}↔${p.beatB} (${p.similitud})`).join(', ')}. Cada beat debe representar dinámicamente lo que dice la narración sin repetir el mismo prop principal.`,
      })
    );
    avanzarEvaluacion('variedad_composicion');
  }

  if (reglasStupyDoo.conectoresGiro !== false) {
    evaluarPuertaNumerica({
      id_regla: 'conectores_giro',
      nombre: 'Conectores de giro (%)',
      valor: conectoresPct !== null ? Number(conectoresPct.toFixed(2)) : null,
      min: 1.2,
      objetivo: '>= 1.2 %',
      unidad: '%',
      mensajeFaltante: 'No existe guion.json para contar conectores ("pero"/"entonces").',
    });
  } else {
    reglas.push(
      crearRegla({
        id_regla: 'conectores_giro',
        nombre: 'Conectores de giro (%)',
        es_puerta: false,
        estado: 'aprobado',
        valor_actual: conectoresPct !== null ? Number(conectoresPct.toFixed(2)) : null,
        objetivo: `opcional en perfil ${nombrePerfil}`,
        alcance: 'global',
        mensaje: `Conectores "pero/entonces": ${conectoresPct !== null ? Number(conectoresPct.toFixed(2)) : 'n/d'}% (regla literal Stupy Doo desactivada en perfil "${nombrePerfil}").`,
      })
    );
    avanzarEvaluacion('conectores_giro: opcional');
  }

  if (reglasStupyDoo.cierreRitual === false) {
    reglas.push(
      crearRegla({
        id_regla: 'cierre_ritual',
        nombre: 'Cierre ritual',
        es_puerta: false,
        estado: 'aprobado',
        valor_actual: cierreRitual === null ? null : cierreRitual ? 'Sí' : 'No',
        objetivo: `opcional en perfil ${nombrePerfil}`,
        alcance: ultimoBeatId,
        mensaje: `Cierre ritual literal ("felicidades"/"ya puedes") desactivado en perfil "${nombrePerfil}".`,
      })
    );
  } else if (cierreRitual === null) {
    reglas.push(
      crearRegla({
        id_regla: 'cierre_ritual',
        nombre: 'Cierre ritual',
        es_puerta: true,
        estado: 'alerta',
        valor_actual: null,
        objetivo: 'Contener "felicidades" o "ya puedes"',
        alcance: ultimoBeatId,
        mensaje: 'No existe guion.json para verificar el cierre ritual.',
      })
    );
  } else {
    reglas.push(
      crearRegla({
        id_regla: 'cierre_ritual',
        nombre: 'Cierre ritual',
        es_puerta: true,
        estado: cierreRitual ? 'aprobado' : 'fallo',
        valor_actual: cierreRitual ? 'Sí' : 'No',
        objetivo: 'Contener "felicidades" o "ya puedes"',
        alcance: ultimoBeatId,
        mensaje: cierreRitual
          ? `El beat final (${ultimoBeatId}) incluye el cierre ritual.`
          : `El beat final (${ultimoBeatId}) no contiene "felicidades" ni "ya puedes".`,
      })
    );
  }
  avanzarEvaluacion('cierre_ritual');

  // --- Auditoría extendida de la Fórmula Stupy Doo (palancas estadísticas, curva SFX y modo visual) ---
  // 1) Modo visual (Modo A pastel/toon_verde ganador vs zona muerta 0.40–0.50)
  const modoVisual = visual?.modo_visual || null;
  if (!soloGuionAudio) {
    if (!modoVisual) {
      reglas.push(
        crearRegla({
          id_regla: 'formula_modo_visual',
          nombre: 'Fórmula: Modo visual (pastel/verde vs oscuro)',
          es_puerta: false,
          estado: 'alerta',
          valor_actual: null,
          objetivo: 'toon_verde o pastel_claro (evitar zona_muerta 0.40–0.50)',
          alcance: 'global',
          mensaje: `Sin datos visuales de ${rutaRelativa(rutaPreview)} para clasificar modo visual.`,
        })
      );
    } else if (modoVisual === 'zona_muerta') {
      reglas.push(
        crearRegla({
          id_regla: 'formula_modo_visual',
          nombre: 'Fórmula: Modo visual (pastel/verde vs oscuro)',
          es_puerta: false,
          estado: 'fallo',
          valor_actual: modoVisual,
          objetivo: 'toon_verde o pastel_claro (nunca 0.40–0.50)',
          alcance: 'global',
          mensaje: `Brillo ${visual.brillo} cae en la zona muerta (0.40–0.50, 0% tasa TOP). Sube a pastel (> 0.55) o baja a diagrama (< 0.20).`,
        })
      );
    } else if (modoVisual === 'toon_verde' || modoVisual === 'pastel_claro') {
      reglas.push(
        crearRegla({
          id_regla: 'formula_modo_visual',
          nombre: 'Fórmula: Modo visual (pastel/verde vs oscuro)',
          es_puerta: false,
          estado: 'aprobado',
          valor_actual: modoVisual,
          objetivo: 'toon_verde o pastel_claro',
          alcance: 'global',
          mensaje: `Modo visual ganador (${modoVisual}; brillo ${visual.brillo}, verde ${(visual.pct_verde * 100).toFixed(1)}%).`,
        })
      );
    } else {
      reglas.push(
        crearRegla({
          id_regla: 'formula_modo_visual',
          nombre: 'Fórmula: Modo visual (pastel/verde vs oscuro)',
          es_puerta: false,
          estado: 'alerta',
          valor_actual: modoVisual,
          objetivo: 'toon_verde o pastel_claro (72% tasa TOP vs 14% oscuro)',
          alcance: 'global',
          mensaje: `Modo ${modoVisual} (brillo ${visual.brillo}). Funciona como diagrama, pero pastel/toon_verde tiene ~5× más probabilidad de TOP.`,
        })
      );
    }
    avanzarEvaluacion('formula_modo_visual');
  }

  // 2) Curva crescendo de SFX (Ley 3: sube hasta 70–90% y Ley 4: aterriza en 90–100%)
  const calcularCurvaSfx = () => {
    if (duracionSeg <= 0) return null;
    const eventos = [];
    if (tiempos?.fuente === 'audio_tiempos.json' && Array.isArray(tiempos.sfx) && tiempos.sfx.length > 0) {
      for (const s of tiempos.sfx) {
        const t = Number(s.enSeg ?? s.tiempoSeg ?? s.inicioSeg);
        if (Number.isFinite(t)) eventos.push(t / duracionSeg);
      }
    } else if (beatsGuion.length > 0) {
      const n = beatsGuion.length;
      beatsGuion.forEach((b, idx) => {
        const inicioRel = idx / n;
        const anchoRel = 1 / n;
        for (const s of b.sfx || []) {
          const frac = Number.isFinite(Number(s.enProgreso)) ? Math.max(0, Math.min(1, Number(s.enProgreso))) : 0.25;
          eventos.push(inicioRel + frac * anchoRel);
        }
      });
    }
    if (eventos.length === 0) return null;
    // Normalizar por ancho del tramo (en SFX por cada 10% de duración)
    const inicio = eventos.filter((p) => p < 0.2).length / 2;
    const climax = eventos.filter((p) => p >= 0.6 && p < 0.9).length / 3;
    const cierre = eventos.filter((p) => p >= 0.9).length / 1;
    const ratioCrescendo = inicio > 0 ? Number((climax / inicio).toFixed(2)) : climax > 0 ? 9.99 : 0;
    const aterriza = cierre <= climax * 0.85;
    return {
      sfx_por_decil_inicio: Number(inicio.toFixed(2)),
      sfx_por_decil_climax: Number(climax.toFixed(2)),
      sfx_por_decil_cierre: Number(cierre.toFixed(2)),
      ratio_crescendo: ratioCrescendo,
      aterrizaje_suave: aterriza,
    };
  };

  const curvaSfx = calcularCurvaSfx();
  if (!curvaSfx) {
    reglas.push(
      crearRegla({
        id_regla: 'formula_curva_sfx_crescendo',
        nombre: 'Fórmula: Curva crescendo de SFX',
        es_puerta: false,
        estado: 'alerta',
        valor_actual: null,
        objetivo: 'clímax (60–90%) > inicio (0–20%) y aterrizaje en 90–100%',
        alcance: 'global',
        mensaje: 'Sin eventos SFX con tiempo para evaluar la curva crescendo.',
      })
    );
  } else {
    const okCrescendo = curvaSfx.ratio_crescendo >= 1.2 && curvaSfx.aterrizaje_suave;
    reglas.push(
      crearRegla({
        id_regla: 'formula_curva_sfx_crescendo',
        nombre: 'Fórmula: Curva crescendo de SFX',
        es_puerta: false,
        estado: okCrescendo ? 'aprobado' : 'alerta',
        valor_actual: curvaSfx.ratio_crescendo,
        objetivo: 'ratio >= 1.2× y cierre <= 85% del clímax',
        alcance: 'global',
        mensaje: okCrescendo
          ? `Curva SFX correcta (inicio ${curvaSfx.sfx_por_decil_inicio}/decil -> clímax ${curvaSfx.sfx_por_decil_climax}/decil -> cierre ${curvaSfx.sfx_por_decil_cierre}/decil).`
          : `Curva SFX plana o sin aterrizaje (inicio ${curvaSfx.sfx_por_decil_inicio} -> clímax ${curvaSfx.sfx_por_decil_climax} -> cierre ${curvaSfx.sfx_por_decil_cierre}/decil).`,
      })
    );
  }
  avanzarEvaluacion('formula_curva_sfx_crescendo');

  // 3) Estructura del gancho constructivo en beat 1
  const textoGancho = (beatsGuion[0]?.texto || '').trim().toLowerCase();
  const patronGanchoConstructivo =
    /^(si\b|cuando\b|tu\b|tus\b|cada vez\b|alguna vez\b|nunca\b|sab[ií]as\b|¿?por qu[eé]\b|aunque\b)|\b(pero|aunque|sin embargo)\b/;
  const ganchoConstructivo = tieneGuion && textoGancho ? patronGanchoConstructivo.test(textoGancho) : null;
  reglas.push(
    crearRegla({
      id_regla: 'formula_estructura_gancho',
      nombre: 'Fórmula: Gancho constructivo (beat 1)',
      es_puerta: false,
      estado: ganchoConstructivo === null ? 'alerta' : ganchoConstructivo ? 'aprobado' : 'alerta',
      valor_actual: ganchoConstructivo === null ? null : ganchoConstructivo ? 'Sí' : 'No',
      objetivo: 'Apertura condicional/cotidiana o giro ("Si...", "Tu...", "...pero...")',
      alcance: primerBeatId,
      mensaje:
        ganchoConstructivo === null
          ? 'No existe texto en beat 1 para evaluar el gancho.'
          : ganchoConstructivo
            ? `El gancho de ${primerBeatId} usa estructura constructiva/cotidiana.`
            : `El gancho de ${primerBeatId} no sigue el patrón constructivo recomendado ("Si… ya tienes… pero…").`,
    })
  );
  avanzarEvaluacion('formula_estructura_gancho');

  // 4) Cantidad de frases (mediana TOP: 38.5; ventana cómoda: 28–50)
  reglas.push(
    crearRegla({
      id_regla: 'formula_cantidad_frases',
      nombre: 'Fórmula: Cantidad de frases',
      es_puerta: false,
      estado: !tieneGuion ? 'alerta' : frases >= 28 && frases <= 50 ? 'aprobado' : 'alerta',
      valor_actual: tieneGuion ? frases : null,
      objetivo: '28–50 frases (mediana TOP: 38.5)',
      alcance: 'global',
      mensaje: !tieneGuion
        ? 'No existe guion.json para contar frases.'
        : frases >= 28 && frases <= 50
          ? `Total de frases (${frases}) dentro de la ventana del TOP_40.`
          : `Total de frases (${frases}) fuera de la ventana sugerida (28–50; mediana TOP 38.5).`,
    })
  );
  avanzarEvaluacion('formula_cantidad_frases');

  // Puntaje ponderado de las 5 palancas reales de FORMULA_STUPY_DOO.md
  const palancasFormula = {
    contraste_bajo: visual ? visual.contraste <= 0.25 : null,
    wpm_alto: wpm !== null ? wpm >= 185 && wpm <= 208 : null,
    pausa_max_corta: pausaMax !== null ? pausaMax <= 0.62 : null,
    gancho_largo_constructivo: ganchoSeg > 0 ? ganchoSeg >= 3.2 && ganchoSeg <= 6.9 && Boolean(ganchoConstructivo) : null,
    modo_visual_ganador: modoVisual ? modoVisual === 'toon_verde' || modoVisual === 'pastel_claro' : null,
  };
  const pesosPalancas = [
    ['contraste_bajo', 25, 'Bajar contraste visual a <= 0.25 (palanca #1, δ = -0.63).'],
    ['wpm_alto', 20, 'Subir velocidad de locución a 185–208 WPM (palanca #2, δ = +0.50).'],
    ['pausa_max_corta', 20, 'Reducir toda pausa de beat a <= 0.62 s (palanca #3, δ = -0.48).'],
    ['gancho_largo_constructivo', 15, 'Usar gancho constructivo de 3.2–6.9 s en beat 1 (palanca #4, δ = +0.42).'],
    ['modo_visual_ganador', 20, 'Preferir paleta pastel/toon_verde (brillo > 0.50; 72% tasa TOP vs 14% oscuro).'],
  ];
  let puntosObtenidos = 0;
  let puntosPosibles = 0;
  const recomendacionesFormula = [];
  for (const [clave, peso, consejo] of pesosPalancas) {
    const ok = palancasFormula[clave];
    if (ok !== null) {
      puntosPosibles += peso;
      if (ok) puntosObtenidos += peso;
      else recomendacionesFormula.push(consejo);
    }
  }
  if (curvaSfx && !(curvaSfx.ratio_crescendo >= 1.2 && curvaSfx.aterrizaje_suave)) {
    recomendacionesFormula.push('Concentrar más SFX hacia el tramo 60–90% y reducirlos en el cierre 90–100%.');
  }
  const puntajeFormula100 = puntosPosibles > 0 ? Math.round((puntosObtenidos / puntosPosibles) * 100) : null;

  // --- Reglas granulares por beat (consumidas por contexto_beat.mjs y panel por beat en la UI) ---
  for (const idBeat of idsBeats) {
    const beatGuion = mapaGuionPorId.get(idBeat);
    const beatTiempo = mapaTiemposPorId.get(idBeat);
    const entradaManifiesto = (manifiestoProyecto?.beats || []).find((b) => String(b.id) === idBeat);
    const archivoBeatRel = entradaManifiesto?.archivo || `beats/${idBeat}.js`;
    const rutaArchivoBeat = rutas.rutaCodigoBeat(idBeat, entradaManifiesto?.archivo || null);

    if (!soloGuionAudio && !fs.existsSync(rutaArchivoBeat)) {
      reglas.push(
        crearRegla({
          id_regla: 'beat_archivo_js',
          nombre: 'Archivo JS del beat',
          es_puerta: false,
          estado: 'fallo',
          valor_actual: false,
          objetivo: `Existe ${archivoBeatRel}`,
          alcance: idBeat,
          mensaje: `No se encontró el archivo del beat: proyectos/${proyecto}/${archivoBeatRel}.`,
        })
      );
    }

    if (beatGuion) {
      const pausaBeat = Number(((Number(beatGuion.pausaPreSeg) || 0) + (Number(beatGuion.pausaPostSeg) || 0)).toFixed(3));
      if (pausaBeat > 0.62) {
        reglas.push(
          crearRegla({
            id_regla: 'beat_pausa_excesiva',
            nombre: 'Pausa total del beat',
            es_puerta: false,
            estado: 'fallo',
            valor_actual: pausaBeat,
            objetivo: '<= 0.62 s',
            alcance: idBeat,
            mensaje: `Pausa acumulada de ${pausaBeat} s en ${idBeat} supera el techo de 0.62 s.`,
          })
        );
      } else if (pausaBeat > 0.5) {
        reglas.push(
          crearRegla({
            id_regla: 'beat_pausa_excesiva',
            nombre: 'Pausa total del beat',
            es_puerta: false,
            estado: 'alerta',
            valor_actual: pausaBeat,
            objetivo: '<= 0.50 s (ideal)',
            alcance: idBeat,
            mensaje: `Pausa acumulada de ${pausaBeat} s en ${idBeat} está cerca del techo de 0.62 s.`,
          })
        );
      }

      const cantidadSfx = Array.isArray(beatGuion.sfx) ? beatGuion.sfx.length : 0;
      if (cantidadSfx < 2 || cantidadSfx > 8) {
        reglas.push(
          crearRegla({
            id_regla: 'beat_densidad_sfx',
            nombre: 'Cantidad de SFX en beat',
            es_puerta: false,
            estado: 'alerta',
            valor_actual: cantidadSfx,
            objetivo: '2–8 SFX por beat',
            alcance: idBeat,
            mensaje: `${idBeat} tiene ${cantidadSfx} SFX (rango sugerido: 2–8).`,
          })
        );
      }

      const tieneSfxInicio = (beatGuion.sfx || []).some((s) => {
        if (s.enSeg !== undefined && s.enSeg !== null) return Number(s.enSeg) <= 0.25;
        if (s.enProgreso !== undefined && s.enProgreso !== null) return Number(s.enProgreso) <= 0.05;
        return true;
      });
      if (!tieneSfxInicio) {
        reglas.push(
          crearRegla({
            id_regla: 'beat_sfx_inicio',
            nombre: 'SFX al corte del beat',
            es_puerta: false,
            estado: 'alerta',
            valor_actual: false,
            objetivo: 'SFX en <= 0.25 s del inicio',
            alcance: idBeat,
            mensaje: `${idBeat} no tiene un SFX de entrada en los primeros 0.25 s.`,
          })
        );
      }
    }

    if (beatTiempo && Number.isFinite(beatTiempo.duracionSeg)) {
      const dur = Number(beatTiempo.duracionSeg.toFixed(3));
      if (dur < 2.0 || dur > 9.5) {
        reglas.push(
          crearRegla({
            id_regla: 'beat_duracion_extrema',
            nombre: 'Duración del beat',
            es_puerta: false,
            estado: 'alerta',
            valor_actual: dur,
            objetivo: '2.0–9.5 s',
            alcance: idBeat,
            mensaje: `Duración de ${idBeat} (${dur} s) fuera del rango cómodo de ritmo (2.0–9.5 s).`,
          })
        );
      }
    }

    avanzarEvaluacion(`Revisado ${idBeat}`);
  }

  // Riqueza visual medida sobre el render real (la escribe `npm run ver:beats`).
  // Solo se evalúa si existe medición: no inventa datos ni bloquea la Compuerta 1.
  if (!soloGuionAudio) {
    const informeRiqueza = leerJsonOpcional(path.join(rutas.carpetaSalida, 'ver_beats_congelamiento.json'));
    const riqueza = informeRiqueza?.riqueza;
    if (riqueza && Number.isFinite(Number(riqueza.puntaje))) {
      const puntaje = Number(riqueza.puntaje);
      const estado = puntaje >= 80 ? 'aprobado' : puntaje >= 50 ? 'alerta' : 'fallo';
      const basicos = Array.isArray(riqueza.beatsBasicos) ? riqueza.beatsBasicos : [];
      reglas.push(
        crearRegla({
          id_regla: 'riqueza_visual',
          nombre: 'Riqueza visual del render (0–100)',
          es_puerta: true,
          estado,
          valor_actual: puntaje,
          objetivo: '>= 80 (movimiento, color, bordes y variedad entre beats)',
          alcance: 'global',
          mensaje:
            `Riqueza visual ${puntaje}/100` +
            (basicos.length ? `; beats planos: ${basicos.slice(0, 6).join(', ')}` : '') +
            (riqueza.variedadBaja ? `; variedad entre beats baja (${riqueza.variedadEntreBeats})` : '') +
            '. Genera con `npm run ver:beats` para actualizar la medición.',
        })
      );
      avanzarEvaluacion('riqueza_visual');
    }

    const dom = informeRiqueza?.auditoriaDom;
    if (dom && (Number(dom.evaluados) || 0) > 0) {
      const desbordesTit = Array.isArray(dom.desbordesTitular) ? dom.desbordesTitular : [];
      reglas.push(
        crearRegla({
          id_regla: 'titular_margenes_dom',
          nombre: 'Titular: ancho y márgenes DOM (720×1280)',
          es_puerta: true,
          estado: desbordesTit.length > 0 ? 'fallo' : 'aprobado',
          valor_actual: desbordesTit.length,
          objetivo: '0 titulares con width > 620 px, left < 40 px o right > 680 px',
          alcance: 'global',
          mensaje:
            desbordesTit.length > 0
              ? `${desbordesTit.length} beat(s) con titular fuera de márgenes DOM: ${desbordesTit.slice(0, 5).map((d) => `${d.id}(w=${d.width},l=${d.left},r=${d.right})`).join(', ')}.`
              : `Todos los titulares evaluados (${dom.evaluados}) respetan width <= 620 px y márgenes [40..680] px.`,
        })
      );

      const fallosVelos = Array.isArray(dom.fallosVelos) ? dom.fallosVelos : [];
      reglas.push(
        crearRegla({
          id_regla: 'velos_zorder_dom',
          nombre: 'Velos protectores: z-order DOM',
          es_puerta: true,
          estado: fallosVelos.length > 0 ? 'fallo' : 'aprobado',
          valor_actual: fallosVelos.length,
          objetivo: 'Velos encima de escena/mundo y debajo del titular (nunca en capas.medio)',
          alcance: 'global',
          mensaje:
            fallosVelos.length > 0
              ? `${fallosVelos.length} beat(s) con velos en z-order inválido: ${fallosVelos.slice(0, 5).map((v) => `${v.id}: ${(v.errores || []).map((e) => e.tipo).join('+')}`).join(', ')}.`
              : `Z-order de velos protectores verificado correctamente en ${dom.evaluados} beat(s).`,
        })
      );

      const fallosBomba = Array.isArray(dom.fallosBomba) ? dom.fallosBomba : [];
      reglas.push(
        crearRegla({
          id_regla: 'bomba_visibilidad_solape',
          nombre: 'Sellos bomba: visibilidad y no solapamiento',
          es_puerta: true,
          estado: fallosBomba.length > 0 ? 'fallo' : 'aprobado',
          valor_actual: fallosBomba.length,
          objetivo: 'Opacidad >= 0.70 en tBomba+0.35s y bomba.top >= titular.bottom - 4',
          alcance: 'global',
          mensaje:
            fallosBomba.length > 0
              ? `${fallosBomba.length} beat(s) con sello bomba invisible o solapado: ${fallosBomba.slice(0, 5).map((b) => `${b.id}: ${(b.errores || []).map((e) => e.tipo).join('+')}`).join(', ')}.`
              : `Sellos bomba visibles (>= 0.70) y sin solapamiento con el titular.`,
        })
      );
    }

    if (informeRiqueza) {
      const declaraBucle = informeRiqueza.declaraBucle === true;
      const loopDiff = informeRiqueza.loop_diff_hero;
      const tieneLoopDiff = loopDiff !== null && loopDiff !== undefined && Number.isFinite(Number(loopDiff));
      if (declaraBucle && tieneLoopDiff) {
        const val = Number(Number(loopDiff).toFixed(5));
        const estadoLoop = val >= 0.05 ? 'fallo' : val >= 0.02 ? 'alerta' : 'aprobado';
        reglas.push(
          crearRegla({
            id_regla: 'loop_paridad_hero',
            nombre: 'Paridad de bucle visual (banda héroe y:250..870)',
            es_puerta: true,
            estado: estadoLoop,
            valor_actual: val,
            objetivo: '< 0.02 (aviso >= 0.02, fallo >= 0.05)',
            alcance: 'global',
            mensaje:
              estadoLoop === 'aprobado'
                ? `Bucle continuo verificado (loop_diff_hero=${val} < 0.02 entre frame 0 y último frame).`
                : `Diferencia de bucle ${val} en banda héroe (y:250..870) entre frame 0 y último frame.`,
          })
        );
      } else {
        reglas.push(
          crearRegla({
            id_regla: 'loop_paridad_hero',
            nombre: 'Paridad de bucle visual (banda héroe y:250..870)',
            es_puerta: false,
            estado: 'aprobado',
            valor_actual: null,
            objetivo: '< 0.02 si declara bucle',
            alcance: 'global',
            mensaje: declaraBucle
              ? 'Bucle declarado pendiente de captura completa (primer y último beat).'
              : 'El proyecto no declara bucle visual (regla omitida sin fallo).',
          })
        );
      }
    }
  }

  // Puertas objetivas de audio y subtítulos karaoke (`scripts/auditar_audio.mjs`)
  let informeAudioObjetivo = null;
  try {
    informeAudioObjetivo = await auditarAudio({ proyecto: idProyecto, silencioso: true });
    // En `--solo-guion-audio` (Compuerta 1) NO exigir niveles maestros de mezcla final:
    // `audio_lufs_pico` y `audio_ducking_voz_musica` requieren `mezcla_pro.wav`
    // (`npm run mezcla:pro` + `npm run auditar:audio`), que corren DESPUÉS de Compuerta 1.
    // Exigirlos aquí crearía una dependencia circular (C1 → mezcla:pro → C1).
    const PUERTAS_AUDIO_FINAL = new Set(['audio_lufs_pico', 'audio_ducking_voz_musica']);
    const puertasAudio = (informeAudioObjetivo.puertas || []).filter(
      (p) => !(soloGuionAudio && PUERTAS_AUDIO_FINAL.has(p.id))
    );
    for (const p of puertasAudio) {
      reglas.push(
        crearRegla({
          id_regla: p.id,
          nombre: `Audio objetivo: ${p.id}`,
          es_puerta: true,
          estado: p.ok ? 'aprobado' : 'fallo',
          valor_actual: p.valor,
          objetivo: p.objetivo,
          alcance: 'global',
          mensaje: p.mensaje,
        })
      );
    }
  } catch (errAudio) {
    salida.warn(`[qa] No se pudo ejecutar auditoría objetiva de audio: ${errAudio.message}`);
  }

  // QA geométrico 3D / Híbrido (alertas no destructivas desde ver_beats_revisor3d.json + motor/revisor.js)
  const modoProyectoRaw = String(manifiestoProyecto?.modo || guion?.estilo || '').toLowerCase();
  const esModo3dOHibrido = modoProyectoRaw === '3d' || modoProyectoRaw === 'hibrido' || modoProyectoRaw === 'híbrido';
  let informeRevisor3d = null;
  if (!soloGuionAudio && esModo3dOHibrido) {
    informeRevisor3d = leerJsonOpcional(path.join(rutas.carpetaSalida, 'ver_beats_revisor3d.json'));
    if (informeRevisor3d) {
      const fueraORecortados = Array.isArray(informeRevisor3d.sujetosFueraORecortados)
        ? informeRevisor3d.sujetosFueraORecortados
        : [];
      const framesVacios = Array.isArray(informeRevisor3d.framesVacios)
        ? informeRevisor3d.framesVacios
        : [];
      const sinVariacion = Array.isArray(informeRevisor3d.paresSinVariacion)
        ? informeRevisor3d.paresSinVariacion
        : [];

      if ((Number(informeRevisor3d.etiquetadosDetectados) || 0) === 0) {
        reglas.push(
          crearRegla({
            id_regla: 'revisor_3d_sin_etiquetas',
            nombre: 'Revisor 3D: mallas sin etiquetar()',
            es_puerta: false,
            estado: 'alerta',
            valor_actual: 0,
            objetivo: '>= 1 sujeto 3D registrado con etiquetar(malla, { nombre, prioridad })',
            alcance: 'global',
            mensaje:
              'El chequeo de encuadre 3D (revisor_3d_encuadre) está inactivo porque ninguna malla usa etiquetar() de @motor/revisor.js.',
          })
        );
      }

      reglas.push(
        crearRegla({
          id_regla: 'revisor_3d_encuadre',
          nombre: 'Revisor 3D: encuadre de sujetos etiquetados',
          es_puerta: false,
          estado: fueraORecortados.length > 0 ? 'alerta' : 'aprobado',
          valor_actual: fueraORecortados.length,
          objetivo: '0 sujetos etiquetados recortados o fuera de cuadro',
          alcance: 'global',
          mensaje:
            fueraORecortados.length > 0
              ? `${fueraORecortados.length} incidencia(s) de encuadre 3D: ${fueraORecortados.slice(0, 5).map((x) => `${x.beat}@${x.p}:${x.tipo}(${x.sujeto || x.objeto || 'escena'})`).join(', ')}.`
              : informeRevisor3d.etiquetadosDetectados > 0
                ? `Encuadre 3D correcto (${informeRevisor3d.etiquetadosDetectados} sujeto(s) etiquetado(s) revisados).`
                : 'Sin objetos etiquetados con etiquetar() en escena (revisión de encuadre omitida sin fallo).',
        })
      );

      reglas.push(
        crearRegla({
          id_regla: 'revisor_3d_frames_vacios',
          nombre: 'Revisor 3D: frames vacíos o casi negros',
          es_puerta: false,
          estado: framesVacios.length > 0 ? 'alerta' : 'aprobado',
          valor_actual: framesVacios.length,
          objetivo: '0 frames completamente vacíos',
          alcance: 'global',
          mensaje:
            framesVacios.length > 0
              ? `${framesVacios.length} frame(s) vacíos o casi negros detectados: ${framesVacios.slice(0, 5).map((x) => `${x.beat}@${x.p}`).join(', ')}.`
              : 'Sin frames vacíos ni escenas completamente negras.',
        })
      );

      reglas.push(
        crearRegla({
          id_regla: 'revisor_3d_variacion',
          nombre: 'Revisor 3D: variación visual entre beats',
          es_puerta: false,
          estado: sinVariacion.length > 0 ? 'alerta' : 'aprobado',
          valor_actual: sinVariacion.length,
          objetivo: '0 pares de beats casi idénticos',
          alcance: 'global',
          mensaje:
            sinVariacion.length > 0
              ? `${sinVariacion.length} par(es) de beats sin variación suficiente: ${sinVariacion.slice(0, 5).map((p) => `${p.beatA}↔${p.beatB}(${p.similitud})`).join(', ')}.`
              : 'Variación visual adecuada entre beats 3D/híbrido.',
        })
      );
    }
  }

  // Motor calificador: reglas de estilo/viralidad/duración NO son puertas; son calificaciones,
  // salvo las puertas exigidas explícitamente por el perfil activo (`puertasForzadasPorPerfil`).
  for (const r of reglas) {
    if (!r || !esCalificacion(r.id_regla) || puertasForzadasPorPerfil.has(r.id_regla)) continue;
    const origEstado = r.estado;
    const calificacion = origEstado === 'fallo' ? 0 : origEstado === 'alerta' ? 55 : Number.isFinite(Number(r.calificacion)) ? clamp01x100(Number(r.calificacion)) : 100;
    r.estado_original = origEstado;
    r.estado = 'calificada';
    r.es_puerta = false;
    r.calificacion = calificacion;
  }

  function clamp01x100(n) { return Math.min(100, Math.max(0, n)); }

  const puertas = reglas.filter((r) => r.es_puerta);
  const puertasAprobadas = puertas.filter((r) => r.estado === 'aprobado').length;
  const puertasTotales = puertas.length;
  const reglasAprobadas = reglas.filter((r) => r.estado === 'aprobado').length;
  // reglas_alerta / reglas_fallo cuentan SOLO puertas duras; las calificaciones no bloquean.
  const reglasAlerta = puertas.filter((r) => r.estado === 'alerta').length;
  const reglasFallo = puertas.filter((r) => r.estado === 'fallo').length;

  const estadoGeneral =
    reglasFallo > 0 ? 'fallo' : reglasAlerta > 0 ? 'alerta' : 'aprobado';

  const informeVerBeats = !soloGuionAudio
    ? leerJsonOpcional(path.join(rutas.carpetaSalida, 'ver_beats_congelamiento.json'))
    : null;

  const resultado = {
    version: 'qa/1',
    modo: soloGuionAudio ? 'solo_guion_audio' : 'completo',
    perfil: nombrePerfil,
    origenPerfil,
    proyecto,
    generadoEn: new Date().toISOString(),
    fuenteTiempos: tiempos?.fuente || null,
    archivoSalida: rutaRelativa(rutaResultados),
    resumen: {
      puertas_aprobadas: puertasAprobadas,
      puertas_totales: puertasTotales,
      porcentaje_puertas: Number(((puertasAprobadas / Math.max(1, puertasTotales)) * 100).toFixed(1)),
      reglas_aprobadas: reglasAprobadas,
      reglas_alerta: reglasAlerta,
      reglas_fallo: reglasFallo,
      reglas_totales: reglas.length,
      estado_general: estadoGeneral,
    },
    metricas: {
      duracionSeg: Number(duracionSeg.toFixed(3)),
      beats: idsBeats.length,
      palabras,
      frases: tieneGuion ? frases : null,
      wpm: wpm !== null ? Number(wpm.toFixed(1)) : null,
      sfxTotal,
      visual,
      curvaSfx,
      loop_diff_hero: informeVerBeats?.loop_diff_hero ?? null,
      auditoriaDom: informeVerBeats?.auditoriaDom
        ? {
            evaluados: informeVerBeats.auditoriaDom.evaluados ?? 0,
            desbordesTitular: (informeVerBeats.auditoriaDom.desbordesTitular || []).length,
            fallosVelos: (informeVerBeats.auditoriaDom.fallosVelos || []).length,
            fallosBomba: (informeVerBeats.auditoriaDom.fallosBomba || []).length,
          }
        : null,
      audioObjetivo: informeAudioObjetivo
        ? {
            ok: informeAudioObjetivo.ok,
            requiereEscuchaHumana: informeAudioObjetivo.requiereEscuchaHumana,
            archivoAudioAnalizado: informeAudioObjetivo.archivoAudioAnalizado,
          }
        : null,
    },
    formula_stupy_doo: {
      puntaje_100: puntajeFormula100,
      modo_visual: modoVisual,
      palancas: palancasFormula,
      curva_sfx: curvaSfx,
      recomendaciones: recomendacionesFormula,
    },
    reglas,
  };

  fs.writeFileSync(rutaResultados, `${JSON.stringify(resultado, null, 2)}\n`, 'utf8');
  if (!soloGuionAudio) actualizarMapaSilencioso();
  sincronizarEstadoPlanSilencioso(idProyecto);

  // Motor calificador: emite salida/<id>/calificaciones.json + retrofeed de Reportes de rendimiento.
  try {
    const retro = construirRetroalimentacion(path.join(RAIZ, 'Reportes de rendimiento'));
    const dirSalidaProyecto = path.dirname(rutaResultados);
    escribirCalificaciones({
      proyecto: idProyecto,
      reglas,
      dirSalida: dirSalidaProyecto,
      pesos: retro.pesos,
      retroalimentacion: retro,
    });
  } catch (errCal) {
    salida.warn(`[qa] Motor calificador no pudo escribir calificaciones.json: ${errCal.message}`);
  }

  salida.log(
    `[qa${soloGuionAudio ? ':guion-audio' : ''}] ${proyecto}: ${puertasAprobadas}/${puertasTotales} puertas aprobadas ` +
      `(estado=${estadoGeneral}, Fórmula: ${puntajeFormula100 ?? 'N/D'}/100, ` +
      `${reglasFallo} fallos, ${reglasAlerta} alertas) -> ${rutaRelativa(rutaResultados)}`
  );
  progreso(
    'completado',
    pasosEvaluacion,
    pasosEvaluacion,
    `QA finalizado: ${puertasAprobadas}/${puertasTotales} puertas aprobadas (${estadoGeneral})`
  );

  if (modoJson && !jsonProgreso) {
    console.log(JSON.stringify(resultado, null, 2));
  }

  return resultado;
}

async function ejecutarCLI() {
  const argv = process.argv.slice(2);
  let args;
  try {
    args = parsearArgs(argv);
    const resultado = await auditarProyecto(args);
    // Compuerta 1 verde exige CERO fallos en puertas duras. Las calificaciones (estilo/viralidad/
    // duración/longitud/Fórmula) NO bloquean. `mezcla:pro`/`render` verifican qa_guion_audio.json.
    if (args.soloGuionAudio && (resultado?.resumen?.reglas_fallo ?? 0) > 0) {
      process.exitCode = 2;
    }
  } catch (error) {
    if (args?.json && !args?.jsonProgreso) {
      console.log(JSON.stringify({ tipo: 'error', mensaje: error.message }));
    } else {
      console.error('[qa] Error fatal:', error.message);
    }
    process.exitCode = 1;
  }
}

if (esInvocacionDirecta()) {
  ejecutarCLI();
}
