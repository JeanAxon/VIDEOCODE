#!/usr/bin/env node
/**
 * Estado automático de planes maestros (0 tokens) y compuertas duras para VIDEOCODE.
 * Deduce el avance real desde el disco y reescribe el bloque
 * <!-- AUTO:ESTADO_PLAN:INICIO --> ... <!-- AUTO:ESTADO_PLAN:FIN -->
 * en proyectos/<id>/PLAN_MAESTRO_<id>.md para que cualquier LLM retome
 * en 1 segundo sin escanear archivos ni gastar tokens.
 *
 * Uso:
 *   node scripts/estado_plan.mjs --proyecto=<id>
 *   node scripts/estado_plan.mjs --proyecto=<id> --visto=1-6|7-12|13-18|19-22|mp4|todo
 *   node scripts/estado_plan.mjs --proyecto=<id> --reiniciar-visual
 *   node scripts/estado_plan.mjs --todos
 */
import { motivosRitmo } from './auditoria_ritmo.mjs';
import { motivosVisual } from './auditoria_visual.mjs';
import { motivosPiezas } from './piezas.mjs';
import { motivosJuezDireccion } from './juez_direccion.mjs';
import { motivosEstetica } from './medidor_estetico.mjs';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { cargarLimitesDuros, registrarUsoForzar, exigirHumanoParaForzar, calcularHashUtileria, resolverPerfilProyecto } from './limites_duros.mjs';
import { asegurarSnapshotAntesDeReescribir } from './snapshots.mjs';
import { detectarModoDeclarativo, leerEscenasProyecto } from './nucleo_proyectos.mjs';
import { calcularHashBeatDeclarativo } from './esquema_escenas.mjs';
import { revisaDueno } from './pasos.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const RAIZ = path.resolve(__dirname, '..');

const MARCA_INI = '<!-- AUTO:ESTADO_PLAN:INICIO -->';
const MARCA_FIN = '<!-- AUTO:ESTADO_PLAN:FIN -->';
const BASELINE_TOKENS = 545827; // cuenta_congelada

function leerJson(ruta) {
  try {
    if (!fs.existsSync(ruta)) return null;
    return JSON.parse(fs.readFileSync(ruta, 'utf8').replace(/^\uFEFF/, ''));
  } catch {
    return null;
  }
}

function hashArchivo(ruta) {
  if (!fs.existsSync(ruta)) return null;
  return crypto.createHash('sha1').update(fs.readFileSync(ruta)).digest('hex').slice(0, 12);
}

export function hashGrupoBeats(dirProyecto, inicio, fin) {
  const h = crypto.createHash('sha1');
  const hashesPorBeat = {};
  let existen = 0;
  let sospechososTiempo = 0;
  let maxMtimeMs = 0;
  const total = fin - inicio + 1;
  const rutasBeats = [];
  const esDeclarativo = detectarModoDeclarativo(dirProyecto);
  const escenas = esDeclarativo ? leerEscenasProyecto(dirProyecto) : null;
  const rutaEscenas = path.join(dirProyecto, 'escenas.json');
  const mtimeEscenas = esDeclarativo && fs.existsSync(rutaEscenas) ? fs.statSync(rutaEscenas).mtimeMs : 0;

  for (let n = inicio; n <= fin; n++) {
    const id = `beat_${String(n).padStart(2, '0')}`;
    const f = path.join(dirProyecto, 'beats', `${id}.js`);
    rutasBeats.push({ n, id, ruta: esDeclarativo ? rutaEscenas : f });

    if (esDeclarativo && escenas && Array.isArray(escenas.beats)) {
      const nodoBeat = escenas.beats.find((b) => b && b.id === id);
      if (nodoBeat) {
        existen++;
        if (mtimeEscenas > maxMtimeMs) maxMtimeMs = mtimeEscenas;
        let hashBeat = calcularHashBeatDeclarativo(escenas, id);
        if (nodoBeat.plantilla === 'custom' && fs.existsSync(f)) {
          const stat = fs.statSync(f);
          if (stat.mtimeMs > maxMtimeMs) maxMtimeMs = stat.mtimeMs;
          const txtCustom = fs.readFileSync(f, 'utf8');
          hashBeat = crypto.createHash('sha256').update(`${hashBeat}|${txtCustom}`).digest('hex');
        }
        const hashCorto = hashBeat.slice(0, 12);
        h.update(`${n}:${hashBeat}`);
        hashesPorBeat[id] = hashCorto;
      } else {
        h.update(`${n}:FALTA`);
        hashesPorBeat[id] = 'FALTA';
      }
      continue;
    }

    if (fs.existsSync(f)) {
      existen++;
      const stat = fs.statSync(f);
      if (stat.mtimeMs > maxMtimeMs) maxMtimeMs = stat.mtimeMs;
      const txt = fs.readFileSync(f, 'utf8');
      h.update(`${n}:${txt}`);
      hashesPorBeat[id] = crypto.createHash('sha1').update(txt).digest('hex').slice(0, 12);
      const tramos = [...txt.matchAll(/tramo\s*\(\s*t\s*,\s*([0-9.]+)\s*,\s*([0-9.]+)/g)].map((m) => Number(m[2]));
      if (tramos.length >= 2 && Math.max(...tramos) <= 0.95 && !/tBomba/.test(txt)) {
        sospechososTiempo++;
      }
    } else {
      h.update(`${n}:FALTA`);
      hashesPorBeat[id] = 'FALTA';
    }
  }
  return { hash: h.digest('hex').slice(0, 12), hashesPorBeat, existen, total, sospechososTiempo, maxMtimeMs, rutasBeats };
}

export function calcularTandas(totalBeats) {
  const limites = cargarLimitesDuros();
  const tamDefecto = limites?.tandas?.tamanoPorDefecto || 6;
  const tamDiv5 = limites?.tandas?.tamanoSiDivisiblePor5 || 5;
  const n = Math.max(1, totalBeats || 22);
  if (n <= tamDefecto) return [[1, n]];
  const tam = n % 5 === 0 ? tamDiv5 : tamDefecto;
  const tandas = [];
  let i = 1;
  while (i <= n) {
    const fin = Math.min(n, i + tam - 1);
    tandas.push([i, fin]);
    i = fin + 1;
  }
  return tandas;
}

export function resolverRutaPlan(dirProyecto, proyecto) {
  const candidatas = [
    path.join(dirProyecto, `PLAN_MAESTRO_${proyecto}.md`),
    path.join(dirProyecto, 'PLAN_MAESTRO_VIRAL.md'),
    path.join(dirProyecto, 'PLAN_MAESTRO_LLM.md'),
  ];
  return candidatas.find((r) => fs.existsSync(r)) || null;
}

function claveTanda(a, b) {
  return `${a}-${b}`;
}

/**
 * Verifica que existan pruebas visuales recientes (ver_beats.png o PNGs en _ver_beats_tmp)
 * y que los beats de la tanda pasen el detector de congelamiento antes de aceptar `--visto`.
 */
function verificarEvidenciaTanda({ proyecto, dirProyecto, dirSalida, tanda }) {
  const errores = [];
  const limites = cargarLimitesDuros();
  const framesPct = (limites?.congelamiento?.framesClave || [0.08, 0.25, 0.5, 0.75, 0.92]).map((p) =>
    Math.round(p * 100)
  );

  if (tanda.existen < tanda.total) {
    errores.push(
      `La tanda ${tanda.clave} está incompleta (${tanda.existen}/${tanda.total} beats en disco). Crea los beats faltantes antes de marcar --visto=${tanda.clave}.`
    );
    return { ok: false, errores, mtimeEvidencia: 0 };
  }

  const rutaVerBeats = path.join(dirSalida, 'ver_beats.png');
  const dirTmp = path.join(dirSalida, '_ver_beats_tmp');
  const tieneHoja = fs.existsSync(rutaVerBeats);
  const mtimeHoja = tieneHoja ? fs.statSync(rutaVerBeats).mtimeMs : 0;

  // Blindaje anti-ráfaga: exigir manifiesto `salida/<id>/ver_beats_meta.json` con captura válida
  // que cubra exactamente la tanda A..B con el mismo hash actual de cada beat y archivo PNG en disco.
  const rutaMeta = path.join(dirSalida, 'ver_beats_meta.json');
  const meta = leerJson(rutaMeta);
  let capturaValida = null;
  let motivoMeta = null;
  if (!meta || !Array.isArray(meta.capturas) || meta.capturas.length === 0) {
    motivoMeta =
      `Falta el manifiesto de evidencia salida/${proyecto}/ver_beats_meta.json para la tanda ${tanda.clave}. ` +
      `Ejecuta primero: npm run ver:beats -- --proyecto=${proyecto} --beats=${tanda.a}..${tanda.b}`;
  } else {
    const candidatas = meta.capturas.filter((c) => {
      if (!c || !Array.isArray(c.beats)) return false;
      const setBeats = new Set(c.beats.map(Number));
      for (let n = tanda.a; n <= tanda.b; n++) {
        if (!setBeats.has(n)) return false;
      }
      return true;
    });
    if (candidatas.length === 0) {
      motivoMeta =
        `ver_beats_meta.json no registra ninguna captura que cubra la tanda ${tanda.clave}. ` +
        `Ejecuta: npm run ver:beats -- --proyecto=${proyecto} --beats=${tanda.a}..${tanda.b}`;
    } else {
      // Evaluar la captura más reciente que cubra la tanda
      candidatas.sort((x, y) => String(y.capturadoEn || '').localeCompare(String(x.capturadoEn || '')));
      const masReciente = candidatas[0];
      const hashesMeta = masReciente.hashesPorBeat || {};
      const beatsDesactualizados = [];
      for (let n = tanda.a; n <= tanda.b; n++) {
        const id = `beat_${String(n).padStart(2, '0')}`;
        const hashActual = tanda.hashesPorBeat?.[id];
        if (!hashesMeta[id] || hashesMeta[id] !== hashActual) {
          beatsDesactualizados.push(id);
        }
      }
      const archivosRef = [
        ...(masReciente.hojaPng ? [masReciente.hojaPng] : []),
        ...(Array.isArray(masReciente.archivosPng) ? masReciente.archivosPng : []),
      ];
      const existeImagenEnDisco = archivosRef.some((rel) => {
        const abs = path.isAbsolute(rel) ? rel : path.join(RAIZ, rel);
        return fs.existsSync(abs);
      });

      const hashUtileriaActual = calcularHashUtileria(dirProyecto).hash;
      const hashUtileriaMeta = masReciente.hashUtileria || null;
      const utileriaCambio = !hashUtileriaMeta || hashUtileriaMeta !== hashUtileriaActual;

      if (beatsDesactualizados.length > 0) {
        motivoMeta =
          `La captura registrada en ver_beats_meta.json para la tanda ${tanda.clave} está DESACTUALIZADA ` +
          `(cambió el hash de: ${beatsDesactualizados.slice(0, 6).join(', ')}). ` +
          `Vuelve a ejecutar: npm run ver:beats -- --proyecto=${proyecto} --beats=${tanda.a}..${tanda.b}`;
      } else if (utileriaCambio) {
        motivoMeta =
          `La captura registrada en ver_beats_meta.json para la tanda ${tanda.clave} quedó INVALIDADA porque cambió proyecto.js o utileria/ ` +
          `(hashUtileria captura=${hashUtileriaMeta || 'ausente'} ≠ actual=${hashUtileriaActual}). ` +
          `Vuelve a ejecutar: npm run ver:beats -- --proyecto=${proyecto} --beats=${tanda.a}..${tanda.b}`;
      } else if (!existeImagenEnDisco) {
        motivoMeta =
          `La captura de ver_beats_meta.json para ${tanda.clave} no tiene ningún archivo de imagen existente en disco. ` +
          `Vuelve a ejecutar: npm run ver:beats -- --proyecto=${proyecto} --beats=${tanda.a}..${tanda.b}`;
      } else {
        capturaValida = masReciente;
      }
    }
  }
  if (motivoMeta) {
    errores.push(motivoMeta);
  }

  // Verificar PNGs individuales por beat en _ver_beats_tmp
  let todosPngsExisten = true;
  let minMtimePng = Infinity;
  const pngsFaltantes = [];
  for (let n = tanda.a; n <= tanda.b; n++) {
    const id = `beat_${String(n).padStart(2, '0')}`;
    for (const pct of framesPct) {
      const rutaPng = path.join(dirTmp, `${id}_${pct}.png`);
      if (!fs.existsSync(rutaPng)) {
        todosPngsExisten = false;
        pngsFaltantes.push(`${id}_${pct}.png`);
      } else {
        const mt = fs.statSync(rutaPng).mtimeMs;
        if (mt < minMtimePng) minMtimePng = mt;
      }
    }
  }

  const mtimeEvidencia = capturaValida?.capturadoEn
    ? Date.parse(capturaValida.capturadoEn) || (todosPngsExisten ? Math.max(mtimeHoja, minMtimePng) : mtimeHoja)
    : (todosPngsExisten ? Math.max(mtimeHoja, minMtimePng) : mtimeHoja);
  const hojaMasReciente = tieneHoja && mtimeHoja >= tanda.maxMtimeMs - 500;
  const pngsMasRecientes = todosPngsExisten && minMtimePng >= tanda.maxMtimeMs - 500;

  if (!tieneHoja && !todosPngsExisten) {
    errores.push(
      `No existe evidencia visual (salida/${proyecto}/ver_beats.png ni PNGs completos en _ver_beats_tmp) para la tanda ${tanda.clave}. ` +
        `Ejecuta primero: npm run ver:beats -- --proyecto=${proyecto} --beats=${tanda.a}..${tanda.b}`
    );
  } else if (!capturaValida && !hojaMasReciente && !pngsMasRecientes) {
    errores.push(
      `La evidencia visual de la tanda ${tanda.clave} está DESACTUALIZADA: al menos un beat se editó después de generar ver_beats.png / _ver_beats_tmp. ` +
        `Vuelve a capturar y revisar: npm run ver:beats -- --proyecto=${proyecto} --beats=${tanda.a}..${tanda.b}`
    );
  } else if (!todosPngsExisten && pngsFaltantes.length > 0) {
    // Si ver_beats.png existe pero no hay PNGs de esta tanda en _ver_beats_tmp, alertar que esa tanda no fue capturada
    errores.push(
      `Faltan capturas en salida/${proyecto}/_ver_beats_tmp/ para la tanda ${tanda.clave} (p. ej. ${pngsFaltantes.slice(0, 3).join(', ')}). ` +
        `Ejecuta: npm run ver:beats -- --proyecto=${proyecto} --beats=${tanda.a}..${tanda.b}`
    );
  }

  // Verificar reporte de congelamiento generado por ver_beats.mjs
  const rutaCongelamiento = path.join(dirSalida, 'ver_beats_congelamiento.json');
  const repCong = leerJson(rutaCongelamiento);
  if (repCong && Array.isArray(repCong.beats)) {
    const mapa = new Map(repCong.beats.map((b) => [b.id, b]));
    const congeladosTanda = [];
    const sinEvaluar = [];
    for (let n = tanda.a; n <= tanda.b; n++) {
      const id = `beat_${String(n).padStart(2, '0')}`;
      const r = mapa.get(id);
      if (!r) sinEvaluar.push(id);
      else if (r.congelado) congeladosTanda.push(`${id} (dif=${r.difMedia50_75_92}, px=${(r.pctPixelesCambiados * 100).toFixed(2)}%)`);
    }
    if (congeladosTanda.length > 0) {
      errores.push(
        `Detector de congelamiento RECHAZÓ la tanda ${tanda.clave}: beats congelados entre 50%/75%/92% -> ${congeladosTanda.join(', ')}. ` +
          `Anima fase C continua (tBomba + 0.9 s -> duracion) y vuelve a correr npm run ver:beats -- --proyecto=${proyecto} --beats=${tanda.a}..${tanda.b}`
      );
    }
    if (sinEvaluar.length > 0 && errores.length === 0) {
      errores.push(
        `Faltan resultados del detector de congelamiento para ${sinEvaluar.join(', ')} en ver_beats_congelamiento.json. ` +
          `Ejecuta: npm run ver:beats -- --proyecto=${proyecto} --beats=${tanda.a}..${tanda.b}`
      );
    }
  } else if (todosPngsExisten && errores.length === 0) {
    // Si aún no existe el reporte de congelamiento, exigir que se genere con ver:beats
    errores.push(
      `No existe salida/${proyecto}/ver_beats_congelamiento.json para verificar que la tanda ${tanda.clave} no está congelada. ` +
        `Ejecuta: npm run ver:beats -- --proyecto=${proyecto} --beats=${tanda.a}..${tanda.b}`
    );
  }

  // Riqueza visual: no aprobar tandas planas o repetitivas (métrica de ver_beats).
  const riqueza = repCong?.riqueza;
  const umbralRiqueza = 80;
  if (riqueza && Number.isFinite(Number(riqueza.puntaje)) && Number(riqueza.puntaje) < umbralRiqueza) {
    const basicos = Array.isArray(riqueza.beatsBasicos) ? riqueza.beatsBasicos : [];
    errores.push(
      `Riqueza visual insuficiente en ${proyecto}: ${riqueza.puntaje}/100 (mínimo ${umbralRiqueza})` +
        (basicos.length ? `; beats planos: ${basicos.slice(0, 6).join(', ')}` : '') +
        `. Añade profundidad, 2 props distintos y Fase C continua antes de --visto=${tanda.clave}.`
    );
  }

  return { ok: errores.length === 0, errores, mtimeEvidencia };
}

export function actualizarEstadoPlan({ proyecto, visto = null, reiniciarVisual = false, forzar = false, silencioso = false } = {}) {
  const dirProyecto = path.join(RAIZ, 'proyectos', proyecto);
  const dirSalida = path.join(RAIZ, 'salida', proyecto);
  const rutaPlan = resolverRutaPlan(dirProyecto, proyecto);
  const rutaEstado = path.join(dirProyecto, '.estado_plan.json');
  if (forzar) exigirHumanoParaForzar({ comando: 'estado_plan --visto', proyecto });

  if (!rutaPlan) {
    throw new Error(`No existe PLAN_MAESTRO_${proyecto}.md ni PLAN_MAESTRO_VIRAL.md en ${dirProyecto}`);
  }

  const estado = leerJson(rutaEstado) || { vistos: {} };
  if (!estado.vistos) estado.vistos = {};
  if (!estado.vistosMeta) estado.vistosMeta = {};

  const proyectoJson = leerJson(path.join(dirProyecto, 'proyecto.json'));
  const guionJson = leerJson(path.join(dirProyecto, 'guion.json'));
  const textoPlanInicial = fs.readFileSync(rutaPlan, 'utf8');
  const matchPlan = textoPlanInicial.match(/\b(\d+)\s+beats\b/i);
  const totalPorPlan = matchPlan ? Math.max(1, Number(matchPlan[1])) : 22;
  const totalBeats = (guionJson?.beats?.length) || (proyectoJson?.beats?.length) || totalPorPlan;
  const tandas = calcularTandas(totalBeats);

  if (reiniciarVisual) {
    asegurarSnapshotAntesDeReescribir({ proyecto, motivo: 'pre_reinicio_visual', silencioso });
    estado.vistos = {};
    estado.vistosMeta = {};
    estado.reiniciadoEn = new Date().toISOString();
  }

  // Evaluar hashes actuales por tanda
  const infoTandas = tandas.map(([a, b]) => ({
    a,
    b,
    clave: claveTanda(a, b),
    ...hashGrupoBeats(dirProyecto, a, b),
  }));

  const rutaMp4 = path.join(dirSalida, `${proyecto}.mp4`);
  const hashMp4 = hashArchivo(rutaMp4);

  // Aplicar --visto con verificación estricta de evidencia real en disco
  if (visto) {
    const tokensVisto = String(visto).split(',').map((s) => s.trim()).filter(Boolean);
    const rechazos = [];
    const motivosForzados = [];
    for (const v of tokensVisto) {
      if (v === 'todo') {
        for (const t of infoTandas) {
          const verif = verificarEvidenciaTanda({ proyecto, dirProyecto, dirSalida, tanda: t });
          if (!verif.ok && !forzar) {
            rechazos.push(...verif.errores);
          } else {
            if (!verif.ok && forzar) motivosForzados.push(...verif.errores);
            estado.vistos[t.clave] = t.hash;
            estado.vistosMeta[t.clave] = {
              hash: t.hash,
              vistoEn: new Date().toISOString(),
              mtimeEvidencia: verif.mtimeEvidencia,
              ...(forzar && !verif.ok ? { forzado: true } : {}),
            };
          }
        }
      } else if (v === 'mp4') {
        if (!hashMp4 && !forzar) {
          rechazos.push(`No existe salida/${proyecto}/${proyecto}.mp4 para marcar --visto=mp4.`);
        } else {
          if (!hashMp4 && forzar) motivosForzados.push(`No existe salida/${proyecto}/${proyecto}.mp4.`);
          estado.vistos.mp4 = hashMp4 || 'forzado';
          estado.vistosMeta.mp4 = { hash: hashMp4 || 'forzado', vistoEn: new Date().toISOString(), ...(forzar && !hashMp4 ? { forzado: true } : {}) };
        }
      } else {
        const encontrada = infoTandas.find((t) => t.clave === v);
        if (!encontrada) {
          rechazos.push(
            `Tanda inválida "--visto=${v}". Tandas válidas para ${proyecto}: ${infoTandas.map((t) => t.clave).join(', ')}, mp4.`
          );
        } else {
          const verif = verificarEvidenciaTanda({ proyecto, dirProyecto, dirSalida, tanda: encontrada });
          if (!verif.ok && !forzar) {
            rechazos.push(...verif.errores);
          } else {
            if (!verif.ok && forzar) motivosForzados.push(...verif.errores);
            estado.vistos[encontrada.clave] = encontrada.hash;
            estado.vistosMeta[encontrada.clave] = {
              hash: encontrada.hash,
              vistoEn: new Date().toISOString(),
              mtimeEvidencia: verif.mtimeEvidencia,
              ...(forzar && !verif.ok ? { forzado: true } : {}),
            };
          }
        }
      }
    }

    if (motivosForzados.length > 0) {
      registrarUsoForzar({ comando: `estado_plan --visto=${visto}`, proyecto, motivos: motivosForzados });
      if (!silencioso) {
        console.warn(
          `[estado_plan] ⚠ ADVERTENCIA: --visto=${visto} forzado en "${proyecto}" (registrado en salida/_agente/forzados.jsonl).`
        );
      }
    }

    if (rechazos.length > 0) {
      throw new Error(`[estado_plan] --visto=${visto} RECHAZADO para "${proyecto}":\n  - ${rechazos.join('\n  - ')}`);
    }
  }

  estado.actualizadoEn = new Date().toISOString();
  fs.writeFileSync(rutaEstado, JSON.stringify(estado, null, 2) + '\n', 'utf8');

  // Evidencias reales del disco
  const tieneManifiesto = Boolean(proyectoJson && guionJson && guionJson.beats?.length);
  const pistaMusica = guionJson?.musica?.pista || (guionJson?.musica?.archivo ? path.basename(guionJson.musica.archivo, '.wav') : null);
  const tiemposAudio = leerJson(path.join(dirSalida, 'audio_tiempos.json'));
  const tieneAudio = Boolean(tiemposAudio && (tiemposAudio.beats?.length || Object.keys(tiemposAudio).length));
  const tieneAnclas = fs.existsSync(path.join(dirProyecto, 'utileria', 'anclasPalabras.js'));

  const qaC1 = leerJson(path.join(dirSalida, 'qa_guion_audio.json'));
  const puntajeC1 = qaC1?.formula_stupy_doo?.puntaje_100 ?? qaC1?.puntaje ?? null;
  const puertasC1 = qaC1?.resumen ? `${qaC1.resumen.puertas_aprobadas}/${qaC1.resumen.puertas_totales}` : null;
  const c1Ok = Boolean(qaC1 && ((qaC1?.resumen?.reglas_fallo ?? 0) === 0 && (qaC1?.resumen?.estado_general === 'aprobado' || qaC1?.resumen?.estado_general === 'alerta' || qaC1.aprobado === true)));

  const tieneIndex = fs.existsSync(path.join(dirProyecto, 'index.html'));
  const tieneProyectoJs = fs.existsSync(path.join(dirProyecto, 'proyecto.js'));
  const dirUtileria = path.join(dirProyecto, 'utileria');
  const archivosUtileria = fs.existsSync(dirUtileria)
    ? fs.readdirSync(dirUtileria).filter((f) => f.endsWith('.js') && f !== 'anclasPalabras.js')
    : [];
  const beatsTotalesDisco = infoTandas.reduce((acc, t) => acc + t.existen, 0);
  const modoProyecto = proyectoJson?.modo || guionJson?.estilo || 'papel2d';
  const tieneBaseVisual = tieneIndex && tieneProyectoJs && archivosUtileria.length > 0 && beatsTotalesDisco === totalBeats;

  const qaFull = leerJson(path.join(dirSalida, 'qa_resultados.json'));
  const puntajeFull = qaFull?.formula_stupy_doo?.puntaje_100 ?? qaFull?.puntaje ?? null;
  const puertasFull = qaFull?.resumen ? `${qaFull.resumen.puertas_aprobadas}/${qaFull.resumen.puertas_totales}` : null;
  const tieneMezclaPro = fs.existsSync(path.join(dirSalida, 'mezcla_pro.wav'));
  const tieneMp4 = Boolean(hashMp4);
  const mp4Visto = Boolean(hashMp4 && estado.vistos.mp4 === hashMp4);

  const gasto = leerJson(path.join(dirSalida, 'gasto_tokens.json'));
  const tokensTotal = gasto?.totales?.tokensTotal ?? 0;
  const tokensExactos = gasto?.totales?.tokensExactos ?? 0;
  const pctVsBase = tokensTotal > 0 ? Math.round((1 - tokensTotal / BASELINE_TOKENS) * 100) : null;

  // Tabla de pasos
  const pasos = [
    {
      id: 'C1.1',
      nombre: 'Guion y manifiesto (`proyecto.json` + `guion.json`)',
      hecho: tieneManifiesto,
      evidencia: tieneManifiesto ? `${guionJson.beats.length} beats · música: ${pistaMusica || 'sin definir'}` : 'falta crear',
      cmd: `Ver Prompt Compuerta 1 (Fase 1A) en este plan`,
    },
    {
      id: 'C1.2',
      nombre: 'Voz TTS + alineación (`audio` + `anclas:palabras`)',
      hecho: tieneAudio && tieneAnclas,
      evidencia: `${tieneAudio ? 'audio OK' : 'sin audio'} · ${tieneAnclas ? 'anclas OK' : 'sin anclas'}`,
      cmd: `npm run audio -- --proyecto=${proyecto} && npm run anclas:palabras -- --proyecto=${proyecto}`,
    },
    {
      id: 'C1.3',
      nombre: 'Compuerta 1 QA (`--solo-guion-audio`)',
      hecho: c1Ok,
      evidencia: qaC1 ? `puertas ${puertasC1 || '?'} · Stupy Doo ${puntajeC1 ?? '?'}/100 (${c1Ok ? 'VERDE' : 'AJUSTAR'})` : 'sin ejecutar',
      cmd: `node scripts/auditoria_qa.mjs --proyecto=${proyecto} --solo-guion-audio`,
    },
    {
      id: 'C2.0',
      nombre: `Base visual + esqueletos (\`--modo=${modoProyecto}\`) + utilería`,
      hecho: tieneBaseVisual,
      evidencia: `modo:${modoProyecto} · index:${tieneIndex ? 'OK' : 'no'} · proyecto.js:${tieneProyectoJs ? 'OK' : 'no'} · utilería:${archivosUtileria.length} · beats:${beatsTotalesDisco}/${totalBeats}`,
      cmd: `npm run esqueleto:beat -- --proyecto=${proyecto} --modo=${modoProyecto} --todos`,
    },
    ...infoTandas.map((t, idx) => {
      const hashGuardado = estado.vistos[t.clave];
      const listo = t.existen === t.total && hashGuardado === t.hash;
      const invalidado = Boolean(hashGuardado && hashGuardado !== t.hash);
      const detalle =
        t.existen < t.total
          ? `${t.existen}/${t.total} beats en disco`
          : listo
            ? `revisado con visión (hash ${t.hash})`
            : invalidado
              ? `INVALIDADO (beat modificado: ${hashGuardado} → ${t.hash}) · re-ejecutar ver:beats + --visto=${t.clave}`
              : `beats listos · falta revisar ver_beats.png con visión${t.sospechososTiempo ? ` (⚠ ${t.sospechososTiempo} beat con tiempo corto)` : ''}`;
      return {
        id: `C2.${idx + 1}`,
        nombre: `Tanda visual beats ${t.a}..${t.b} + visión`,
        hecho: listo,
        evidencia: detalle,
        cmd: `npm run ver:beats -- --proyecto=${proyecto} --beats=${t.a}..${t.b} && node scripts/estado_plan.mjs --proyecto=${proyecto} --visto=${t.clave}`,
      };
    }),
    {
      id: 'C2.5',
      nombre: 'QA completo + mezcla pro (`−14 LUFS`) + render MP4',
      hecho: Boolean(qaFull && tieneMezclaPro && tieneMp4 && mp4Visto),
      evidencia: `qa:${qaFull ? `puertas ${puertasFull || '?'} (${puntajeFull ?? '?'}/100)` : 'no'} · mezcla_pro:${tieneMezclaPro ? 'OK' : 'no'} · mp4:${tieneMp4 ? (mp4Visto ? 'OK y verificado' : 'generado, falta --visto=mp4') : 'no'}`,
      cmd: `npm run qa -- --proyecto=${proyecto} && npm run mezcla:pro -- --proyecto=${proyecto} --publicar && npm run render:rapido -- --proyecto=${proyecto} && npm run tokens:runs`,
    },
  ];

  const hechos = pasos.filter((p) => p.hecho).length;
  const siguiente = pasos.find((p) => !p.hecho) || null;
  const fecha = new Date().toLocaleString('es-EC', { hour12: false });

  const lineaTokens = tokensTotal > 0
    ? `${tokensTotal.toLocaleString('en-US')} tokens (${tokensExactos > 0 ? `${tokensExactos.toLocaleString('en-US')} exactos` : 'estimados'}) · ${pctVsBase >= 0 ? `${pctVsBase}% menos` : `${Math.abs(pctVsBase)}% más`} vs. \`cuenta_congelada\` (545,827)`
    : 'sin medición aún (`npm run tokens:runs` al cerrar cada fase)';

  const marcasVisto = infoTandas.map((t) => `\`--visto=${t.clave}\``).join(', ');
  const bloque = [
    MARCA_INI,
    `## Estado vivo automático *(0 tokens · actualizado: ${fecha})*`,
    `> **No edites este bloque a mano.** Refresca con \`node scripts/estado_plan.mjs --proyecto=${proyecto}\` · Marca tandas revisadas con visión con ${marcasVisto}, \`--visto=mp4\`.`,
    '',
    `**Progreso:** **${hechos}/${pasos.length} pasos listos** · **Gasto:** ${lineaTokens}`,
    '',
    siguiente
      ? `### ▶ SIGUIENTE PASO: \`${siguiente.id}\` — ${siguiente.nombre}\n\`\`\`bash\n${siguiente.cmd}\n\`\`\``
      : '### ✅ PROYECTO COMPLETO — Listo para publicar en Facebook Reels *(pendiente escucha humana final de `mezcla_pro.wav`)* .',
    '',
    '| Hecho | ID | Paso | Evidencia real en disco |',
    '|---|---|---|---|',
    ...pasos.map((p) => `| ${p.hecho ? '[x]' : '[ ]'} | ${p.id} | ${p.nombre} | ${p.evidencia} |`),
    MARCA_FIN,
  ].join('\n');

  const contenido = fs.readFileSync(rutaPlan, 'utf8');
  let nuevo;
  if (contenido.includes(MARCA_INI) && contenido.includes(MARCA_FIN)) {
    const rx = new RegExp(`${MARCA_INI}[\\s\\S]*?${MARCA_FIN}`);
    nuevo = contenido.replace(rx, bloque);
  } else {
    nuevo = `${bloque}\n\n${contenido}`;
  }
  fs.writeFileSync(rutaPlan, nuevo, 'utf8');

  if (!silencioso) {
    console.log(`[estado_plan] ${proyecto}: ${hechos}/${pasos.length} listos | siguiente: ${siguiente ? `${siguiente.id} (${siguiente.nombre})` : 'COMPLETO'}`);
  }
  return { proyecto, hechos, total: pasos.length, siguiente: siguiente?.id || null };
}

/**
 * Actualiza silenciosamente el estado del plan si el proyecto tiene un PLAN_MAESTRO_*.md.
 * Pensado para invocarse automáticamente al cerrar cada paso del pipeline sin romper proyectos sin plan.
 */
export function sincronizarEstadoPlanSilencioso(proyecto) {
  if (!proyecto || proyecto.startsWith('_pruebas')) return null;
  const dirProyecto = path.join(RAIZ, 'proyectos', proyecto);
  if (!resolverRutaPlan(dirProyecto, proyecto)) return null;
  try {
    return actualizarEstadoPlan({ proyecto, silencioso: true });
  } catch {
    return null;
  }
}

/**
 * Verifica las compuertas obligatorias antes de renderizar o publicar audio (`mezcla:pro --publicar`).
 * Exige Compuerta 1 (`qa_guion_audio.json`) y QA completo (`qa_resultados.json`) en verde,
 * algún `--visto` de tanda (o su hash está invalidado), y `lint_beats` sin fallos;
 * lanza un error claro con los comandos exactos que faltan, salvo que se pase `forzar: true` (queda registrado
 * en `salida/_agente/forzados.jsonl` y en `APRENDIZAJES.md`).
 */
export async function verificarCompuertasPublicacion({
  proyecto,
  comando = 'render',
  forzar = false,
  exigirLint = true,
} = {}) {
  if (!proyecto || proyecto.startsWith('_pruebas')) return { ok: true, omitido: true, motivos: [] };
  const dirProyecto = path.join(RAIZ, 'proyectos', proyecto);
  const dirSalida = path.join(RAIZ, 'salida', proyecto);
  const rutaPlan = resolverRutaPlan(dirProyecto, proyecto);

  if (forzar) exigirHumanoParaForzar({ comando, proyecto });

  // El dueño decidió revisar él mismo: aprueba los fotogramas y el video en su pantalla (cerrar_video.mjs).
  if (revisaDueno(proyecto, 'imagenes')) return { ok: true, omitido: true, manual: true, motivos: [] };

  // Compuertas de ritmo y auditoría visual: aplican aunque el proyecto no tenga PLAN_MAESTRO.
  // La estética calibrada (medidor_estetico) necesita el MP4 ya renderizado: solo bloquea al publicar.
  const ritmo = [
    ...motivosRitmo(proyecto),
    ...motivosVisual(proyecto),
    ...motivosPiezas(proyecto),
    ...(String(proyecto).startsWith('_pruebas') ? [] : motivosJuezDireccion(proyecto)),
    ...(String(comando).includes('publicar') ? motivosEstetica(proyecto) : []),
  ];
  if (ritmo.length && !forzar) throw new Error(`[compuertas] ${comando} bloqueado:\n- ${ritmo.join('\n- ')}`);
  if (ritmo.length && forzar) registrarUsoForzar({ comando, proyecto, motivos: ritmo });

  // Proyectos legacy sin PLAN_MAESTRO no bloquean
  if (!rutaPlan) return { ok: true, omitido: true, motivos: [] };
  // Proyectos existentes antes de la corrección P0/P1: las reglas nuevas solo aplican a videos nuevos,
  // salvo opt-in explícito con `usarReglasNuevas: true` en proyecto.json o guion.json.
  const guionProyecto = leerJson(path.join(dirProyecto, 'guion.json'));
  const proyectoJsonProyecto = leerJson(path.join(dirProyecto, 'proyecto.json'));
  const perfilProyecto = resolverPerfilProyecto({
    proyectoId: proyecto,
    guion: guionProyecto,
    proyectoJson: proyectoJsonProyecto,
    limites: cargarLimitesDuros(),
  });
  if (perfilProyecto.esLegado) {
    return { ok: true, omitido: true, legado: true, motivos: [] };
  }

  const motivos = [];

  // 1) Compuerta 1 en verde (qa_guion_audio.json)
  const rutaQaC1 = path.join(dirSalida, 'qa_guion_audio.json');
  const qaC1 = leerJson(rutaQaC1);
  const c1Ok = Boolean(qaC1 && ((qaC1?.resumen?.reglas_fallo ?? 0) === 0 && (qaC1?.resumen?.estado_general === 'aprobado' || qaC1?.resumen?.estado_general === 'alerta' || qaC1.aprobado === true)));
  if (!qaC1) {
    motivos.push(
      `Falta Compuerta 1 (salida/${proyecto}/qa_guion_audio.json). Ejecuta: node scripts/auditoria_qa.mjs --proyecto=${proyecto} --solo-guion-audio`
    );
  } else if (!c1Ok) {
    const est = qaC1?.resumen?.estado_general || 'fallo';
    motivos.push(
      `Compuerta 1 NO está en verde (estado_general="${est}", fallos=${qaC1?.resumen?.reglas_fallo ?? '?'}, alertas=${qaC1?.resumen?.reglas_alerta ?? '?'}). ` +
        `Corrige guion/audio y vuelve a correr: node scripts/auditoria_qa.mjs --proyecto=${proyecto} --solo-guion-audio`
    );
  }

  // 1a) Congelamiento del guion tras Compuerta 1: si cambió, debe volver a borrador y re-auditarse.
  if (qaC1?.guionHash) {
    const rutaGuionActual = path.join(dirProyecto, 'guion.json');
    const guionHashActual = fs.existsSync(rutaGuionActual)
      ? crypto.createHash('sha256').update(fs.readFileSync(rutaGuionActual)).digest('hex')
      : null;
    if (guionHashActual !== qaC1.guionHash) {
      motivos.push(
        `El guion cambió después de Compuerta 1 (hash actual ${String(guionHashActual || 'n/d').slice(0, 12)} ≠ hash congelado ${String(qaC1.guionHash).slice(0, 12)}). ` +
          `No re-sintetices por cambios de texto sin re-auditar: vuelve a borrador y ejecuta node scripts/auditoria_qa.mjs --proyecto=${proyecto} --solo-guion-audio`
      );
    }
  }

  // 1b) Calendario editorial: máximo 1 publicación/día (configurable) cuando existe calendario.
  {
    const cal = leerJson(path.join(RAIZ, 'salida', '_calendario_publicacion.json'));
    if (cal && Array.isArray(cal.publicaciones)) {
      const maxDia = Math.max(1, Number(cargarLimitesDuros()?.publicacion?.maxPorDia ?? 1));
      const porFecha = new Map();
      for (const e of cal.publicaciones) {
        if (!e || !e.fecha) continue;
        const lista = porFecha.get(e.fecha) || [];
        lista.push(e.proyecto || 'sin_proyecto');
        porFecha.set(e.fecha, lista);
      }
      for (const [fecha, lista] of porFecha) {
        if (lista.length > maxDia) {
          motivos.push(
            `Calendario: ${fecha} tiene ${lista.length} publicaciones (${lista.join(', ')}); máximo ${maxDia}/día. ` +
              `Reprograma con: node scripts/calendario_publicacion.mjs --planificar=<id> --fecha=YYYY-MM-DD`
          );
        }
      }
    }
  }

  // 1c) QA completo bloqueante (qa_resultados.json): no basta con Compuerta 1.
  const rutaQaFull = path.join(dirSalida, 'qa_resultados.json');
  const qaFull = leerJson(rutaQaFull);
  if (!qaFull) {
    motivos.push(
      `Falta QA completo (salida/${proyecto}/qa_resultados.json). Ejecuta: npm run qa -- --proyecto=${proyecto}`
    );
  } else {
    const estFull = qaFull?.resumen?.estado_general || 'fallo';
    const fallosFull = qaFull?.resumen?.reglas_fallo ?? 0;
    if (qaFull.modo !== 'completo') {
      motivos.push(
        `qa_resultados.json no es de modo completo (modo="${qaFull.modo || 'n/d'}"). Ejecuta: npm run qa -- --proyecto=${proyecto}`
      );
    } else if (fallosFull > 0 || estFull === 'fallo') {
      motivos.push(
        `QA completo NO está en verde (estado_general="${estFull}", fallos=${fallosFull}, alertas=${qaFull?.resumen?.reglas_alerta ?? '?'}). ` +
          `Corrige y vuelve a correr: npm run qa -- --proyecto=${proyecto}`
      );
    }
    const reglasFull = Array.isArray(qaFull?.reglas) ? qaFull.reglas : [];
    for (const idCritica of ['saturacion_visual', 'contraste_visual']) {
      const r = reglasFull.find((x) => x?.id_regla === idCritica);
      if (r && r.estado === 'fallo') {
        motivos.push(
          `QA completo: la regla crítica "${idCritica}" está en fallo (${r.mensaje || 'sin detalle'}). Revisa salida/${proyecto}/qa_resultados.json y regenera preview/QA.`
        );
      }
    }
  }

  // 2) Tandas vistas con hash vigente en .estado_plan.json
  const estado = leerJson(path.join(dirProyecto, '.estado_plan.json')) || { vistos: {} };
  const vistos = estado.vistos || {};
  const guionJson = guionProyecto;
  const proyectoJson = proyectoJsonProyecto;
  const totalBeats = (guionJson?.beats?.length) || (proyectoJson?.beats?.length) || 22;
  const tandas = calcularTandas(totalBeats);

  for (const [a, b] of tandas) {
    const clave = claveTanda(a, b);
    const info = hashGrupoBeats(dirProyecto, a, b);
    const hashVisto = vistos[clave];
    if (info.existen < info.total) {
      motivos.push(`Tanda ${clave} incompleta (${info.existen}/${info.total} beats en disco).`);
    } else if (!hashVisto) {
      motivos.push(
        `Falta revisión visual de la tanda ${clave} en .estado_plan.json. ` +
          `Ejecuta: npm run ver:beats -- --proyecto=${proyecto} --beats=${a}..${b} (abre ver_beats.png con visión) y luego: node scripts/estado_plan.mjs --proyecto=${proyecto} --visto=${clave}`
      );
    } else if (hashVisto !== info.hash) {
      motivos.push(
        `El --visto=${clave} quedó INVALIDADO porque cambiaron los beats (hash visto ${hashVisto} ≠ actual ${info.hash}). ` +
          `Re-captura y aprueba: npm run ver:beats -- --proyecto=${proyecto} --beats=${a}..${b} && node scripts/estado_plan.mjs --proyecto=${proyecto} --visto=${clave}`
      );
    }
  }

  // 3) Lint duro de beats (si está disponible el módulo scripts/lint_beats.mjs)
  if (exigirLint) {
    const rutaLint = path.join(__dirname, 'lint_beats.mjs');
    if (fs.existsSync(rutaLint)) {
      const { auditarLintBeats } = await import('./lint_beats.mjs');
      const resLint = auditarLintBeats({ proyecto, silencioso: true });
      if (!resLint.ok) {
        const muestra = resLint.fallos.slice(0, 5).map((f) => `${f.archivo}: ${f.mensaje}`).join(' | ');
        motivos.push(
          `Lint de beats falló con ${resLint.fallos.length} error(es) duro(s): ${muestra}` +
            (resLint.fallos.length > 5 ? ` (y ${resLint.fallos.length - 5} más)` : '') +
            `. Revisa con: npm run lint:beats -- --proyecto=${proyecto}`
        );
      }
    }
  }

  if (motivos.length > 0) {
    if (forzar) {
      registrarUsoForzar({ comando, proyecto, motivos });
      console.warn(
        `[compuertas] ⚠ ADVERTENCIA: "${comando}" ejecutado con --forzar saltándose ${motivos.length} compuerta(s) en "${proyecto}" (registrado en salida/_agente/forzados.jsonl).`
      );
      return { ok: true, forzado: true, motivos };
    }
    const lista = motivos.map((m, i) => `  ${i + 1}. ${m}`).join('\n');
    throw new Error(
      `[compuertas] BLOQUEADO "${comando}" para "${proyecto}" — faltan compuertas obligatorias:\n${lista}`
    );
  }

  return { ok: true, forzado: false, motivos: [] };
}

function listarProyectosConPlan() {
  const dir = path.join(RAIZ, 'proyectos');
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((id) => Boolean(resolverRutaPlan(path.join(dir, id), id)));
}

// Ejecución CLI
if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const args = process.argv.slice(2);
  const obtener = (pref) => {
    const a = args.find((x) => x.startsWith(`${pref}=`));
    return a ? a.slice(pref.length + 1) : null;
  };
  const todos = args.includes('--todos');
  const proyecto = obtener('--proyecto');
  const visto = obtener('--visto');
  const reiniciarVisual = args.includes('--reiniciar-visual');
  const forzar = args.includes('--forzar');

  try {
    if (todos) {
      for (const id of listarProyectosConPlan()) {
        actualizarEstadoPlan({ proyecto: id });
      }
    } else if (proyecto) {
      actualizarEstadoPlan({ proyecto, visto, reiniciarVisual, forzar });
    } else {
      console.log('Uso: node scripts/estado_plan.mjs --proyecto=<id> [--visto=1-6|mp4|todo] [--forzar] [--reiniciar-visual] | --todos');
      process.exit(1);
    }
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
}
