// Cargador central de reglas/limites_duros.json, perfiles por estilo, catálogo SFX y utilidades de validación de compuertas.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { VERSION_FABRICA_PAPEL2D } from '../libreria/papel2d/catalogoFabrica.js';
import { detectarModoDeclarativo } from './nucleo_proyectos.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const RAIZ_REPO = path.resolve(__dirname, '..');
export const RUTA_LIMITES_DUROS = path.join(RAIZ_REPO, 'reglas', 'limites_duros.json');
export const DIR_SFX = path.join(RAIZ_REPO, 'libreria', 'audio', 'sfx');
export const RUTA_CATALOGO_SFX = path.join(DIR_SFX, 'catalogo_sfx.json');

let cacheLimites = null;
let cacheCatalogoSfx = null;

const ALIAS_PERFILES = {
  stupy_doo: 'stupy_doo',
  stupydoo: 'stupy_doo',
  papel2d: 'stupy_doo',
  '2d': 'stupy_doo',
  editorial2d: 'editorial2d',
  editorial_2d: 'editorial2d',
  '2d_editorial': 'editorial2d',
  '3d': 'ingenieria_3d',
  ingenieria_3d: 'ingenieria_3d',
  ingenieria3d: 'ingenieria_3d',
  tecnico_3d: 'ingenieria_3d',
  hibrido: 'hibrido',
  'híbrido': 'hibrido',
  hybrid: 'hibrido',
  corto_dinamico: 'corto_dinamico',
  cortodinamico: 'corto_dinamico',
  corto: 'corto_dinamico',
};

/** Fondo de los videos nuevos: el de Stupy Doo, que el dueño dejó por defecto y autorizó el 2026-12-29. */
export const PISTA_DEFECTO = 'stupy_doo_audio_1_original';

/**
 * Música de otro canal (pistas `stupy_doo_*`): bloqueada por defecto. Solo pasa en el video cuyo guion.json lleve
 * `musica.autorizadaPorDueno: true`, y solo para la pista que ese guion nombra. Lo pone el dueño o quien lo registre porque él lo pidió.
 */
export function revisarMusicaAjena(musica, archivo = musica?.archivo) {
  const nombreDe = (x) => path.posix.basename(String(x || '').replace(/\\/g, '/'), '.wav').toLowerCase();
  const nombre = nombreDe(archivo || musica?.pista);
  const nombrados = [musica?.pista, musica?.archivo].filter(Boolean).map(nombreDe);
  const ajena = [nombre, ...nombrados].some((n) => n.includes('stupy_doo'));
  const autorizada = ajena && musica?.autorizadaPorDueno === true && /^stupy_doo_[\w-]+$/.test(nombre) && nombrados.length > 0 && nombrados.every((n) => n === nombre);
  return {
    ajena,
    autorizada,
    aviso: autorizada ? `RIESGO DE MONETIZACIÓN: la música «${nombre}» es de otro canal; suena porque el dueño la autorizó para este video. Puede traer una reclamación o quitarle los ingresos.` : null,
  };
}

/**
 * Lee y valida `reglas/limites_duros.json` como fuente única de límites duros del motor.
 */
export function cargarLimitesDuros({ recargar = false } = {}) {
  if (cacheLimites && !recargar) return cacheLimites;
  if (!fs.existsSync(RUTA_LIMITES_DUROS)) {
    throw new Error(`Falta la configuración central: ${RUTA_LIMITES_DUROS}`);
  }
  cacheLimites = JSON.parse(fs.readFileSync(RUTA_LIMITES_DUROS, 'utf8').replace(/^\uFEFF/, ''));
  return cacheLimites;
}

/**
 * Normaliza un nombre de perfil/estilo/modo a uno de los perfiles declarados en `limites_duros.json`.
 */
export function normalizarNombrePerfil(valor, limites = null) {
  const lim = limites || cargarLimitesDuros();
  const perfiles = lim?.perfiles || {};
  const defecto = lim?.perfilPorDefecto || 'stupy_doo';
  if (!valor) return defecto;
  const clave = String(valor)
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\s-]+/g, '_');
  if (perfiles[clave]) return clave;
  const mapeado = ALIAS_PERFILES[clave];
  if (mapeado && perfiles[mapeado]) return mapeado;
  return defecto;
}

/**
 * Resuelve el perfil efectivo de un proyecto a partir de `guion.json` (`perfil`/`estilo`)
 * y `proyecto.json` (`perfil`/`modo`), con fallback garantizado a `stupy_doo`.
 * Los proyectos existentes listados en `proyectosLegados` conservan el perfil histórico
 * salvo que declaren `usarReglasNuevas: true`; las reglas nuevas aplican a proyectos nuevos.
 */
export function esProyectoLegado(proyectoId, limites = null) {
  const lim = limites || cargarLimitesDuros();
  if (!proyectoId) return false;
  const lista = Array.isArray(lim?.proyectosLegados) ? lim.proyectosLegados : [];
  return lista.includes(String(proyectoId));
}

export function resolverPerfilProyecto({ guion = null, proyectoJson = null, limites = null, proyectoId = null } = {}) {
  const lim = limites || cargarLimitesDuros();
  const perfiles = lim?.perfiles || {};
  const defecto = lim?.perfilPorDefecto || 'stupy_doo';
  const perfilLegado = lim?.perfilLegado || 'stupy_doo_legado';
  const optIn = proyectoJson?.usarReglasNuevas === true || guion?.usarReglasNuevas === true;
  const esLegado = esProyectoLegado(proyectoId, lim) && !optIn;
  const candidato = esLegado
    ? perfilLegado
    : guion?.perfil ||
      guion?.estilo ||
      proyectoJson?.perfil ||
      proyectoJson?.modo ||
      defecto;
  const nombrePerfil = normalizarNombrePerfil(candidato, lim);
  const perfilSeleccionado = perfiles[nombrePerfil] || perfiles[defecto] || {};

  const vozBase = lim?.voz || {};
  const vozPerfil = perfilSeleccionado?.voz || {};
  const palPerfil = perfilSeleccionado?.palabras_totales || lim?.palabras_totales || {};
  const durPerfil = perfilSeleccionado?.duracion_total || lim?.duracion_total || {};
  const sfxPerfil = { ...(perfilSeleccionado?.sfx || {}) };
  const reglasLiterales = { ...(perfilSeleccionado?.reglasStupyDooLiterales || {}) };
  const pausasPerfil = {
    ...(lim?.pausas || {}),
    ...(perfilSeleccionado?.pausas || {}),
  };
  const accesibilidadPerfil = {
    ...(lim?.accesibilidad || {}),
    ...(perfilSeleccionado?.accesibilidad || {}),
  };
  const ganchoPerfil = {
    ...(perfilSeleccionado?.gancho || {}),
  };
  const audioObjetivo = {
    ...(lim?.audioObjetivo || {}),
    ...(perfilSeleccionado?.audioObjetivo || {}),
  };
  const qaPuertasObligatorias = Array.isArray(perfilSeleccionado?.qaPuertasObligatorias)
    ? [...perfilSeleccionado.qaPuertasObligatorias]
    : [];
  const exigirLimitesDuracion =
    typeof vozPerfil.exigirLimitesDuracion === 'boolean'
      ? vozPerfil.exigirLimitesDuracion
      : vozBase.exigirLimitesDuracion === true ||
        palPerfil.exigir === true ||
        durPerfil.exigir === true;

  const limitesEfectivos = {
    ...lim,
    voz: {
      ...vozBase,
      ...vozPerfil,
      exigirLimitesDuracion,
    },
    palabras_totales: {
      ...(lim?.palabras_totales || {}),
      ...palPerfil,
    },
    duracion_total: {
      ...(lim?.duracion_total || {}),
      ...durPerfil,
    },
    sfx: sfxPerfil,
    reglasStupyDooLiterales: reglasLiterales,
    pausas: pausasPerfil,
    accesibilidad: accesibilidadPerfil,
    gancho: ganchoPerfil,
    audioObjetivo,
    qaPuertasObligatorias,
  };

  return {
    nombrePerfil,
    esLegado,
    origenPerfil: esLegado
      ? 'proyectosLegados'
      : guion?.perfil
        ? 'guion.perfil'
        : guion?.estilo
          ? 'guion.estilo'
          : proyectoJson?.perfil
            ? 'proyecto.perfil'
            : proyectoJson?.modo
              ? 'proyecto.modo'
              : 'defecto',
    perfil: {
      ...perfilSeleccionado,
      sfx: sfxPerfil,
      reglasStupyDooLiterales: reglasLiterales,
      pausas: pausasPerfil,
      accesibilidad: accesibilidadPerfil,
      gancho: ganchoPerfil,
      audioObjetivo,
      qaPuertasObligatorias,
    },
    limitesEfectivos,
  };
}

/**
 * Evalúa la compuerta de publicación (`qaPublicacion` de `limites_duros.json`) contra un informe QA.
 * Bloquea si: no hay `qa_resultados.json`, el modo no es completo, el `estado_general` no está
 * permitido, falta alguna regla crítica o alguna regla crítica está en fallo. Las alertas no bloquean.
 * Devuelve `{ ok, motivos, estado, modo }`.
 */
export function evaluarQaPublicacion({ qa = null, limites = null, proyecto = null } = {}) {
  const lim = limites || cargarLimitesDuros();
  const cfg = lim?.qaPublicacion || {};
  const id = proyecto || '<id>';
  const motivos = [];

  if (!qa || typeof qa !== 'object') {
    return {
      ok: false,
      motivos: [`Falta el QA completo (salida/${id}/qa_resultados.json). Ejecuta: npm run qa -- --proyecto=${id}`],
      estado: null,
      modo: null,
    };
  }

  const modo = qa.modo || null;
  if (cfg.exigirQaCompleto !== false && modo !== 'completo') {
    motivos.push(
      `El QA no es de modo completo (modo="${modo || 'n/d'}"). Ejecuta: npm run qa -- --proyecto=${id}`
    );
  }

  if (proyecto && qa.proyecto && qa.proyecto !== proyecto) {
    motivos.push(
      `El QA pertenece a otro proyecto ("${qa.proyecto}" ≠ "${proyecto}"). Regenera: npm run qa -- --proyecto=${proyecto}`
    );
  }

  const estado = qa?.resumen?.estado_general || 'fallo';
  const permitidos = Array.isArray(cfg.estadoPermitido) ? cfg.estadoPermitido : ['aprobado', 'alerta'];
  if (!permitidos.includes(estado)) {
    motivos.push(
      `estado_general="${estado}" no permitido (permitidos: ${permitidos.join(', ')}). Corrige y repite: npm run qa -- --proyecto=${id}`
    );
  }

  const reglas = Array.isArray(qa.reglas) ? qa.reglas : [];
  const criticas = Array.isArray(cfg.reglasCriticas) ? cfg.reglasCriticas : [];
  for (const idCritica of criticas) {
    const encontradas = reglas.filter((r) => r?.id_regla === idCritica);
    if (encontradas.length === 0) {
      motivos.push(
        `Falta la regla crítica "${idCritica}" en qa_resultados.json. Regenera el QA: npm run qa -- --proyecto=${id}`
      );
      continue;
    }
    const enFallo = encontradas.filter((r) => r?.estado === 'fallo');
    if (enFallo.length > 0) {
      const detalle = String(enFallo[0]?.mensaje || '')
        .replace(/\s+/g, ' ')
        .slice(0, 140);
      motivos.push(
        `La regla crítica "${idCritica}" está en fallo (${enFallo.length} de ${encontradas.length})${detalle ? `: ${detalle}` : ''}`
      );
    }
  }

  return { ok: motivos.length === 0, motivos, estado, modo };
}

/**
 * Estima palabras totales y duración proyectada de un guion antes de sintetizar TTS.
 */
export function estimarDuracionGuion(guion, limitesEfectivos = null) {
  const beats = Array.isArray(guion?.beats) ? guion.beats : [];
  const textoCompleto = beats.map((b) => String(b?.texto || '')).join(' ').trim();
  const palabras = textoCompleto ? textoCompleto.split(/\s+/).filter(Boolean).length : 0;
  const pausasTotalSeg = beats.reduce(
    (acc, b) => acc + (Number(b?.pausaPreSeg) || 0) + (Number(b?.pausaPostSeg) || 0),
    0
  );
  const voz = limitesEfectivos?.voz || {};
  const wpmMin = Number(voz.wpmMin ?? 150);
  const wpmMax = Number(voz.wpmMax ?? 180);
  const wpmObjetivo = Number(guion?.voz?.wpmObjetivoBeat);
  const wpmEstimado = Number.isFinite(wpmObjetivo) && wpmObjetivo > 80
    ? wpmObjetivo
    : (wpmMin + wpmMax) / 2;
  const duracionHablaSeg = wpmEstimado > 0 ? (palabras / wpmEstimado) * 60 : 0;
  const duracionProyectadaSeg = Number((duracionHablaSeg + pausasTotalSeg).toFixed(2));
  return {
    palabras,
    pausasTotalSeg: Number(pausasTotalSeg.toFixed(2)),
    wpmEstimado: Number(wpmEstimado.toFixed(1)),
    duracionProyectadaSeg,
  };
}

/**
 * Normaliza un nombre de SFX conservando subcarpeta relativa si la incluye (ej. `banco_cc0/boom_profundo_01`)
 * y quitando prefijos redundantes o extensión `.wav`.
 */
export function normalizarNombreSfx(nombre) {
  return String(nombre || '')
    .trim()
    .replace(/\\/g, '/')
    .replace(/^libreria\/audio\/sfx\//i, '')
    .replace(/^\.?\//, '')
    .replace(/\.wav$/i, '');
}

/**
 * Carga el catálogo semántico de SFX (`libreria/audio/sfx/catalogo_sfx.json`) y recorre
 * recursivamente `libreria/audio/sfx/` (incluyendo subcarpetas como `banco_cc0/`).
 */
export function cargarCatalogoSfx({ recargar = false } = {}) {
  if (cacheCatalogoSfx && !recargar) return cacheCatalogoSfx;
  const archivosDisco = new Set();
  const aliasDisco = new Map();

  const recorrer = (dirActual) => {
    if (!fs.existsSync(dirActual)) return;
    for (const ent of fs.readdirSync(dirActual, { withFileTypes: true })) {
      const abs = path.join(dirActual, ent.name);
      if (ent.isDirectory()) {
        recorrer(abs);
      } else if (ent.isFile() && ent.name.toLowerCase().endsWith('.wav')) {
        const rel = path.relative(DIR_SFX, abs).split(path.sep).join('/');
        const claveRel = normalizarNombreSfx(rel);
        const base = normalizarNombreSfx(path.basename(ent.name));
        archivosDisco.add(claveRel);
        if (!aliasDisco.has(base)) aliasDisco.set(base, claveRel);
        const sinNumero = claveRel.startsWith('banco_ampliado/') && base.replace(/_01$/, ''); // «paso_madera» = su primera toma
        if (sinNumero && !aliasDisco.has(sinNumero)) aliasDisco.set(sinNumero, claveRel);
      }
    }
  };
  recorrer(DIR_SFX);

  let catalogo = { version: 'catalogo_sfx/2', categorias: [], sfx: {} };
  if (fs.existsSync(RUTA_CATALOGO_SFX)) {
    try {
      catalogo = JSON.parse(fs.readFileSync(RUTA_CATALOGO_SFX, 'utf8').replace(/^\uFEFF/, ''));
    } catch {
      catalogo = { version: 'catalogo_sfx/2', categorias: [], sfx: {} };
    }
  }

  const indiceCatalogo = new Map();
  for (const [clave, meta] of Object.entries(catalogo?.sfx || {})) {
    const claveNorm = normalizarNombreSfx(clave);
    indiceCatalogo.set(claveNorm, { clave: claveNorm, ...meta });
    if (meta?.alias) {
      const aliasNorm = normalizarNombreSfx(meta.alias);
      if (!indiceCatalogo.has(aliasNorm)) indiceCatalogo.set(aliasNorm, { clave: claveNorm, ...meta });
    }
    const base = normalizarNombreSfx(path.basename(claveNorm));
    if (!indiceCatalogo.has(base)) indiceCatalogo.set(base, { clave: claveNorm, ...meta });
    const sinNumero = claveNorm.startsWith('banco_ampliado/') && base.replace(/_01$/, '');
    if (sinNumero && !indiceCatalogo.has(sinNumero)) indiceCatalogo.set(sinNumero, { clave: claveNorm, ...meta });
  }

  cacheCatalogoSfx = { catalogo, archivosDisco, aliasDisco, indiceCatalogo };
  return cacheCatalogoSfx;
}

/**
 * Audita los SFX declarados en `guion.json`:
 * - existencia real en `libreria/audio/sfx/` (recursivo: raíz + subcarpetas como `banco_cc0/`, y opcional `audio/sfx/` local)
 * - repetición excesiva dentro del proyecto (> maxRepeticiones o > maxPorcentajeBeats)
 * - pertinencia semántica según categorías prohibidas del perfil
 * - patrón artificial de relleno en escalera (`enProgreso` casi uniforme en demasiados beats)
 */
export function auditarSfxGuion({ guion = null, perfil = null, dirProyecto = null } = {}) {
  const beats = Array.isArray(guion?.beats) ? guion.beats : [];
  const { archivosDisco, aliasDisco, indiceCatalogo } = cargarCatalogoSfx();
  const cfgSfx = perfil?.sfx || {};

  const maxRep = Number.isFinite(Number(cfgSfx.maxRepeticionesMismoSfx))
    ? Number(cfgSfx.maxRepeticionesMismoSfx)
    : 4;
  const maxPctBeats = Number.isFinite(Number(cfgSfx.maxPorcentajeBeatsMismoSfx))
    ? Number(cfgSfx.maxPorcentajeBeatsMismoSfx)
    : 0.25;
  const categoriasProhibidas = new Set(Array.isArray(cfgSfx.prohibirCategorias) ? cfgSfx.prohibirCategorias : []);
  const excepcionesProyecto = new Set(
    (Array.isArray(guion?.sfxExcepciones) ? guion.sfxExcepciones : []).map(normalizarNombreSfx)
  );

  const inexistentes = [];
  const conteoTotal = new Map();
  const beatsPorSfx = new Map();
  const incompatibles = [];
  const beatsEscalera = [];
  let totalEventos = 0;
  let totalEnProgreso = 0;

  for (const beat of beats) {
    const idBeat = String(beat?.id || 'beat');
    const listaSfx = Array.isArray(beat?.sfx) ? beat.sfx : [];
    const progresosBeat = [];

    for (const s of listaSfx) {
      totalEventos += 1;
      const nombreNorm = normalizarNombreSfx(s?.nombre || s?.archivo);
      if (!nombreNorm) continue;

      const existeLocal = Boolean(
        dirProyecto && fs.existsSync(path.join(dirProyecto, 'audio', 'sfx', `${nombreNorm}.wav`))
      );
      const claveResuelta = archivosDisco.has(nombreNorm)
        ? nombreNorm
        : aliasDisco.get(nombreNorm) || null;

      if (!claveResuelta && !existeLocal) {
        inexistentes.push({ beat: idBeat, nombre: s?.nombre || s?.archivo || '' });
      }

      const claveConteo = claveResuelta || nombreNorm;
      conteoTotal.set(claveConteo, (conteoTotal.get(claveConteo) || 0) + 1);
      if (!beatsPorSfx.has(claveConteo)) beatsPorSfx.set(claveConteo, new Set());
      beatsPorSfx.get(claveConteo).add(idBeat);

      const meta = indiceCatalogo.get(claveConteo) || indiceCatalogo.get(nombreNorm);
      const cat = meta?.categoria || null;
      const permitidoExplicito =
        s?.permitirCategoria === true ||
        s?.excepcionSemantica === true ||
        excepcionesProyecto.has(nombreNorm) ||
        excepcionesProyecto.has(claveConteo);
      if (cat && categoriasProhibidas.has(cat) && !permitidoExplicito) {
        incompatibles.push({ beat: idBeat, nombre: claveConteo, categoria: cat });
      }

      if (s?.enProgreso !== undefined && s?.enProgreso !== null && (s?.enSeg === undefined || s?.enSeg === null)) {
        const val = Number(s.enProgreso);
        if (Number.isFinite(val)) {
          totalEnProgreso += 1;
          progresosBeat.push(val);
        }
      }
    }

    // Detector de relleno en escalera: >= 3 SFX por enProgreso espaciados casi uniformemente
    if (progresosBeat.length >= 3) {
      const ord = [...progresosBeat].sort((a, b) => a - b);
      const difs = [];
      for (let i = 1; i < ord.length; i += 1) difs.push(ord[i] - ord[i - 1]);
      const media = difs.reduce((a, b) => a + b, 0) / difs.length;
      const desvMax = Math.max(...difs.map((d) => Math.abs(d - media)));
      const rango = ord[ord.length - 1] - ord[0];
      if (rango >= 0.40 && media >= 0.10 && desvMax <= 0.065) {
        beatsEscalera.push({
          beat: idBeat,
          cantidad: ord.length,
          pasoMedio: Number(media.toFixed(3)),
          desvMax: Number(desvMax.toFixed(3)),
        });
      }
    }
  }

  const totalBeats = Math.max(1, beats.length);
  const repetidos = [];
  for (const [nombre, veces] of conteoTotal.entries()) {
    const numBeats = beatsPorSfx.get(nombre)?.size || 0;
    const pctBeats = numBeats / totalBeats;
    if (veces > maxRep || pctBeats > maxPctBeats) {
      repetidos.push({
        nombre,
        veces,
        beats: numBeats,
        pctBeats: Number((pctBeats * 100).toFixed(1)),
      });
    }
  }
  repetidos.sort((a, b) => b.veces - a.veces || a.nombre.localeCompare(b.nombre));

  const umbralBeatsEscalera = Math.max(3, Math.ceil(totalBeats * 0.4));
  const esEscalera = beats.length >= 4 && beatsEscalera.length >= umbralBeatsEscalera;

  return {
    inexistentes,
    repetidos,
    incompatibles,
    escalera: {
      detectado: esEscalera,
      beatsEscalera,
      pctBeatsEscalera: Number(((beatsEscalera.length / totalBeats) * 100).toFixed(1)),
      pctEventosEnProgreso: totalEventos > 0 ? Number(((totalEnProgreso / totalEventos) * 100).toFixed(1)) : 0,
      umbralBeats: umbralBeatsEscalera,
    },
    resumen: {
      totalEventos,
      totalBeats: beats.length,
      maxRepeticiones: maxRep,
      maxPorcentajeBeats: maxPctBeats,
    },
  };
}

/**
 * Calcula un hash SHA-1 determinista sobre `proyecto.js` y todos los `.js` dentro de `utileria/`
 * ordenados alfabéticamente, excluyendo explícitamente `anclasPalabras.js` (dato generado de audio).
 */
export function calcularHashUtileria(dirProyecto) {
  const h = crypto.createHash('sha1');
  const archivos = [];
  if (!dirProyecto || !fs.existsSync(dirProyecto)) {
    return { hash: h.update('SIN_PROYECTO').digest('hex').slice(0, 12), archivos };
  }

  const rutaProyectoJs = path.join(dirProyecto, 'proyecto.js');
  if (fs.existsSync(rutaProyectoJs) && fs.statSync(rutaProyectoJs).isFile()) {
    const txt = fs.readFileSync(rutaProyectoJs, 'utf8');
    h.update(`proyecto.js:${txt}\n`);
    archivos.push('proyecto.js');
  }

  const dirUtileria = path.join(dirProyecto, 'utileria');
  if (fs.existsSync(dirUtileria) && fs.statSync(dirUtileria).isDirectory()) {
    const lista = fs
      .readdirSync(dirUtileria, { withFileTypes: true })
      .filter((e) => e.isFile() && e.name.endsWith('.js') && e.name !== 'anclasPalabras.js')
      .map((e) => e.name)
      .sort((a, b) => a.localeCompare(b));
    for (const nombre of lista) {
      const txt = fs.readFileSync(path.join(dirUtileria, nombre), 'utf8');
      h.update(`utileria/${nombre}:${txt}\n`);
      archivos.push(`utileria/${nombre}`);
    }
  }

  if (detectarModoDeclarativo(dirProyecto)) {
    h.update(`fabrica_papel2d:${VERSION_FABRICA_PAPEL2D}\n`);
    archivos.push(`fabrica_papel2d@${VERSION_FABRICA_PAPEL2D}`);
  }

  if (archivos.length === 0) {
    h.update('SIN_UTILERIA');
  }
  return { hash: h.digest('hex').slice(0, 12), archivos };
}

/**
 * `--forzar` es solo para el dueño. Los agentes (Claude, Codex, agentmesh…) ejecutan comandos sin
 * terminal interactiva, así que se bloquean aquí; una persona en su terminal debe teclear el id del
 * proyecto para confirmar. Lanza un error si no se confirma.
 */
const forzadosConfirmados = new Set();
export function exigirHumanoParaForzar({ comando, proyecto }) {
  if (forzadosConfirmados.has(proyecto)) return;
  const bloqueo =
    `[compuertas] "${comando} --forzar" en "${proyecto}" requiere al dueño en una terminal interactiva. ` +
    'Los agentes NO pueden forzar compuertas: corrige el motivo del bloqueo o pide al dueño que lo fuerce él mismo.';
  if (!process.stdin.isTTY || !process.stdout.isTTY) throw new Error(bloqueo);
  process.stdout.write(`\n⚠ Vas a saltarte compuertas de "${comando}". Escribe el id del proyecto (${proyecto}) para confirmar: `);
  let leido = '';
  const buf = Buffer.alloc(256);
  for (;;) {
    let n = 0;
    try {
      n = fs.readSync(0, buf, 0, buf.length, null);
    } catch (e) {
      if (e.code === 'EAGAIN') {
        Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 200); // espera sin ocupar el procesador
        continue;
      }
      throw new Error(bloqueo);
    }
    if (n <= 0) break;
    leido += buf.subarray(0, n).toString('utf8');
    if (leido.includes('\n')) break;
  }
  if (leido.trim() !== proyecto) throw new Error(`[compuertas] Confirmación incorrecta: no se fuerza "${comando}".`);
  forzadosConfirmados.add(proyecto);
}

/**
 * Registra cada uso de `--forzar` en `salida/_agente/forzados.jsonl` para auditoría.
 */
export function registrarUsoForzar({ comando, proyecto, motivos = [] }) {
  exigirHumanoParaForzar({ comando, proyecto });
  const dir = path.join(RAIZ_REPO, 'salida', '_agente');
  fs.mkdirSync(dir, { recursive: true });
  const fecha = new Date().toISOString();
  const linea = JSON.stringify({
    fecha,
    comando,
    proyecto,
    motivos,
  });
  fs.appendFileSync(path.join(dir, 'forzados.jsonl'), `${linea}\n`, 'utf8');
  // Trazabilidad exigida por el plan P0: todo --forzar queda también en APRENDIZAJES.md.
  try {
    const rutaAp = path.join(RAIZ_REPO, 'APRENDIZAJES.md');
    if (!fs.existsSync(rutaAp)) return;
    const actual = fs.readFileSync(rutaAp, 'utf8');
    const ini = '<!-- bitacora:inicio -->';
    const fin = '<!-- bitacora:fin -->';
    if (!actual.includes(ini) || !actual.includes(fin)) return;
    const resumen = motivos.map((m) => String(m).replace(/\s+/g, ' ').slice(0, 120)).slice(0, 3).join(' | ');
    const entrada = `- ${fecha.slice(0, 10)} · ⚠ FORZADO \`${comando}\` en \`${proyecto}\` saltó ${motivos.length} compuerta(s): ${resumen}`;
    const nuevo = actual.replace(ini, `${ini}\n${entrada}`);
    fs.writeFileSync(rutaAp, nuevo, 'utf8');
  } catch {
    // El registro en APRENDIZAJES es best-effort; forzados.jsonl ya quedó escrito.
  }
}
