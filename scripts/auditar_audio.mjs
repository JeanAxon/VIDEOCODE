#!/usr/bin/env node
/**
 * Auditoría objetiva de audio y subtítulos karaoke para VIDEOCODE (0 tokens).
 * Mide:
 *   1. Pico real (True Peak dBFS) y sonoridad integrada (LUFS) vía ffmpeg ebur128.
 *   2. Relación real voz vs música con ducking durante los tramos de voz + validación de ducking.
 *   3. Solapamiento temporal, duración nula y riesgo de colisión visual en subtítulos karaoke (`anclasPalabras.js`).
 *   4. WPM real + velocidadVoz aplicada dentro de [velocidadMin..velocidadMax] (reglas/limites_duros.json).
 *   5. Efectos de sonido: ninguno perdido, tapado por la voz o la música, ni más fuerte que la voz.
 *
 * IMPORTANTE: Esta auditoría objetiva NO sustituye una escucha humana antes de publicar.
 *
 * Uso:
 *   node scripts/auditar_audio.mjs --proyecto=<id> [--json]
 */
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { cargarLimitesDuros, resolverPerfilProyecto } from './limites_duros.mjs';
import {
  RAIZ_REPO as RAIZ,
  leerJsonOpcional,
  resolverRutasProyecto,
  rutaRelativaRepo as rutaRelativa,
} from './nucleo_proyectos.mjs';
import { nombreInforme, revisarEfectos } from './efectos_sonido.mjs';

const __filename = fileURLToPath(import.meta.url);

const NO_SEPARAR = new Set([
  'el', 'la', 'los', 'las', 'un', 'una', 'unos', 'unas', 'de', 'del', 'al', 'a', 'en',
  'con', 'por', 'para', 'sin', 'tu', 'su', 'sus', 'mi', 'y', 'o', 'ni', 'no', 'si',
  'es', 'son', 'se', 'le', 'lo', 'te', 'que',
]);

function norm(s) {
  return String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9$]+/g, '');
}

function medirEbur128(rutaAudio) {
  if (!rutaAudio || !fs.existsSync(rutaAudio)) return null;
  const res = spawnSync('ffmpeg', ['-hide_banner', '-i', rutaAudio, '-af', 'ebur128=peak=true', '-f', 'null', '-'], {
    encoding: 'utf8',
    maxBuffer: 16 * 1024 * 1024,
    windowsHide: true,
  });
  const err = res.stderr || '';
  const num = (re) => {
    const m = err.match(re);
    return m ? Number(m[1]) : null;
  };
  return {
    lufs: num(/Integrated loudness:\s*\r?\n\s*I:\s*(-?\d+(?:\.\d+)?)\s*LUFS/),
    lra: num(/Loudness range:\s*\r?\n\s*LRA:\s*(-?\d+(?:\.\d+)?)\s*LU/),
    truePeak: num(/True peak:\s*\r?\n\s*Peak:\s*(-?\d+(?:\.\d+)?)\s*dBFS/),
  };
}

function medirRmsMedioDb(rutaAudio) {
  if (!rutaAudio || !fs.existsSync(rutaAudio)) return null;
  const res = spawnSync('ffmpeg', ['-hide_banner', '-i', rutaAudio, '-af', 'volumedetect', '-f', 'null', '-'], {
    encoding: 'utf8',
    maxBuffer: 16 * 1024 * 1024,
    windowsHide: true,
  });
  const err = res.stderr || '';
  const m = err.match(/mean_volume:\s*(-?\d+(?:\.\d+)?)\s*dB/);
  return m ? Number(m[1]) : null;
}

function agruparBloquesKaraoke(palabras) {
  const bloques = [];
  let actual = [];
  let lenActual = 0;
  const cerrar = () => {
    if (actual.length > 0) {
      bloques.push({ palabras: actual, t0: actual[0].t0, t1: actual[actual.length - 1].t1 });
      actual = [];
      lenActual = 0;
    }
  };
  for (let i = 0; i < palabras.length; i += 1) {
    const w = palabras[i];
    if (i > 0 && w.t0 - palabras[i - 1].t1 > 0.35) cerrar();
    const nuevoLen = actual.length === 0 ? w.txt.length : lenActual + 1 + w.txt.length;
    if (actual.length >= 3 || (actual.length >= 1 && nuevoLen > 16)) {
      if (actual.length >= 2 && NO_SEPARAR.has(norm(actual[actual.length - 1].txt))) {
        const mov = actual.pop();
        cerrar();
        actual.push(mov, w);
        lenActual = mov.txt.length + 1 + w.txt.length;
      } else {
        cerrar();
        actual.push(w);
        lenActual = w.txt.length;
      }
    } else {
      actual.push(w);
      lenActual = nuevoLen;
    }
    if (/[.?!:]$/.test(w.txt)) cerrar();
  }
  cerrar();
  return bloques;
}

async function auditarSubtitulosKaraoke(carpetaProyecto, limites) {
  const rutaAnclas = path.join(carpetaProyecto, 'utileria', 'anclasPalabras.js');
  if (!fs.existsSync(rutaAnclas)) {
    return { disponible: false, errores: [], avisos: [], totalPalabras: 0, bloquesAnalizados: 0 };
  }

  const mod = await import(`${pathToFileURL(rutaAnclas).href}?t=${Date.now()}`);
  const anclas = mod.ANCLAS || {};
  const maxSolape = limites?.audioObjetivo?.solapamientoSubtitulosMaxSeg ?? 0.015;
  const anchoCaja = limites?.audioObjetivo?.anchoCajaSubtitulosPx ?? 620;

  const errores = [];
  const avisos = [];
  let totalPalabras = 0;
  let bloquesAnalizados = 0;

  for (const [idBeat, datos] of Object.entries(anclas)) {
    const palabras = Array.isArray(datos?.palabras) ? datos.palabras : [];
    totalPalabras += palabras.length;

    for (let i = 0; i < palabras.length; i++) {
      const w = palabras[i];
      const txt = String(w.txt || '');
      if (!Number.isFinite(w.t0) || !Number.isFinite(w.t1) || w.t1 <= w.t0) {
        errores.push(`${idBeat}: palabra "${txt}" con tiempo inválido (t0=${w.t0}, t1=${w.t1}).`);
      }
      if (i > 0) {
        const prev = palabras[i - 1];
        const solape = prev.t1 - w.t0;
        if (solape > maxSolape) {
          errores.push(
            `${idBeat}: solapamiento temporal de ${(solape * 1000).toFixed(0)} ms entre "${prev.txt}" (t1=${prev.t1}) y "${txt}" (t0=${w.t0}).`
          );
        }
      }
      // Detectar palabras pegadas sin espacio (p. ej. "oVACACIONES" o "hola,mundo")
      if (/[a-záéíóúñ][A-ZÁÉÍÓÚÑ]{2,}|[,.;:?!][A-Za-zÁÉÍÓÚÑáéíóúñ]/.test(txt)) {
        errores.push(`${idBeat}: posible palabra pegada sin espacio en anclas: "${txt}".`);
      }
    }

    // Simular agrupación karaoke y revisar desbordamiento de ancho
    const bloques = agruparBloquesKaraoke(palabras);
    bloquesAnalizados += bloques.length;
    for (const b of bloques) {
      const txtBloque = b.palabras.map((w) => w.txt.toUpperCase()).join(' ');
      const fs = txtBloque.length > 13 ? Math.max(36, Math.round(50 * (13 / txtBloque.length))) : 50;
      const anchoEst = txtBloque.length * fs * 0.62 + (b.palabras.length - 1) * 20;
      if (anchoEst > anchoCaja + 30) {
        avisos.push(
          `${idBeat}: bloque karaoke "${txtBloque}" podría acercarse al borde (${Math.round(anchoEst)}px vs caja ${anchoCaja}px).`
        );
      }
    }
  }

  return {
    disponible: true,
    errores,
    avisos,
    totalPalabras,
    bloquesAnalizados,
  };
}

/**
 * Ejecuta la auditoría objetiva de audio para un proyecto y guarda `salida/<id>/auditoria_audio.json`.
 */
export async function auditarAudio({ proyecto, silencioso = false, json = false } = {}) {
  if (!proyecto) throw new Error('Indica --proyecto=<id> para ejecutar auditar_audio.');
  const limitesBase = cargarLimitesDuros();
  const rutas = resolverRutasProyecto(proyecto, RAIZ);
  const guion = leerJsonOpcional(rutas.archivoGuionJson);
  const proyectoJson = leerJsonOpcional(rutas.archivoProyectoJson);
  const { nombrePerfil, limitesEfectivos: limites } = resolverPerfilProyecto({
    guion,
    proyectoJson,
    limites: limitesBase,
    proyectoId: proyecto,
  });
  const tiempos = leerJsonOpcional(path.join(rutas.carpetaSalida, 'audio_tiempos.json'));

  const rutaPro = path.join(rutas.carpetaSalida, 'mezcla_pro.wav');
  const rutaBase = path.join(rutas.carpetaSalida, 'mezcla.wav');
  const rutaAudioAnalizado = fs.existsSync(rutaPro) ? rutaPro : fs.existsSync(rutaBase) ? rutaBase : null;

  // 1) LUFS y True Peak
  const ebur = medirEbur128(rutaAudioAnalizado);
  const limAud = limites?.audioObjetivo || {};
  const lufsMin = limAud.lufsMin ?? -16.5;
  const lufsMax = limAud.lufsMax ?? -12.5;
  const tpMax = limAud.truePeakMaxDbfs ?? -1.0;
  const lraMinRaw = Number(limAud.lraMin);
  const exigirLra = Number.isFinite(lraMinRaw) && lraMinRaw > 0;
  const lraMin = exigirLra ? lraMinRaw : null;

  let okLufsPico = true;
  let detalleLufsPico = 'Sin mezcla generada aún.';
  if (ebur && ebur.lufs !== null && ebur.truePeak !== null) {
    const lufsOk = ebur.lufs >= lufsMin && ebur.lufs <= lufsMax;
    const tpOk = ebur.truePeak <= tpMax;
    okLufsPico = lufsOk && tpOk;
    detalleLufsPico = `LUFS=${ebur.lufs} (objetivo ${lufsMin}..${lufsMax}), TruePeak=${ebur.truePeak} dBFS (máx ${tpMax} dBFS)`;
  }
  const lraValor = ebur?.lra ?? null;
  const okLra = !exigirLra ? true : !rutaAudioAnalizado ? false : lraValor !== null && lraValor >= lraMin;
  const detalleLra = !exigirLra
    ? 'Regla LRA no exigida en este perfil.'
    : rutaAudioAnalizado
      ? `LRA=${lraValor ?? 'N/D'} LU (objetivo >= ${lraMin} LU)`
      : 'Sin mezcla generada aún.';

  // 2) WPM real + velocidadVoz aplicada (no "sin aceleración"; `atempo` está permitido en [velocidadMin..velocidadMax]).
  //    Preferir el valor realmente aplicado (audio_tiempos.velocidadVoz) sobre lo declarado en guion.json.
  const velAplicada = tiempos?.velocidadVoz;
  const velDeclarada = guion?.voz?.velocidadVoz;
  const velVoz = Number.isFinite(Number(velAplicada))
    ? Number(velAplicada)
    : Number.isFinite(Number(velDeclarada))
      ? Number(velDeclarada)
      : (limites?.voz?.velocidadObjetivo ?? 1.0);
  const vMin = limites?.voz?.velocidadMin ?? 1.0;
  const vMax = limites?.voz?.velocidadMax ?? 1.06;
  const velOk = Number.isFinite(velVoz) && velVoz >= vMin && velVoz <= vMax;

  let palabrasTotales = 0;
  for (const b of guion?.beats || []) {
    palabrasTotales += String(b.texto || '').trim().split(/\s+/).filter(Boolean).length;
  }
  const durTotal = Number(tiempos?.duracionTotalSeg || 0);
  const wpmReal = durTotal > 0 ? Number(((palabrasTotales / durTotal) * 60).toFixed(1)) : null;
  const wpmMin = limites?.voz?.wpmMin ?? 150;
  const wpmMax = limites?.voz?.wpmMax ?? 180;
  // `exigirLimitesDuracion` (reglas/limites_duros.json): si false (defecto), el guion dura lo que
  // necesite; `wpmReal` se informa pero NO bloquea. `velocidadVoz` sigue en [velocidadMin..velocidadMax].
  const exigirLimitesDuracion =
    limites?.voz?.exigirLimitesDuracion === true || limites?.exigirLimitesDuracion === true;
  const wpmOk = !exigirLimitesDuracion
    ? true
    : wpmReal === null
      ? true
      : wpmReal >= wpmMin && wpmReal <= wpmMax;
  const okWpmSinAceleracion = velOk && wpmOk;

  // 3) Voz vs música con ducking real
  let vozRmsDb = null;
  const muestrasVoz = (tiempos?.beats || []).filter((b) => b.archivoVoz).slice(0, 5);
  const rmsLista = [];
  for (const b of muestrasVoz) {
    const r = medirRmsMedioDb(path.join(RAIZ, b.archivoVoz));
    if (r !== null) rmsLista.push(r);
  }
  if (rmsLista.length > 0) {
    vozRmsDb = Number((rmsLista.reduce((a, b) => a + b, 0) / rmsLista.length).toFixed(2));
  }

  let musicaRmsDb = null;
  const rutaMusRel = guion?.musica?.archivo || tiempos?.musica?.archivo || null;
  if (rutaMusRel) {
    musicaRmsDb = medirRmsMedioDb(path.join(RAIZ, rutaMusRel));
  }

  const volMusDb = Number.isFinite(Number(guion?.musica?.volumenDb)) ? Number(guion.musica.volumenDb) : -8;
  const dk = guion?.musica?.ducking || {};
  const dkLim = limites?.musica?.ducking || {};
  const dkConfigOk =
    (dk.threshold === undefined || (Number(dk.threshold) >= dkLim.thresholdMin && Number(dk.threshold) <= dkLim.thresholdMax)) &&
    (dk.ratio === undefined || (Number(dk.ratio) >= dkLim.ratioMin && Number(dk.ratio) <= dkLim.ratioMax));

  // Atenuación real de ducking: en mezcla_pro usa duckingVozDb (defecto -8.5 dB) durante voz; en mezcla base depende de ratio/threshold
  const usaMezclaPro = Boolean(rutaAudioAnalizado && path.basename(rutaAudioAnalizado) === 'mezcla_pro.wav');
  const duckPro = Number.isFinite(Number(guion?.musica?.duckingVozDb))
    ? Math.max(-14, Math.min(-4, Number(guion.musica.duckingVozDb)))
    : -8.5;
  const atenuacionDuckingDb = usaMezclaPro ? duckPro : dk.ratio ? -Math.min(10, (Number(dk.ratio) - 1) * 2.2) : -6.0;
  const musicaDuranteVozDb =
    musicaRmsDb !== null ? Number((musicaRmsDb + volMusDb + atenuacionDuckingDb).toFixed(2)) : null;
  // La música compuesta a medida no existe como archivo: su relación con la voz la mide la mezcla en los buses reales.
  const informeMezcla = usaMezclaPro ? leerJsonOpcional(path.join(rutas.carpetaSalida, nombreInforme(false))) : null;
  const medidaReal = Number.isFinite(informeMezcla?.vozMusicaDb) ? informeMezcla.vozMusicaDb : null;
  const relacionVozMusicaDb =
    medidaReal ?? (vozRmsDb !== null && musicaDuranteVozDb !== null
      ? Number((vozRmsDb - musicaDuranteVozDb).toFixed(2))
      : null);
  const relMin = limAud.relacionVozMusicaMinDb ?? 6.0;
  const okRelacionNivel = relacionVozMusicaDb === null ? true : relacionVozMusicaDb >= relMin;
  const okDucking = dkConfigOk && okRelacionNivel;

  // 4) Subtítulos karaoke
  const karaoke = await auditarSubtitulosKaraoke(rutas.carpetaProyecto, limites);
  const okKaraoke = karaoke.errores.length === 0;

  // 5) Efectos de sonido, medidos dentro de la mezcla final
  const efectos = revisarEfectos({
    proyecto, guion, tiempos, dirProyecto: rutas.carpetaProyecto, dirSalida: rutas.carpetaSalida, limites: limAud,
    reducido: proyectoJson?.movimientoReducido === true,
  });

  const puertas = [
    {
      id: 'audio_efectos_audibles',
      ok: efectos.ok,
      valor: { total: efectos.total, tapados: efectos.tapados.length, excesivos: efectos.excesivos.length },
      objetivo: 'Todos los efectos con archivo, audibles y sin pisar la voz',
      mensaje: [...efectos.errores, ...efectos.avisos].join(' | ') || `Efectos correctos (${efectos.total}).`,
    },
    {
      id: 'audio_wpm_sin_aceleracion',
      ok: okWpmSinAceleracion,
      valor: { velocidadVoz: velVoz, wpm: wpmReal },
      objetivo: `velocidadVoz en [${vMin}..${vMax}] (objetivo ${limites?.voz?.velocidadObjetivo ?? 1.0}) y WPM en [${wpmMin}..${wpmMax}]`,
      mensaje: okWpmSinAceleracion
        ? `Ritmo correcto (velocidadVoz=${velVoz}, WPM=${wpmReal ?? 'N/D'}).`
        : `Fallo en ritmo/velocidad: velocidadVoz=${velVoz} (permitido ${vMin}..${vMax}), WPM=${wpmReal ?? 'N/D'} (objetivo ${wpmMin}..${wpmMax}).`,
    },
    {
      id: 'audio_ducking_voz_musica',
      ok: okDucking,
      valor: { vozRmsDb, musicaDuranteVozDb, relacionVozMusicaDb, ducking: dk },
      objetivo: `Relación voz/música >= ${relMin} dB y ducking dentro de limites_duros.json`,
      mensaje: okDucking
        ? `Voz clara sobre música (relación ${medidaReal === null ? 'estimada' : 'medida'} ${relacionVozMusicaDb ?? 'N/D'} dB >= ${relMin} dB, ducking válido).`
        : `Mezcla/ducking fuera de rango: relación voz/música=${relacionVozMusicaDb ?? 'N/D'} dB (mín ${relMin} dB), ducking=${JSON.stringify(dk)} (threshold ${dkLim.thresholdMin}..${dkLim.thresholdMax}, ratio ${dkLim.ratioMin}..${dkLim.ratioMax}).`,
    },
    {
      id: 'audio_lufs_pico',
      ok: okLufsPico,
      valor: ebur,
      objetivo: `LUFS en [${lufsMin}..${lufsMax}], TruePeak <= ${tpMax} dBFS`,
      mensaje: okLufsPico
        ? `Niveles maestros correctos: ${detalleLufsPico}.`
        : `Niveles maestros fuera de rango: ${detalleLufsPico}. Ejecuta mezcla:pro.`,
    },
    ...(exigirLra
      ? [
          {
            id: 'audio_rango_dinamico_lra',
            ok: okLra,
            valor: { lra: lraValor },
            objetivo: `LRA >= ${lraMin} LU (no comprimir la mezcla a 1.4–1.9 LU)`,
            mensaje: okLra
              ? `Rango dinámico correcto: ${detalleLra}.`
              : `Rango dinámico insuficiente: ${detalleLra}. Abre la mezcla (menos compresión/limitación, variar intensidad voz-música).`,
          },
        ]
      : []),
    {
      id: 'audio_subtitulos_karaoke',
      ok: okKaraoke,
      valor: { totalPalabras: karaoke.totalPalabras, errores: karaoke.errores.length, avisos: karaoke.avisos.length },
      objetivo: '0 solapamientos temporales ni palabras pegadas en anclasPalabras.js',
      mensaje: okKaraoke
        ? `Subtítulos karaoke limpios (${karaoke.totalPalabras} palabras, ${karaoke.bloquesAnalizados} bloques).`
        : `Subtítulos karaoke con ${karaoke.errores.length} error(es): ${karaoke.errores.slice(0, 3).join(' | ')}`,
    },
  ];

  const okGeneral = puertas.every((p) => p.ok);
  const informe = {
    version: 'auditoria_audio/1',
    proyecto,
    perfil: nombrePerfil,
    generadoEn: new Date().toISOString(),
    archivoAudioAnalizado: rutaAudioAnalizado ? rutaRelativa(rutaAudioAnalizado) : null,
    ok: okGeneral,
    requiereEscuchaHumana: true,
    avisoEscuchaHumana:
      'OBLIGATORIO ANTES DE PUBLICAR: esta auditoría objetiva NO sustituye una escucha humana completa de mezcla_pro.wav (verificar pronunciación TTS, naturalidad y cortes musicales).',
    puertas,
    efectos,
    karaoke,
  };

  fs.mkdirSync(rutas.carpetaSalida, { recursive: true });
  const rutaOut = path.join(rutas.carpetaSalida, 'auditoria_audio.json');
  fs.writeFileSync(rutaOut, `${JSON.stringify(informe, null, 2)}\n`, 'utf8');

  if (json) {
    console.log(JSON.stringify(informe, null, 2));
  } else if (!silencioso) {
    console.log(`[auditar_audio] ${proyecto}: ${okGeneral ? 'OK' : 'FALLO'} (${puertas.filter((p) => p.ok).length}/${puertas.length} puertas)`);
    for (const p of puertas) {
      console.log(`  ${p.ok ? '✓' : '✗'} [${p.id}] ${p.mensaje}`);
    }
    console.log(`  ℹ ${informe.avisoEscuchaHumana}`);
  }

  return informe;
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const args = process.argv.slice(2);
  let proyecto = null;
  let json = false;
  for (const a of args) {
    if (a.startsWith('--proyecto=')) proyecto = a.slice('--proyecto='.length).trim();
    if (a === '--json') json = true;
  }
  if (!proyecto) {
    console.error('Uso: node scripts/auditar_audio.mjs --proyecto=<id> [--json]');
    process.exit(1);
  }
  const res = await auditarAudio({ proyecto, json });
  if (!res.ok) process.exit(1);
}
