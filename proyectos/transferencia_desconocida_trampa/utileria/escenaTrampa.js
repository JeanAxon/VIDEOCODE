// Motor de Plano Secuencia Cinematográfico 2D y Metáforas Visuales para `transferencia_desconocida_trampa`.
// 4 capas activas (fondo, medio, heroe, frente), grano editorial, paralaje real,
// cámara continua (crearPlanoSecuencia2D) sin cortinillas opacas y props SVG articulados.
import {
  FUENTE,
  FUENTE_MONO,
  hash01,
  mezcla,
  mezclaColor,
  lim,
  obtenerPapel,
  componerBeatPapel2D,
  crearPlanoSecuencia2D,
  sfxEn,
} from '@libreria/papel2d/index.js';

export const NS_SVG = 'http://www.w3.org/2000/svg';
export { FUENTE, FUENTE_MONO };

export const C_TRAMPA = {
  negro: '#090E18',
  tinta: '#111827',
  chasis: '#1E293B',
  chasisLuz: '#334155',
  bordeLuz: '#E2E8F0',
  blanco: '#FFFFFF',
  papel: '#FAF6EE',
  papelOscuro: '#E6DEC8',
  gris: '#94A3B8',
  grisClaro: '#CBD5E1',
  // Acto 1 (beats 1-3): Anzuelo nocturno editorial (carbón pizarra baja saturación HSV)
  nocheFondo: '#16191F',
  nocheSuave: '#232830',
  verde: '#22C55E',
  verdeClaro: '#86EFAC',
  ambar: '#F59E0B',
  ambarClaro: '#FDE68A',
  rojo: '#FF453A',
  rojoClaro: '#FCA5A5',
  // Acto 2 (beats 4-7): Triángulo bancario y doble golpe
  azulFondo: '#161B22',
  azulSuave: '#222A34',
  cian: '#38BDF8',
  cianClaro: '#BAE6FD',
  azul: '#3B82F6',
  oro: '#F5B82E',
  // Acto 3 (beats 8-10): Pánico, presión y caso real
  borgonaFondo: '#1D181D',
  borgonaSuave: '#2C242B',
  coral: '#F97316',
  carmesi: '#F43F5E',
  // Acto 4 (beats 11-16): Blindaje en 4 pasos y cierre
  esmeraldaFondo: '#151E1B',
  esmeraldaSuave: '#202E29',
  menta: '#34D399',
};

export const PALETA_POR_BEAT = {
  1:  { fondo: C_TRAMPA.nocheFondo,     acento: C_TRAMPA.verde,   alerta: C_TRAMPA.rojo,   suave: C_TRAMPA.nocheSuave,     estilo: 'radial' },
  2:  { fondo: C_TRAMPA.nocheFondo,     acento: C_TRAMPA.ambar,   alerta: C_TRAMPA.rojo,   suave: '#262A32',               estilo: 'bandaDiag' },
  3:  { fondo: '#191A22',               acento: C_TRAMPA.rojo,    alerta: C_TRAMPA.ambar,  suave: '#282630',               estilo: 'mitadVert' },
  4:  { fondo: C_TRAMPA.azulFondo,      acento: C_TRAMPA.cian,    alerta: C_TRAMPA.rojo,   suave: C_TRAMPA.azulSuave,      estilo: 'radar' },
  5:  { fondo: C_TRAMPA.azulFondo,      acento: C_TRAMPA.rojo,    alerta: C_TRAMPA.oro,    suave: '#252832',               estilo: 'rayos' },
  6:  { fondo: '#181C22',               acento: C_TRAMPA.coral,   alerta: C_TRAMPA.rojo,   suave: '#262A33',               estilo: 'bandaHoriz' },
  7:  { fondo: '#191B21',               acento: C_TRAMPA.oro,     alerta: C_TRAMPA.rojo,   suave: '#272931',               estilo: 'marco' },
  8:  { fondo: C_TRAMPA.borgonaFondo,   acento: C_TRAMPA.ambar,   alerta: C_TRAMPA.carmesi,suave: C_TRAMPA.borgonaSuave,   estilo: 'dobleCol' },
  9:  { fondo: C_TRAMPA.borgonaFondo,   acento: C_TRAMPA.carmesi, alerta: C_TRAMPA.ambar,  suave: '#2E2328',               estilo: 'visor' },
  10: { fondo: '#171C23',               acento: C_TRAMPA.cian,    alerta: C_TRAMPA.verde,  suave: '#222B34',               estilo: 'tablero' },
  11: { fondo: C_TRAMPA.esmeraldaFondo, acento: C_TRAMPA.verde,   alerta: C_TRAMPA.oro,    suave: C_TRAMPA.esmeraldaSuave, estilo: 'radial' },
  12: { fondo: C_TRAMPA.esmeraldaFondo, acento: C_TRAMPA.menta,   alerta: C_TRAMPA.cian,   suave: '#1F2D28',               estilo: 'visor' },
  13: { fondo: C_TRAMPA.esmeraldaFondo, acento: C_TRAMPA.oro,     alerta: C_TRAMPA.verde,  suave: '#222D27',               estilo: 'marco' },
  14: { fondo: '#161F1D',               acento: C_TRAMPA.verde,   alerta: C_TRAMPA.cian,   suave: '#202E2B',               estilo: 'bandaDiag' },
  15: { fondo: '#161D21',               acento: C_TRAMPA.cian,    alerta: C_TRAMPA.verde,  suave: '#202A30',               estilo: 'radar' },
  16: { fondo: C_TRAMPA.esmeraldaFondo, acento: C_TRAMPA.verde,   alerta: C_TRAMPA.oro,    suave: C_TRAMPA.esmeraldaSuave, estilo: 'radial' },
};

// 15 viajes motivados entre los 16 beats (combina zoom-in/out y travelling direccional sin marear)
export const VIAJES_MOTIVADOS = [
  'zoomIn',  // 1 -> 2: del teléfono a la notificación desesperada
  'der',     // 2 -> 3: del mensaje hacia la otra cuenta falsa
  'abajo',   // 3 -> 4: bajando al mecanismo oculto del triángulo
  'der',     // 4 -> 5: del puente al golpe doble de reversión
  'izq',     // 5 -> 6: giro a la trampa opuesta (gastarlo)
  'abajo',   // 6 -> 7: consecuencia legal debajo
  'zoomOut', // 7 -> 8: abrimos plano a los dos bandos del pánico
  'der',     // 8 -> 9: llamada urgente presionando
  'zoomOut', // 9 -> 10: perspectiva institucional de los dos bancos
  'zoomIn',  // 10 -> 11: entramos al Paso 1 (candado)
  'der',     // 11 -> 12: Paso 2 (capturas)
  'abajo',   // 12 -> 13: Paso 3 (tarjeta y folio)
  'der',     // 13 -> 14: devolución oficial al origen
  'zoomIn',  // 14 -> 15: ajuste de alertas en 5 segundos
  'zoomOut', // 15 -> 16: regreso al teléfono protegido y cierre
];

const TOTAL_BEATS = 16;
const PLANO_SEC = crearPlanoSecuencia2D({
  totalBeats: TOTAL_BEATS,
  ordenViaje: VIAJES_MOTIVADOS,
  durViajeMitad: 0.36,
});
const REGISTRO_BEATS = new Map();

function ocultarDecorClaro(papel) {
  if (papel._trampaDecorLimpio) return;
  for (const el of papel.raiz.children) {
    const s = el.style;
    if (
      s.borderRadius === '50%' ||
      s.backgroundColor.startsWith('rgba(20, 18, 31') ||
      s.backgroundImage.includes('radial-gradient')
    ) {
      el.style.display = 'none';
    }
  }
  papel._trampaDecorLimpio = true;
}

function montarCapaDom(padre, zIndex) {
  const d = document.createElement('div');
  Object.assign(d.style, {
    position: 'absolute',
    left: '0px',
    top: '0px',
    width: '720px',
    height: '1280px',
    transformOrigin: '360px 585px',
    pointerEvents: 'none',
    zIndex: String(zIndex),
  });
  padre.appendChild(d);
  return d;
}

export function svgEl(tag, attrs = {}, padre = null) {
  const el = document.createElementNS(NS_SVG, tag);
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, String(v));
  }
  if (padre) padre.appendChild(el);
  return el;
}

export function asegurarSVG(padre) {
  if (!padre || padre instanceof SVGElement) return padre;
  let svg = padre.querySelector(':scope > svg.papel-svg-capa');
  if (!svg) {
    svg = document.createElementNS(NS_SVG, 'svg');
    svg.setAttribute('class', 'papel-svg-capa');
    svg.setAttribute('viewBox', '0 0 720 1280');
    svg.setAttribute('width', '720');
    svg.setAttribute('height', '1280');
    svg.style.cssText = 'position:absolute;inset:0;width:720px;height:1280px;overflow:visible;pointer-events:none;';
    const defs = svgEl('defs', {}, svg);
    const patDots = svgEl('pattern', { id: 'trama-halftone', width: 14, height: 14, patternUnits: 'userSpaceOnUse' }, defs);
    svgEl('circle', { cx: 3.5, cy: 3.5, r: 1.5, fill: 'rgba(250,246,238,0.12)' }, patDots);
    const patHatch = svgEl('pattern', { id: 'trama-imprenta', width: 10, height: 10, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(35)' }, defs);
    svgEl('line', { x1: 0, y1: 0, x2: 0, y2: 10, stroke: 'rgba(2,6,16,0.48)', 'stroke-width': 3 }, patHatch);
    padre.appendChild(svg);
  }
  return svg;
}

export function grupoPapel(padre, x = 360, y = 595) {
  return svgEl('g', { transform: `translate(${x}, ${y})` }, asegurarSVG(padre));
}

export function ponerGrupo(el, { x = 360, y = 595, s = 1, r = 0, op = 1 } = {}) {
  el.setAttribute(
    'transform',
    `translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${r.toFixed(2)}) scale(${s.toFixed(3)})`
  );
  el.setAttribute('opacity', lim(op).toFixed(3));
}

export function sombraPapel(padre, x, y, w, h, rx = 18, dx = 8, dy = 10) {
  const g = svgEl('g', {}, padre);
  svgEl('rect', { x: x + dx, y: y + dy, width: w, height: h, rx, fill: 'rgba(2, 6, 16, 0.58)' }, g);
  svgEl('rect', { x: x + dx + 3, y: y + dy + 3, width: w, height: h, rx, fill: 'url(#trama-imprenta)', opacity: '0.62' }, g);
  return g;
}

export function textoSvg(
  padre,
  texto,
  { x = 0, y = 0, fs = 30, color = C_TRAMPA.blanco, peso = 900, ancla = 'middle', fuente = FUENTE } = {}
) {
  const t = svgEl(
    'text',
    {
      x,
      y,
      'font-size': fs,
      'font-weight': peso,
      'font-family': fuente,
      fill: color,
      'text-anchor': ancla,
    },
    padre
  );
  t.textContent = texto;
  return t;
}

function asegurarMundoTrampa(papel) {
  if (papel._mundoTrampa) return papel._mundoTrampa;

  const capaAtm = montarCapaDom(papel.raiz, 5);
  const nebulosas = [
    { w: 680, h: 680, bx: 150, by: 330, rx: 92, ry: 68, vx: 0.34, vy: 0.25, fase: 0.0 },
    { w: 720, h: 720, bx: 575, by: 620, rx: 102, ry: 74, vx: -0.29, vy: 0.31, fase: 1.7 },
    { w: 620, h: 620, bx: 240, by: 910, rx: 84, ry: 62, vx: 0.27, vy: -0.26, fase: 3.3 },
  ].map((m) => {
    const el = document.createElement('div');
    Object.assign(el.style, {
      position: 'absolute',
      left: '0px',
      top: '0px',
      width: `${m.w}px`,
      height: `${m.h}px`,
      borderRadius: '50%',
      pointerEvents: 'none',
      willChange: 'transform',
    });
    capaAtm.appendChild(el);
    return { ...m, el };
  });

  // Retícula financiera + puntos de imprenta en paralaje real
  const gridEl = document.createElement('div');
  Object.assign(gridEl.style, {
    position: 'absolute',
    left: '-96px',
    top: '-96px',
    width: '912px',
    height: '1472px',
    backgroundImage:
      'radial-gradient(rgba(250,246,238,0.10) 1.4px, transparent 1.4px), ' +
      'linear-gradient(to right, rgba(148,163,184,0.055) 1px, transparent 1px), ' +
      'linear-gradient(to bottom, rgba(148,163,184,0.055) 1px, transparent 1px)',
    backgroundSize: '22px 22px, 66px 66px, 66px 66px',
    pointerEvents: 'none',
  });
  capaAtm.appendChild(gridEl);

  // Grano editorial sutil determinista
  const capaGrano = montarCapaDom(papel.raiz, 13);
  const svgGrano = svgEl(
    'svg',
    { viewBox: '0 0 720 1280', width: '720', height: '1280', style: 'position:absolute;inset:0;opacity:0.06;mix-blend-mode:overlay;' },
    capaGrano
  );
  const defsG = svgEl('defs', {}, svgGrano);
  const filtG = svgEl('filter', { id: 'grano-editorial-trampa' }, defsG);
  svgEl('feTurbulence', { type: 'fractalNoise', baseFrequency: '0.82', numOctaves: '2', seed: '23', stitchTiles: 'stitch' }, filtG);
  svgEl('rect', { x: 0, y: 0, width: 720, height: 1280, filter: 'url(#grano-editorial-trampa)' }, svgGrano);

  const capaVecina = montarCapaDom(papel.raiz, 9);

  // Capa 14: Ancla de permanencia cinematográfica — riel con moneda/billete testigo en y: 842
  const capaAncla = montarCapaDom(papel.raiz, 14);
  const svgAncla = svgEl(
    'svg',
    { viewBox: '0 0 720 1280', width: '720', height: '1280', style: 'position:absolute;inset:0;overflow:visible;' },
    capaAncla
  );
  const gRiel = svgEl('g', { transform: 'translate(0, 842)' }, svgAncla);
  svgEl('line', { x1: 110, y1: 0, x2: 610, y2: 0, stroke: 'rgba(250,246,238,0.18)', 'stroke-width': 4, 'stroke-linecap': 'round' }, gRiel);
  const lineaProg = svgEl('line', { x1: 110, y1: 0, x2: 110, y2: 0, stroke: C_TRAMPA.verde, 'stroke-width': 5, 'stroke-linecap': 'round' }, gRiel);
  const hitos = [];
  for (let k = 0; k < 4; k += 1) {
    const hx = 110 + (k / 3) * 500;
    const h = svgEl('circle', { cx: hx, cy: 0, r: 5.5, fill: '#1E293B', stroke: 'rgba(250,246,238,0.38)', 'stroke-width': 2 }, gRiel);
    hitos.push(h);
  }
  const gMiniTestigo = svgEl('g', { transform: 'translate(110, -2)' }, gRiel);
  const circTestigo = svgEl('circle', { cx: 0, cy: 0, r: 16, fill: '#090E18', stroke: C_TRAMPA.verde, 'stroke-width': 3 }, gMiniTestigo);
  textoSvg(gMiniTestigo, '$', { x: 0, y: 6, fs: 19, color: C_TRAMPA.papel, peso: 900, fuente: FUENTE_MONO });

  papel._mundoTrampa = {
    capaAtm,
    nebulosas,
    gridEl,
    capaVecina,
    escenasVecinas: new Map(),
    lineaProg,
    hitos,
    gMiniTestigo,
    circTestigo,
    ultimaClaveNeb: '',
  };
  return papel._mundoTrampa;
}

function asegurarEscenaVecina(papel, m, ctx) {
  const mp = asegurarMundoTrampa(papel);
  if (mp.escenasVecinas.has(m)) return mp.escenasVecinas.get(m);
  const reg = REGISTRO_BEATS.get(m);
  if (!reg) return null;
  const cont = montarCapaDom(mp.capaVecina, 1);
  const capas = {
    fondo: montarCapaDom(cont, 1),
    medio: montarCapaDom(cont, 2),
    heroe: montarCapaDom(cont, 3),
    frente: montarCapaDom(cont, 4),
  };
  const api = reg.construir({ capas, ctx }) || {};
  if (api && api.fx) {
    api.fx = new Proxy({}, { get: () => () => {} });
  }
  const escVec = { raiz: cont, capas, api, reg };
  mp.escenasVecinas.set(m, escVec);
  return escVec;
}

function aplicarTransformViaje(el, tr) {
  if (!el) return;
  el.style.transformOrigin = '360px 585px';
  el.style.opacity = tr.op.toFixed(3);
  const esId = Math.abs(tr.tx) < 0.1 && Math.abs(tr.ty) < 0.1 && Math.abs(tr.sc - 1) < 0.001;
  el.style.transform = esId
    ? 'none'
    : `translate(${tr.tx.toFixed(1)}px,${tr.ty.toFixed(1)}px) scale(${tr.sc.toFixed(4)})`;
}

function actualizarMundoTrampa(papel, { n, tLocal, duracion, viaje }) {
  const mp = asegurarMundoTrampa(papel);
  const pal = PALETA_POR_BEAT[n] || PALETA_POR_BEAT[1];

  const fondoDiv = papel.raiz.firstElementChild;
  if (fondoDiv) {
    if (viaje && viaje.desde && viaje.hasta) {
      const c0 = (PALETA_POR_BEAT[viaje.desde] || pal).fondo;
      const c1 = (PALETA_POR_BEAT[viaje.hasta] || pal).fondo;
      fondoDiv.style.background = c0 === c1 ? c0 : mezclaColor(c0, c1, viaje.u);
    } else {
      fondoDiv.style.background = pal.fondo;
    }
  }

  const claveNeb = `${pal.acento}|${pal.alerta}|${pal.suave}`;
  if (mp.ultimaClaveNeb !== claveNeb) {
    mp.ultimaClaveNeb = claveNeb;
    const cols = [pal.suave, pal.acento, pal.alerta];
    mp.nebulosas.forEach((m, idx) => {
      const col = cols[idx % cols.length];
      m.el.style.background = `radial-gradient(circle at 50% 50%, ${col} 0%, transparent 68%)`;
      m.el.style.opacity = idx === 0 ? '0.32' : '0.11';
    });
  }

  const camX = viaje ? viaje.camMundoX : (PLANO_SEC.posMundo[n]?.[0] || 0);
  const camY = viaje ? viaje.camMundoY : (PLANO_SEC.posMundo[n]?.[1] || 0);
  const zoomF = viaje ? viaje.zoomFondo || 1 : 1;
  const tGlobalAprox = (n - 1) * 7.6 + tLocal;

  const gx = -(((camX * 0.35) % 66 + 66) % 66);
  const gy = -(((camY * 0.35) % 66 + 66) % 66);
  mp.gridEl.style.transform = `translate(${gx.toFixed(1)}px, ${gy.toFixed(1)}px) scale(${zoomF.toFixed(3)})`;

  mp.nebulosas.forEach((m, idx) => {
    const px = -((camX * (0.14 + idx * 0.04)) % 720);
    const py = -((camY * (0.12 + idx * 0.03)) % 1280);
    const ox = ((m.bx + px) % 900 + 900) % 900 - 90;
    const oy = ((m.by + py) % 1460 + 1460) % 1460 - 90;
    const x = ox + Math.sin(tGlobalAprox * m.vx + m.fase) * m.rx - m.w / 2;
    const y = oy + Math.cos(tGlobalAprox * m.vy + m.fase) * m.ry - m.h / 2;
    m.el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${zoomF.toFixed(3)})`;
  });

  const pVideo = lim((n - 1 + lim(tLocal / Math.max(0.1, duracion))) / TOTAL_BEATS);
  const xPos = 110 + pVideo * 500;
  mp.lineaProg.setAttribute('x2', xPos.toFixed(1));
  mp.lineaProg.setAttribute('stroke', pal.acento);
  mp.circTestigo.setAttribute('stroke', pal.acento);
  mp.gMiniTestigo.setAttribute('transform', `translate(${xPos.toFixed(1)}, -2)`);
  const actoIdx = n <= 3 ? 0 : n <= 7 ? 1 : n <= 10 ? 2 : 3;
  mp.hitos.forEach((h, idx) => {
    h.setAttribute('fill', idx <= actoIdx ? pal.acento : '#1E293B');
  });
}

export function montarBeatPlanoSecuencia(cfg) {
  const n = cfg.numero;
  const idStr = `beat_${String(n).padStart(2, '0')}`;
  const A = cfg.anclas?.[idStr] || { duracion: 7 };
  const S = sfxEn(cfg.anclas, n);
  const sfx = (nombre, respaldo = A.duracion * 0.5, i = 0) =>
    S[nombre] && S[nombre][i] !== undefined ? S[nombre][i] : respaldo;
  const ctxVecBase = { A, S, sfx, tBomba: A.duracion * 0.5, duracion: A.duracion };

  REGISTRO_BEATS.set(n, {
    construir: cfg.construir,
    render: cfg.render,
    A,
    ctxVecBase,
  });

  const beatBase = componerBeatPapel2D({
    ...cfg,
    velos: cfg.velos ?? { color: '#14171D', opacidadSup: 0.90, opacidadInf: 0.84, altoSup: 248, yInf: 855, yInfPleno: 1030 },
    transicion: { entra: null, sale: null },
  });

  return {
    ...beatBase,
    actualizar(ctx, tLocal, progreso) {
      beatBase.actualizar(ctx, tLocal, progreso);
      const papel = obtenerPapel(ctx);
      ocultarDecorClaro(papel);

      const mp = asegurarMundoTrampa(papel);
      mp.escenasVecinas.forEach((ev) => {
        ev.raiz.style.display = 'none';
      });

      const dur = A.duracion || beatBase.duracion || 7;
      const vPlan = PLANO_SEC.evaluarViaje({ n, tLocal, duracion: dur });
      const viaje = vPlan.modo !== 'quieto' ? vPlan : null;

      const contEscenas = [...papel.raiz.children].find((el) => el.style.zIndex === '10');
      const escRaiz = contEscenas
        ? [...contEscenas.children].find((el) => el.style.display !== 'none')
        : null;

      if (viaje && viaje.vecino) {
        const escVec = asegurarEscenaVecina(papel, viaje.vecino, ctx);
        if (escVec) {
          escVec.raiz.style.display = 'block';
          const tVec = viaje.modo === 'entra'
            ? Math.max(0.1, escVec.reg.A.duracion - 0.02)
            : 0.02;
          escVec.reg.render(escVec.api, tVec, escVec.reg.ctxVecBase);
          aplicarTransformViaje(escVec.raiz, viaje.vec);
        }
      }

      aplicarTransformViaje(escRaiz, vPlan.actual);
      actualizarMundoTrampa(papel, { n, tLocal, duracion: dur, viaje });
    },
  };
}

// Fondo vivo editorial en 4 capas (geometría de escena + partículas continuas en medio y frente)
export function poblarFondoTrampa(capas, numeroBeat = 1, { semilla = 201 } = {}) {
  const pal = PALETA_POR_BEAT[numeroBeat] || PALETA_POR_BEAT[1];
  const svgF = asegurarSVG(capas.fondo);
  const svgM = asegurarSVG(capas.medio);
  const svgFr = asegurarSVG(capas.frente);

  const gGeo = svgEl('g', { opacity: '0.84' }, svgF);
  if (pal.estilo === 'radial') {
    svgEl('circle', { cx: 360, cy: 585, r: 285, fill: 'none', stroke: pal.acento, 'stroke-width': 2.5, 'stroke-dasharray': '12 10', opacity: '0.26' }, gGeo);
    svgEl('circle', { cx: 360, cy: 585, r: 215, fill: pal.suave, opacity: '0.45' }, gGeo);
  } else if (pal.estilo === 'bandaDiag') {
    svgEl('polygon', { points: '-40,420 760,260 760,720 -40,880', fill: pal.suave, opacity: '0.52' }, gGeo);
    svgEl('line', { x1: -20, y1: 420, x2: 740, y2: 260, stroke: pal.acento, 'stroke-width': 3, opacity: '0.32' }, gGeo);
  } else if (pal.estilo === 'mitadVert') {
    svgEl('rect', { x: 0, y: 240, width: 360, height: 620, fill: pal.suave, opacity: '0.48' }, gGeo);
    svgEl('line', { x1: 360, y1: 260, x2: 360, y2: 840, stroke: pal.acento, 'stroke-width': 3, 'stroke-dasharray': '10 10', opacity: '0.35' }, gGeo);
  } else if (pal.estilo === 'radar') {
    for (const r of [120, 200, 280]) {
      svgEl('circle', { cx: 360, cy: 585, r, fill: 'none', stroke: pal.acento, 'stroke-width': 2, opacity: '0.22' }, gGeo);
    }
    svgEl('line', { x1: 80, y1: 585, x2: 640, y2: 585, stroke: pal.acento, 'stroke-width': 1.5, opacity: '0.18' }, gGeo);
    svgEl('line', { x1: 360, y1: 305, x2: 360, y2: 865, stroke: pal.acento, 'stroke-width': 1.5, opacity: '0.18' }, gGeo);
  } else if (pal.estilo === 'rayos') {
    for (let i = 0; i < 10; i += 1) {
      const ang = (i / 10) * Math.PI * 2;
      svgEl('line', {
        x1: 360 + Math.cos(ang) * 90,
        y1: 585 + Math.sin(ang) * 90,
        x2: 360 + Math.cos(ang) * 320,
        y2: 585 + Math.sin(ang) * 320,
        stroke: pal.acento,
        'stroke-width': 4,
        opacity: '0.16',
      }, gGeo);
    }
  } else if (pal.estilo === 'dobleCol') {
    svgEl('rect', { x: 46, y: 340, width: 300, height: 470, rx: 22, fill: pal.alerta, opacity: '0.10' }, gGeo);
    svgEl('rect', { x: 374, y: 340, width: 300, height: 470, rx: 22, fill: C_TRAMPA.verde, opacity: '0.10' }, gGeo);
  } else if (pal.estilo === 'visor') {
    svgEl('rect', { x: 58, y: 335, width: 604, height: 490, rx: 28, fill: 'none', stroke: pal.acento, 'stroke-width': 3, 'stroke-dasharray': '22 14', opacity: '0.28' }, gGeo);
  } else {
    svgEl('rect', { x: 64, y: 345, width: 592, height: 470, rx: 26, fill: pal.suave, opacity: '0.42' }, gGeo);
    svgEl('rect', { x: 64, y: 345, width: 592, height: 470, rx: 26, fill: 'url(#trama-halftone)', opacity: '0.45' }, gGeo);
  }

  // Partículas continuas en capa medio y frente (garantizan vida en Fase C sin distraer del héroe)
  const gMedio = svgEl('g', {}, svgM);
  const gFrente = svgEl('g', {}, svgFr);
  const particulas = [];
  for (let i = 0; i < 14; i += 1) {
    const esFrente = i >= 9;
    const bx = 65 + hash01(semilla + i * 17) * 590;
    const by = 330 + hash01(semilla + i * 31) * 500;
    const r = esFrente ? 4 + hash01(semilla + i * 7) * 4 : 6 + hash01(semilla + i * 11) * 8;
    const col = i % 3 === 0 ? pal.acento : i % 3 === 1 ? pal.alerta : C_TRAMPA.papel;
    const forma = i % 4 === 0
      ? svgEl('rect', { x: -r, y: -r, width: r * 2, height: r * 2, rx: 2, fill: col, opacity: esFrente ? '0.28' : '0.18' }, esFrente ? gFrente : gMedio)
      : svgEl('circle', { cx: 0, cy: 0, r, fill: col, opacity: esFrente ? '0.32' : '0.20' }, esFrente ? gFrente : gMedio);
    particulas.push({
      el: forma,
      bx,
      by,
      vx: (hash01(semilla + i * 41) - 0.5) * 28,
      vy: -14 - hash01(semilla + i * 53) * 24,
      fase: hash01(semilla + i * 67) * Math.PI * 2,
      amp: 10 + hash01(semilla + i * 79) * 18,
    });
  }

  return {
    pal,
    gGeo,
    actualizar(t) {
      gGeo.setAttribute('transform', `translate(0, ${(Math.sin(t * 1.1) * 4).toFixed(1)})`);
      for (const p of particulas) {
        const x = p.bx + Math.sin(t * 0.95 + p.fase) * p.amp + p.vx * (t % 9) * 0.18;
        const yRaw = p.by + p.vy * t;
        const y = 320 + (((yRaw - 320) % 520) + 520) % 520;
        p.el.setAttribute('transform', `translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${(t * 18 + p.fase * 25).toFixed(1)})`);
      }
    },
  };
}

// ---------- Metáforas SVG articuladas reutilizables (prefijo dibujar*) ----------

export function dibujarBillete(padre, { monto = '$500', color = C_TRAMPA.verde, ancho = 132, alto = 68 } = {}) {
  const g = svgEl('g', {}, padre);
  sombraPapel(g, -ancho / 2, -alto / 2, ancho, alto, 10, 5, 6);
  svgEl('rect', { x: -ancho / 2, y: -alto / 2, width: ancho, height: alto, rx: 10, fill: color, stroke: C_TRAMPA.tinta, 'stroke-width': 3 }, g);
  svgEl('rect', { x: -ancho / 2 + 8, y: -alto / 2 + 8, width: ancho - 16, height: alto - 16, rx: 6, fill: 'none', stroke: 'rgba(255,255,255,0.45)', 'stroke-width': 2 }, g);
  svgEl('circle', { cx: 0, cy: 0, r: 20, fill: 'rgba(9,14,24,0.22)' }, g);
  textoSvg(g, monto, { x: 0, y: 10, fs: 28, color: C_TRAMPA.blanco, peso: 900, fuente: FUENTE_MONO });
  return g;
}

export function dibujarSmartphone(padre, { tituloApp = 'TU BANCO', colorPantalla = '#0F1B2E', ancho = 264, alto = 452 } = {}) {
  const g = svgEl('g', {}, padre);
  sombraPapel(g, -ancho / 2, -alto / 2, ancho, alto, 34, 12, 16);
  svgEl('rect', { x: -ancho / 2, y: -alto / 2, width: ancho, height: alto, rx: 34, fill: C_TRAMPA.chasis, stroke: C_TRAMPA.bordeLuz, 'stroke-width': 4 }, g);
  svgEl('rect', { x: -ancho / 2 + 14, y: -alto / 2 + 16, width: ancho - 28, height: alto - 32, rx: 24, fill: colorPantalla }, g);
  svgEl('rect', { x: -42, y: -alto / 2 + 26, width: 84, height: 10, rx: 5, fill: '#090E18' }, g);
  textoSvg(g, tituloApp, { x: 0, y: -alto / 2 + 66, fs: 22, color: C_TRAMPA.grisClaro, peso: 800, fuente: FUENTE_MONO });
  const pantalla = svgEl('g', {}, g);
  return { g, pantalla, ancho, alto };
}

export function dibujarBovedaBanco(padre, { etiqueta = 'BANCO', color = C_TRAMPA.cian, escala = 1 } = {}) {
  const g = svgEl('g', { transform: `scale(${escala})` }, padre);
  sombraPapel(g, -88, -74, 176, 148, 16, 8, 10);
  svgEl('polygon', { points: '-96,-44 0,-96 96,-44', fill: color, stroke: C_TRAMPA.tinta, 'stroke-width': 4 }, g);
  svgEl('rect', { x: -86, y: -44, width: 172, height: 18, rx: 4, fill: C_TRAMPA.papel, stroke: C_TRAMPA.tinta, 'stroke-width': 3 }, g);
  for (const cx of [-56, -18, 18, 56]) {
    svgEl('rect', { x: cx - 10, y: -26, width: 20, height: 74, rx: 3, fill: C_TRAMPA.papelOscuro, stroke: C_TRAMPA.tinta, 'stroke-width': 3 }, g);
  }
  svgEl('rect', { x: -94, y: 48, width: 188, height: 26, rx: 6, fill: C_TRAMPA.chasis, stroke: C_TRAMPA.bordeLuz, 'stroke-width': 3 }, g);
  textoSvg(g, etiqueta, { x: 0, y: 67, fs: 20, color: C_TRAMPA.blanco, peso: 900, fuente: FUENTE_MONO });
  return g;
}

export function dibujarCandadoArticulado(padre, { color = C_TRAMPA.verde, escala = 1 } = {}) {
  const g = svgEl('g', { transform: `scale(${escala})` }, padre);
  const arco = svgEl('path', {
    d: 'M -46 -18 L -46 -64 A 46 46 0 0 1 46 -64 L 46 -18',
    fill: 'none',
    stroke: C_TRAMPA.grisClaro,
    'stroke-width': 18,
    'stroke-linecap': 'round',
  }, g);
  sombraPapel(g, -68, -22, 136, 114, 22, 8, 10);
  svgEl('rect', { x: -68, y: -22, width: 136, height: 114, rx: 22, fill: color, stroke: C_TRAMPA.tinta, 'stroke-width': 4 }, g);
  svgEl('circle', { cx: 0, cy: 24, r: 16, fill: C_TRAMPA.negro }, g);
  svgEl('rect', { x: -7, y: 28, width: 14, height: 32, rx: 5, fill: C_TRAMPA.negro }, g);
  return { g, arco };
}

export function dibujarEscudoProteccion(padre, { color = C_TRAMPA.verde, texto = 'OK', escala = 1 } = {}) {
  const g = svgEl('g', { transform: `scale(${escala})` }, padre);
  const d = 'M 0 -104 L 86 -72 L 86 6 C 86 64 44 98 0 116 C -44 98 -86 64 -86 6 L -86 -72 Z';
  svgEl('path', { d, fill: 'rgba(2,6,16,0.55)', transform: 'translate(9, 11)' }, g);
  svgEl('path', { d, fill: color, stroke: C_TRAMPA.blanco, 'stroke-width': 5 }, g);
  svgEl('path', { d: 'M 0 -86 L 68 -60 L 68 4 C 68 50 34 78 0 94 C -34 78 -68 50 -68 4 L -68 -60 Z', fill: 'rgba(9,14,24,0.24)' }, g);
  if (texto === 'CHECK') {
    svgEl('path', { d: 'M -34 4 L -8 30 L 42 -28', fill: 'none', stroke: C_TRAMPA.blanco, 'stroke-width': 14, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
  } else {
    textoSvg(g, texto, { x: 0, y: 12, fs: 34, color: C_TRAMPA.blanco, peso: 900 });
  }
  return g;
}

export function dibujarSelloTinta(padre, { texto = 'FOLIO', color = C_TRAMPA.rojo, ancho = 260, alto = 76 } = {}) {
  const g = svgEl('g', {}, padre);
  svgEl('rect', { x: -ancho / 2, y: -alto / 2, width: ancho, height: alto, rx: 12, fill: 'rgba(9,14,24,0.78)', stroke: color, 'stroke-width': 6 }, g);
  svgEl('rect', { x: -ancho / 2 + 8, y: -alto / 2 + 8, width: ancho - 16, height: alto - 16, rx: 7, fill: 'none', stroke: color, 'stroke-width': 2.5, 'stroke-dasharray': '8 6' }, g);
  textoSvg(g, texto, { x: 0, y: 12, fs: 34, color, peso: 900, fuente: FUENTE_MONO });
  return g;
}
