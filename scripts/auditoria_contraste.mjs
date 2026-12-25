#!/usr/bin/env node
// Auditoría automática de contraste de texto DOM (WCAG 2.2 — 1.4.3):
// texto normal ≥ 4.5:1 y texto grande (≥ 24 px, o ≥ 18.66 px en negrita) ≥ 3:1.
//
// Método: abre el proyecto en Chromium con Playwright, avanza el timeline con
// window.irAFrame en puntos de cada beat, localiza los elementos con texto visible,
// oculta temporalmente solo esos textos y toma una captura limpia del fondo real
// (incluye canvas/3D, SVG y capas hermanas). Muestrea el fondo detrás de cada caja
// de texto y calcula el contraste WCAG usando la mediana de las muestras (tolera
// objetos superpuestos delante de parte del texto sin ocultar fallos reales).
// También reconoce textos con contorno/trazo (-webkit-text-stroke) o sombra dura
// como técnica de halo. Limitación: solo texto DOM/SVG; texto dibujado dentro de
// canvas/raster queda fuera y requiere revisión visual.
//
// Uso:
//   node scripts/auditoria_contraste.mjs --proyecto=<id> [--beats=1,2 | --beats=1..5]
//   Flags: [--muestras=0.40,0.80] [--json] [--sin-guardar]
//
// Guarda salida/<id>/auditoria_contraste.json. Sale con código 1 si hay violaciones.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import { chromium } from 'playwright-core';
import {
  RAIZ_REPO,
  resolverRutasProyecto,
  leerJsonOpcional,
  rutaRelativaRepo as rutaRelativa,
} from './nucleo_proyectos.mjs';
import { cargarLimitesDuros } from './limites_duros.mjs';
import { abrirNavegador } from './equipo_local.mjs';
import { abrirProyecto, repartir } from './paginas_paralelas.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ANCHO = 720;
const ALTO = 1280;

function parsearArgs(argv) {
  const r = { proyecto: null, beats: null, muestras: null, json: false, sinGuardar: false, ayuda: false };
  for (const a of argv) {
    if (a === '--json') r.json = true;
    else if (a === '--sin-guardar') r.sinGuardar = true;
    else if (a === '--ayuda' || a === '-h' || a === '--help') r.ayuda = true;
    else if (a.startsWith('--proyecto=')) r.proyecto = a.slice('--proyecto='.length).trim();
    else if (a.startsWith('--beats=')) r.beats = a.slice('--beats='.length).trim();
    else if (a.startsWith('--muestras=')) r.muestras = a.slice('--muestras='.length).trim();
  }
  return r;
}

function ayuda() {
  console.log(`Auditoría de contraste de texto DOM (WCAG 2.2, 1.4.3)

Uso:
  node scripts/auditoria_contraste.mjs --proyecto=<id> [--beats=1..5]
Opciones:
  --beats=1,2 | --beats=1..5   beats a muestrear (por defecto todos)
  --muestras=0.40,0.80         fracciones del beat a inspeccionar
  --json                       imprime el informe JSON
  --sin-guardar                no escribe salida/<id>/auditoria_contraste.json
`);
}

function encontrarChromium() {
  try {
    const canonica = chromium.executablePath();
    if (canonica && fs.existsSync(canonica)) return canonica;
  } catch {
    /* continuar */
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
  const relativosHeadless = [
    'chrome-headless-shell-linux64/chrome-headless-shell',
    'chrome-linux/headless_shell',
    'chrome-linux/chrome-headless-shell',
  ];
  for (const base of bases) {
    if (!base || !fs.existsSync(base)) continue;
    const carpetas = fs.readdirSync(base).sort().reverse();
    for (const c of carpetas) {
      const rels = /^chromium-\d+$/.test(c) ? relativos : /^chromium_headless_shell-\d+$/.test(c) ? relativosHeadless : [];
      for (const rel of rels) {
        const p = path.join(base, c, ...rel.split('/'));
        if (fs.existsSync(p)) return p;
      }
    }
  }
  throw new Error('Chromium de Playwright no encontrado. Instálalo con: npx playwright-core install chromium');
}

function parsearBeats(spec, ids) {
  if (!spec) return ids;
  const set = new Set();
  for (const parte of spec.split(',')) {
    const t = parte.trim();
    const rango = t.match(/^(\d+)\.\.(\d+)$/);
    if (rango) {
      for (let i = Number(rango[1]); i <= Number(rango[2]); i += 1) set.add(`beat_${String(i).padStart(2, '0')}`);
    } else if (/^\d+$/.test(t)) {
      set.add(`beat_${String(Number(t)).padStart(2, '0')}`);
    } else if (/^beat_\d+$/i.test(t)) {
      set.add(t.toLowerCase());
    }
  }
  return ids.filter((id) => set.has(id));
}

function parsearMuestras(spec) {
  if (!spec) return [0.4, 0.8];
  const vals = spec
    .split(',')
    .map((x) => Number(x.trim()))
    .filter((x) => Number.isFinite(x) && x > 0 && x < 1);
  return vals.length ? [...new Set(vals)].sort((a, b) => a - b) : [0.4, 0.8];
}

/** Recolecta textos visibles en la página y los oculta para capturar el fondo limpio. */
function recogerTextos({ normalMin, grandeMin } = {}) {
  const parseColor = (str) => {
    if (!str) return null;
    const s = String(str).trim().toLowerCase();
    if (s === 'transparent') return { r: 0, g: 0, b: 0, a: 0 };
    const m = s.match(/rgba?\(([^)]+)\)/);
    if (m) {
      const partes = m[1].replace(/\//g, ' ').split(/[\s,]+/).filter(Boolean).map(Number);
      if (partes.length >= 3) {
        return {
          r: Math.max(0, Math.min(255, partes[0])),
          g: Math.max(0, Math.min(255, partes[1])),
          b: Math.max(0, Math.min(255, partes[2])),
          a: partes.length >= 4 && Number.isFinite(partes[3]) ? Math.max(0, Math.min(1, partes[3])) : 1,
        };
      }
    }
    const m2 = s.match(/color\(srgb\s+([^)]+)\)/);
    if (m2) {
      const partes = m2[1].replace(/\//g, ' ').split(/\s+/).filter(Boolean).map(Number);
      if (partes.length >= 3) {
        return {
          r: Math.max(0, Math.min(255, partes[0] * 255)),
          g: Math.max(0, Math.min(255, partes[1] * 255)),
          b: Math.max(0, Math.min(255, partes[2] * 255)),
          a: partes.length >= 4 && Number.isFinite(partes[3]) ? Math.max(0, Math.min(1, partes[3])) : 1,
        };
      }
    }
    return null;
  };
  const luminancia = (c) => {
    const canal = (v) => {
      const x = v / 255;
      return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * canal(c.r) + 0.7152 * canal(c.g) + 0.0722 * canal(c.b);
  };
  const contraste = (c1, c2) => {
    const l1 = luminancia(c1);
    const l2 = luminancia(c2);
    const [max, min] = l1 >= l2 ? [l1, l2] : [l2, l1];
    return (max + 0.05) / (min + 0.05);
  };
  const estilos = new Map();
  const getSt = (el) => {
    if (!estilos.has(el)) estilos.set(el, window.getComputedStyle(el));
    return estilos.get(el);
  };
  const ETIQUETAS_IGNORADAS = new Set([
    'script',
    'style',
    'noscript',
    'title',
    'desc',
    'metadata',
    'defs',
    'symbol',
    'clippath',
    'mask',
    'pattern',
    'marker',
    'lineargradient',
    'radialgradient',
    'stop',
    'filter',
  ]);
  const describir = (el) => {
    const tag = String(el.tagName || '').toLowerCase();
    const id = el.id ? `#${el.id}` : '';
    const clases = el.classList
      ? Array.from(el.classList).filter((c) => c !== 'vc-contraste-texto-oculto').slice(0, 2)
      : [];
    const cls = clases.length ? `.${clases.join('.')}` : '';
    return `${tag}${id}${cls}`;
  };
  const contextoDe = (el, textoPropio) => {
    let c = el.parentElement;
    let mejor = '';
    for (let i = 0; c && i < 5; i += 1) {
      const t = String(c.textContent || '').replace(/\s+/g, ' ').trim();
      if (t.length > textoPropio.length && t.length <= 90) {
        mejor = t;
        break;
      }
      c = c.parentElement;
    }
    return mejor || null;
  };

  const elementos = [];
  const avisos = [];
  const vistosAviso = new Set();
  if (!document.getElementById('vc-contraste-css')) {
    const estilo = document.createElement('style');
    estilo.id = 'vc-contraste-css';
    estilo.textContent = `
      .vc-contraste-texto-oculto, .vc-contraste-texto-oculto * {
        color: transparent !important;
        -webkit-text-fill-color: transparent !important;
        text-shadow: none !important;
        -webkit-text-stroke-color: transparent !important;
      }
      .vc-contraste-texto-oculto { fill: transparent !important; stroke: transparent !important; }
    `;
    (document.head || document.documentElement).appendChild(estilo);
  }
  const nodos = Array.from(document.querySelectorAll('body *'));
  for (const el of nodos) {
    const tag = String(el.tagName || '').toLowerCase();
    if (ETIQUETAS_IGNORADAS.has(tag)) continue;
    const texto = Array.from(el.childNodes || [])
      .filter((n) => n.nodeType === 3)
      .map((n) => n.textContent || '')
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (!texto) continue;

    // Visibilidad efectiva y rectángulo recortado por ancestros.
    let visible = true;
    let opacidadAcumulada = 1;
    let clip = { l: 0, t: 0, r: window.innerWidth || 720, b: window.innerHeight || 1280 };
    let cur = el;
    while (cur && cur.nodeType === 1) {
      const st = getSt(cur);
      if (st.display === 'none' || st.visibility === 'hidden' || st.visibility === 'collapse') {
        visible = false;
        break;
      }
      const op = Number.parseFloat(st.opacity);
      if (Number.isFinite(op)) opacidadAcumulada *= Math.max(0, Math.min(1, op));
      if (opacidadAcumulada <= 0.05) {
        visible = false;
        break;
      }
      if (cur !== el) {
        const ov = `${st.overflowX} ${st.overflowY}`;
        if (/hidden|clip|auto|scroll/.test(ov) && st.display !== 'contents') {
          const rc = cur.getBoundingClientRect();
          if (rc.width > 0 && rc.height > 0) {
            clip = {
              l: Math.max(clip.l, rc.left),
              t: Math.max(clip.t, rc.top),
              r: Math.min(clip.r, rc.right),
              b: Math.min(clip.b, rc.bottom),
            };
          }
        }
      }
      cur = cur.parentElement;
    }
    if (!visible || clip.r - clip.l <= 1 || clip.b - clip.t <= 1) continue;

    const rect = el.getBoundingClientRect();
    const izq = Math.max(rect.left, clip.l);
    const der = Math.min(rect.right, clip.r);
    const arr = Math.max(rect.top, clip.t);
    const abj = Math.min(rect.bottom, clip.b);
    if (der - izq < 1 || abj - arr < 1) continue;

    const st = getSt(el);
    const esSvg = typeof SVGElement !== 'undefined' && el instanceof SVGElement;
    const anchoTrazo =
      Number.parseFloat(
        esSvg
          ? st.strokeWidth || '0'
          : st.webkitTextStrokeWidth || st.textStrokeWidth || '0'
      ) || 0;
    const colorTrazoBase = parseColor(
      esSvg ? st.stroke : st.webkitTextStrokeColor || st.textStrokeColor || ''
    );
    const opacidadTrazo = Number.parseFloat(esSvg ? st.strokeOpacity || '1' : '1');
    const colorTrazo =
      colorTrazoBase && Number.isFinite(opacidadTrazo)
        ? { ...colorTrazoBase, a: colorTrazoBase.a * Math.max(0, Math.min(1, opacidadTrazo)) }
        : colorTrazoBase;
    let color = null;
    let trazoEsRelleno = false;
    if (esSvg) {
      const opacidadRelleno = Number.parseFloat(st.fillOpacity || '1');
      const relleno = st.fill && st.fill !== 'none' ? parseColor(st.fill) : null;
      if (relleno && relleno.a > 0.01 && (!Number.isFinite(opacidadRelleno) || opacidadRelleno > 0.01)) {
        color = relleno;
      } else if (colorTrazo && colorTrazo.a > 0.6 && anchoTrazo >= 1) {
        color = colorTrazo;
        trazoEsRelleno = true;
      }
    } else {
      const rellenoCss = parseColor(st.webkitTextFillColor);
      if (rellenoCss && rellenoCss.a > 0.01) {
        color = rellenoCss;
      } else {
        const c = parseColor(st.color);
        if (c && c.a > 0.01) color = c;
        else if (colorTrazo && colorTrazo.a > 0.6 && anchoTrazo >= 1) {
          color = colorTrazo;
          trazoEsRelleno = true;
        }
      }
    }
    if (!color) continue;
    if (st.webkitBackgroundClip === 'text' || st.backgroundClip === 'text') {
      const clave = `gradiente:${describir(el)}:${texto.slice(0, 40)}`;
      if (!vistosAviso.has(clave)) {
        vistosAviso.add(clave);
        avisos.push({
          motivo: 'texto_con_gradiente',
          elemento: describir(el),
          texto: texto.slice(0, 80),
          detalle: 'Texto con background-clip:text; revisar contraste visualmente.',
        });
      }
      continue;
    }

    const fontSize = Number.parseFloat(st.fontSize) || 0;
    if (fontSize <= 0) continue;
    const fw = String(st.fontWeight || '').toLowerCase();
    const bold = fw === 'bold' || fw === 'bolder' || Number.parseInt(fw, 10) >= 700;
    const grande = fontSize >= 24 || (fontSize >= 18.66 && bold);
    const minimo = grande ? grandeMin : normalMin;

    // Halo/trazo alrededor del glifo.
    let halo = null;
    if (!trazoEsRelleno && anchoTrazo >= 1 && colorTrazo && colorTrazo.a >= 0.6) {
      halo = { color: colorTrazo, tecnica: 'trazo', ancho: anchoTrazo, detalle: `${anchoTrazo}px trazo` };
    }
    if (!halo && st.textShadow && st.textShadow !== 'none') {
      const sombras = st.textShadow.split(/,(?![^(]*\))/).map((s) => s.trim()).filter(Boolean);
      let mejor = null;
      for (const sombra of sombras) {
        const mColor = sombra.match(/rgba?\([^)]*\)|color\([^)]*\)/i);
        if (!mColor) continue;
        const cs = parseColor(mColor[0]);
        if (!cs || cs.a < 0.6) continue;
        const largos = (sombra.replace(mColor[0], '').match(/[-+]?\d+(?:\.\d+)?px/g) || []).map((x) => Number.parseFloat(x));
        if (largos.length < 2) continue;
        const [dx, dy, blur = 0] = largos;
        if (blur > 2 || Math.abs(dx) > 6 || Math.abs(dy) > 6) continue;
        const ratioSombra = contraste(color, cs);
        if (!mejor || ratioSombra > mejor.ratio) {
          mejor = { color: cs, tecnica: 'sombra', ancho: 0, ratio: ratioSombra, detalle: sombra.slice(0, 60) };
        }
      }
      if (mejor) halo = { color: mejor.color, tecnica: mejor.tecnica, ancho: mejor.ancho, detalle: mejor.detalle };
    }

    // Ocultar solo glifos (no fondos/bordes del elemento) con una clase temporal.
    el.classList.add('vc-contraste-texto-oculto');
    if (esSvg) {
      el.style.setProperty('fill', 'transparent', 'important');
      el.style.setProperty('stroke', 'transparent', 'important');
    }

    elementos.push({
      elemento: describir(el),
      texto: texto.slice(0, 80),
      contexto: contextoDe(el, texto),
      rect: { l: izq, t: arr, r: der, b: abj },
      color,
      halo,
      fontSize: Number(fontSize.toFixed(1)),
      fontWeight: fw || null,
      textoGrande: grande,
      minimo,
      ambiente: Boolean(el.closest('[data-vc-ambiente]')),
    });
  }
  return { elementos, avisos };
}

function parseColorCss(c) {
  return `rgb(${Math.round(c.r)}, ${Math.round(c.g)}, ${Math.round(c.b)})`;
}

function mezclarColor(frente, fondo) {
  const a = frente.a ?? 1;
  return {
    r: frente.r * a + fondo.r * (1 - a),
    g: frente.g * a + fondo.g * (1 - a),
    b: frente.b * a + fondo.b * (1 - a),
    a: 1,
  };
}

function luminanciaColor(c) {
  const canal = (v) => {
    const x = v / 255;
    return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * canal(c.r) + 0.7152 * canal(c.g) + 0.0722 * canal(c.b);
}

function relacionContraste(c1, c2) {
  const l1 = luminanciaColor(c1);
  const l2 = luminanciaColor(c2);
  const [max, min] = l1 >= l2 ? [l1, l2] : [l2, l1];
  return (max + 0.05) / (min + 0.05);
}

function decodificarPng(buf) {
  const r = spawnSync(
    'ffmpeg',
    ['-v', 'error', '-i', 'pipe:0', '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', 'pipe:1'],
    { input: buf, encoding: 'buffer', maxBuffer: Math.max(8 * 1024 * 1024, ANCHO * ALTO * 3 + 4096) }
  );
  if (r.error) throw new Error(`ffmpeg no disponible para decodificar captura: ${r.error.message}`);
  if (r.status !== 0 || !r.stdout || r.stdout.length < ANCHO * ALTO * 3) {
    throw new Error(`No se pudo decodificar la captura PNG: ${String(r.stderr || '').slice(0, 200)}`);
  }
  return r.stdout;
}

function muestrearFondo(raw, rect) {
  const x0 = Math.max(0, Math.floor(rect.l));
  const y0 = Math.max(0, Math.floor(rect.t));
  const x1 = Math.min(ANCHO - 1, Math.ceil(rect.r) - 1);
  const y1 = Math.min(ALTO - 1, Math.ceil(rect.b) - 1);
  if (x1 < x0 || y1 < y0) return [];
  const anchoR = x1 - x0 + 1;
  const altoR = y1 - y0 + 1;
  const nx = Math.max(2, Math.min(7, Math.floor(anchoR / 18) || 2));
  const ny = Math.max(2, Math.min(5, Math.floor(altoR / 14) || 2));
  const colores = [];
  for (let iy = 0; iy < ny; iy += 1) {
    for (let ix = 0; ix < nx; ix += 1) {
      const px = Math.min(x1, x0 + Math.floor(((ix + 0.5) * anchoR) / nx));
      const py = Math.min(y1, y0 + Math.floor(((iy + 0.5) * altoR) / ny));
      const idx = (py * ANCHO + px) * 3;
      // Se conservan las repeticiones para que la mediana pondere por área real.
      colores.push({ r: raw[idx], g: raw[idx + 1], b: raw[idx + 2], a: 1 });
    }
  }
  return colores;
}

function mediana(valores) {
  const ord = [...valores].sort((a, b) => a - b);
  const n = ord.length;
  if (!n) return null;
  return n % 2 ? ord[(n - 1) / 2] : (ord[n / 2 - 1] + ord[n / 2]) / 2;
}

function evaluarElemento(el, fondos) {
  if (!fondos.length) return null;
  const ratiosFondo = [];
  for (const bg of fondos) {
    const fgEfectivo = el.color.a < 0.999 ? mezclarColor(el.color, bg) : el.color;
    ratiosFondo.push({ ratio: relacionContraste(fgEfectivo, bg), bg });
  }
  const ordenFondo = [...ratiosFondo].sort((a, b) => a.ratio - b.ratio);
  const medianaFondo = ordenFondo[Math.floor((ordenFondo.length - 1) / 2)];
  // Representante = mediana por muestras (tolera objetos superpuestos delante de
  // parte del texto, p. ej. un candado sobre una tarjeta, sin ocultar fallos reales).
  const ratioFondo = mediana(ratiosFondo.map((x) => x.ratio));
  const relacionPeorFondo = ordenFondo[0].ratio;
  let ratioHalo = null;
  let ratioHaloFondo = null;
  let relacionPeorHaloFondo = null;
  if (el.halo) {
    const fgSobreHalo = el.color.a < 0.999 ? mezclarColor(el.color, el.halo.color) : el.color;
    ratioHalo = relacionContraste(fgSobreHalo, el.halo.color);
    const ratiosHalo = fondos.map((bg) => {
      const haloEfectivo = el.halo.color.a < 0.999 ? mezclarColor(el.halo.color, bg) : el.halo.color;
      return relacionContraste(haloEfectivo, bg);
    });
    ratioHaloFondo = mediana(ratiosHalo);
    relacionPeorHaloFondo = Math.min(...ratiosHalo);
  }
  const pasaFondo = ratioFondo + 1e-9 >= el.minimo;
  const pasaHalo = el.halo && ratioHalo !== null && ratioHalo + 1e-9 >= el.minimo;
  const pasaContorno =
    el.halo &&
    el.halo.tecnica === 'trazo' &&
    el.halo.ancho >= 2 &&
    ratioHaloFondo !== null &&
    ratioHaloFondo + 1e-9 >= el.minimo;
  const mejor =
    pasaFondo
      ? ratioFondo
      : pasaHalo
        ? ratioHalo
        : pasaContorno
          ? ratioHaloFondo
          : Math.max(ratioFondo, ratioHalo ?? 0, el.halo?.tecnica === 'trazo' && el.halo.ancho >= 2 ? ratioHaloFondo ?? 0 : 0);
  return {
    aprobado: Boolean(pasaFondo || pasaHalo || pasaContorno),
    usadoHalo: Boolean(!pasaFondo && (pasaHalo || pasaContorno)),
    relacion: Number(mejor.toFixed(2)),
    relacionTextoFondo: Number(ratioFondo.toFixed(2)),
    relacionPeorMuestreo: Number(relacionPeorFondo.toFixed(2)),
    relacionTextoHalo: ratioHalo !== null ? Number(ratioHalo.toFixed(2)) : null,
    relacionHaloFondo: ratioHaloFondo !== null ? Number(ratioHaloFondo.toFixed(2)) : null,
    relacionPeorHaloFondo: relacionPeorHaloFondo !== null ? Number(relacionPeorHaloFondo.toFixed(2)) : null,
    colorFondo: parseColorCss(medianaFondo.bg),
    colorTexto: parseColorCss(el.color),
    halo: el.halo ? { tecnica: el.halo.tecnica, ancho: el.halo.ancho, color: parseColorCss(el.halo.color), detalle: el.halo.detalle } : null,
  };
}

export async function auditarContraste(args = {}, { entornoCompartido = null } = {}) {
  const opciones = {
    proyecto: null,
    beats: null,
    muestras: null,
    json: false,
    sinGuardar: false,
    silencioso: false,
    ...args,
  };
  if (!opciones.proyecto) throw new Error('Indica --proyecto=<id>.');
  const limites = cargarLimitesDuros();
  const normalMin = Number(limites?.accesibilidad?.contrasteTextoNormalMin ?? 4.5);
  const grandeMin = Number(limites?.accesibilidad?.contrasteTextoGrandeMin ?? 3.0);
  const rutas = resolverRutasProyecto(opciones.proyecto);
  const tiempos = leerJsonOpcional(rutas.archivoAudioTiempos);
  if (!tiempos || !Array.isArray(tiempos.beats) || !tiempos.beats.length) {
    throw new Error(`Falta salida/${opciones.proyecto}/audio_tiempos.json; genera el audio primero.`);
  }
  const fps = Number(tiempos.fps) || 30;
  const idsTodos = tiempos.beats.map((b) => String(b.id));
  const idsSeleccionados = parsearBeats(opciones.beats, idsTodos);
  if (!idsSeleccionados.length) throw new Error('Los beats indicados no existen en audio_tiempos.json.');
  const muestras = parsearMuestras(opciones.muestras);

  const esCompartido = Boolean(entornoCompartido?.url && entornoCompartido?.navegador);
  let servidor = null;
  let navegador = entornoCompartido?.navegador || null;
  let url = entornoCompartido?.url || null;

  const erroresPagina = [];
  const violaciones = [];
  const avisos = [];
  let muestrasAnalizadas = 0;
  let halosAprobadosMuestras = 0;
  let decoradoMuestras = 0;
  const decoradoIgnorado = new Set();
  let minimoRelacion = null;
  try {
    if (!esCompartido) {
      servidor = await createServer({
        configFile: path.join(RAIZ_REPO, 'vite.config.mjs'),
        server: { host: '127.0.0.1', port: 0, strictPort: false },
        logLevel: 'silent',
      });
      await servidor.listen();
      const { port } = servidor.httpServer.address();
      url = `http://127.0.0.1:${port}/proyectos/${opciones.proyecto}/index.html`;
      navegador = await abrirNavegador(chromium, {
        executablePath: encontrarChromium(),
        carpeta: rutas.carpetaProyecto,
      });
    }
    const abrir = () => abrirProyecto(navegador, {
      url, tiempos, omitirFrameInicial: true, viewport: { width: ANCHO, height: ALTO },
      preparar: (pagina) => pagina.on('pageerror', (e) => erroresPagina.push(String(e))),
    });
    const capturas = await repartir(idsSeleccionados, abrir, async (pagina, id) => {
      const b = tiempos.beats.find((x) => String(x.id) === id);
      const tomas = [];
      for (const p of b ? muestras : []) {
        const tSeg = Number(b.inicioSeg ?? 0) + Number(b.duracionSeg ?? 0) * p;
        const frame = Math.round(tSeg * fps);
        await pagina.evaluate(([fr, rFps]) => window.irAFrame(fr, rFps), [frame, fps]);
        await pagina.waitForTimeout(40);
        const rec = await pagina.evaluate(recogerTextos, { normalMin, grandeMin });
        let png = null;
        try {
          if (rec.elementos.length) png = await pagina.screenshot({ type: 'png' });
        } finally {
          await pagina.evaluate(() => {
            for (const el of document.querySelectorAll('.vc-contraste-texto-oculto')) {
              el.classList.remove('vc-contraste-texto-oculto');
              el.style.removeProperty('fill');
              el.style.removeProperty('stroke');
            }
          });
        }
        tomas.push({ id, p, tSeg, rec, png });
      }
      return tomas;
    }, undefined, { cerrarPaginas: esCompartido });

    for (const tomas of capturas) {
      for (const { id, p, tSeg, rec, png } of tomas) {
        muestrasAnalizadas += 1;
        for (const a of rec.avisos) avisos.push({ beat: id, p, tSeg: Number(tSeg.toFixed(2)), ...a });
        if (!png || !rec.elementos.length) continue;
        const raw = decodificarPng(png);
        for (const el of rec.elementos) {
          // Letreros de decorado: mismo criterio que auditoria_visual.mjs. Se ocultan igual que el resto
          // para que el fondo medido no cambie, pero no se evalúan.
          if (el.ambiente) {
            decoradoMuestras += 1;
            decoradoIgnorado.add(`${id}|${el.elemento}|${el.contexto || el.texto}|${el.texto}`);
            continue;
          }
          const fondos = muestrearFondo(raw, el.rect);
          const ev = evaluarElemento(el, fondos);
          if (!ev) continue;
          if (ev.usadoHalo) halosAprobadosMuestras += 1;
          const registro = {
            beat: id,
            p,
            tSeg: Number(tSeg.toFixed(2)),
            elemento: el.elemento,
            texto: el.texto,
            contexto: el.contexto,
            fontSize: el.fontSize,
            fontWeight: el.fontWeight,
            textoGrande: el.textoGrande,
            minimo: el.minimo,
            ...ev,
          };
          if (minimoRelacion === null || registro.relacion < minimoRelacion.relacion) {
            minimoRelacion = {
              relacion: registro.relacion,
              beat: id,
              texto: registro.contexto || registro.texto,
              elemento: registro.elemento,
            };
          }
          if (!registro.aprobado) violaciones.push(registro);
        }
      }
    }
  } finally {
    if (!esCompartido) {
      try {
        await navegador?.close();
      } catch {
        /* best-effort */
      }
      try {
        await servidor?.close();
      } catch {
        /* best-effort */
      }
    }
  }

  // Deduplicar violaciones (especialmente textos partidos en un span por letra).
  const porFirma = new Map();
  for (const v of violaciones) {
    const etiquetaTexto = v.contexto || v.texto;
    const firma = `${v.elemento}|${etiquetaTexto}|${v.colorTexto}|${v.colorFondo}|${v.relacion}|${v.minimo}|${v.fontSize}`;
    if (!porFirma.has(firma)) {
      porFirma.set(firma, { ...v, textoMostrado: etiquetaTexto, beats: [v.beat], muestras: 1 });
    } else {
      const prev = porFirma.get(firma);
      prev.muestras += 1;
      if (!prev.beats.includes(v.beat)) prev.beats.push(v.beat);
    }
  }
  const violacionesUnicas = [...porFirma.values()].sort((a, b) => a.relacion - b.relacion);
  const avisosUnicos = [];
  const firmasAviso = new Set();
  for (const a of avisos) {
    const firma = `${a.motivo}|${a.elemento}|${a.texto}`;
    if (firmasAviso.has(firma)) continue;
    firmasAviso.add(firma);
    avisosUnicos.push(a);
  }
  const motivos = violacionesUnicas.slice(0, 50).map((v) => {
    const haloDetalle = v.halo ? ` · halo ${v.halo.tecnica} ${v.halo.color}` : '';
    return `${v.elemento} («${v.textoMostrado}») contraste ${v.relacion}:1 < ${v.minimo}:1 (texto ${v.colorTexto} sobre fondo ${v.colorFondo}${haloDetalle}, ${v.fontSize}px) en ${v.beats.join(', ')}`;
  });
  const informe = {
    version: 'auditoria_contraste/2',
    metodo: 'captura de fondo limpio sin textos + muestreo de píxeles detrás de cada caja de texto (representante: mediana) + halo/contorno; solo texto DOM/SVG',
    proyecto: opciones.proyecto,
    generadoEn: new Date().toISOString(),
    umbrales: { textoNormal: normalMin, textoGrande: grandeMin },
    muestreo: { beats: idsSeleccionados, muestras, totalMuestras: muestrasAnalizadas },
    resumen: {
      aprobado: violacionesUnicas.length === 0,
      violacionesUnicas: violacionesUnicas.length,
      violacionesTotales: violaciones.length,
      avisosRevisionVisual: avisosUnicos.length,
      contrasteMinimo: minimoRelacion ? minimoRelacion.relacion : null,
      textosConHaloAprobadoMuestras: halosAprobadosMuestras,
      textosDecoradoIgnorados: decoradoIgnorado.size,
      textosDecoradoIgnoradosMuestras: decoradoMuestras,
      erroresPagina: erroresPagina.length,
    },
    motivos,
    violaciones: violacionesUnicas.slice(0, 200),
    avisos: avisosUnicos.slice(0, 100),
  };
  if (!opciones.sinGuardar) {
    const rutaInforme = path.join(rutas.carpetaSalida, 'auditoria_contraste.json');
    fs.mkdirSync(rutas.carpetaSalida, { recursive: true });
    fs.writeFileSync(rutaInforme, `${JSON.stringify(informe, null, 2)}\n`, 'utf8');
    informe.archivoInforme = rutaRelativa(rutaInforme);
  }
  if (!opciones.silencioso) {
    if (opciones.json) {
      console.log(JSON.stringify(informe, null, 2));
    } else {
      const r = informe.resumen;
      console.log(
        `[contraste] ${opciones.proyecto}: ${r.aprobado ? 'OK' : 'FALLO'} · ${r.violacionesUnicas} violación(es) única(s) · ` +
          `${r.avisosRevisionVisual} aviso(s) de revisión visual · contraste mínimo ${r.contrasteMinimo ?? 'n/d'}:1`
      );
      console.log(
        `[contraste] Decorado (data-vc-ambiente): ${r.textosDecoradoIgnorados} texto(s) ignorado(s) ` +
          `en ${r.textosDecoradoIgnoradosMuestras} medición(es)`
      );
      if (informe.archivoInforme) console.log(`[contraste] Informe: ${informe.archivoInforme}`);
      for (const m of motivos.slice(0, 12)) console.log(`  - ${m}`);
      if (violacionesUnicas.length > 12) console.log(`  … y ${violacionesUnicas.length - 12} más (ver informe).`);
    }
  }
  return { ok: informe.resumen.aprobado, informe };
}

async function main() {
  const args = parsearArgs(process.argv.slice(2));
  if (args.ayuda) {
    ayuda();
    return;
  }
  if (!args.proyecto) throw new Error('Indica --proyecto=<id>.');
  await (await import('./en_colab.mjs')).pasarAColab(import.meta.url, { sinAudio: true });
  const { ok } = await auditarContraste(args);
  if (!ok) process.exitCode = 1;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  main().catch((err) => {
    console.error('[contraste] Error:', err.message);
    process.exit(1);
  });
}
