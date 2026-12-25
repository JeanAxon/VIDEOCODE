// Captura 5 fotogramas clave (p = 0.08, 0.25, 0.50, 0.75, 0.92) de los beats solicitados,
// genera la hoja visual salida/<id>/ver_beats.png y ejecuta el detector de congelamiento por píxeles
// en el área héroe entre 50 %, 75 % y 92 % (guardando salida/<id>/ver_beats_congelamiento.json).
// Uso:
//   node scripts/ver_beats.mjs --proyecto=<id> [--beats=1,2,3 | --beats=1..5] [--forzar]
//   node scripts/ver_beats.mjs --proyecto=<id> --solo-analizar [--beats=1..22]
import { motivosPiezas } from './piezas.mjs';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createServer } from 'vite';
import { chromium } from 'playwright-core';
import { resolverRutasProyecto, RAIZ_REPO } from './nucleo_proyectos.mjs';
import { sincronizarEstadoPlanSilencioso } from './estado_plan.mjs';
import { cargarLimitesDuros, calcularHashUtileria } from './limites_duros.mjs';
import { detectarModoDeclarativo, leerEscenasProyecto } from './nucleo_proyectos.mjs';
import { calcularHashBeatDeclarativo } from './esquema_escenas.mjs';
import { resolverPythonTts } from './util_python.mjs';
import { abrirNavegador } from './equipo_local.mjs';
import { abrirProyecto, repartir } from './paginas_paralelas.mjs';

const LIMITE_TITULAR_ANCHO = 620;
const LIMITE_TITULAR_IZQ = 40;
const LIMITE_TITULAR_DER = 680;
const BOMBA_OPACIDAD_MIN = 0.7;
const BOMBA_SOLAPE_TOLERANCIA = 4;
const LOOP_AVISO_UMBRAL = 0.02;
const LOOP_FALLO_UMBRAL = 0.05;

/**
 * Calibra la clasificación de `beatsBasicos` para no castigar escenas editoriales limpias
 * (1 protagonista nítido sobre fondo despejado tiene entropía de color naturalmente baja).
 * Solo marca básico cuando la baja entropía se combina con ausencia real de contenido o acción.
 */
export function evaluarBasicoRiqueza(b, umbrales = {}) {
  const movMin = Number(umbrales.movimientoMinPorBeat ?? 0.02);
  const entMin = Number(umbrales.entropiaColorMinPorBeat ?? 1.8);
  const borMin = Number(umbrales.densidadBordesMinPorBeat ?? 0.006);
  const pctFondoMin = Number(umbrales.pctDistintoFondoMin ?? 0.04);
  const contrasteMin = Number(umbrales.contrasteMin ?? 0.045);

  const movimiento = Number(b?.movimiento ?? 0);
  const entropiaColor = Number(b?.entropiaColor ?? 0);
  const densidadBordes = Number(b?.densidadBordes ?? 0);
  const congelado = Boolean(b?.congelado);
  const pctDistinto = b?.pctDistintoFondo !== undefined && b?.pctDistintoFondo !== null ? Number(b.pctDistintoFondo) : null;
  const contrasteHeroe = b?.contrasteHeroe !== undefined && b?.contrasteHeroe !== null ? Number(b.contrasteHeroe) : null;

  const sinAccion = congelado || movimiento < movMin;
  const sinContenido =
    (pctDistinto !== null && pctDistinto < pctFondoMin) ||
    (contrasteHeroe !== null && contrasteHeroe < contrasteMin);
  const bajaEntropia = entropiaColor < entMin;

  const motivos = [];
  if (movimiento < movMin) motivos.push('movimiento');
  if (pctDistinto !== null && pctDistinto < pctFondoMin) motivos.push('contenido_escaso');
  if (contrasteHeroe !== null && contrasteHeroe < contrasteMin) motivos.push('contraste_nulo');
  if (bajaEntropia && (sinContenido || sinAccion)) {
    motivos.push('entropia_color');
  }
  if (densidadBordes < borMin && (sinContenido || sinAccion || (bajaEntropia && pctDistinto === null))) {
    motivos.push('densidad_bordes');
  }

  return {
    motivos,
    basico: motivos.length > 0,
    focoLimpio: bajaEntropia && !sinContenido && !sinAccion,
  };
}

/** Valida medidas DOM reales (`getBoundingClientRect`) del titular en 720×1280. */
export function evaluarTitularRect(titular, idBeat = '') {
  if (!titular) return { presente: false, ok: true, alertas: [] };
  const width = Number(titular.width ?? 0);
  const left = Number(titular.left ?? 0);
  const right = Number(titular.right ?? 0);
  const top = Number(titular.top ?? 0);
  const bottom = Number(titular.bottom ?? 0);
  const alertas = [];
  if (width > LIMITE_TITULAR_ANCHO) {
    alertas.push(`ancho ${width}px > ${LIMITE_TITULAR_ANCHO}px`);
  }
  if (left < LIMITE_TITULAR_IZQ) {
    alertas.push(`left ${left}px < ${LIMITE_TITULAR_IZQ}px`);
  }
  if (right > LIMITE_TITULAR_DER) {
    alertas.push(`right ${right}px > ${LIMITE_TITULAR_DER}px`);
  }
  const pref = idBeat ? `${idBeat}: ` : '';
  return {
    presente: true,
    ok: alertas.length === 0,
    width,
    left,
    right,
    top,
    bottom,
    alertas: alertas.map((a) => `${pref}titular fuera de margen (${a})`),
  };
}

/** Valida z-order retrocompatible de `.velo-sup` / `.velo-inf` en el DOM del beat. */
export function evaluarVelosLista(velos, idBeat = '') {
  if (!Array.isArray(velos) || velos.length === 0) {
    return { presente: false, cantidad: 0, ubicaciones: [], ok: true, errores: [] };
  }
  const errores = [];
  const pref = idBeat ? `${idBeat}: ` : '';
  for (const v of velos) {
    const clase = v?.clase || 'velo';
    const rootZ = Number(v?.rootZ ?? 0);
    const innerZ = Number(v?.innerZ ?? 0);
    const zMundoMin = Number(v?.zMundoMin ?? 3);
    const titularRootZ = Number(v?.titularRootZ ?? 30);

    if (v?.enCapaMedio || (rootZ === 10 && innerZ <= 2)) {
      errores.push({
        tipo: 'velo_en_capa_medio',
        mensaje: `${pref}velo ".${clase}" atrapado en capas.medio debajo de la escena/mundo.`,
      });
    } else if (rootZ < 10 || (rootZ === 10 && innerZ < zMundoMin)) {
      errores.push({
        tipo: 'velo_debajo_escena',
        mensaje: `${pref}velo ".${clase}" quedó debajo del mundo (${v?.ubicacion || `z=${rootZ}/${innerZ}`}).`,
      });
    }

    if (rootZ > titularRootZ || (rootZ === titularRootZ && v?.despuesDeTitular)) {
      errores.push({
        tipo: 'velo_encima_titular',
        mensaje: `${pref}velo ".${clase}" quedó por encima del titular (z=${rootZ} vs titular=${titularRootZ}).`,
      });
    }
  }
  return {
    presente: true,
    cantidad: velos.length,
    ubicaciones: [...new Set(velos.map((v) => v?.ubicacion).filter(Boolean))],
    ok: errores.length === 0,
    errores,
  };
}

/** Evalúa visibilidad (>= 0.70) y no-solapamiento con titular de sello `bomba` en `tBomba + 0.35 s`. */
export function evaluarBombaEstado({ habilitada = false, duracion = 0, tBomba = null, bomba = null, titular = null, idBeat = '' } = {}) {
  const tB = Number(tBomba);
  const dur = Number(duracion);
  if (!habilitada || !Number.isFinite(tB) || !Number.isFinite(dur) || dur <= 0) {
    return { evaluada: false, omitidaPorTarde: false, ok: true, errores: [] };
  }
  if (tB > 0.85 * dur) {
    return { evaluada: false, omitidaPorTarde: true, ok: true, errores: [] };
  }
  const errores = [];
  const pref = idBeat ? `${idBeat}: ` : '';
  const op = Number(bomba?.opacidad ?? 0);
  if (!bomba || !bomba.visible || op < BOMBA_OPACIDAD_MIN) {
    errores.push({
      tipo: 'bomba_no_visible',
      mensaje: `${pref}sello bomba no alcanza opacidad visible en tBomba+0.35s (opacidad=${op}, mínimo=${BOMBA_OPACIDAD_MIN}).`,
    });
  }
  if (bomba?.visible && bomba?.rect && titular && Number.isFinite(Number(titular.bottom))) {
    const topBomba = Number(bomba.rect.top);
    const bottomTit = Number(titular.bottom);
    if (topBomba < bottomTit - BOMBA_SOLAPE_TOLERANCIA) {
      errores.push({
        tipo: 'bomba_solapa_titular',
        mensaje: `${pref}sello bomba invade al titular (bomba.top=${topBomba} < titular.bottom-4=${(bottomTit - BOMBA_SOLAPE_TOLERANCIA).toFixed(1)}).`,
      });
    }
  }
  return {
    evaluada: true,
    omitidaPorTarde: false,
    ok: errores.length === 0,
    opacidad: Number(op.toFixed(3)),
    rect: bomba?.rect || null,
    titularBottom: titular?.bottom ?? null,
    errores,
  };
}

/** Clasifica `loop_diff_hero` (null si no declara bucle; aviso >= 0.02; fallo >= 0.05). */
export function evaluarParidadBucle(loopDiffHero, declaraBucle = false) {
  if (!declaraBucle || loopDiffHero === null || loopDiffHero === undefined || !Number.isFinite(Number(loopDiffHero))) {
    return { declaraBucle: Boolean(declaraBucle), loop_diff_hero: null, estado: 'no_aplica', ok: true };
  }
  const val = Number(Number(loopDiffHero).toFixed(5));
  if (val >= LOOP_FALLO_UMBRAL) {
    return { declaraBucle: true, loop_diff_hero: val, estado: 'fallo', ok: false };
  }
  if (val >= LOOP_AVISO_UMBRAL) {
    return { declaraBucle: true, loop_diff_hero: val, estado: 'alerta', ok: true };
  }
  return { declaraBucle: true, loop_diff_hero: val, estado: 'aprobado', ok: true };
}

/** Detecta si el proyecto declara explícitamente bucle visual (`f0 === fFinal` / `bucle: true`). */
export function detectarBucleDeclarado({ carpetaProyecto, proyectoJson, guionJson }) {
  if (
    proyectoJson?.bucle === true ||
    proyectoJson?.loop === true ||
    proyectoJson?.loopVisual === true ||
    proyectoJson?.loopContinuo === true ||
    guionJson?.bucle === true ||
    guionJson?.loop === true ||
    guionJson?.loopVisual === true
  ) {
    return true;
  }
  const rxBucle = /\b(?:bucle perfecto|loop perfecto|cierra en bucle|loop continuo|bucle continuo|loop)\b|f0\s*===\s*fFinal/i;
  const textos = [proyectoJson?.estiloVisual, proyectoJson?.descripcion];
  if (Array.isArray(proyectoJson?.beats) && proyectoJson.beats.length > 0) {
    textos.push(proyectoJson.beats[proyectoJson.beats.length - 1]?.titulo);
  }
  if (textos.some((t) => typeof t === 'string' && rxBucle.test(t))) return true;

  if (carpetaProyecto && fs.existsSync(carpetaProyecto)) {
    const id = path.basename(carpetaProyecto);
    for (const nombrePlan of [`PLAN_MAESTRO_${id}.md`, 'PLAN_MAESTRO_VIRAL.md', 'PLAN_MAESTRO_LLM.md']) {
      const rp = path.join(carpetaProyecto, nombrePlan);
      if (fs.existsSync(rp)) {
        const md = fs.readFileSync(rp, 'utf8');
        if (/\b(?:bucle perfecto|loop perfecto|cierra en bucle|bucle\s+f0|loop continuo)\b|f0\s*===\s*fFinal/i.test(md)) {
          return true;
        }
      }
    }
  }
  return false;
}

/**
 * Función autónoma ejecutable tanto en Chromium (`page.evaluate`) como en pruebas Node con DOM simulado.
 * Mide titular, velos protectores y nodo `bomba` de la escena activa.
 */
export function inspeccionarDomActivo(docArg = null) {
  const doc = docArg || (typeof document !== 'undefined' ? document : null);
  if (!doc) return { titular: null, velos: [], bomba: null };

  const estilo = (el) => {
    if (!el || (el.nodeType !== undefined && el.nodeType !== 1)) return {};
    if (!docArg && typeof window !== 'undefined' && typeof window.getComputedStyle === 'function') {
      return window.getComputedStyle(el);
    }
    return el.style || {};
  };

  const esVisible = (el, limiteAncestro = null) => {
    let cur = el;
    while (cur && cur !== limiteAncestro) {
      const st = estilo(cur);
      if (st.display === 'none' || st.visibility === 'hidden') return false;
      cur = cur.parentElement || cur.parentNode || null;
    }
    return true;
  };

  const parseZ = (el) => {
    const z = Number(estilo(el)?.zIndex);
    return Number.isFinite(z) ? z : 0;
  };

  const rectDe = (el) => {
    if (!el || typeof el.getBoundingClientRect !== 'function') return null;
    const r = el.getBoundingClientRect();
    return {
      left: Number(r.left) || 0,
      right: Number(r.right) || 0,
      top: Number(r.top) || 0,
      bottom: Number(r.bottom) || 0,
      width: Number(r.width) || 0,
      height: Number(r.height) || 0,
    };
  };

  const papel = doc.getElementById ? doc.getElementById('papel-2d') : null;
  const hijosPapel = papel ? Array.from(papel.children || []) : [];
  const contEscenas = hijosPapel.find((c) => parseZ(c) === 10) || null;
  const capaTitularUI = hijosPapel.find((c) => parseZ(c) === 30) || null;
  const capaBombaUI = hijosPapel.find((c) => parseZ(c) === 40) || null;

  const escenasActivas = contEscenas
    ? Array.from(contEscenas.children || []).filter((e) => estilo(e).display !== 'none')
    : [];
  const escenaActiva = escenasActivas[escenasActivas.length - 1] || null;
  const capasEscena = escenaActiva ? Array.from(escenaActiva.children || []) : [];
  const capaMedio = capasEscena.find((c) => parseZ(c) === 2) || null;
  const capaHeroe = capasEscena.find((c) => parseZ(c) === 3) || null;
  const capaFrente = capasEscena.find((c) => parseZ(c) === 4) || null;

  let titularInfo = null;
  let nodoTitularRef = null;
  if (capaTitularUI) {
    const uiVisibles = Array.from(capaTitularUI.children || []).filter((c) => estilo(c).display !== 'none');
    const uiTitular = uiVisibles[uiVisibles.length - 1] || null;
    const candidatos = uiTitular
      ? Array.from(uiTitular.children || []).filter(
          (c) => String(c.tagName || '').toLowerCase() !== 'svg' && estilo(c).display !== 'none'
        )
      : [];
    const contTit = candidatos[candidatos.length - 1] || null;
    if (contTit) {
      nodoTitularRef = contTit;
      const rCont = rectDe(contTit);
      const spans = contTit.querySelectorAll
        ? Array.from(contTit.querySelectorAll('span')).filter((sp) => {
            const txt = String(sp.textContent || '').trim();
            if (!txt || !esVisible(sp, contTit)) return false;
            const rs = rectDe(sp);
            return rs && rs.width > 0 && rs.height > 0;
          })
        : [];
      let rUnion = null;
      for (const sp of spans) {
        const rs = rectDe(sp);
        if (!rs) continue;
        if (!rUnion) {
          rUnion = { left: rs.left, right: rs.right, top: rs.top, bottom: rs.bottom };
        } else {
          rUnion.left = Math.min(rUnion.left, rs.left);
          rUnion.right = Math.max(rUnion.right, rs.right);
          rUnion.top = Math.min(rUnion.top, rs.top);
          rUnion.bottom = Math.max(rUnion.bottom, rs.bottom);
        }
      }
      if (rCont && (rCont.width > 0 || rUnion)) {
        const left = rUnion ? Math.min(rCont.left, rUnion.left) : rCont.left;
        const right = rUnion ? Math.max(rCont.right, rUnion.right) : rCont.right;
        const top = rUnion ? Math.min(rCont.top, rUnion.top) : rCont.top;
        const bottom = rUnion ? Math.max(rCont.bottom, rUnion.bottom) : rCont.bottom;
        const width = Math.max(rCont.width, rUnion ? rUnion.right - rUnion.left : 0, right - left);
        titularInfo = {
          origen: 'papel2d',
          left: Number(left.toFixed(2)),
          right: Number(right.toFixed(2)),
          top: Number(top.toFixed(2)),
          bottom: Number(bottom.toFixed(2)),
          width: Number(width.toFixed(2)),
          height: Number(Math.max(rCont.height, bottom - top).toFixed(2)),
          opacidad: Number(estilo(contTit).opacity ?? 1),
          texto: String(contTit.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 80),
        };
      }
    }
  }
  if (!titularInfo && doc.getElementById) {
    const hudTit = doc.getElementById('hud-titular');
    if (hudTit && esVisible(hudTit) && String(hudTit.textContent || '').trim()) {
      const rHud = rectDe(hudTit);
      const opHud = Number(estilo(hudTit).opacity ?? 1);
      if (rHud && rHud.width > 0 && opHud > 0.05) {
        nodoTitularRef = hudTit;
        titularInfo = {
          origen: 'hud3d',
          left: Number(rHud.left.toFixed(2)),
          right: Number(rHud.right.toFixed(2)),
          top: Number(rHud.top.toFixed(2)),
          bottom: Number(rHud.bottom.toFixed(2)),
          width: Number(rHud.width.toFixed(2)),
          height: Number(rHud.height.toFixed(2)),
          opacidad: opHud,
          texto: String(hudTit.textContent || '').trim().slice(0, 80),
        };
      }
    }
  }

  const titularRootZ = capaTitularUI ? parseZ(capaTitularUI) : nodoTitularRef ? parseZ(nodoTitularRef) : 30;
  const raizVelos = papel || doc.body || doc.documentElement;
  const velosNodos =
    raizVelos && typeof raizVelos.querySelectorAll === 'function'
      ? Array.from(raizVelos.querySelectorAll('.velo-sup, .velo-inf'))
      : [];
  const velosInfo = [];
  const hayHeroeConHijos = Boolean(capaHeroe && (capaHeroe.children || []).length > 0);
  const zMundoMin = hayHeroeConHijos ? 3 : 2;

  for (const v of velosNodos) {
    if (!esVisible(v, papel || null)) continue;
    let hijoRaizPapel = v;
    if (papel) {
      let cur = v;
      while (cur && (cur.parentElement || cur.parentNode) && (cur.parentElement || cur.parentNode) !== papel) {
        cur = cur.parentElement || cur.parentNode;
      }
      hijoRaizPapel = cur;
    }
    const rootZ = hijoRaizPapel ? parseZ(hijoRaizPapel) : parseZ(v);
    let innerZ = 0;
    let ubicacion = 'ui.velos';
    const enCapaMedio = Boolean(
      (capaMedio && typeof capaMedio.contains === 'function' && capaMedio.contains(v)) ||
      (typeof v.closest === 'function' && v.closest('.capa-medio'))
    );
    if (enCapaMedio) {
      innerZ = 2;
      ubicacion = 'capas.medio';
    } else if (contEscenas && hijoRaizPapel === contEscenas) {
      let capaEsc = v;
      while (capaEsc && (capaEsc.parentElement || capaEsc.parentNode) && (capaEsc.parentElement || capaEsc.parentNode) !== escenaActiva) {
        capaEsc = capaEsc.parentElement || capaEsc.parentNode;
      }
      innerZ = capaEsc && capaEsc !== escenaActiva ? parseZ(capaEsc) : 0;
      ubicacion =
        capaEsc === capaFrente
          ? 'capas.frente'
          : capaEsc === capaHeroe
            ? 'capas.heroe'
            : `escena.z${innerZ}`;
    } else if (rootZ === 15) {
      ubicacion = 'ui.velos';
    } else {
      ubicacion = `raiz.z${rootZ}`;
    }

    let despuesDeTitular = false;
    if (rootZ > titularRootZ) {
      despuesDeTitular = true;
    } else if (
      rootZ === titularRootZ &&
      nodoTitularRef &&
      typeof nodoTitularRef.compareDocumentPosition === 'function'
    ) {
      despuesDeTitular = Boolean(nodoTitularRef.compareDocumentPosition(v) & 4);
    }

    velosInfo.push({
      clase: String(v.getAttribute ? v.getAttribute('class') || v.className || '' : v.className || '').trim(),
      ubicacion,
      enCapaMedio,
      rootZ,
      innerZ,
      zMundoMin,
      titularRootZ,
      despuesDeTitular,
      rect: rectDe(v),
    });
  }

  let bombaInfo = null;
  if (capaBombaUI) {
    const uiBombas = Array.from(capaBombaUI.children || []).filter((c) => estilo(c).display !== 'none');
    const uiBomba = uiBombas[uiBombas.length - 1] || null;
    if (uiBomba) {
      const todosDivs = uiBomba.querySelectorAll
        ? Array.from(uiBomba.querySelectorAll('div'))
        : Array.from(uiBomba.children || []).filter((c) => String(c.tagName || '').toLowerCase() === 'div');
      const divsConTexto = todosDivs.filter((c) => String(c.textContent || '').trim().length > 0);
      const caja = divsConTexto[divsConTexto.length - 1] || todosDivs[todosDivs.length - 1] || null;
      if (caja) {
        const stCaja = estilo(caja);
        const visible = stCaja.display !== 'none' && stCaja.visibility !== 'hidden';
        const opacidad = visible ? Number(stCaja.opacity ?? 1) : 0;
        bombaInfo = {
          montada: true,
          visible,
          opacidad: Number((Number.isFinite(opacidad) ? opacidad : 0).toFixed(3)),
          rect: visible ? rectDe(caja) : null,
          texto: String(caja.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 80),
        };
      }
    }
  }

  return {
    titular: titularInfo,
    velos: velosInfo,
    bomba: bombaInfo,
  };
}

const PY_DEFECTO = resolverPythonTts();

function resolverPython() {
  for (const cand of [PY_DEFECTO, 'python', 'python3']) {
    if (path.isAbsolute(cand) && !fs.existsSync(cand)) continue;
    return cand;
  }
  return 'python';
}

function encontrarChromium() {
  try {
    const canonica = chromium.executablePath();
    if (canonica && fs.existsSync(canonica)) return canonica;
  } catch {
    // continuar con el escaneo
  }
  const esWin = process.platform === 'win32';
  const esMac = process.platform === 'darwin';
  const bases = esWin
    ? [path.join(process.env.LOCALAPPDATA || '', 'ms-playwright')]
    : esMac
      ? [path.join(process.env.HOME || '', 'Library', 'Caches', 'ms-playwright')]
      : [path.join(process.env.XDG_CACHE_HOME || path.join(process.env.HOME || '', '.cache'), 'ms-playwright')];
  const relativos = esWin
    ? ['chrome-win64/chrome.exe', 'chrome-win/chrome.exe']
    : esMac
      ? ['chrome-mac/Chromium.app/Contents/MacOS/Chromium', 'chrome-mac-arm64/Chromium.app/Contents/MacOS/Chromium']
      : ['chrome-linux64/chrome', 'chrome-linux/chrome'];
  for (const base of bases) {
    if (!base || !fs.existsSync(base)) continue;
    const carpetas = fs.readdirSync(base).filter((n) => /^chromium-\d+$/.test(n)).sort().reverse();
    for (const c of carpetas) {
      for (const rel of relativos) {
        const p = path.join(base, c, ...rel.split('/'));
        if (fs.existsSync(p)) return p;
      }
    }
  }
  throw new Error('Chromium de Playwright no encontrado. Instálalo con: npx playwright-core install chromium');
}

function parsearBeats(spec, maxBeats) {
  if (!spec) return Array.from({ length: Math.min(5, maxBeats) }, (_, i) => i + 1);
  const res = new Set();
  for (const parte of spec.split(',')) {
    const rango = parte.trim().match(/^(\d+)\.\.(\d+)$/);
    if (rango) {
      for (let i = Number(rango[1]); i <= Number(rango[2]); i += 1) res.add(i);
    } else if (/^\d+$/.test(parte.trim())) {
      res.add(Number(parte.trim()));
    }
  }
  return [...res].filter((n) => n >= 1 && n <= maxBeats).sort((a, b) => a - b);
}

/**
 * Analiza las capturas 50 %, 75 % y 92 % en `_ver_beats_tmp` dentro del área héroe
 * para detectar beats congelados. Fusiona el resultado en `salida/<id>/ver_beats_congelamiento.json`.
 */
export function analizarCongelamientoBeats({
  proyecto,
  beatNums = null,
  auditoriaDomNuevos = null,
  evaluarLoop = false,
  declaraBucle = null,
} = {}) {
  if (!proyecto) throw new Error('Indica --proyecto=<id>');
  const rutas = resolverRutasProyecto(proyecto, RAIZ_REPO);
  const dirTemp = path.join(rutas.carpetaSalida, '_ver_beats_tmp');
  const rutaSalida = path.join(rutas.carpetaSalida, 'ver_beats_congelamiento.json');
  const limites = cargarLimitesDuros();
  const cfg = limites?.congelamiento || {};
  const area = cfg.areaHeroe || { xMin: 36, xMax: 674, yMin: 340, yMax: 850 };
  const umbralDifMedia = Number(cfg.umbralDifMedia50_75_92 ?? 0.0225);
  const umbralPctPixeles = Number(cfg.umbralPctPixelesCambiados ?? 0.068);
  const umbralDifPixel = Number(cfg.umbralDifPixel ?? 12);
  const proyectoJson = leerJsonSeguro(path.join(rutas.carpetaProyecto, 'proyecto.json'));
  const guionJson = leerJsonSeguro(path.join(rutas.carpetaProyecto, 'guion.json'));
  const declaraBucleEfectivo =
    typeof declaraBucle === 'boolean'
      ? declaraBucle
      : detectarBucleDeclarado({ carpetaProyecto: rutas.carpetaProyecto, proyectoJson, guionJson });

  if (!fs.existsSync(dirTemp)) {
    throw new Error(`No existe ${dirTemp}. Ejecuta primero: npm run ver:beats -- --proyecto=${proyecto}`);
  }

  let idsObjetivo;
  if (Array.isArray(beatNums) && beatNums.length > 0) {
    idsObjetivo = beatNums.map((n) => `beat_${String(n).padStart(2, '0')}`);
  } else {
    idsObjetivo = fs
      .readdirSync(dirTemp)
      .filter((f) => /^beat_\d+_50\.png$/.test(f))
      .map((f) => f.replace('_50.png', ''))
      .sort();
  }

  const pyCode = `
import os, sys, json
import numpy as np
from PIL import Image

dir_tmp = sys.argv[1]
ids = json.loads(sys.argv[2])
cfg = json.loads(sys.argv[3])
x0, x1 = int(cfg['xMin']), int(cfg['xMax'])
y0, y1 = int(cfg['yMin']), int(cfg['yMax'])
u_dif = float(cfg['umbralDifMedia'])
u_pct = float(cfg['umbralPctPixeles'])
u_px = float(cfg['umbralDifPixel'])
claves = cfg.get('framesClave') or [8, 25, 50, 75, 92]

resultados = []
vectores = []
for bid in ids:
    rutas = {k: os.path.join(dir_tmp, f'{bid}_{k}.png') for k in claves}
    if not all(os.path.exists(p) for p in rutas.values()):
        continue
    def cargar(p, gris=False):
        im = Image.open(p).convert('L' if gris else 'RGB')
        arr = np.asarray(im, dtype=np.float32)
        h, w = arr.shape[:2]
        return arr[min(y0, h-1):min(y1, h), min(x0, w-1):min(x1, w), :] if arr.ndim == 3 else arr[min(y0, h-1):min(y1, h), min(x0, w-1):min(x1, w)]
    grises = [cargar(rutas[k], gris=True) for k in claves]
    colores = [cargar(rutas[k]) for k in claves]
    a50, a75, a92 = colores[2], colores[3], colores[4]
    d1 = np.abs(a75 - a50)
    d2 = np.abs(a92 - a75)
    d3 = np.abs(a92 - a50)
    dif_media = float((np.mean(d1) + np.mean(d2) + np.mean(d3)) / (3.0 * 255.0))
    pct_px = float((np.mean(np.max(d1, axis=2) > u_px) + np.mean(np.max(d2, axis=2) > u_px)) / 2.0)
    congelado = bool((dif_media < u_dif) or (pct_px < u_pct))
    # Riqueza: movimiento entre los 5 fotogramas, entropía de color y densidad de bordes.
    movimiento = float(np.mean([np.mean(np.abs(grises[i+1] - grises[i])) for i in range(len(grises)-1)]) / 255.0)
    hist, _ = np.histogram(grises[2], bins=32, range=(0, 255))
    prob = hist / max(1, hist.sum())
    entropia = float(-(prob[prob > 0] * np.log2(prob[prob > 0])).sum())
    bordes = float((np.abs(np.diff(grises[2], axis=1)).mean() + np.abs(np.diff(grises[2], axis=0)).mean()) / 2.0 / 255.0)
    # Separación del fondo y contraste real en área héroe al 50% (distingue foco único limpio de frame vacío).
    c50 = colores[2]
    borde = np.concatenate([
        c50[:6, :, :].reshape(-1, 3),
        c50[-6:, :, :].reshape(-1, 3),
        c50[:, :6, :].reshape(-1, 3),
        c50[:, -6:, :].reshape(-1, 3),
    ], axis=0)
    fondo_rgb = np.median(borde, axis=0)
    pct_distinto_fondo = float(np.mean(np.max(np.abs(c50 - fondo_rgb), axis=2) > 18.0))
    contraste_heroe = float(np.std(grises[2]) / 255.0)
    # Vector de características del beat: fotograma al 50% redimensionado a 32x32 en escala de grises (centrado en media).
    # Sirve para detectar si dos beats usan la misma composición visual (mismo objeto principal).
    v50 = np.array(Image.fromarray(np.clip(grises[2], 0, 255).astype(np.uint8)).resize((32, 32)), dtype=np.float32).ravel() / 255.0
    vector50 = v50 - np.mean(v50)
    resultados.append({
        'id': bid,
        'difMedia50_75_92': round(dif_media, 5),
        'pctPixelesCambiados': round(pct_px, 5),
        'congelado': congelado,
        'movimiento': round(movimiento, 5),
        'entropiaColor': round(entropia, 3),
        'densidadBordes': round(bordes, 5),
        'pctDistintoFondo': round(pct_distinto_fondo, 5),
        'contrasteHeroe': round(contraste_heroe, 5),
    })
    vectores.append(vector50)

# Detección de beats repetitivos: correlación de Pearson (coseno centrado) entre fotogramas al 50%.
paresSimilares = []
beatsRepetitivos = set()
todasSimilitudes = []
umbralSimilitud = 0.78
for i in range(len(vectores)):
    for j in range(i + 1, len(vectores)):
        v1 = vectores[i]
        v2 = vectores[j]
        num = float(np.dot(v1, v2))
        den = float(np.linalg.norm(v1) * np.linalg.norm(v2))
        similitud = num / den if den > 0 else 0.0
        todasSimilitudes.append(max(0.0, similitud))
        if similitud >= umbralSimilitud:
            paresSimilares.append({
                'beatA': ids[i],
                'beatB': ids[j],
                'similitud': round(similitud, 4),
            })
            beatsRepetitivos.add(ids[i])
            beatsRepetitivos.add(ids[j])

# Variedad global: 1 - similitud media entre todos los pares de beats.
variedad = round(max(0.0, 1.0 - (float(np.mean(todasSimilitudes)) if todasSimilitudes else 0.0)), 5)
loop_diff_hero = None
ruta_f0 = os.path.join(dir_tmp, '_loop_f0.png')
ruta_fn = os.path.join(dir_tmp, '_loop_fN.png')
if cfg.get('evaluarLoop') and os.path.exists(ruta_f0) and os.path.exists(ruta_fn):
    im0 = np.asarray(Image.open(ruta_f0).convert('RGB'), dtype=np.float32)
    imn = np.asarray(Image.open(ruta_fn).convert('RGB'), dtype=np.float32)
    hl = min(im0.shape[0], imn.shape[0])
    ya, yb = min(250, hl - 1), min(870, hl)
    loop_diff_hero = round(float(np.mean(np.abs(imn[ya:yb, :, :] - im0[ya:yb, :, :])) / 255.0), 5)

print(json.dumps({
    'beats': resultados,
    'variedadEntreBeats': variedad,
    'paresSimilares': paresSimilares,
    'beatsRepetitivos': sorted(list(beatsRepetitivos)),
    'umbralSimilitud': umbralSimilitud,
    'loop_diff_hero': loop_diff_hero,
}, ensure_ascii=False))
`;

  const py = resolverPython();
  const evaluarLoopFinal =
    declaraBucleEfectivo &&
    (Boolean(evaluarLoop) ||
      (fs.existsSync(path.join(dirTemp, '_loop_f0.png')) && fs.existsSync(path.join(dirTemp, '_loop_fN.png'))));
  const cfgPayload = JSON.stringify({
    xMin: area.xMin,
    xMax: area.xMax,
    yMin: area.yMin,
    yMax: area.yMax,
    umbralDifMedia,
    umbralPctPixeles,
    umbralDifPixel,
    evaluarLoop: evaluarLoopFinal,
  });
  const r = spawnSync(py, ['-c', pyCode, dirTemp, JSON.stringify(idsObjetivo), cfgPayload], {
    encoding: 'utf8',
    maxBuffer: 16 * 1024 * 1024,
  });
  if (r.status !== 0) {
    throw new Error(`[ver_beats][congelamiento] Error en Python: ${r.stderr || r.stdout}`);
  }

  const analisis = JSON.parse(r.stdout.trim().split(/\r?\n/).pop());
  const nuevos = Array.isArray(analisis?.beats) ? analisis.beats : [];
  const variedadEntreBeats = analisis?.variedadEntreBeats ?? null;
  const paresSimilares = Array.isArray(analisis?.paresSimilares) ? analisis.paresSimilares : [];
  const beatsRepetitivos = Array.isArray(analisis?.beatsRepetitivos) ? analisis.beatsRepetitivos : [];
  const umbralSimilitud = Number(analisis?.umbralSimilitud ?? 0.88);
  const loopDiffMedido = analisis?.loop_diff_hero ?? null;

  // Fusionar con mediciones previas de otras tandas del mismo proyecto
  let previos = [];
  let previoJson = null;
  if (fs.existsSync(rutaSalida)) {
    try {
      previoJson = JSON.parse(fs.readFileSync(rutaSalida, 'utf8'));
      if (Array.isArray(previoJson?.beats)) previos = previoJson.beats;
    } catch {
      previos = [];
      previoJson = null;
    }
  }
  const mapa = new Map(previos.map((b) => [b.id, b]));
  for (const item of nuevos) mapa.set(item.id, item);
  const todosOrdenados = [...mapa.values()].sort((a, b) => a.id.localeCompare(b.id));

  const congeladosActuales = nuevos.filter((b) => b.congelado);

  // Riqueza visual: mide el render real para detectar beats planos o videos repetitivos.
  const cfgRiqueza = limites?.riquezaVisual || {};
  const umbralesRiqueza = {
    movimientoMinPorBeat: Number(cfgRiqueza.movimientoMinPorBeat ?? 0.02),
    entropiaColorMinPorBeat: Number(cfgRiqueza.entropiaColorMinPorBeat ?? 1.8),
    densidadBordesMinPorBeat: Number(cfgRiqueza.densidadBordesMinPorBeat ?? 0.006),
    pctDistintoFondoMin: Number(cfgRiqueza.pctDistintoFondoMin ?? 0.04),
    contrasteMin: Number(cfgRiqueza.contrasteMin ?? 0.045),
    variedadEntreBeatsMin: Number(cfgRiqueza.variedadEntreBeatsMin ?? 0.08),
  };
  const porRiqueza = nuevos.map((b) => {
    const evalBasico = evaluarBasicoRiqueza(b, umbralesRiqueza);
    return {
      id: b.id,
      movimiento: b.movimiento,
      entropiaColor: b.entropiaColor,
      densidadBordes: b.densidadBordes,
      pctDistintoFondo: b.pctDistintoFondo ?? null,
      contrasteHeroe: b.contrasteHeroe ?? null,
      focoLimpio: evalBasico.focoLimpio,
      motivos: evalBasico.motivos,
      basico: evalBasico.basico,
    };
  });
  const beatsBasicos = porRiqueza.filter((b) => b.basico).map((b) => b.id);
  const variedadBaja =
    variedadEntreBeats !== null && variedadEntreBeats < umbralesRiqueza.variedadEntreBeatsMin;
  const puntajeRiqueza = Math.max(
    0,
    100 -
      beatsBasicos.length * 8 -
      (variedadBaja ? Number(cfgRiqueza.penalizacionRepeticion ?? 30) : 0)
  );

  // Fusionar métricas DOM por beat entre tandas
  const mapaDom = new Map(
    Object.entries(previoJson?.auditoriaDom?.porBeat || {}).map(([k, v]) => [k, v])
  );
  if (auditoriaDomNuevos && typeof auditoriaDomNuevos === 'object') {
    for (const [k, v] of Object.entries(auditoriaDomNuevos)) mapaDom.set(k, v);
  }
  const domOrdenado = Object.fromEntries([...mapaDom.entries()].sort((a, b) => a[0].localeCompare(b[0])));
  const valsDom = Object.values(domOrdenado);
  const desbordesTitular = valsDom.filter((d) => d?.titular?.presente && d?.titular?.ok === false).map((d) => ({
    id: d.id,
    width: d.titular.width,
    left: d.titular.left,
    right: d.titular.right,
    alertas: d.titular.alertas,
  }));
  const fallosVelos = valsDom.filter((d) => d?.velos?.presente && d?.velos?.ok === false).map((d) => ({
    id: d.id,
    errores: d.velos.errores,
  }));
  const fallosBomba = valsDom.filter((d) => d?.bomba?.evaluada && d?.bomba?.ok === false).map((d) => ({
    id: d.id,
    opacidad: d.bomba.opacidad,
    errores: d.bomba.errores,
  }));

  const loopDiffFinal = declaraBucleEfectivo
    ? loopDiffMedido !== null
      ? loopDiffMedido
      : (evaluarLoop ? null : previoJson?.loop_diff_hero ?? null)
    : null;
  const paridadBucle = evaluarParidadBucle(loopDiffFinal, declaraBucleEfectivo);

  const informe = {
    version: 'ver_beats_congelamiento/2',
    proyecto,
    actualizadoEn: new Date().toISOString(),
    umbrales: {
      umbralDifMedia50_75_92: umbralDifMedia,
      umbralPctPixelesCambiados: umbralPctPixeles,
      umbralDifPixel: umbralDifPixel,
      areaHeroe: area,
    },
    evaluadosAhora: nuevos.length,
    congeladosAhora: congeladosActuales.map((b) => b.id),
    okAhora: congeladosActuales.length === 0,
    declaraBucle: declaraBucleEfectivo,
    loop_diff_hero: paridadBucle.loop_diff_hero,
    paridadBucle,
    auditoriaDom: {
      evaluados: valsDom.length,
      desbordesTitular,
      fallosVelos,
      fallosBomba,
      porBeat: domOrdenado,
    },
    riqueza: {
      umbrales: umbralesRiqueza,
      variedadEntreBeats,
      variedadBaja,
      puntaje: puntajeRiqueza,
      beatsBasicos,
      beats: porRiqueza,
      paresSimilares,
      beatsRepetitivos,
      umbralSimilitud,
    },
    beats: todosOrdenados,
  };

  fs.writeFileSync(rutaSalida, `${JSON.stringify(informe, null, 2)}\n`, 'utf8');
  return {
    informe,
    nuevos,
    congeladosActuales,
    rutaSalida,
    beatsBasicos,
    variedadEntreBeats,
    paresSimilares,
    beatsRepetitivos,
    umbralSimilitud,
    paridadBucle,
  };
}

function leerJsonSeguro(ruta) {
  try {
    if (!fs.existsSync(ruta)) return null;
    return JSON.parse(fs.readFileSync(ruta, 'utf8').replace(/^\uFEFF/, ''));
  } catch {
    return null;
  }
}

function hashArchivoTextoBeat(ruta) {
  if (!fs.existsSync(ruta)) return 'FALTA';
  const txt = fs.readFileSync(ruta, 'utf8');
  return crypto.createHash('sha1').update(txt).digest('hex').slice(0, 12);
}

/**
 * Calcula los hashes actuales por beat y de utilería con el mismo criterio exacto
 * que consume `estado_plan.mjs` en `ver_beats_meta.json`.
 */
export function calcularHashesBeatsProyecto({ dirProyecto, beatNums }) {
  const hGrupo = crypto.createHash('sha1');
  const hashesPorBeat = {};
  const esDeclarativo = detectarModoDeclarativo(dirProyecto);
  const escenas = esDeclarativo ? leerEscenasProyecto(dirProyecto) : null;

  for (const n of beatNums) {
    const id = `beat_${String(n).padStart(2, '0')}`;
    const rutaBeat = path.join(dirProyecto, 'beats', `${id}.js`);

    if (esDeclarativo && escenas && Array.isArray(escenas.beats)) {
      const nodoBeat = escenas.beats.find((b) => b && b.id === id);
      if (nodoBeat) {
        let hashBeat = calcularHashBeatDeclarativo(escenas, id);
        if (nodoBeat.plantilla === 'custom' && fs.existsSync(rutaBeat)) {
          const txtCustom = fs.readFileSync(rutaBeat, 'utf8');
          hashBeat = crypto.createHash('sha256').update(`${hashBeat}|${txtCustom}`).digest('hex');
        }
        hGrupo.update(`${n}:${hashBeat}`);
        hashesPorBeat[id] = hashBeat.slice(0, 12);
      } else {
        hGrupo.update(`${n}:FALTA`);
        hashesPorBeat[id] = 'FALTA';
      }
      continue;
    }

    if (fs.existsSync(rutaBeat)) {
      const txt = fs.readFileSync(rutaBeat, 'utf8');
      hGrupo.update(`${n}:${txt}`);
      hashesPorBeat[id] = hashArchivoTextoBeat(rutaBeat);
    } else {
      hGrupo.update(`${n}:FALTA`);
      hashesPorBeat[id] = 'FALTA';
    }
  }

  const utileriaInfo = calcularHashUtileria(dirProyecto);
  return {
    hashGrupo: hGrupo.digest('hex').slice(0, 12),
    hashesPorBeat,
    hashUtileria: utileriaInfo.hash,
    archivosUtileria: utileriaInfo.archivos,
  };
}

/** Reconstruye los mensajes de error DOM de un beat a partir de su objeto `auditoriaDom.porBeat[id]`. */
export function extraerErroresDomBeat(dom) {
  const errores = [];
  if (!dom || typeof dom !== 'object') return errores;
  if (dom.titular && dom.titular.ok === false && Array.isArray(dom.titular.alertas)) {
    errores.push(...dom.titular.alertas);
  }
  if (dom.velos && dom.velos.ok === false && Array.isArray(dom.velos.errores)) {
    errores.push(...dom.velos.errores.map((e) => e?.mensaje).filter(Boolean));
  }
  if (dom.bomba && dom.bomba.evaluada && dom.bomba.ok === false && Array.isArray(dom.bomba.errores)) {
    errores.push(...dom.bomba.errores.map((e) => e?.mensaje).filter(Boolean));
  }
  return errores;
}

/** Extrae las incidencias del revisor 3D asociadas a `idBeat` desde un `ver_beats_revisor3d.json` previo. */
function extraerIncidencias3dBeatPrevio(revisor3dPrevio, idBeat) {
  if (!revisor3dPrevio || typeof revisor3dPrevio !== 'object') return [];
  if (revisor3dPrevio.incidenciasPorBeat && Array.isArray(revisor3dPrevio.incidenciasPorBeat[idBeat])) {
    return revisor3dPrevio.incidenciasPorBeat[idBeat];
  }
  const acumuladas = [
    ...(Array.isArray(revisor3dPrevio.sujetosFueraORecortados) ? revisor3dPrevio.sujetosFueraORecortados : []),
    ...(Array.isArray(revisor3dPrevio.framesVacios)
      ? revisor3dPrevio.framesVacios.filter((x) => x && x.tipo === 'luz_negra')
      : []),
  ];
  return acumuladas.filter((x) => x && x.beat === idBeat);
}

/**
 * Clasifica qué beats ya tienen capturas PNG + métricas DOM (+ revisor 3D si aplica) vigentes en disco
 * y cuáles necesitan abrir Vite + Chromium.
 */
export function seleccionarBeatsEnCache({
  beatNums,
  dirTemp,
  ps,
  hashesActuales,
  tiemposPorBeatActuales = {},
  metaPrevio,
  congelamientoPrevio,
  revisor3dPrevio = null,
  esModo3dOHibrido = false,
  forzar = false,
}) {
  const cacheadosPorNum = new Map();
  if (forzar || !Array.isArray(beatNums) || beatNums.length === 0) {
    return { beatsPendientes: Array.isArray(beatNums) ? [...beatNums] : [], cacheadosPorNum };
  }

  const capturasOrdenadas = Array.isArray(metaPrevio?.capturas)
    ? [...metaPrevio.capturas]
        .filter(Boolean)
        .sort((a, b) => String(b.capturadoEn || '').localeCompare(String(a.capturadoEn || '')))
    : [];
  const domPorBeatPrevio = congelamientoPrevio?.auditoriaDom?.porBeat || {};
  const beatsPendientes = [];

  for (const num of beatNums) {
    const id = `beat_${String(num).padStart(2, '0')}`;
    const hashActual = hashesActuales?.hashesPorBeat?.[id];
    if (!hashActual || hashActual === 'FALTA') {
      beatsPendientes.push(num);
      continue;
    }

    const capturaBeat = capturasOrdenadas.find(
      (c) => c.hashesPorBeat && Object.prototype.hasOwnProperty.call(c.hashesPorBeat, id)
    );
    const tiempoVigente =
      !capturaBeat?.tiemposPorBeat?.[id] ||
      !tiemposPorBeatActuales?.[id] ||
      capturaBeat.tiemposPorBeat[id] === tiemposPorBeatActuales[id];

    if (
      !capturaBeat ||
      capturaBeat.hashUtileria !== hashesActuales.hashUtileria ||
      capturaBeat.hashesPorBeat[id] !== hashActual ||
      !tiempoVigente
    ) {
      beatsPendientes.push(num);
      continue;
    }

    const domPrevio = domPorBeatPrevio[id];
    if (!domPrevio || typeof domPrevio !== 'object') {
      beatsPendientes.push(num);
      continue;
    }

    if (esModo3dOHibrido && (!revisor3dPrevio || typeof revisor3dPrevio !== 'object')) {
      beatsPendientes.push(num);
      continue;
    }

    const itemsBeat = [];
    let pngsCompletos = true;
    for (const p of ps) {
      const rutaPng = path.join(dirTemp, `${id}_${Math.round(p * 100)}.png`);
      if (!fs.existsSync(rutaPng) || fs.statSync(rutaPng).size <= 0) {
        pngsCompletos = false;
        break;
      }
      itemsBeat.push({ id, p, ruta: rutaPng });
    }
    if (!pngsCompletos) {
      beatsPendientes.push(num);
      continue;
    }

    const etiquetadosBeat = esModo3dOHibrido
      ? Number(revisor3dPrevio?.etiquetadosPorBeat?.[id] ?? revisor3dPrevio?.etiquetadosDetectados ?? 0)
      : 0;
    cacheadosPorNum.set(num, {
      items: itemsBeat,
      errores: extraerErroresDomBeat(domPrevio),
      incidenciasRevisor3d: esModo3dOHibrido ? extraerIncidencias3dBeatPrevio(revisor3dPrevio, id) : [],
      maxEtiquetados3d: etiquetadosBeat,
      dom: domPrevio,
    });
  }

  return { beatsPendientes, cacheadosPorNum };
}

/**
 * Guarda o fusiona `salida/<id>/ver_beats_meta.json` con el rango exacto capturado,
 * timestamp y hashes SHA-1 actuales de los `beats/beat_XX.js` cubiertos.
 */
function guardarManifiestoEvidencia({
  proyecto,
  dirProyecto,
  dirSalida,
  beatNums,
  outPng,
  items,
  hashesCalculados = null,
  tiemposPorBeat = null,
}) {
  if (!Array.isArray(beatNums) || beatNums.length === 0) return null;
  const rutaMeta = path.join(dirSalida, 'ver_beats_meta.json');
  const previo = leerJsonSeguro(rutaMeta);
  const capturasPrevias = Array.isArray(previo?.capturas) ? previo.capturas : [];

  const inicio = Math.min(...beatNums);
  const fin = Math.max(...beatNums);
  const clave = `${inicio}-${fin}`;
  const infoHashes = hashesCalculados || calcularHashesBeatsProyecto({ dirProyecto, beatNums });
  const entrada = {
    clave,
    rango: `${inicio}..${fin}`,
    inicio,
    fin,
    beats: [...beatNums],
    hashGrupo: infoHashes.hashGrupo,
    hashesPorBeat: infoHashes.hashesPorBeat,
    ...(tiemposPorBeat ? { tiemposPorBeat } : {}),
    hashUtileria: infoHashes.hashUtileria,
    archivosUtileria: infoHashes.archivosUtileria,
    capturadoEn: new Date().toISOString(),
    hojaPng: path.relative(RAIZ_REPO, outPng).split(path.sep).join('/'),
    archivosPng: items.map((it) => path.relative(RAIZ_REPO, it.ruta).split(path.sep).join('/')),
  };

  const filtradas = capturasPrevias.filter((c) => c && c.clave !== clave);
  filtradas.push(entrada);
  filtradas.sort((a, b) => (a.inicio - b.inicio) || (a.fin - b.fin));

  const manifiesto = {
    version: 'ver_beats_meta/1',
    proyecto,
    actualizadoEn: entrada.capturadoEn,
    capturas: filtradas,
  };
  fs.writeFileSync(rutaMeta, `${JSON.stringify(manifiesto, null, 2)}\n`, 'utf8');
  return rutaMeta;
}

function resolverConfigBombaBeat({ rutaBeatJs, idBeat, anclaBeat, tiemposSfx, beatDecl = null }) {
  const txtRaw = fs.existsSync(rutaBeatJs) ? fs.readFileSync(rutaBeatJs, 'utf8') : '';
  const txt = txtRaw
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:])\/\/.*$/gm, '$1');

  const tieneCrearBomba = /\bcrearBomba\s*\(/.test(txt);
  const deshabilitadaExplicita = /\bbomba\s*:\s*(?:false|null)\b/.test(txt) && !tieneCrearBomba;
  const declaradaExplicita =
    (/\bbomba\s*[:(]/.test(txt) && !deshabilitadaExplicita) || tieneCrearBomba;

  const sfxMapa = anclaBeat?.sfx && typeof anclaBeat.sfx === 'object' ? anclaBeat.sfx : {};
  const buscarSfx = (nombre) => {
    const val = sfxMapa[nombre];
    if (Array.isArray(val) && Number.isFinite(Number(val[0]))) return Number(val[0]);
    if (Number.isFinite(Number(val))) return Number(val);
    if (Array.isArray(tiemposSfx)) {
      const hit = tiemposSfx.find((s) => s && s.beatId === idBeat && s.nombre === nombre);
      if (hit && Number.isFinite(Number(hit.enSeg))) return Number(hit.enSeg);
    }
    return null;
  };

  // Extraer bloque bomba: { ... } o bomba(padre) { ... } hasta el siguiente campo del compositor
  let tBomba = null;
  const idxBomba = txt.search(/\bbomba\s*(?::|\()/);
  if (idxBomba >= 0) {
    const cola = txt.slice(idxBomba);
    const finBloque = cola.search(/\n\s*(?:subtitulos|camara|transicion|construir|render)\b/);
    const sub = finBloque > 0 ? cola.slice(0, finBloque) : cola.slice(0, 900);
    // 1) Referencia a SFX dentro de bomba (incluye optional chaining sfx?.clave o sfx?.['clave'])
    const mSfx = sub.match(/sfx\s*(?:\?\.\s*|\.\s*)(?:([A-Za-z0-9_]+)|\[\s*['"]([^'"]+)['"]\s*\])/);
    if (mSfx) {
      tBomba = buscarSfx(mSfx[1] || mSfx[2]);
    }
    // 2) Segundo argumento numérico en b.poner(tLocal, 1.72, ...) o propiedad t: 1.72
    if (tBomba === null) {
      const mPoner = sub.match(/\.poner\s*\(\s*[^,]+,\s*([0-9]+(?:\.[0-9]+)?)/);
      if (mPoner) tBomba = Number(mPoner[1]);
    }
    if (tBomba === null) {
      const mPropT = sub.match(/\bt\s*:\s*([0-9]+(?:\.[0-9]+)?)\b/);
      if (mPropT) tBomba = Number(mPropT[1]);
    }
  }
  if (tBomba === null && Number.isFinite(Number(anclaBeat?.tBomba))) {
    tBomba = Number(anclaBeat.tBomba);
  }
  // Proyectos declarativos (`escenas/1`, sin `beats/*.js`): la bomba se dispara en una
  // palabra (o fracción) declarada en `escenas.json`; resolverla con las anclas reales
  // evita evaluar la visibilidad en un tBomba inventado (0.4 × duración).
  const bombaDecl = beatDecl && typeof beatDecl.bomba === 'object' && beatDecl.bomba ? beatDecl.bomba : null;
  if (tBomba === null && bombaDecl && bombaDecl.dispararEn) {
    const ev = bombaDecl.dispararEn;
    const desfase = Number.isFinite(Number(ev.desfase)) ? Number(ev.desfase) : 0;
    const durBeat = Number(anclaBeat?.duracion ?? 0);
    if (typeof ev.palabra === 'string' && ev.palabra.trim()) {
      const normPal = (s) => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9ñ]/g, '');
      const objetivo = normPal(ev.palabra);
      const coincidencias = (anclaBeat?.palabras || []).filter((w) => w && normPal(w.txt) === objetivo);
      const occRaw = Number(ev.ocurrencia);
      const idxOcc = Number.isFinite(occRaw) && occRaw >= 1 ? Math.floor(occRaw - 1) : 0;
      const w = coincidencias[idxOcc] || coincidencias[0];
      if (w && Number.isFinite(Number(w.t0))) tBomba = Math.max(0, Number(w.t0) + desfase);
    }
    if (tBomba === null && Number.isFinite(Number(ev.fraccion)) && durBeat > 0) {
      tBomba = Math.max(0, durBeat * Number(ev.fraccion) + desfase);
    }
  }
  if (tBomba === null) {
    tBomba = buscarSfx('bomba_riser_hit');
  }
  const dur = Number(anclaBeat?.duracion ?? 0);
  if (tBomba === null && dur > 0) {
    tBomba = Number((dur * 0.4).toFixed(3));
  }
  return {
    deshabilitadaExplicita,
    declaradaExplicita,
    tBomba,
  };
}

export async function verBeats({ proyecto, beatsSpec = null, soloAnalizar = false, forzar = false, entornoCompartido = null, silencioso = false }) {
  if (!proyecto) throw new Error('Indica --proyecto=<id>');
  const rutas = resolverRutasProyecto(proyecto, RAIZ_REPO);
  const rutaTiempos = path.join(rutas.carpetaSalida, 'audio_tiempos.json');
  if (!fs.existsSync(rutaTiempos)) {
    throw new Error(
      `Falta ${rutaTiempos}. ver:beats necesita la Estación 2 (vc-audio) antes de renderizar: corre primero \`npm run audio -- --proyecto=${proyecto}\`.`
    );
  }
  const tiempos = JSON.parse(fs.readFileSync(rutaTiempos, 'utf8'));
  const proyectoJson = leerJsonSeguro(path.join(rutas.carpetaProyecto, 'proyecto.json'));
  const guionJson = leerJsonSeguro(path.join(rutas.carpetaProyecto, 'guion.json'));
  const modoProyecto = String(proyectoJson?.modo || guionJson?.estilo || '').toLowerCase();
  const esModo3dOHibrido = modoProyecto === '3d' || modoProyecto === 'hibrido' || modoProyecto === 'híbrido';
  const totalBeatsProyecto = (tiempos.beats || []).length;
  const fps = Number(proyectoJson?.fps) || 30;
  const declaraBucle = detectarBucleDeclarado({
    carpetaProyecto: rutas.carpetaProyecto,
    proyectoJson,
    guionJson,
  });
  const beatNums = beatsSpec
    ? parsearBeats(beatsSpec, totalBeatsProyecto)
    : soloAnalizar
      ? null
      : parsearBeats(null, totalBeatsProyecto);

  let ANCLAS = null;
  const rutaAnclas = path.join(rutas.carpetaProyecto, 'utileria', 'anclasPalabras.js');
  if (fs.existsSync(rutaAnclas)) {
    try {
      const modAnclas = await import(`${pathToFileURL(rutaAnclas).href}?t=${Date.now()}`);
      ANCLAS = modAnclas?.ANCLAS || null;
    } catch {
      ANCLAS = null;
    }
  }
  const escenasDecl = detectarModoDeclarativo(rutas.carpetaProyecto) ? leerEscenasProyecto(rutas.carpetaProyecto) : null;

  let outPng = path.join(rutas.carpetaSalida, 'ver_beats.png');
  const errores = [];
  const avisos = [];
  const incidenciasRevisor3d = [];
  const incidencias3dPorBeat = {};
  const etiquetados3dPorBeat = {};
  let maxEtiquetados3d = 0;
  let infoCache = null;
  const revisor3dPrevio = esModo3dOHibrido
    ? leerJsonSeguro(path.join(rutas.carpetaSalida, 'ver_beats_revisor3d.json'))
    : null;
  const auditoriaDomNuevos = {};
  const evaluarLoopAhora =
    declaraBucle &&
    Array.isArray(beatNums) &&
    totalBeatsProyecto >= 2 &&
    beatNums.includes(1) &&
    beatNums.includes(totalBeatsProyecto);

  if (!soloAnalizar) {
    const dirTemp = path.join(rutas.carpetaSalida, '_ver_beats_tmp');
    fs.mkdirSync(dirTemp, { recursive: true });

    const limites = cargarLimitesDuros();
    const ps = limites?.congelamiento?.framesClave || [0.08, 0.25, 0.50, 0.75, 0.92];
    const hashesActuales = calcularHashesBeatsProyecto({ dirProyecto: rutas.carpetaProyecto, beatNums });
    const tiemposPorBeatActuales = {};
    for (const num of beatNums) {
      const id = `beat_${String(num).padStart(2, '0')}`;
      const b = tiempos.beats.find((x) => x.id === id);
      if (b) tiemposPorBeatActuales[id] = `${fps}:${b.inicioSeg}:${b.duracionSeg}`;
    }
    const metaPrevio = leerJsonSeguro(path.join(rutas.carpetaSalida, 'ver_beats_meta.json'));
    const congelamientoPrevio = leerJsonSeguro(path.join(rutas.carpetaSalida, 'ver_beats_congelamiento.json'));

    const { beatsPendientes, cacheadosPorNum } = seleccionarBeatsEnCache({
      beatNums,
      dirTemp,
      ps,
      hashesActuales,
      tiemposPorBeatActuales,
      metaPrevio,
      congelamientoPrevio,
      revisor3dPrevio,
      esModo3dOHibrido,
      forzar,
    });

    const rutaLoopF0 = path.join(dirTemp, '_loop_f0.png');
    const rutaLoopFN = path.join(dirTemp, '_loop_fN.png');
    const tienePngsLoop =
      fs.existsSync(rutaLoopF0) &&
      fs.statSync(rutaLoopF0).size > 0 &&
      fs.existsSync(rutaLoopFN) &&
      fs.statSync(rutaLoopFN).size > 0;
    const necesitaCapturarLoop =
      evaluarLoopAhora &&
      (forzar || !tienePngsLoop || !cacheadosPorNum.has(1) || !cacheadosPorNum.has(totalBeatsProyecto));

    infoCache = {
      reutilizados: beatNums.length - beatsPendientes.length,
      capturados: beatsPendientes.length,
      sinNavegador: beatsPendientes.length === 0 && !necesitaCapturarLoop,
    };

    const nuevosPorNum = new Map();
    if (beatsPendientes.length > 0 || necesitaCapturarLoop) {
      const esCompartido = Boolean(entornoCompartido?.url && entornoCompartido?.navegador);
      let servidor = null;
      let navegador = entornoCompartido?.navegador || null;
      let url = entornoCompartido?.url || null;
      try {
        if (!esCompartido) {
          servidor = await createServer({
            configFile: path.join(RAIZ_REPO, 'vite.config.mjs'),
            server: { host: '127.0.0.1', port: 0, strictPort: false },
            logLevel: 'silent',
          });
          await servidor.listen();
          const { port } = servidor.httpServer.address();
          url = `http://127.0.0.1:${port}/proyectos/${proyecto}/index.html`;

          navegador = await abrirNavegador(chromium, {
            executablePath: encontrarChromium(),
            carpeta: rutas.carpetaProyecto,
          });
        }
        let paginaBucle = null;
        const abrir = async () => {
          const pagina = await abrirProyecto(navegador, {
            url,
            tiempos,
            omitirFrameInicial: true,
            preparar: (p) => {
              p.on('pageerror', (e) => errores.push(String(e)));
              p.on('console', (m) => { if (m.type() === 'error') errores.push(m.text()); });
            },
          });
          if (!esCompartido) paginaBucle ||= pagina;
          // Si es 3D o híbrido, preparar revisor espacial no destructivo (`motor/revisor.js`).
          if (esModo3dOHibrido) {
            await pagina.evaluate(async () => {
              try {
                const base = window.__VIDEOCODE_BASE__;
                if (base && base.escena && base.camara && base.renderizador) {
                  const mod = await import('/motor/revisor.js');
                  if (typeof mod.crearRevisor === 'function') {
                    window.__VIDEOCODE_REVISOR_3D__ = mod.crearRevisor(base.escena, base.camara, base.renderizador);
                  }
                }
              } catch {
                window.__VIDEOCODE_REVISOR_3D__ = null;
              }
            });
          }
          return pagina;
        };

        if (beatsPendientes.length > 0) {
          // Cada beat anota lo suyo aparte y se junta en orden: el informe no depende de qué página acabó antes.
          const porBeatPendiente = await repartir(beatsPendientes, abrir, async (pagina, num) => {
            const itemsBeat = [];
            const erroresBeat = [];
            const incidenciasBeat3d = [];
            let maxEtiquetadosBeat = 0;
            const id = `beat_${String(num).padStart(2, '0')}`;
            const b = tiempos.beats.find((x) => x.id === id);
            if (!b) return null;
            let domMedio = null;
            for (const p of ps) {
              const f = Math.round((b.inicioSeg + b.duracionSeg * p) * fps);
              await pagina.evaluate(([fr, rFps]) => window.irAFrame(fr, rFps), [f, fps]);
              await pagina.waitForTimeout(35);
              const ruta = path.join(dirTemp, `${id}_${Math.round(p * 100)}.png`);
              await pagina.screenshot({ path: ruta });
              itemsBeat.push({ id, p, ruta });

              if (p === 0.5) {
                domMedio = await pagina.evaluate(inspeccionarDomActivo);
              }

              if (esModo3dOHibrido && (p === 0.25 || p === 0.5 || p === 0.75)) {
                const rep3d = await pagina.evaluate((tSeg) => {
                  try {
                    const rev = window.__VIDEOCODE_REVISOR_3D__;
                    if (!rev || typeof rev.revisarFotograma !== 'function') return null;
                    return rev.revisarFotograma(tSeg);
                  } catch {
                    return null;
                  }
                }, b.inicioSeg + b.duracionSeg * p);
                if (rep3d) {
                  if (Number(rep3d.etiquetadosDetectados) > maxEtiquetadosBeat) {
                    maxEtiquetadosBeat = Number(rep3d.etiquetadosDetectados);
                  }
                  for (const av of rep3d.avisos || []) {
                    incidenciasBeat3d.push({
                      beat: id,
                      p: Math.round(p * 100),
                      tipo: av.tipo,
                      severidad: av.severidad,
                      sujeto: av.contexto?.sujeto || av.contexto?.nombre || null,
                      objeto: av.contexto?.objeto || null,
                      mensaje: av.mensaje,
                    });
                  }
                }
              }
            }

            // Medición DOM real (titular, z-order de velos, visibilidad de sello bomba)
            if (!domMedio) {
              const fMid = Math.round((b.inicioSeg + b.duracionSeg * 0.5) * fps);
              await pagina.evaluate(([fr, rFps]) => window.irAFrame(fr, rFps), [fMid, fps]);
              await pagina.waitForTimeout(35);
              domMedio = await pagina.evaluate(inspeccionarDomActivo);
            }

            const titularRes = evaluarTitularRect(domMedio?.titular, id);
            const velosRes = evaluarVelosLista(domMedio?.velos || [], id);

            const rutaBeatJs = path.join(rutas.carpetaProyecto, 'beats', `${id}.js`);
            const anclaBeat = ANCLAS?.[id] || { duracion: b.duracionSeg };
            const cfgBomba = resolverConfigBombaBeat({
              rutaBeatJs,
              idBeat: id,
              anclaBeat,
              tiemposSfx: tiempos.sfx,
              beatDecl: escenasDecl?.beats?.find((x) => x && x.id === id) || null,
            });
            const bombaHabilitada =
              !cfgBomba.deshabilitadaExplicita &&
              (Boolean(domMedio?.bomba?.montada) || cfgBomba.declaradaExplicita);

            let bombaRes = { evaluada: false, omitidaPorTarde: false, ok: true, errores: [] };
            let tEvalBomba = null;
            if (bombaHabilitada && Number.isFinite(cfgBomba.tBomba)) {
              if (cfgBomba.tBomba <= 0.85 * b.duracionSeg) {
                tEvalBomba = Number(Math.min(cfgBomba.tBomba + 0.35, b.duracionSeg - 0.1).toFixed(3));
                const frameEval = Math.round((b.inicioSeg + tEvalBomba) * fps);
                await pagina.evaluate(([fr, rFps]) => window.irAFrame(fr, rFps), [frameEval, fps]);
                await pagina.waitForTimeout(35);
                const domEnBomba = await pagina.evaluate(inspeccionarDomActivo);
                bombaRes = evaluarBombaEstado({
                  habilitada: true,
                  duracion: b.duracionSeg,
                  tBomba: cfgBomba.tBomba,
                  bomba: domEnBomba?.bomba,
                  titular: domEnBomba?.titular || domMedio?.titular,
                  idBeat: id,
                });
              } else {
                bombaRes = { evaluada: false, omitidaPorTarde: true, ok: true, errores: [] };
              }
            }

            const dom = {
              id,
              titular: titularRes,
              velos: velosRes,
              bomba: {
                habilitada: bombaHabilitada,
                tBomba: cfgBomba.tBomba,
                tEvaluacion: tEvalBomba,
                ...bombaRes,
              },
            };
            erroresBeat.push(...extraerErroresDomBeat(dom));
            return {
              items: itemsBeat,
              errores: erroresBeat,
              incidenciasRevisor3d: incidenciasBeat3d,
              maxEtiquetados3d: maxEtiquetadosBeat,
              dom,
            };
          }, undefined, { cerrarPaginas: esCompartido });
          beatsPendientes.forEach((num, idx) => {
            if (porBeatPendiente[idx]) nuevosPorNum.set(num, porBeatPendiente[idx]);
          });
        }

        if (necesitaCapturarLoop) {
          const pagina = paginaBucle || (await abrir());
          try {
            const totalFrames = Math.max(2, Math.round(Number(tiempos.duracionTotalSeg || 0) * fps));
            await pagina.evaluate((rFps) => window.irAFrame(0, rFps), fps);
            await pagina.waitForTimeout(35);
            await pagina.screenshot({ path: rutaLoopF0 });
            await pagina.evaluate(([fr, rFps]) => window.irAFrame(fr, rFps), [totalFrames - 1, fps]);
            await pagina.waitForTimeout(35);
            await pagina.screenshot({ path: rutaLoopFN });
          } finally {
            if (esCompartido) {
              try { await pagina.close?.(); } catch { /* mejor esfuerzo */ }
            }
          }
        }
      } finally {
        if (!esCompartido) {
          if (navegador) await navegador.close();
          if (servidor) await servidor.close();
        }
      }
    }

    const items = [];
    for (const num of beatNums) {
      const reg = nuevosPorNum.get(num) || cacheadosPorNum.get(num);
      if (!reg) continue;
      items.push(...reg.items);
      errores.push(...reg.errores);
      incidenciasRevisor3d.push(...reg.incidenciasRevisor3d);
      if (esModo3dOHibrido) {
        incidencias3dPorBeat[reg.dom.id] = reg.incidenciasRevisor3d;
        etiquetados3dPorBeat[reg.dom.id] = reg.maxEtiquetados3d || 0;
        if ((reg.maxEtiquetados3d || 0) > maxEtiquetados3d) {
          maxEtiquetados3d = reg.maxEtiquetados3d;
        }
      }
      auditoriaDomNuevos[reg.dom.id] = reg.dom;
    }

    const py = resolverPython();
    const pyCode = `
import sys, json
from PIL import Image
items = json.load(open(sys.argv[1], encoding='utf-8'))
cols = 5
filas = (len(items) + cols - 1) // cols
cw, ch = 216, 384
hoja = Image.new('RGB', (cw * cols, ch * filas), (20, 18, 31))
for i, it in enumerate(items):
    im = Image.open(it['ruta']).convert('RGB').resize((cw, ch))
    hoja.paste(im, ((i % cols) * cw, (i // cols) * ch))
hoja.save(sys.argv[2])
`;
    const lista = path.join(dirTemp, '_lista.json');
    fs.writeFileSync(lista, JSON.stringify(items));
    const r = spawnSync(py, ['-c', pyCode, lista, outPng], { encoding: 'utf8' });
    if (r.status !== 0) throw new Error(r.stderr);

    // Guardar manifiesto de evidencia para blindaje anti-ráfaga de estado_plan.mjs --visto
    guardarManifiestoEvidencia({
      proyecto,
      dirProyecto: rutas.carpetaProyecto,
      dirSalida: rutas.carpetaSalida,
      beatNums,
      outPng,
      items,
      hashesCalculados: hashesActuales,
      tiemposPorBeat: tiemposPorBeatActuales,
    });
  }

  // Detector de congelamiento, riqueza visual y paridad de bucle por píxeles + fusión DOM
  const { informe, congeladosActuales, beatsBasicos, variedadEntreBeats, paresSimilares, beatsRepetitivos, umbralSimilitud, paridadBucle } =
    analizarCongelamientoBeats({
      proyecto,
      beatNums,
      auditoriaDomNuevos: soloAnalizar ? null : auditoriaDomNuevos,
      evaluarLoop: evaluarLoopAhora,
      declaraBucle,
    });

  if (paridadBucle?.estado === 'alerta') {
    avisos.push(
      `Paridad de bucle moderada (loop_diff_hero=${paridadBucle.loop_diff_hero} >= ${LOOP_AVISO_UMBRAL} en banda y:250..870).`
    );
  } else if (paridadBucle?.estado === 'fallo') {
    errores.push(
      `Bucle roto (loop_diff_hero=${paridadBucle.loop_diff_hero} >= ${LOOP_FALLO_UMBRAL} en banda y:250..870).`
    );
  }

  // Guardar reporte geométrico 3D / Híbrido (alertas no destructivas, fusionadas por beat)
  let resumenRevisor3d = null;
  if (esModo3dOHibrido) {
    const mapaIncidencias3d = new Map(Object.entries(revisor3dPrevio?.incidenciasPorBeat || {}));
    if (mapaIncidencias3d.size === 0 && revisor3dPrevio) {
      const previas = [
        ...(Array.isArray(revisor3dPrevio.sujetosFueraORecortados) ? revisor3dPrevio.sujetosFueraORecortados : []),
        ...(Array.isArray(revisor3dPrevio.framesVacios)
          ? revisor3dPrevio.framesVacios.filter((x) => x && x.tipo === 'luz_negra')
          : []),
      ];
      for (const inc of previas) {
        if (!inc?.beat) continue;
        const lista = mapaIncidencias3d.get(inc.beat) || [];
        lista.push(inc);
        mapaIncidencias3d.set(inc.beat, lista);
      }
    }
    if (!soloAnalizar) {
      for (const [idBeat, lista] of Object.entries(incidencias3dPorBeat)) {
        mapaIncidencias3d.set(idBeat, lista);
      }
    }
    const incidenciasPorBeatOrdenadas = Object.fromEntries(
      [...mapaIncidencias3d.entries()].sort((a, b) => a[0].localeCompare(b[0]))
    );
    const todasIncidencias3d = Object.values(incidenciasPorBeatOrdenadas).flat();
    const etiquetadosPorBeatFusionados = {
      ...(revisor3dPrevio?.etiquetadosPorBeat || {}),
      ...etiquetados3dPorBeat,
    };
    const etiquetadosMaximos = Math.max(
      maxEtiquetados3d,
      Number(revisor3dPrevio?.etiquetadosDetectados || 0),
      ...Object.values(etiquetadosPorBeatFusionados).map((v) => Number(v) || 0)
    );

    const sujetosFueraORecortados = todasIncidencias3d.filter((i) =>
      i.tipo === 'sujeto_fuera_cuadro' ||
      i.tipo === 'sujeto_recortado' ||
      i.tipo === 'camara_dentro_solido' ||
      i.tipo === 'camara_detras_pared'
    );
    const framesVacios = [
      ...todasIncidencias3d.filter((i) => i.tipo === 'luz_negra'),
      ...(informe.beats || [])
        .filter((b) => Number(b.entropiaColor) < 0.25)
        .map((b) => ({ beat: b.id, p: 50, tipo: 'frame_vacio', mensaje: `Entropía visual casi nula (${b.entropiaColor}).` })),
    ];
    resumenRevisor3d = {
      version: 'ver_beats_revisor3d/1',
      proyecto,
      modo: modoProyecto,
      actualizadoEn: new Date().toISOString(),
      etiquetadosDetectados: etiquetadosMaximos,
      etiquetadosPorBeat: etiquetadosPorBeatFusionados,
      incidenciasPorBeat: incidenciasPorBeatOrdenadas,
      sujetosFueraORecortados,
      framesVacios,
      paresSinVariacion: paresSimilares,
      totalAlertas: sujetosFueraORecortados.length + framesVacios.length + paresSimilares.length,
    };
    fs.writeFileSync(
      path.join(rutas.carpetaSalida, 'ver_beats_revisor3d.json'),
      `${JSON.stringify(resumenRevisor3d, null, 2)}\n`,
      'utf8'
    );
  }

  sincronizarEstadoPlanSilencioso(proyecto);

  const salidaObj = {
    ok:
      errores.length === 0 &&
      congeladosActuales.length === 0 &&
      paresSimilares.length === 0 &&
      (paridadBucle?.ok ?? true),
    proyecto,
    beats: beatNums,
    outPng,
    errores,
    avisos,
    congelamiento: {
      evaluados: informe.evaluadosAhora,
      congelados: congeladosActuales,
      ok: informe.okAhora,
    },
    loop_diff_hero: informe.loop_diff_hero ?? null,
    paridadBucle: informe.paridadBucle ?? null,
    auditoriaDom: {
      evaluados: informe.auditoriaDom?.evaluados ?? 0,
      desbordesTitular: informe.auditoriaDom?.desbordesTitular ?? [],
      fallosVelos: informe.auditoriaDom?.fallosVelos ?? [],
      fallosBomba: informe.auditoriaDom?.fallosBomba ?? [],
      porBeat: soloAnalizar
        ? informe.auditoriaDom?.porBeat || {}
        : auditoriaDomNuevos,
    },
    riqueza: {
      puntaje: informe.riqueza?.puntaje ?? null,
      variedadEntreBeats,
      beatsBasicos,
      paresSimilares,
      beatsRepetitivos,
      umbralSimilitud,
    },
    ...(infoCache ? { cache: infoCache } : {}),
    ...(resumenRevisor3d ? { revisor3d: resumenRevisor3d } : {}),
  };
  if (!silencioso) {
    console.log(JSON.stringify(salidaObj, null, 2));

    console.warn(
      '[ver_beats] La hoja es una MINIATURA y "riqueza" cuenta píxeles: ninguna dice si algo se reconoce. ' +
        `Abre a tamaño completo al menos un fotograma por beat en salida/${proyecto}/_ver_beats_tmp/ antes de opinar.`
    );
    for (const m of motivosPiezas(proyecto)) console.warn(`[ver_beats] PIEZAS: ${m}`);

    for (const av of avisos) {
      console.warn(`[ver_beats] AVISO: ${av}`);
    }

    if (beatsBasicos.length > 0) {
      console.warn(
        `[ver_beats] RIQUEZA VISUAL baja en "${proyecto}": ${beatsBasicos.length} beat(s) planos -> ${beatsBasicos.join(', ')}.\n` +
          `  Acción: añade profundidad (capas), movimiento continuo de Fase C y variedad de props/FX; evita repetir la misma composición entre beats.`
      );
    }
    if (informe.riqueza?.variedadBaja) {
      console.warn(
        `[ver_beats] VARIEDAD ENTRE BEATS baja en "${proyecto}" (${variedadEntreBeats} < ${informe.riqueza.umbrales.variedadEntreBeatsMin}).\n` +
          `  Acción: cambia el encuadre, la paleta o el tipo de metáfora visual cada 2–3 beats.`
      );
    }
    if (paresSimilares.length > 0) {
      const detalle = paresSimilares
        .map((p) => `${p.beatA}↔${p.beatB} (sim=${p.similitud})`)
        .join(', ');
      console.error(
        `[ver_beats] BEATS VISUALMENTE REPETITIVOS en "${proyecto}": ${paresSimilares.length} par(es) con similitud >= ${umbralSimilitud} -> ${detalle}.\n` +
          `  Acción: cada grupo de beats debe usar una metáfora visual distinta (no el mismo reloj reposicionado).`
      );
    }

    if (congeladosActuales.length > 0) {
      const detalle = congeladosActuales
        .map((c) => `${c.id} (dif=${c.difMedia50_75_92}, px=${(c.pctPixelesCambiados * 100).toFixed(2)}%)`)
        .join(', ');
      const soloTrasEntrada = congeladosActuales.filter((c) => Number(c.movimiento) >= 0.02).length;
      console.error(
        `[ver_beats] FALLO DE CONGELAMIENTO en "${proyecto}": ${congeladosActuales.length} beat(s) sin movimiento suficiente entre 50%/75%/92% -> ${detalle}.\n` +
          (soloTrasEntrada > 0
            ? `  ${soloTrasEntrada} beat(s) se mueven al inicio pero se congelan después: la animación termina tras la entrada y falta Fase C viva hasta duracion.\n`
            : '') +
          `  Acción: añade animación continua de Fase C (tBomba + 0.9 s -> duracion) en esos beats y vuelve a correr ver:beats.`
      );
    }
  }

  return salidaObj;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  let proyecto = null, beatsSpec = null, soloAnalizar = false, forzar = false;
  for (const a of process.argv.slice(2)) {
    if (a.startsWith('--proyecto=')) proyecto = a.slice('--proyecto='.length).trim();
    if (a.startsWith('--beats=')) beatsSpec = a.slice('--beats='.length).trim();
    if (a === '--solo-analizar') soloAnalizar = true;
    if (a === '--forzar') forzar = true;
  }
  await (await import('./en_colab.mjs')).pasarAColab(import.meta.url, { sinAudio: true });
  const res = await verBeats({ proyecto, beatsSpec, soloAnalizar, forzar });
  if (!res.ok) process.exit(1);
}
