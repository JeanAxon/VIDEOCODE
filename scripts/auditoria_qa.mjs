// Auditoría automática de calidad (QA) de proyectos VIDEOCODE.
// Genera salida/<id>/qa_resultados.json con resumen global y reglas detalladas (globales y por beat).
// Uso: node scripts/auditoria_qa.mjs --proyecto=<id> [--solo-guion-audio] [--python=<ruta>] [--json] [--json-progreso]
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { crearEmisorProgreso } from './progreso.mjs';
import { actualizarMapaSilencioso } from './actualizar_mapa.mjs';
import { sincronizarEstadoPlanSilencioso } from './estado_plan.mjs';
import { auditarAudio } from './auditar_audio.mjs';
import { aplicaAuditoriaVisual, motivosVisual } from './auditoria_visual.mjs';
import { motivosEstetica, cargarModelo as cargarModeloEstetico } from './medidor_estetico.mjs';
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
  detectarModoDeclarativo,
  leerEscenasProyecto,
  leerJsonOpcional,
  resolverRutasProyecto,
  rutaRelativaRepo as rutaRelativa,
} from './nucleo_proyectos.mjs';
import { validarEscenasJson } from './esquema_escenas.mjs';
import { resolverPythonTts } from './util_python.mjs';
import { reglasDelDueno } from './pasos.mjs';
import { esAuto } from './modo_rapido.mjs';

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

/** true si algún beat o utilería cambió después de generar preview.png (mediría un video que ya no existe). */
function previewDesactualizada(rutaPng, carpetaProyecto) {
  if (!fs.existsSync(rutaPng)) return false;
  const tPreview = fs.statSync(rutaPng).mtimeMs;
  return ['beats', 'utileria'].some((d) => {
    const dir = path.join(carpetaProyecto, d);
    return fs.existsSync(dir) && fs.readdirSync(dir).some((f) => f.endsWith('.js') && fs.statSync(path.join(dir, f)).mtimeMs > tPreview + 1000);
  });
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
  const pasosEvaluacion = (soloGuionAudio ? 19 : 23) + idsBeats.length + 1;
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
  } = resolverPerfilProyecto({ guion, proyectoJson: manifiestoProyecto, limites: limitesBase, proyectoId: idProyecto });

  const vozLim = limitesQa?.voz || {};
  const sfxLim = limitesQa?.sfx || {};
  const reglasStupyDoo = limitesQa?.reglasStupyDooLiterales || {};
  const wpmMinQa = Number.isFinite(Number(vozLim.wpmMin)) ? Number(vozLim.wpmMin) : 150;
  const wpmMaxQa = Number.isFinite(Number(vozLim.wpmMax)) ? Number(vozLim.wpmMax) : 180;
  const durLim = limitesQa?.duracion_total || {};
  const palLim = limitesQa?.palabras_totales || {};
  const exigirDuracion = durLim.exigir === true || vozLim.exigirLimitesDuracion === true;
  const exigirPalabras = palLim.exigir === true || vozLim.exigirLimitesDuracion === true;
  const exigirLimitesDuracion = exigirDuracion || exigirPalabras;
  const durTotalMin = Number.isFinite(Number(durLim.min)) ? Number(durLim.min) : 90;
  const durTotalMax = Number.isFinite(Number(durLim.max)) ? Number(durLim.max) : 130;
  const palTotalMin = Number.isFinite(Number(palLim.min)) ? Number(palLim.min) : 200;
  const palTotalMax = Number.isFinite(Number(palLim.max)) ? Number(palLim.max) : 360;
  const ppfLim = limitesQa?.palabrasPorFrase || limitesBase?.palabrasPorFrase || {};
  const palabrasPorFraseMin = Number.isFinite(Number(ppfLim.min)) ? Number(ppfLim.min) : 10.7;
  const palabrasPorFraseMax = Number.isFinite(Number(ppfLim.max)) ? Number(ppfLim.max) : 15.9;
  const estimacionPreTts = tieneGuion ? estimarDuracionGuion(guion, limitesQa) : null;
  const duracionEvaluadaSeg = duracionSeg > 0 ? duracionSeg : estimacionPreTts?.duracionProyectadaSeg ?? 0;

  // Reglas que el perfil exige como puerta bloqueante (no deben degradarse a calificación).
  const puertasForzadasPorPerfil = new Set();
  if (exigirDuracion) puertasForzadasPorPerfil.add('duracion_total');
  if (exigirPalabras) puertasForzadasPorPerfil.add('palabras_totales');
  if (exigirLimitesDuracion) puertasForzadasPorPerfil.add('ritmo_wpm');
  for (const idPuerta of Array.isArray(limitesQa?.qaPuertasObligatorias) ? limitesQa.qaPuertasObligatorias : []) {
    if (typeof idPuerta === 'string' && idPuerta.trim()) puertasForzadasPorPerfil.add(idPuerta.trim());
  }
  const exigirQaEstricto = puertasForzadasPorPerfil.size > 0;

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
      min: palabrasPorFraseMin,
      max: palabrasPorFraseMax,
      objetivo: `${palabrasPorFraseMin}–${palabrasPorFraseMax}`,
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

  const pausaLim = limitesQa?.pausas || {};
  const pausaMaxSeg = Number.isFinite(Number(pausaLim.beatMaxSeg)) ? Number(pausaLim.beatMaxSeg) : 1.2;
  const pausaMediaMin = Number.isFinite(Number(pausaLim.mediaMin)) ? Number(pausaLim.mediaMin) : 0.5;
  const pausaMediaMax = Number.isFinite(Number(pausaLim.mediaMax)) ? Number(pausaLim.mediaMax) : 0.7;
  const ganchoLim = limitesQa?.gancho || {};
  const ganchoDurMin = Number.isFinite(Number(ganchoLim.duracionMinSeg)) ? Number(ganchoLim.duracionMinSeg) : 3.2;
  const ganchoDurMax = Number.isFinite(Number(ganchoLim.duracionMaxSeg)) ? Number(ganchoLim.duracionMaxSeg) : 7.0;
  const ganchoPalabrasMax = Number.isFinite(Number(ganchoLim.palabrasMax)) ? Number(ganchoLim.palabrasMax) : 25;

  evaluarPuertaNumerica({
    id_regla: 'pausa_maxima',
    nombre: 'Pausa máxima (s)',
    valor: pausaMax !== null ? Number(pausaMax.toFixed(3)) : null,
    max: pausaMaxSeg,
    objetivo: `<= ${pausaMaxSeg} s`,
    unidad: 's',
    mensajeFaltante: 'No existe guion.json para medir pausas.',
  });

  evaluarPuertaNumerica({
    id_regla: 'pausa_media',
    nombre: 'Pausa media (s)',
    valor: pausaMedia !== null ? Number(pausaMedia.toFixed(3)) : null,
    min: pausaMediaMin,
    max: pausaMediaMax,
    objetivo: `${pausaMediaMin}–${pausaMediaMax} s`,
    unidad: 's',
    mensajeFaltante: 'No existe guion.json para medir pausa media.',
  });

  // Pausas largas (P1): al menos 3 beats con pausa total 0.8–1.2 s en revelaciones clave (solo si el perfil lo exige).
  const pausasLargasMin = Number.isFinite(Number(pausaLim.pausasLargasMin)) ? Number(pausaLim.pausasLargasMin) : 0;
  if (pausasLargasMin > 0) {
    const plMin = Number.isFinite(Number(pausaLim.pausaLargaMinSeg)) ? Number(pausaLim.pausaLargaMinSeg) : 0.8;
    const plMax = Number.isFinite(Number(pausaLim.pausaLargaMaxSeg)) ? Number(pausaLim.pausaLargaMaxSeg) : 1.2;
    const beatsPausaLarga = tieneGuion
      ? beatsGuion
          .map((b, idx) => ({ id: String(b.id), total: b.pausas?.some((p) => p.tipo === 'larga') ? plMin : Number(pausasPorBeat[idx] || 0) }))
          .filter((x) => x.total >= plMin && x.total <= plMax)
      : [];
    const okPausasLargas = !tieneGuion ? null : beatsPausaLarga.length >= pausasLargasMin;
    reglas.push(
      crearRegla({
        id_regla: 'pausas_largas_revelacion',
        nombre: 'Pausas largas en revelaciones clave',
        es_puerta: puertasForzadasPorPerfil.has('pausas_largas_revelacion') || exigirQaEstricto,
        estado: okPausasLargas === null ? 'alerta' : okPausasLargas ? 'aprobado' : 'fallo',
        valor_actual: tieneGuion ? beatsPausaLarga.length : null,
        objetivo: `>= ${pausasLargasMin} beats con pausa total ${plMin}–${plMax} s`,
        alcance: 'global',
        mensaje:
          okPausasLargas === null
            ? 'No existe guion.json para medir pausas largas.'
            : okPausasLargas
              ? `${beatsPausaLarga.length} pausa(s) larga(s) de ${plMin}–${plMax} s (${beatsPausaLarga.slice(0, 6).map((x) => x.id).join(', ')}).`
              : `Solo ${beatsPausaLarga.length} pausa(s) larga(s) de ${plMin}–${plMax} s (mínimo ${pausasLargasMin}). Deja respirar las revelaciones clave en vez de llenar con SFX.`,
      })
    );
    avanzarEvaluacion('pausas_largas_revelacion');
  }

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
    min: ganchoDurMin,
    max: ganchoDurMax,
    objetivo: `${ganchoDurMin}–${ganchoDurMax} s`,
    alcance: primerBeatId,
    unidad: 's',
    mensajeFaltante: `Sin duración registrada para ${primerBeatId}.`,
  });

  // Puerta de gancho (P0): beat 1 <= 25 palabras (además de <= 7 s y sin conectores meta).
  const palabrasGancho = tieneGuion ? String(beatsGuion[0]?.texto || '').trim().split(/\s+/).filter(Boolean).length : null;
  const okPalabrasGancho = palabrasGancho === null ? null : palabrasGancho <= ganchoPalabrasMax;
  reglas.push(
    crearRegla({
      id_regla: 'gancho_palabras',
      nombre: 'Palabras del gancho (beat 1)',
      es_puerta: puertasForzadasPorPerfil.has('gancho_palabras') || exigirQaEstricto,
      estado: okPalabrasGancho === null ? 'alerta' : okPalabrasGancho ? 'aprobado' : 'fallo',
      valor_actual: palabrasGancho,
      objetivo: `<= ${ganchoPalabrasMax} palabras en ${primerBeatId}`,
      alcance: primerBeatId,
      mensaje:
        palabrasGancho === null
          ? 'No existe guion.json para contar palabras del gancho.'
          : okPalabrasGancho
            ? `Gancho con ${palabrasGancho} palabras (<= ${ganchoPalabrasMax}).`
            : `El beat 1 tiene ${palabrasGancho} palabras (máx ${ganchoPalabrasMax}). Recorta el gancho antes de sintetizar.`,
    })
  );
  avanzarEvaluacion('gancho_palabras');

  // Puertas de claridad y foco (P0): metadatos editoriales en proyecto.json.
  const textoLecturaFrio = (() => {
    const v = manifiestoProyecto?.lecturaEnFrio;
    if (typeof v === 'string') return v.trim();
    if (v && typeof v === 'object') return String(v.texto ?? v.respuesta ?? v.resumen ?? '').trim();
    return '';
  })();
  const palabrasLecturaFrio = textoLecturaFrio ? textoLecturaFrio.split(/\s+/).filter(Boolean).length : 0;
  const okLecturaFrio = textoLecturaFrio.length > 0 && palabrasLecturaFrio <= 40;
  const puertaLecturaFrio = puertasForzadasPorPerfil.has('claridad_lectura_en_frio') || exigirQaEstricto;
  reglas.push(
    crearRegla({
      id_regla: 'claridad_lectura_en_frio',
      nombre: 'Claridad: lectura en frío (situación, error y pérdida en <= 40 palabras)',
      es_puerta: puertaLecturaFrio,
      estado: okLecturaFrio ? 'aprobado' : puertaLecturaFrio ? 'fallo' : 'alerta',
      valor_actual: palabrasLecturaFrio || null,
      objetivo: 'proyecto.json.lecturaEnFrio no vacío y <= 40 palabras',
      alcance: 'global',
      mensaje: okLecturaFrio
        ? `Lectura en frío declarada (${palabrasLecturaFrio} palabras).`
        : textoLecturaFrio
          ? `lecturaEnFrio tiene ${palabrasLecturaFrio} palabras (máx 40). Resume qué situación, qué error y qué pierde la persona.`
          : 'Falta proyecto.json.lecturaEnFrio (<= 40 palabras): qué situación ocurre, qué error comete y qué pierde alguien sin contexto del tema.',
    })
  );
  avanzarEvaluacion('claridad_lectura_en_frio');

  const textoIdeaCentral = typeof manifiestoProyecto?.ideaCentral === 'string' ? manifiestoProyecto.ideaCentral.trim() : '';
  const operacionRaw = manifiestoProyecto?.operacionMental;
  const operacionesMental = Array.isArray(operacionRaw)
    ? operacionRaw.map((x) => String(x || '').trim()).filter(Boolean)
    : typeof operacionRaw === 'string' && operacionRaw.trim()
      ? [operacionRaw.trim()]
      : [];
  const duracionParaOperacion = duracionEvaluadaSeg > 0 ? duracionEvaluadaSeg : 90;
  const maxOperaciones = Math.max(1, Math.ceil(duracionParaOperacion / 45));
  const okUnaOperacion = textoIdeaCentral.length > 0 && operacionesMental.length > 0 && operacionesMental.length <= maxOperaciones;
  const puertaOperacionMental = puertasForzadasPorPerfil.has('una_sola_operacion_mental') || exigirQaEstricto;
  reglas.push(
    crearRegla({
      id_regla: 'una_sola_operacion_mental',
      nombre: 'Foco: una sola operación mental',
      es_puerta: puertaOperacionMental,
      estado: okUnaOperacion ? 'aprobado' : puertaOperacionMental ? 'fallo' : 'alerta',
      valor_actual: `${operacionesMental.length} operación(es) / máx ${maxOperaciones}`,
      objetivo: `proyecto.json con ideaCentral y operacionMental (<= ${maxOperaciones} para ${Math.round(duracionParaOperacion)} s)`,
      alcance: 'global',
      mensaje: okUnaOperacion
        ? `ideaCentral declarada y ${operacionesMental.length} operación(es) mental(es) dentro de lo permitido.`
        : !textoIdeaCentral
          ? 'Falta proyecto.json.ideaCentral (la única idea que debe quedar clara).'
          : operacionesMental.length === 0
            ? 'Falta proyecto.json.operacionMental (p. ej. «dos medianas caben dentro de una familiar»).'
            : `Hay ${operacionesMental.length} operaciones mentales para ${Math.round(duracionParaOperacion)} s (máx ${maxOperaciones}, 1 por cada 45 s). Reduce o divide en piezas.`,
    })
  );
  avanzarEvaluacion('una_sola_operacion_mental');

  // Revisión registrada de lectura en frío (humano o segundo modelo con rúbrica).
  const revisionFrioRaw =
    manifiestoProyecto?.lecturaEnFrioRevision && typeof manifiestoProyecto.lecturaEnFrioRevision === 'object'
      ? manifiestoProyecto.lecturaEnFrioRevision
      : manifiestoProyecto?.lecturaEnFrio && typeof manifiestoProyecto.lecturaEnFrio === 'object'
        ? manifiestoProyecto.lecturaEnFrio
        : null;
  const revisorFrio = String(revisionFrioRaw?.revisor ?? revisionFrioRaw?.revisadoPor ?? '').trim();
  const metodoFrio = String(revisionFrioRaw?.metodo ?? revisionFrioRaw?.tipo ?? '').trim().toLowerCase();
  const fechaRevisionFrio = String(revisionFrioRaw?.fecha ?? '').trim();
  const aprobadoFrio = revisionFrioRaw?.aprobado === true || revisionFrioRaw?.estado === 'aprobado';
  // «delegado»: al pedir el modo automático, el dueño renunció a leer el guion antes. Queda dicho así, no como si lo hubiera leído.
  const metodosFrioValidos = new Set(['humano', 'segundo_modelo', ...(esAuto(proyecto) ? ['delegado'] : [])]);
  const okRevisionFrio =
    Boolean(revisorFrio) && metodosFrioValidos.has(metodoFrio) && aprobadoFrio && Boolean(fechaRevisionFrio);
  const puertaRevisionFrio = puertasForzadasPorPerfil.has('lectura_en_frio_revisada') || exigirQaEstricto;
  reglas.push(
    crearRegla({
      id_regla: 'lectura_en_frio_revisada',
      nombre: 'Claridad: lectura en frío revisada y aprobada',
      es_puerta: puertaRevisionFrio,
      estado: okRevisionFrio ? 'aprobado' : puertaRevisionFrio ? 'fallo' : 'alerta',
      valor_actual: okRevisionFrio ? `${revisorFrio}${metodoFrio ? ` (${metodoFrio})` : ''}` : null,
      objetivo:
        'proyecto.json.lecturaEnFrioRevision = {revisor, metodo:"humano"|"segundo_modelo", aprobado:true, fecha}',
      alcance: 'global',
      mensaje: okRevisionFrio
        ? `Lectura en frío revisada por ${revisorFrio} (${metodoFrio}, ${fechaRevisionFrio}) y aprobada.`
        : 'Falta la revisión registrada de lecturaEnFrio: añade proyecto.json.lecturaEnFrioRevision con revisor, metodo ("humano" o "segundo_modelo"), aprobado:true y fecha (YYYY-MM-DD); el campo textual lecturaEnFrio (<= 40 palabras) sigue siendo obligatorio.',
    })
  );
  avanzarEvaluacion('lectura_en_frio_revisada');

  // Rúbrica de engagement de 3 niveles registrada (no un simple marcador automático).
  const rubricaRaw =
    manifiestoProyecto?.rubricaEngagement && typeof manifiestoProyecto.rubricaEngagement === 'object'
      ? manifiestoProyecto.rubricaEngagement
      : null;
  const nivelRubricaNum = Number(rubricaRaw?.nivel);
  const nivelRubrica = Number.isInteger(nivelRubricaNum) ? nivelRubricaNum : null;
  const textoCampoRubrica = (v) => {
    if (typeof v === 'string') return v.trim();
    if (v && typeof v === 'object') return String(v.texto ?? v.descripcion ?? v.motivo ?? '').trim();
    return '';
  };
  const disparadorRubrica = textoCampoRubrica(
    rubricaRaw?.disparadorComentarios ?? rubricaRaw?.disparador ?? rubricaRaw?.disparadorPostura
  );
  const razonCompartirRubrica = textoCampoRubrica(rubricaRaw?.razonCompartir ?? rubricaRaw?.cierreCompartible);
  const revisorRubrica = String(rubricaRaw?.revisor ?? rubricaRaw?.revisadoPor ?? '').trim();
  const fechaRubrica = String(rubricaRaw?.fecha ?? '').trim();
  const okRubricaEngagement =
    nivelRubrica !== null &&
    nivelRubrica >= 2 &&
    nivelRubrica <= 3 &&
    Boolean(disparadorRubrica) &&
    Boolean(razonCompartirRubrica) &&
    Boolean(revisorRubrica) &&
    Boolean(fechaRubrica);
  const puertaRubricaEngagement = puertasForzadasPorPerfil.has('engagement_rubrica_3_niveles') || exigirQaEstricto;
  reglas.push(
    crearRegla({
      id_regla: 'engagement_rubrica_3_niveles',
      nombre: 'Engagement: rúbrica de 3 niveles registrada (>= nivel 2)',
      es_puerta: puertaRubricaEngagement,
      estado: okRubricaEngagement ? 'aprobado' : puertaRubricaEngagement ? 'fallo' : 'alerta',
      valor_actual:
        nivelRubrica === null
          ? null
          : `nivel ${nivelRubrica} / 3${disparadorRubrica ? ' · disparador' : ''}${razonCompartirRubrica ? ' · compartir' : ''}`,
      objetivo:
        'proyecto.json.rubricaEngagement = {nivel:2|3, disparadorComentarios, razonCompartir, revisor, fecha}',
      alcance: 'global',
      mensaje: okRubricaEngagement
        ? `Rúbrica de engagement nivel ${nivelRubrica}/3 aprobada por ${revisorRubrica} (${fechaRubrica}): disparador y razón para compartir declarados.`
        : nivelRubrica !== null && nivelRubrica < 2
          ? `Rúbrica de engagement en nivel ${nivelRubrica}/3 (mínimo 2): refuerza el disparador de comentarios y la razón concreta para compartir con un revisor.`
          : 'Falta proyecto.json.rubricaEngagement (nivel 2 o 3) con disparadorComentarios (postura o cifra a contrastar en 25–88 %), razonCompartir (motivo concreto para enviarlo), revisor y fecha.',
    })
  );
  avanzarEvaluacion('engagement_rubrica_3_niveles');

  // Descripción de publicación: promesa + aviso legal (no hablado).
  const descripcionRaw =
    manifiestoProyecto?.descripcionPublicacion && typeof manifiestoProyecto.descripcionPublicacion === 'object'
      ? manifiestoProyecto.descripcionPublicacion
      : null;
  const promesaDescripcion = textoCampoRubrica(descripcionRaw?.promesa);
  const avisoLegalDescripcion = textoCampoRubrica(descripcionRaw?.avisoLegal ?? descripcionRaw?.aviso);
  const okDescripcionPublicacion = Boolean(promesaDescripcion) && Boolean(avisoLegalDescripcion);
  const puertaDescripcionPublicacion = puertasForzadasPorPerfil.has('descripcion_publicacion') || exigirQaEstricto;
  reglas.push(
    crearRegla({
      id_regla: 'descripcion_publicacion',
      nombre: 'Publicación: descripción con promesa y aviso legal',
      es_puerta: puertaDescripcionPublicacion,
      estado: okDescripcionPublicacion ? 'aprobado' : puertaDescripcionPublicacion ? 'fallo' : 'alerta',
      valor_actual: okDescripcionPublicacion ? 'promesa + aviso legal' : null,
      objetivo: 'proyecto.json.descripcionPublicacion = {promesa, avisoLegal} no vacíos',
      alcance: 'global',
      mensaje: okDescripcionPublicacion
        ? 'Descripción de publicación con promesa y aviso legal declarados (el aviso legal no se habla).'
        : 'Falta proyecto.json.descripcionPublicacion con promesa (2–3 líneas) y avisoLegal; el aviso legal va en la descripción, no en la voz.',
    })
  );
  avanzarEvaluacion('descripcion_publicacion');

  const sfxDensMin = Number.isFinite(Number(sfxLim.densidadMin)) ? Number(sfxLim.densidadMin) : 20;
  const sfxDensMax = Number.isFinite(Number(sfxLim.densidadMax)) ? Number(sfxLim.densidadMax) : 30;
  const sfxBeatMin = Number.isFinite(Number(sfxLim.porBeatMin)) ? Number(sfxLim.porBeatMin) : 1;
  const sfxBeatMax = Number.isFinite(Number(sfxLim.porBeatMax)) ? Number(sfxLim.porBeatMax) : 3;
  const cortesMinPct = Number.isFinite(Number(sfxLim.cortesConSfxMinPct)) ? Number(sfxLim.cortesConSfxMinPct) : 50;

  if (!soloGuionAudio && sfxLim.exigirDensidad !== false) {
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
        objetivo: soloGuionAudio
          ? `${sfxDensMin}–${sfxDensMax} SFX/min (informativa en Compuerta 1; puerta tras Compuerta 2)`
          : `${sfxDensMin}–${sfxDensMax} SFX/min (referencia perfil ${nombrePerfil})`,
        alcance: 'global',
        mensaje: soloGuionAudio
          ? `Densidad ${sfxPorMin !== null ? Number(sfxPorMin.toFixed(1)) : 'n/d'} SFX/min (informativa en --solo-guion-audio; los SFX se exigen tras animar en Compuerta 2).`
          : `Densidad ${sfxPorMin !== null ? Number(sfxPorMin.toFixed(1)) : 'n/d'} SFX/min (no bloqueante en perfil "${nombrePerfil}").`,
      })
    );
    avanzarEvaluacion('densidad_sfx_minuto: opcional');
  }

  if (!soloGuionAudio && sfxLim.exigirSfxPorBeat !== false) {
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
        objetivo: soloGuionAudio
          ? `${sfxBeatMin}–${sfxBeatMax} SFX/beat (informativa en Compuerta 1; puerta tras Compuerta 2)`
          : `${sfxBeatMin}–${sfxBeatMax} SFX/beat (referencia perfil ${nombrePerfil})`,
        alcance: 'global',
        mensaje: soloGuionAudio
          ? `Promedio ${sfxPorBeat !== null ? Number(sfxPorBeat.toFixed(2)) : 'n/d'} SFX/beat (informativa en --solo-guion-audio; los SFX se exigen tras animar en Compuerta 2).`
          : `Promedio ${sfxPorBeat !== null ? Number(sfxPorBeat.toFixed(2)) : 'n/d'} SFX/beat (no bloqueante en perfil "${nombrePerfil}").`,
      })
    );
    avanzarEvaluacion('sfx_por_beat: opcional');
  }

  if (!soloGuionAudio) {
    evaluarPuertaNumerica({
      id_regla: 'cortes_con_sfx',
      nombre: 'Cortes con SFX (%)',
      valor: cortesConSfxPct !== null ? Number(cortesConSfxPct.toFixed(1)) : null,
      min: cortesMinPct,
      objetivo: `>= ${cortesMinPct} %`,
      unidad: '%',
      mensajeFaltante: 'Requiere guion.json para evaluar cortes con SFX.',
    });
  } else {
    reglas.push(
      crearRegla({
        id_regla: 'cortes_con_sfx',
        nombre: 'Cortes con SFX (%)',
        es_puerta: false,
        estado: 'aprobado',
        valor_actual: cortesConSfxPct !== null ? Number(cortesConSfxPct.toFixed(1)) : null,
        objetivo: `>= ${cortesMinPct} % (informativa en Compuerta 1; puerta tras Compuerta 2)`,
        alcance: 'global',
        mensaje: `Cortes con SFX: ${cortesConSfxPct !== null ? Number(cortesConSfxPct.toFixed(1)) : 'n/d'} % (informativa en --solo-guion-audio; los SFX se exigen tras animar en Compuerta 2).`,
      })
    );
    avanzarEvaluacion('cortes_con_sfx: opcional');
  }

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

    const repEsPuerta = !soloGuionAudio && sfxLim.repeticionEsPuerta === true;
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
          es_puerta: !soloGuionAudio,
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

    const escEsPuerta = !soloGuionAudio && sfxLim.escaleraEsPuerta === true;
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

  const cfgVisualCine = limitesQa?.visualCine || {};
  const temasDramaticosCine = Array.isArray(cfgVisualCine.temasDramaticos)
    ? cfgVisualCine.temasDramaticos.map((x) => String(x).trim().toLowerCase())
    : ['cine_dorado', 'noir_vibrante', 'nocturno_cine', 'historico_cine', 'dramatico_cine'];
  const brilloMinCine = Number(cfgVisualCine.brilloMin ?? 0.1);
  const brilloMaxCine = Number(cfgVisualCine.brilloMax ?? 0.85);
  const contrasteMaxCine = Number(cfgVisualCine.contrasteMax ?? 0.42);
  const saturacionMinCine = Number(cfgVisualCine.saturacionMin ?? 0.14);
  const saturacionMaxCine = Number(cfgVisualCine.saturacionMax ?? 0.72);

  let esModoCine =
    manifiestoProyecto?.modoCine === true ||
    guion?.modoCine === true ||
    String(manifiestoProyecto?.estiloVisual || '').trim().toLowerCase() === 'cine' ||
    temasDramaticosCine.includes(String(manifiestoProyecto?.tema || '').trim().toLowerCase());
  if (!esModoCine) {
    const dirBeatsQa = path.join(rutas.carpetaProyecto, 'beats');
    if (fs.existsSync(dirBeatsQa)) {
      const archivosB = fs.readdirSync(dirBeatsQa).filter((f) => /^beat_\d+\.js$/.test(f));
      if (archivosB.length > 0) {
        let conCine = 0;
        for (const f of archivosB) {
          try {
            const contenido = fs.readFileSync(path.join(dirBeatsQa, f), 'utf8');
            if (/\bcomponerEscenaCine\b/.test(contenido)) conCine++;
          } catch {
            // ignorar
          }
        }
        if (conCine >= Math.ceil(archivosB.length * 0.5)) {
          esModoCine = true;
        }
      }
    }
  }

  if (!soloGuionAudio) {
    const temaVisual = String(manifiestoProyecto?.tema || '').trim().toLowerCase();
    const esTemaVibrante = [
      'ciencia_vibrante',
      'fintech_vidrio',
      'editorial_oscuro',
      'comic_pop',
      'blueprint_tecnico',
      'terminal_fosforo',
    ].includes(temaVisual);

    const previewVieja = previewDesactualizada(rutaPreview, carpetaProyecto);
    if (fs.existsSync(rutaPreview)) {
      reglas.push(
        crearRegla({
          id_regla: 'preview_vigente',
          nombre: 'Preview al día con los beats',
          es_puerta: true,
          estado: previewVieja ? 'fallo' : 'aprobado',
          valor_actual: previewVieja ? 'desactualizada' : 'vigente',
          objetivo: 'preview.png posterior al último cambio de beats y utilería',
          alcance: 'global',
          mensaje: previewVieja
            ? `Brillo, contraste y saturación se midieron sobre una preview vieja. Corre \`npm run preview -- --proyecto=${idProyecto}\`.`
            : 'La preview corresponde al código actual.',
        })
      );
    }
    if (aplicaAuditoriaVisual(idProyecto)) {
      const motivos = motivosVisual(idProyecto);
      reglas.push(
        crearRegla({
          id_regla: 'legibilidad_visual',
          nombre: 'Rótulos legibles, rostros visibles y objetos apoyados',
          es_puerta: true,
          estado: motivos.length ? 'fallo' : 'aprobado',
          valor_actual: motivos.length ? 'con fallos' : 'sin fallos',
          objetivo: 'auditoria_visual.json en verde y vigente',
          alcance: 'global',
          mensaje: motivos.length ? motivos.join(' ') : 'Auditoría visual en verde.',
        })
      );
    }

    // Estética calibrada con referencias (Stupy Doo + referencias/ vs videos propios). Aquí solo avisa:
    // el bloqueo duro está en `mezcla:pro --publicar` para no impedir re-renders mientras se corrige.
    if (cargarModeloEstetico() && fs.existsSync(path.join(RAIZ, 'salida', idProyecto, `${idProyecto}.mp4`))) {
      const motivosEst = motivosEstetica(idProyecto);
      reglas.push(
        crearRegla({
          id_regla: 'estetica_calibrada',
          nombre: 'Estética parecida a las referencias buenas',
          es_puerta: false,
          estado: motivosEst.length ? 'alerta' : 'aprobado',
          valor_actual: motivosEst.length ? 'bajo umbral o sin medir' : 'sobre umbral',
          objetivo: 'npm run auditar:estetica en verde (bloquea mezcla:pro --publicar)',
          alcance: 'global',
          mensaje: motivosEst.length ? motivosEst.join(' ') : 'Estética sobre el umbral calibrado.',
        })
      );
    }

    evaluarPuertaNumerica({
      id_regla: 'brillo_visual',
      nombre: 'Brillo visual (0–1)',
      valor: visual ? visual.brillo : null,
      objetivo: esModoCine
        ? `${brilloMinCine}–${brilloMaxCine} (modo cine / dramático)`
        : esTemaVibrante
          ? '<= 0.38 o > 0.55 (tema vibrante/oscuro)'
          : '< 0.20 o > 0.55',
      condicionPersonalizada: (v) =>
        esModoCine
          ? v >= brilloMinCine && v <= brilloMaxCine
          : esTemaVibrante
            ? v <= 0.38 || v > 0.55
            : v < 0.2 || v > 0.55,
      mensajeFaltante: `No se pudo analizar ${rutaRelativa(rutaPreview)} (genera preview primero).`,
    });

    evaluarPuertaNumerica({
      id_regla: 'contraste_visual',
      nombre: 'Contraste visual (0–1)',
      valor: visual ? visual.contraste : null,
      max: esModoCine ? contrasteMaxCine : 0.25,
      objetivo: esModoCine ? `<= ${contrasteMaxCine} (modo cine / dramático)` : '<= 0.25',
      mensajeFaltante: `No se pudo analizar ${rutaRelativa(rutaPreview)} (genera preview primero).`,
    });

    evaluarPuertaNumerica({
      id_regla: 'saturacion_visual',
      nombre: 'Saturación visual (0–1)',
      valor: visual ? visual.saturacion : null,
      min: esModoCine ? saturacionMinCine : 0.17,
      max: esModoCine ? saturacionMaxCine : esTemaVibrante ? 0.96 : 0.42,
      objetivo: esModoCine
        ? `${saturacionMinCine}–${saturacionMaxCine} (modo cine / dramático)`
        : esTemaVibrante
          ? '0.17–0.96 (tema vibrante)'
          : '0.17–0.42',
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
    const puertaCierreRitual = puertasForzadasPorPerfil.has('cierre_ritual') || exigirQaEstricto;
    reglas.push(
      crearRegla({
        id_regla: 'cierre_ritual',
        nombre: puertaCierreRitual ? 'Cierre ritual prohibido' : 'Cierre ritual',
        es_puerta: puertaCierreRitual,
        estado: puertaCierreRitual
          ? cierreRitual === null ? 'alerta' : cierreRitual ? 'fallo' : 'aprobado'
          : 'aprobado',
        valor_actual: cierreRitual === null ? null : cierreRitual ? 'Sí' : 'No',
        objetivo: puertaCierreRitual
          ? 'Prohibido cerrar con "felicidades"/"ya puedes" (perfil ' + nombrePerfil + ')'
          : `opcional en perfil ${nombrePerfil}`,
        alcance: ultimoBeatId,
        mensaje: puertaCierreRitual
          ? cierreRitual === null
            ? 'No existe guion.json para verificar el cierre ritual.'
            : cierreRitual
              ? `El beat final (${ultimoBeatId}) usa cierre ritual ("felicidades"/"ya puedes"), prohibido en el perfil "${nombrePerfil}". Sustitúyelo por una razón concreta para compartir.`
              : `Sin cierre ritual literal en ${ultimoBeatId}: correcto para el perfil "${nombrePerfil}".`
          : `Cierre ritual literal ("felicidades"/"ya puedes") desactivado en perfil "${nombrePerfil}".`,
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
    } else if (esModoCine) {
      const okCineBrillo = visual.brillo >= brilloMinCine && visual.brillo <= brilloMaxCine;
      reglas.push(
        crearRegla({
          id_regla: 'formula_modo_visual',
          nombre: 'Fórmula: Modo visual (modo cine / dramático)',
          es_puerta: false,
          estado: okCineBrillo ? 'aprobado' : 'alerta',
          valor_actual: `modo_cine (${modoVisual})`,
          objetivo: `Exposición cinematográfica en [${brilloMinCine}..${brilloMaxCine}] (sin forzar pastel_claro)`,
          alcance: 'global',
          mensaje: okCineBrillo
            ? `Modo cine con exposición válida (brillo ${visual.brillo}, contraste ${visual.contraste}; sin forzar pastel_claro).`
            : `Brillo ${visual.brillo} fuera de rango cinematográfico [${brilloMinCine}..${brilloMaxCine}].`,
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
  const curvaDecreciente =
    reglasStupyDoo.curvaCrescendo === false || reglasStupyDoo.curvaSfxDecreciente === true;
  if (!curvaSfx) {
    reglas.push(
      crearRegla({
        id_regla: 'formula_curva_sfx_crescendo',
        nombre: 'Fórmula: Curva de SFX',
        es_puerta: false,
        estado: 'alerta',
        valor_actual: null,
        objetivo: curvaDecreciente
          ? 'densidad decreciente: inicio >= clímax y cierre <= inicio (sin relleno al final)'
          : 'clímax (60–90%) > inicio (0–20%) y aterrizaje en 90–100%',
        alcance: 'global',
        mensaje: 'Sin eventos SFX con tiempo para evaluar la curva de SFX.',
      })
    );
  } else if (curvaDecreciente) {
    const okDecreciente =
      curvaSfx.sfx_por_decil_inicio >= curvaSfx.sfx_por_decil_climax * 0.85 &&
      curvaSfx.sfx_por_decil_cierre <= curvaSfx.sfx_por_decil_inicio * 1.1;
    reglas.push(
      crearRegla({
        id_regla: 'formula_curva_sfx_crescendo',
        nombre: 'Fórmula: Curva de SFX decreciente',
        es_puerta: false,
        estado: okDecreciente ? 'aprobado' : 'alerta',
        valor_actual: curvaSfx.ratio_crescendo,
        objetivo: 'inicio >= clímax y cierre <= inicio (densidad decreciente, sin relleno final)',
        alcance: 'global',
        mensaje: okDecreciente
          ? `Curva SFX decreciente correcta (inicio ${curvaSfx.sfx_por_decil_inicio}/decil -> clímax ${curvaSfx.sfx_por_decil_climax}/decil -> cierre ${curvaSfx.sfx_por_decil_cierre}/decil).`
          : `Curva SFX no decreciente o con exceso de relleno (inicio ${curvaSfx.sfx_por_decil_inicio} -> clímax ${curvaSfx.sfx_por_decil_climax} -> cierre ${curvaSfx.sfx_por_decil_cierre}/decil).`,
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
  // Bloquea aperturas meta/robóticas ("en este video...", "aprende cómo...") y definiciones frías
  // sin fricción ni apelación directa, sin forzar muletillas rígidas como "Si..." o "Pero...".
  const textoGancho = (beatsGuion[0]?.texto || '').trim().toLowerCase();
  const textoGanchoNorm = textoGancho.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const patronGanchoConstructivo =
    /^(si\b|cuando\b|tu\b|tus\b|cada vez\b|alguna vez\b|nunca\b|sabias\b|¿?por que\b|aunque\b|despues de\b|antes de\b|al llegar\b)|\b(pero|aunque|sin embargo|ya no|no es|no son|no te|como crees|crees que|tu|tus|te\b|nadie|jamas|error|trampa|mentira)\b/;
  const patronGanchoMeta =
    /\b(aprende a|aprende como|descubre como|te enseno a|en este video|en este short|hoy te voy a|hoy vamos a|hola a todos)\b/;
  const textoGanchoMeta = textoGanchoNorm ? patronGanchoMeta.test(textoGanchoNorm) : false;
  const ganchoConstructivo = tieneGuion && textoGanchoNorm ? patronGanchoConstructivo.test(textoGanchoNorm) && !textoGanchoMeta : null;
  const puertaGancho = puertasForzadasPorPerfil.has('formula_estructura_gancho');
  reglas.push(
    crearRegla({
      id_regla: 'formula_estructura_gancho',
      nombre: 'Fórmula: Gancho constructivo (beat 1)',
      es_puerta: puertaGancho,
      estado: ganchoConstructivo === null ? 'alerta' : ganchoConstructivo ? 'aprobado' : puertaGancho ? 'fallo' : 'alerta',
      valor_actual: ganchoConstructivo === null ? null : ganchoConstructivo ? 'Sí' : 'No',
      objetivo: 'Apertura directa con fricción/apelación al espectador, sin fórmulas meta ("en este video…")',
      alcance: primerBeatId,
      mensaje:
        ganchoConstructivo === null
          ? 'No existe texto en beat 1 para evaluar el gancho.'
          : textoGanchoMeta
            ? `El gancho de ${primerBeatId} usa fórmula meta ("aprende cómo…"/"en este video…"). Abre directo con la situación cotidiana y el conflicto.`
            : ganchoConstructivo
              ? `El gancho de ${primerBeatId} abre con apelación directa/fricción sin fórmulas meta.`
              : `El gancho de ${primerBeatId} suena frío o sin fricción directa (sin apelación al espectador ni contraste).`,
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

  // --- Auditoría de Retención y Engagement (calibrada con 32 Reels reales en Reportes de rendimiento) ---
  const normalizarSinTildes = (s) =>
    String(s || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();

  const cfgRetEng = limitesBase?.retencionEngagement || {};
  const beatsInicioSinJerga = Number.isFinite(Number(cfgRetEng.beatsInicioSinJerga))
    ? Number(cfgRetEng.beatsInicioSinJerga)
    : 3;
  const listaJergaInicio = Array.isArray(cfgRetEng.jergaFriaInicio)
    ? cfgRetEng.jergaFriaInicio.map(normalizarSinTildes)
    : [
        'albacea',
        'sucesion legitima',
        'sucesion testamentaria',
        'acta de defuncion',
        'reporte oficial',
        'masa hereditaria',
        'disposicion indebida',
        'autoseguro',
        'fdic',
        'infonavit',
        'condusef',
      ];
  const minReenganchesArco = Number.isFinite(Number(cfgRetEng.minReenganchesArco))
    ? Number(cfgRetEng.minReenganchesArco)
    : 3;
  const minBeatsDisparador = Number.isFinite(Number(cfgRetEng.minBeatsParaDisparadorTemprano))
    ? Number(cfgRetEng.minBeatsParaDisparadorTemprano)
    : 10;

  // R1) Primeros 3 beats sin jerga jurídica fría ni filtro de país excluyente
  const textoInicioNorm = normalizarSinTildes(
    beatsGuion
      .slice(0, beatsInicioSinJerga)
      .map((b) => b.texto || '')
      .join(' ')
  );
  const jergaDetectadaInicio = tieneGuion
    ? listaJergaInicio.filter((termino) => termino && new RegExp(`\\b${termino.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`).test(textoInicioNorm))
    : [];
  const paisRestringidoInicio = tieneGuion
    ? /\b(en estados unidos|en mexico|en ecuador|en colombia|en peru|en argentina|banco pichincha|infonavit|fdic|imss)\b/.exec(textoInicioNorm)?.[0] || null
    : null;
  const okSinJergaInicio = tieneGuion ? jergaDetectadaInicio.length === 0 && !paisRestringidoInicio : null;
  const puertaJergaInicio = puertasForzadasPorPerfil.has('formula_retencion_sin_jerga_inicio');
  reglas.push(
    crearRegla({
      id_regla: 'formula_retencion_sin_jerga_inicio',
      nombre: 'Retención: Beats 1–3 sin jerga fría ni país excluyente',
      es_puerta: puertaJergaInicio,
      estado:
        okSinJergaInicio === null
          ? 'alerta'
          : okSinJergaInicio
            ? 'aprobado'
            : puertaJergaInicio
              ? 'fallo'
              : 'alerta',
      valor_actual: okSinJergaInicio === null ? null : [...jergaDetectadaInicio, ...(paisRestringidoInicio ? [paisRestringidoInicio] : [])].join(', ') || 'limpio',
      objetivo: '0 términos de jerga técnica/legal ni país restringido en beats 1–3',
      alcance: 'global',
      mensaje:
        okSinJergaInicio === null
          ? 'No existe guion.json para revisar jerga inicial.'
          : okSinJergaInicio
            ? 'Beats 1–3 limpios: escena cotidiana universal sin jerga fría ni filtro local.'
            : `Beats 1–3 contienen fricción temprana (${[...jergaDetectadaInicio, ...(paisRestringidoInicio ? [`país/entidad: ${paisRestringidoInicio}`] : [])].join(', ')}). Pasa la escena cotidiana primero y deja detalles legales/países para después del beat 4.`,
    })
  );
  avanzarEvaluacion('formula_retencion_sin_jerga_inicio');

  // R2) Escalera de re-enganches narrativos declarativos (alineado con APRENDIZAJES.md: prohibidos signos ¿? en texto hablado)
  const patronReenganche =
    /\b(la verdad es que|en realidad|el problema es|el detalle es|el truco esta|el error es|lo que pasa es|lo curioso es|lo sorprendente|lo ironico|muchos creen|la mayoria cree|casi todos creen|antes nadie|nadie te dice|casi nadie nota|casi nadie ve|casi nadie revisa|casi nadie sabe|casi nadie conoce|sin embargo|en cambio|al contrario|a diferencia de|tampoco conviene|solo importa|hay una excepcion|hay dos tipos|haz la prueba|prueba esto|mide esto|mira lo que pasa|fijate en|existe una forma|pero (?:en realidad|el problema|peor|no es|las pruebas|las fabricas|tu cuerpo|el banco|la ley|comer|si|cuando|eso)|incluso (?:la ciencia|si|cuando|el|los)|el mismo [a-z0-9\s]{2,35} (?:golpea|cambia|cuesta|pierde|sube|baja|duele|pesa))\b/;
  const beatsConReenganche = tieneGuion
    ? beatsGuion
        .slice(1, Math.max(1, beatsGuion.length - 1))
        .filter((b) => patronReenganche.test(normalizarSinTildes(b.texto || '')))
        .map((b) => String(b.id))
    : [];
  const okReenganches = tieneGuion ? beatsConReenganche.length >= minReenganchesArco : null;
  reglas.push(
    crearRegla({
      id_regla: 'formula_retencion_reenganches_arco',
      nombre: 'Retención: Re-enganches narrativos y giros en el arco (sin signos ¿?)',
      es_puerta: false,
      estado: okReenganches === null ? 'alerta' : okReenganches ? 'aprobado' : 'alerta',
      valor_actual: tieneGuion ? beatsConReenganche.length : null,
      objetivo: `>= ${minReenganchesArco} re-enganches declarativos en beats intermedios`,
      alcance: 'global',
      mensaje:
        okReenganches === null
          ? 'No existe guion.json para medir re-enganches.'
          : okReenganches
            ? `Arco vivo con ${beatsConReenganche.length} re-enganche(s) declarativo(s) (${beatsConReenganche.slice(0, 6).join(', ')}).`
            : `Solo ${beatsConReenganche.length} re-enganche(s) en el cuerpo (objetivo >= ${minReenganchesArco}). Usa giros de tensión, contrastes concretos o rupturas de expectativa en texto declarativo (sin signos ¿? ni frases comodín).`,
    })
  );
  avanzarEvaluacion('formula_retencion_reenganches_arco');

  // R3) Disparador de comentarios (psicológico sutil o brecha de país, NO CTA obvio ni enterrado solo al final)
  const patronCtaObvio =
    /\b(cuentame en (los )?comentarios|dime en (los )?comentarios|dejame en (los )?comentarios|comenta abajo|escribe abajo|que opinas tu|deja tu comentario|cuentame abajo|dime abajo)\b/;
  const patronBrechaPais =
    /\b(cambia por pais|en tu pais|resto de latinoamerica|segun tu pais|en mexico.*estados unidos|estados unidos.*mexico|en cada pais)\b/;
  const patronDisparadorSutil =
    /\b(haz la prueba|prueba esto|mide esto|mas de (?:\d+|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|quince|veinte) anos|lleva anos|hay dos tipos|en cada casa|en tu casa|tus papas|tus padres|la mayoria jura|casi seguro|todo el mundo jura|nadie revisa|que harias|sacarias|firmarias|eres equipo|tu prefieres|es fraude|es delito|te ha pasado|te congelaron)\b/;
  const indicesDisparador = [];
  const beatsCtaObvio = [];
  if (tieneGuion) {
    beatsGuion.forEach((b, idx) => {
      const txtNorm = normalizarSinTildes(b.texto || '');
      if (patronCtaObvio.test(txtNorm)) {
        beatsCtaObvio.push(String(b.id));
      }
      if (patronBrechaPais.test(txtNorm) || patronDisparadorSutil.test(txtNorm)) {
        indicesDisparador.push({ idx, id: String(b.id), fraccion: (idx + 1) / Math.max(1, beatsGuion.length) });
      }
    });
  }
  const tieneDisparadorAntesDelUltimo = indicesDisparador.some((d) => d.idx < beatsGuion.length - 1);
  const tieneDisparadorZonaMedia = indicesDisparador.some((d) => d.fraccion >= 0.25 && d.fraccion <= 0.88);
  const soloEnUltimoBeat = indicesDisparador.length > 0 && !tieneDisparadorAntesDelUltimo;
  const tieneCtaObvio = beatsCtaObvio.length > 0;
  const okDisparadorComentarios =
    !tieneGuion
      ? null
      : tieneCtaObvio
        ? false
        : beatsGuion.length >= minBeatsDisparador
          ? tieneDisparadorZonaMedia || (tieneDisparadorAntesDelUltimo && indicesDisparador.length >= 2)
          : indicesDisparador.length >= 1;
  const puertaDisparadorComentarios = puertasForzadasPorPerfil.has('formula_engagement_disparador_comentarios');
  reglas.push(
    crearRegla({
      id_regla: 'formula_engagement_disparador_comentarios',
      nombre: 'Engagement: Disparador psicológico de comentarios (sin CTA obvio)',
      es_puerta: puertaDisparadorComentarios,
      estado:
        okDisparadorComentarios === null
          ? 'alerta'
          : okDisparadorComentarios
            ? 'aprobado'
            : puertaDisparadorComentarios
              ? 'fallo'
              : 'alerta',
      valor_actual: tieneGuion
        ? tieneCtaObvio
          ? `cta_obvio:${beatsCtaObvio.join(',')}`
          : indicesDisparador.length > 0
            ? indicesDisparador.map((d) => d.id).join(', ')
            : 'ninguno'
        : null,
      objetivo: 'Disparador psicológico sutil o brecha de país en zona 25–88%, sin CTAs obvios ("cuéntame en comentarios")',
      alcance: 'global',
      mensaje:
        okDisparadorComentarios === null
          ? 'No existe guion.json para evaluar disparador de comentarios.'
          : tieneCtaObvio
            ? `CTA obvio detectado en ${beatsCtaObvio.join(', ')} ("cuéntame/dime en comentarios"). Sustitúyelo por un disparador psicológico integrado a la historia (prueba de 5 s, umbral concreto o fricción de hábito).`
            : okDisparadorComentarios
              ? `Disparador psicológico/orgánico de comentarios detectado a tiempo (${indicesDisparador.map((d) => d.id).join(', ')}). Refuerza con comentario fijado en el minuto 1.`
              : soloEnUltimoBeat
                ? `El disparador aparece solo en el último beat (${ultimoBeatId}), donde >80% de espectadores ya salió. Planta una prueba rápida, umbral concreto o brecha de país en el tramo medio (beats ${Math.max(4, Math.round(beatsGuion.length * 0.35))}–${Math.max(6, Math.round(beatsGuion.length * 0.65))}).`
                : 'Sin disparador orgánico de comentarios (ni prueba rápida, ni umbral concreto, ni brecha por país).',
    })
  );
  avanzarEvaluacion('formula_engagement_disparador_comentarios');

  // R4) Cierre emocional/compartible sin disclaimer legal hablado largo en el último beat
  const textoUltimosDosNorm = normalizarSinTildes(
    beatsGuion
      .slice(-2)
      .map((b) => b.texto || '')
      .join(' ')
  );
  const textoUltimoNorm = normalizarSinTildes(beatsGuion[beatsGuion.length - 1]?.texto || '');
  const tieneDisclaimerHabladoFinal =
    cfgRetEng.evitarDisclaimerHabladoFinal !== false &&
    /\b(no constituye asesoria|no es asesoria|contenido educativo|contenido informativo|esto es informativo|informacion general)\b/.test(textoUltimoNorm);
  const tieneMotivoCompartir =
    /\b(comparte|compartelo|compartelos|manda|mandale|mandaselo|envia|enviaselo|familia|papas|padres|pareja|alguien que tenga|grupo)\b/.test(
      textoUltimosDosNorm
    );
  const okCierreCompartible = tieneGuion ? !tieneDisclaimerHabladoFinal && tieneMotivoCompartir : null;
  const puertaCierreCompartible = puertasForzadasPorPerfil.has('formula_engagement_cierre_compartible');
  reglas.push(
    crearRegla({
      id_regla: 'formula_engagement_cierre_compartible',
      nombre: 'Engagement: Cierre compartible sin disclaimer hablado',
      es_puerta: puertaCierreCompartible,
      estado:
        okCierreCompartible === null
          ? 'alerta'
          : okCierreCompartible
            ? 'aprobado'
            : puertaCierreCompartible
              ? 'fallo'
              : 'alerta',
      valor_actual:
        okCierreCompartible === null
          ? null
          : tieneDisclaimerHabladoFinal
            ? 'disclaimer_hablado'
            : tieneMotivoCompartir
              ? 'compartible_limpio'
              : 'sin_motivo_compartir',
      objetivo: 'Motivo altruista para compartir + aviso legal solo en descripción (no hablado al final)',
      alcance: ultimoBeatId,
      mensaje:
        okCierreCompartible === null
          ? 'No existe guion.json para evaluar el cierre.'
          : okCierreCompartible
            ? 'Cierre limpio con motivo altruista para compartir y sin disclaimer legal hablado que apague el final.'
            : tieneDisclaimerHabladoFinal
              ? `El beat final (${ultimoBeatId}) incluye disclaimer legal hablado. Muévelo a la descripción del Reel y cierra con una frase emocional/útil para compartir.`
              : `El cierre no da un motivo claro para compartir con familia/pareja. Incluye a quién protege este video al enviarlo.`,
    })
  );
  avanzarEvaluacion('formula_engagement_cierre_compartible');

  const palancasRetEng = {
    sin_jerga_inicio: okSinJergaInicio,
    reenganches_arco: okReenganches,
    disparador_comentarios: okDisparadorComentarios,
    cierre_compartible: okCierreCompartible,
  };
  const checksRetEng = Object.values(palancasRetEng).filter((v) => v !== null);
  const puntajeRetEng100 =
    checksRetEng.length > 0 ? Math.round((checksRetEng.filter(Boolean).length / checksRetEng.length) * 100) : null;
  const recomendacionesRetEng = [];
  if (okSinJergaInicio === false) recomendacionesRetEng.push('Quitar jerga legal o país excluyente de beats 1–3; abre con escena cotidiana universal.');
  if (okReenganches === false) recomendacionesRetEng.push(`Añadir al menos ${minReenganchesArco} re-enganches declarativos (giros, contrastes o rupturas de creencia, sin signos ¿?) a lo largo del cuerpo para sostener retención >25%.`);
  if (okDisparadorComentarios === false) recomendacionesRetEng.push('Plantar brecha de país o dilema A vs B en el tramo medio (no solo en el beat final) y fijar comentario en el minuto 1.');
  if (okCierreCompartible === false) recomendacionesRetEng.push('Mover el aviso legal a la descripción y cerrar con una razón emocional/práctica para compartir en familia.');

  // Puntaje ponderado de las 5 palancas reales de FORMULA_STUPY_DOO.md
  const umbralContrastePalanca = esModoCine ? contrasteMaxCine : 0.25;
  const palancasFormula = {
    contraste_bajo: visual ? visual.contraste <= umbralContrastePalanca : null,
    wpm_alto: wpm !== null ? wpm >= wpmMinQa && wpm <= wpmMaxQa : null,
    pausa_max_corta: pausaMax !== null ? pausaMax <= pausaMaxSeg : null,
    gancho_largo_constructivo: ganchoSeg > 0 ? ganchoSeg >= ganchoDurMin && ganchoSeg <= ganchoDurMax && Boolean(ganchoConstructivo) : null,
    modo_visual_ganador: modoVisual
      ? esModoCine
        ? visual.brillo >= brilloMinCine && visual.brillo <= brilloMaxCine
        : modoVisual === 'toon_verde' || modoVisual === 'pastel_claro'
      : null,
  };
  const pesosPalancas = [
    ['contraste_bajo', 25, `Bajar contraste visual a <= ${umbralContrastePalanca}${esModoCine ? ' (modo cine)' : ' (palanca #1, δ = -0.63)'}.`],
    ['wpm_alto', 20, `Mantener la locución en ${wpmMinQa}–${wpmMaxQa} WPM (ritmo natural, sin acelerar la voz).`],
    ['pausa_max_corta', 20, `Mantener la pausa máxima por beat <= ${pausaMaxSeg} s (media ${pausaMediaMin}–${pausaMediaMax} s)${pausasLargasMin > 0 ? ' y >= 3 pausas largas de 0.8–1.2 s' : ''}.`],
    ['gancho_largo_constructivo', 15, `Usar gancho constructivo de ${ganchoDurMin}–${ganchoDurMax} s en beat 1 (<= ${ganchoPalabrasMax} palabras).`],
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
  if (curvaSfx && (curvaDecreciente
    ? !(curvaSfx.sfx_por_decil_inicio >= curvaSfx.sfx_por_decil_climax * 0.85 && curvaSfx.sfx_por_decil_cierre <= curvaSfx.sfx_por_decil_inicio * 1.1)
    : !(curvaSfx.ratio_crescendo >= 1.2 && curvaSfx.aterrizaje_suave))) {
    recomendacionesFormula.push(curvaDecreciente
      ? 'Curva SFX decreciente: inicio >= clímax y cierre <= inicio (quitar relleno en el final).'
      : 'Concentrar más SFX hacia el tramo 60–90% y reducirlos en el cierre 90–100%.');
  }
  const puntajeFormula100 = puntosPosibles > 0 ? Math.round((puntosObtenidos / puntosPosibles) * 100) : null;

  // --- Reglas granulares por beat (consumidas por contexto_beat.mjs y panel por beat en la UI) ---
  const esDeclarativoQa = detectarModoDeclarativo(rutas.carpetaProyecto);
  const escenasQa = esDeclarativoQa ? leerEscenasProyecto(rutas.carpetaProyecto) : null;
  const validacionEscenasQa = esDeclarativoQa && escenasQa
    ? validarEscenasJson(escenasQa, { guionJson: guion, dirProyecto: rutas.carpetaProyecto })
    : null;

  for (const idBeat of idsBeats) {
    const beatGuion = mapaGuionPorId.get(idBeat);
    const beatTiempo = mapaTiemposPorId.get(idBeat);
    const entradaManifiesto = (manifiestoProyecto?.beats || []).find((b) => String(b.id) === idBeat);
    const archivoBeatRel = entradaManifiesto?.archivo || `beats/${idBeat}.js`;
    const rutaArchivoBeat = rutas.rutaCodigoBeat(idBeat, entradaManifiesto?.archivo || null);

    if (!soloGuionAudio) {
      if (esDeclarativoQa) {
        const nodoBeat = Array.isArray(escenasQa?.beats)
          ? escenasQa.beats.find((b) => b && b.id === idBeat)
          : null;
        if (!escenasQa || !validacionEscenasQa?.ok || !nodoBeat) {
          reglas.push(
            crearRegla({
              id_regla: 'beat_archivo_js',
              nombre: 'Definición declarativa del beat',
              es_puerta: false,
              estado: 'fallo',
              valor_actual: false,
              objetivo: `${idBeat} válido en escenas.json`,
              alcance: idBeat,
              mensaje: !nodoBeat
                ? `No se encontró ${idBeat} en proyectos/${proyecto}/escenas.json.`
                : `escenas.json contiene errores de esquema para ${idBeat}.`,
            })
          );
        } else if (nodoBeat.plantilla === 'custom' && !fs.existsSync(rutaArchivoBeat)) {
          reglas.push(
            crearRegla({
              id_regla: 'beat_archivo_js',
              nombre: 'Módulo custom del beat',
              es_puerta: false,
              estado: 'fallo',
              valor_actual: false,
              objetivo: `Existe ${archivoBeatRel}`,
              alcance: idBeat,
              mensaje: `${idBeat} usa plantilla "custom" pero falta proyectos/${proyecto}/${archivoBeatRel}.`,
            })
          );
        }
      } else if (!fs.existsSync(rutaArchivoBeat)) {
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
    }

    if (beatGuion) {
      const pausaBeat = Number(((Number(beatGuion.pausaPreSeg) || 0) + (Number(beatGuion.pausaPostSeg) || 0)).toFixed(3));
      if (pausaBeat > pausaMaxSeg) {
        reglas.push(
          crearRegla({
            id_regla: 'beat_pausa_excesiva',
            nombre: 'Pausa total del beat',
            es_puerta: false,
            estado: 'fallo',
            valor_actual: pausaBeat,
            objetivo: `<= ${pausaMaxSeg} s`,
            alcance: idBeat,
            mensaje: `Pausa acumulada de ${pausaBeat} s en ${idBeat} supera el techo de ${pausaMaxSeg} s.`,
          })
        );
      } else if (pausaBeat > Number((pausaMaxSeg * 0.82).toFixed(2))) {
        reglas.push(
          crearRegla({
            id_regla: 'beat_pausa_excesiva',
            nombre: 'Pausa total del beat',
            es_puerta: false,
            estado: 'alerta',
            valor_actual: pausaBeat,
            objetivo: `<= ${pausaMaxSeg} s (cerca del techo)`,
            alcance: idBeat,
            mensaje: `Pausa acumulada de ${pausaBeat} s en ${idBeat} está cerca del techo de ${pausaMaxSeg} s.`,
          })
        );
      }

      const cantidadSfx = Array.isArray(beatGuion.sfx) ? beatGuion.sfx.length : 0;
      if (cantidadSfx < sfxBeatMin || cantidadSfx > sfxBeatMax) {
        reglas.push(
          crearRegla({
            id_regla: 'beat_densidad_sfx',
            nombre: 'Cantidad de SFX en beat',
            es_puerta: false,
            estado: 'alerta',
            valor_actual: cantidadSfx,
            objetivo: `${sfxBeatMin}–${sfxBeatMax} SFX por beat`,
            alcance: idBeat,
            mensaje: `${idBeat} tiene ${cantidadSfx} SFX (rango sugerido: ${sfxBeatMin}–${sfxBeatMax}; 1 por acción física).`,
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
      const valsDomBeat = dom.porBeat && typeof dom.porBeat === 'object' ? Object.values(dom.porBeat) : [];
      const tieneDetalleDom = valsDomBeat.length > 0;
      const beatsConTitular = tieneDetalleDom
        ? valsDomBeat.filter((d) => d?.titular?.presente === true).length
        : Number(dom.evaluados) || 0;
      const beatsConVelos = tieneDetalleDom
        ? valsDomBeat.filter((d) => d?.velos?.presente === true).length
        : Number(dom.evaluados) || 0;
      const beatsConBomba = tieneDetalleDom
        ? valsDomBeat.filter((d) => d?.bomba?.evaluada === true || d?.bomba?.habilitada === true).length
        : Number(dom.evaluados) || 0;

      const desbordesTit = Array.isArray(dom.desbordesTitular) ? dom.desbordesTitular : [];
      if (beatsConTitular === 0) {
        reglas.push(
          crearRegla({
            id_regla: 'titular_margenes_dom',
            nombre: 'Titular: ancho y márgenes DOM (720×1280)',
            es_puerta: false,
            estado: 'omitida',
            valor_actual: 'N/A',
            objetivo: '0 titulares con width > 620 px, left < 40 px o right > 680 px (cuando titular está activo)',
            alcance: 'global',
            mensaje: `Funcionalidad desactivada (titular: false en los ${dom.evaluados} beat(s) evaluados; puerta omitida / N/A).`,
          })
        );
      } else {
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
                : `Todos los titulares activos evaluados (${beatsConTitular}/${dom.evaluados}) respetan width <= 620 px y márgenes [40..680] px.`,
          })
        );
      }

      const fallosVelos = Array.isArray(dom.fallosVelos) ? dom.fallosVelos : [];
      if (beatsConVelos === 0) {
        reglas.push(
          crearRegla({
            id_regla: 'velos_zorder_dom',
            nombre: 'Velos protectores: z-order DOM',
            es_puerta: false,
            estado: 'omitida',
            valor_actual: 'N/A',
            objetivo: 'Velos encima de escena/mundo y debajo del titular (cuando velos está activo)',
            alcance: 'global',
            mensaje: `Funcionalidad desactivada (velos: false en los ${dom.evaluados} beat(s) evaluados; puerta omitida / N/A).`,
          })
        );
      } else {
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
                : `Z-order de velos protectores verificado correctamente en ${beatsConVelos}/${dom.evaluados} beat(s) activos.`,
          })
        );
      }

      const fallosBomba = Array.isArray(dom.fallosBomba) ? dom.fallosBomba : [];
      if (beatsConBomba === 0) {
        reglas.push(
          crearRegla({
            id_regla: 'bomba_visibilidad_solape',
            nombre: 'Sellos bomba: visibilidad y no solapamiento',
            es_puerta: false,
            estado: 'omitida',
            valor_actual: 'N/A',
            objetivo: 'Opacidad >= 0.70 en tBomba+0.35s y bomba.top >= titular.bottom - 4 (cuando bomba está activa)',
            alcance: 'global',
            mensaje: `Funcionalidad desactivada (bomba: false en los ${dom.evaluados} beat(s) evaluados; puerta omitida / N/A).`,
          })
        );
      } else {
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
                : `Sellos bomba activos (${beatsConBomba}/${dom.evaluados}) visibles (>= 0.70) y sin solapamiento con el titular.`,
          })
        );
      }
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
            estado: 'omitida',
            valor_actual: 'N/A',
            objetivo: '< 0.02 si declara bucle',
            alcance: 'global',
            mensaje: declaraBucle
              ? 'Bucle declarado pendiente de captura completa (primer y último beat; omitida / N/A).'
              : 'El proyecto no declara bucle visual (regla omitida / N/A).',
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
    const PUERTAS_AUDIO_FINAL = new Set(['audio_lufs_pico', 'audio_ducking_voz_musica', 'audio_rango_dinamico_lra', 'audio_efectos_audibles']);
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

      const tieneEtiquetados3d = (Number(informeRevisor3d.etiquetadosDetectados) || 0) > 0;
      reglas.push(
        crearRegla({
          id_regla: 'revisor_3d_encuadre',
          nombre: 'Revisor 3D: encuadre de sujetos etiquetados',
          es_puerta: false,
          estado: !tieneEtiquetados3d ? 'omitida' : fueraORecortados.length > 0 ? 'alerta' : 'aprobado',
          valor_actual: !tieneEtiquetados3d ? 'N/A' : fueraORecortados.length,
          objetivo: '0 sujetos etiquetados recortados o fuera de cuadro',
          alcance: 'global',
          mensaje:
            fueraORecortados.length > 0
              ? `${fueraORecortados.length} incidencia(s) de encuadre 3D: ${fueraORecortados.slice(0, 5).map((x) => `${x.beat}@${x.p}:${x.tipo}(${x.sujeto || x.objeto || 'escena'})`).join(', ')}.`
              : tieneEtiquetados3d
                ? `Encuadre 3D correcto (${informeRevisor3d.etiquetadosDetectados} sujeto(s) etiquetado(s) revisados).`
                : 'Sin objetos etiquetados con etiquetar() en escena (revisión de encuadre omitida / N/A).',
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

  // Guardián de Voz TTS (informativo, no bloqueante): lee salida/<id>/diagnostico_voz.json si existe.
  if (soloGuionAudio) {
    const diagVoz = leerJsonOpcional(path.join(carpetaSalida, 'diagnostico_voz.json'));
    if (diagVoz && diagVoz.resumen) {
      const nCortes = Number(diagVoz.resumen.beatsConCorte || 0);
      const nPausas = Number(diagVoz.resumen.beatsConPausaAnomala || 0);
      const afectados = Array.isArray(diagVoz.resumen.beatsAfectados) ? diagVoz.resumen.beatsAfectados : [];
      reglas.push({
        id_regla: 'diagnostico_voz_tts',
        nombre: 'Guardián de voz TTS (cortes y pausas)',
        es_puerta: false,
        estado: nCortes > 0 || nPausas > 0 ? 'alerta' : 'aprobado',
        valor_actual: `${nCortes} corte(s), ${nPausas} pausa(s)`,
        objetivo: '0 cortes, 0 pausas anómalas',
        alcance: 'audio',
        mensaje:
          nCortes > 0 || nPausas > 0
            ? `Revisar ${afectados.join(', ')}${diagVoz.comandoSugerido ? ` · Sugerido: ${diagVoz.comandoSugerido}` : ''}`
            : 'Sin frases truncadas ni pausas internas anómalas detectadas.',
      });
    }
  }

  // Texto o voz hechos por el dueño: lo que él aprobó no se juzga. Lo demás se mide igual.
  const delDueno = reglasDelDueno(proyecto);
  for (const r of reglas) {
    if (!r || !delDueno.has(r.id_regla) || !['fallo', 'alerta'].includes(r.estado)) continue;
    Object.assign(r, { estado_original: r.estado, estado: 'omitida', es_puerta: false, mensaje: `Lo hizo y aprobó el dueño. ${r.mensaje || ''}` });
  }

  // Motor calificador: reglas de estilo/viralidad/duración NO son puertas; son calificaciones,
  // salvo las puertas exigidas explícitamente por el perfil activo (`puertasForzadasPorPerfil`).
  for (const r of reglas) {
    if (!r || r.estado === 'omitida' || !esCalificacion(r.id_regla) || puertasForzadasPorPerfil.has(r.id_regla)) continue;
    const origEstado = r.estado;
    const calificacion = origEstado === 'fallo' ? 0 : origEstado === 'alerta' ? 55 : Number.isFinite(Number(r.calificacion)) ? clamp01x100(Number(r.calificacion)) : 100;
    r.estado_original = origEstado;
    r.estado = 'calificada';
    r.es_puerta = false;
    r.calificacion = calificacion;
  }

  function clamp01x100(n) { return Math.min(100, Math.max(0, n)); }

  const puertas = reglas.filter((r) => r.es_puerta && r.estado !== 'omitida');
  const puertasAprobadas = puertas.filter((r) => r.estado === 'aprobado').length;
  const puertasTotales = puertas.length;
  const reglasAprobadas = reglas.filter((r) => r.estado === 'aprobado').length;
  const reglasOmitidas = reglas.filter((r) => r.estado === 'omitida').length;
  // reglas_alerta / reglas_fallo cuentan SOLO puertas duras; las calificaciones y omitidas no bloquean.
  const reglasAlerta = puertas.filter((r) => r.estado === 'alerta').length;
  const reglasFallo = puertas.filter((r) => r.estado === 'fallo').length;

  const estadoGeneral =
    reglasFallo > 0 ? 'fallo' : reglasAlerta > 0 ? 'alerta' : 'aprobado';

  const informeVerBeats = !soloGuionAudio
    ? leerJsonOpcional(path.join(rutas.carpetaSalida, 'ver_beats_congelamiento.json'))
    : null;

  const guionHash = fs.existsSync(rutas.archivoGuionJson)
    ? crypto.createHash('sha256').update(fs.readFileSync(rutas.archivoGuionJson)).digest('hex')
    : null;
  const guionCongeladoEn = new Date().toISOString();

  const resultado = {
    version: 'qa/1',
    guionHash,
    guionCongeladoEn,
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
      reglas_omitidas: reglasOmitidas,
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
    retencion_engagement: {
      puntaje_100: puntajeRetEng100,
      palancas: palancasRetEng,
      reenganches_detectados: beatsConReenganche,
      disparadores_comentarios: indicesDisparador.map((d) => d.id),
      recomendaciones: recomendacionesRetEng,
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
    `[qa${soloGuionAudio ? ':guion-audio' : ''}] ${proyecto}: ${puertasAprobadas}/${puertasTotales} puertas aprobadas` +
      (reglasOmitidas > 0 ? ` (${reglasOmitidas} N/A omitidas)` : '') +
      ` (estado=${estadoGeneral}, Fórmula: ${puntajeFormula100 ?? 'N/D'}/100, Ret/Eng: ${puntajeRetEng100 ?? 'N/D'}/100, ` +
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
  // La Compuerta 1 solo lee texto y tiempos; el QA completo mide imagen y audio.
  if (!process.argv.includes('--solo-guion-audio')) await (await import('./en_colab.mjs')).pasarAColab(import.meta.url);
  ejecutarCLI();
}
