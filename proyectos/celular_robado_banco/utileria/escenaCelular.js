// Utilería Papel 2D Cinético Editorial para `celular_robado_banco`.
// Acabado editorial texturizado (grano fino + trama halftone + sombras de imprenta),
// plano secuencia 2D real sin cortinillas opacas y props SVG articulados (prefijos dibujar*/montar*/poblar*).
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

export const C_CEL = {
  negro: '#090D16',
  tinta: '#111827',
  chasis: '#1E293B',
  chasisLuz: '#334155',
  bordeLuz: '#E2E8F0',
  blanco: '#FFFFFF',
  papel: '#FAF6EE',
  papelOscuro: '#E8DFCF',
  gris: '#94A3B8',
  grisClaro: '#CBD5E1',
  // Acto 1 (beats 1–3) — calle nocturna / alerta robo
  nocheFondo: '#0B0F1A',
  nocheSuave: '#1A2338',
  rojo: '#FF453A',
  rojoClaro: '#FCA5A5',
  ambar: '#FFB020',
  ambarClaro: '#FDE68A',
  // Acto 2 (beats 4–7) — blueprint bancario / cadena
  azulFondo: '#081426',
  azulSuave: '#12294A',
  cian: '#38BDF8',
  cianClaro: '#BAE6FD',
  azul: '#3B82F6',
  coral: '#F97316',
  // Acto 3 (beats 8–12) — trampa SIM / notificación / debate
  borgonaFondo: '#150B14',
  borgonaSuave: '#2D1528',
  carmesi: '#F43F5E',
  oro: '#F5B82E',
  oroClaro: '#FEF08A',
  // Acto 4 (beats 13–17) — 4 candados blindaje
  esmeraldaFondo: '#071713',
  esmeraldaSuave: '#12352A',
  verde: '#22C55E',
  verdeClaro: '#86EFAC',
  menta: '#34D399',
  // Acto 5 (beats 18–21) — emergencia / países / cierre
  indigoFondo: '#0B1422',
  indigoSuave: '#182A44',
  violeta: '#A78BFA',
};

export function hexNum(hex) {
  return Number.parseInt(String(hex).replace('#', ''), 16);
}

export const PALETA_POR_BEAT = {
  1: { fondo: C_CEL.nocheFondo, acento: C_CEL.rojo, alerta: C_CEL.ambar, suave: C_CEL.nocheSuave, estilo: 'radial' },
  2: { fondo: C_CEL.nocheFondo, acento: C_CEL.ambar, alerta: C_CEL.rojo, suave: '#1C243A', estilo: 'bandaDiag' },
  3: { fondo: C_CEL.nocheFondo, acento: C_CEL.rojo, alerta: C_CEL.cian, suave: '#1D1E30', estilo: 'mitadVert' },
  4: { fondo: C_CEL.azulFondo, acento: C_CEL.cian, alerta: C_CEL.rojo, suave: C_CEL.azulSuave, estilo: 'radar' },
  5: { fondo: C_CEL.azulFondo, acento: C_CEL.verde, alerta: C_CEL.cian, suave: '#112846', estilo: 'tablero' },
  6: { fondo: C_CEL.azulFondo, acento: C_CEL.coral, alerta: C_CEL.ambar, suave: '#172640', estilo: 'bandaHoriz' },
  7: { fondo: C_CEL.azulFondo, acento: C_CEL.rojo, alerta: C_CEL.ambar, suave: '#1D223B', estilo: 'rayos' },
  8: { fondo: C_CEL.borgonaFondo, acento: C_CEL.oro, alerta: C_CEL.carmesi, suave: C_CEL.borgonaSuave, estilo: 'mitadDiag' },
  9: { fondo: C_CEL.borgonaFondo, acento: C_CEL.carmesi, alerta: C_CEL.oro, suave: '#2C1522', estilo: 'marco' },
  10: { fondo: C_CEL.borgonaFondo, acento: C_CEL.ambar, alerta: C_CEL.carmesi, suave: '#271628', estilo: 'visor' },
  11: { fondo: C_CEL.borgonaFondo, acento: C_CEL.cian, alerta: C_CEL.carmesi, suave: '#22162D', estilo: 'dobleCol' },
  12: { fondo: C_CEL.borgonaFondo, acento: C_CEL.verde, alerta: C_CEL.oro, suave: '#1E1D2A', estilo: 'rayos' },
  13: { fondo: C_CEL.esmeraldaFondo, acento: C_CEL.verde, alerta: C_CEL.oro, suave: C_CEL.esmeraldaSuave, estilo: 'radial' },
  14: { fondo: C_CEL.esmeraldaFondo, acento: C_CEL.menta, alerta: C_CEL.cian, suave: '#10332B', estilo: 'dobleCol' },
  15: { fondo: C_CEL.esmeraldaFondo, acento: C_CEL.verde, alerta: C_CEL.ambar, suave: '#133224', estilo: 'visor' },
  16: { fondo: C_CEL.esmeraldaFondo, acento: C_CEL.cian, alerta: C_CEL.verde, suave: '#0F3030', estilo: 'mitadVert' },
  17: { fondo: C_CEL.esmeraldaFondo, acento: C_CEL.verde, alerta: C_CEL.oro, suave: '#133627', estilo: 'radar' },
  18: { fondo: C_CEL.indigoFondo, acento: C_CEL.rojo, alerta: C_CEL.ambar, suave: C_CEL.indigoSuave, estilo: 'marco' },
  19: { fondo: C_CEL.indigoFondo, acento: C_CEL.cian, alerta: C_CEL.ambar, suave: '#172840', estilo: 'tablero' },
  20: { fondo: C_CEL.indigoFondo, acento: C_CEL.cian, alerta: C_CEL.verde, suave: '#132B3E', estilo: 'bandaDiag' },
  21: { fondo: C_CEL.esmeraldaFondo, acento: C_CEL.verde, alerta: C_CEL.oro, suave: C_CEL.esmeraldaSuave, estilo: 'radial' },
};

export const VIAJES_MOTIVADOS = [
  'zoomIn', 'der', 'zoomIn', 'abajo',
  'der', 'zoomIn', 'zoomOut', 'der',
  'abajo', 'izq', 'zoomOut', 'zoomIn',
  'der', 'abajo', 'der', 'zoomIn',
  'zoomOut', 'der', 'abajo', 'zoomOut',
];

const PLANO_SEC = crearPlanoSecuencia2D({
  totalBeats: 21,
  ordenViaje: VIAJES_MOTIVADOS,
  durViajeMitad: 0.36,
});
const REGISTRO_BEATS = new Map();

export function transicionBeatNumero() {
  return { entra: null, sale: null };
}

function ocultarDecorClaro(papel) {
  if (papel._celDecorLimpio) return;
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
  papel._celDecorLimpio = true;
}

function montarCapaDom(padre, zIndex) {
  const d = document.createElement('div');
  Object.assign(d.style, {
    position: 'absolute',
    left: '0px',
    top: '0px',
    width: '720px',
    height: '1280px',
    transformOrigin: '360px 580px',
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
    // Patrones editoriales reutilizables (trama halftone + rayado de tinta)
    const defs = svgEl('defs', {}, svg);
    const patDots = svgEl('pattern', { id: 'trama-halftone', width: 14, height: 14, patternUnits: 'userSpaceOnUse' }, defs);
    svgEl('circle', { cx: 3.5, cy: 3.5, r: 1.6, fill: 'rgba(250,246,238,0.12)' }, patDots);
    const patHatch = svgEl('pattern', { id: 'trama-imprenta', width: 10, height: 10, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(35)' }, defs);
    svgEl('line', { x1: 0, y1: 0, x2: 0, y2: 10, stroke: 'rgba(2,6,16,0.45)', 'stroke-width': 3 }, patHatch);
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

// Sombra editorial estilo imprenta/risografía (doble desplazamiento con tinta oscura)
export function sombraPapel(padre, x, y, w, h, rx = 18, dx = 8, dy = 10) {
  const g = svgEl('g', {}, padre);
  svgEl('rect', { x: x + dx, y: y + dy, width: w, height: h, rx, fill: 'rgba(2, 6, 16, 0.58)' }, g);
  svgEl('rect', { x: x + dx + 3, y: y + dy + 3, width: w, height: h, rx, fill: 'url(#trama-imprenta)', opacity: '0.65' }, g);
  return g;
}

export function textoSvg(
  padre,
  texto,
  { x = 0, y = 0, fs = 30, color = C_CEL.blanco, peso = 900, ancla = 'middle', fuente = FUENTE } = {}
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

function asegurarMundoCelular(papel) {
  if (papel._mundoCelular) return papel._mundoCelular;

  const capaAtm = montarCapaDom(papel.raiz, 5);
  const nebulosas = [
    { w: 680, h: 680, bx: 150, by: 330, rx: 90, ry: 68, vx: 0.34, vy: 0.25, fase: 0.0 },
    { w: 720, h: 720, bx: 575, by: 620, rx: 100, ry: 74, vx: -0.29, vy: 0.31, fase: 1.7 },
    { w: 620, h: 620, bx: 250, by: 910, rx: 84, ry: 62, vx: 0.27, vy: -0.26, fase: 3.3 },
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

  // Retícula blueprint + puntos de imprenta en paralaje real
  const gridEl = document.createElement('div');
  Object.assign(gridEl.style, {
    position: 'absolute',
    left: '-96px',
    top: '-96px',
    width: '912px',
    height: '1472px',
    backgroundImage:
      'radial-gradient(rgba(250,246,238,0.11) 1.4px, transparent 1.4px), ' +
      'linear-gradient(to right, rgba(148,163,184,0.055) 1px, transparent 1px), ' +
      'linear-gradient(to bottom, rgba(148,163,184,0.055) 1px, transparent 1px)',
    backgroundSize: '22px 22px, 66px 66px, 66px 66px',
    pointerEvents: 'none',
  });
  capaAtm.appendChild(gridEl);

  // Grano editorial sutil determinista (SVG fractalNoise sobre todo el lienzo, zIndex 13)
  const capaGrano = montarCapaDom(papel.raiz, 13);
  const svgGrano = svgEl(
    'svg',
    { viewBox: '0 0 720 1280', width: '720', height: '1280', style: 'position:absolute;inset:0;opacity:0.065;mix-blend-mode:overlay;' },
    capaGrano
  );
  const defsG = svgEl('defs', {}, svgGrano);
  const filtG = svgEl('filter', { id: 'grano-editorial-cel' }, defsG);
  svgEl('feTurbulence', { type: 'fractalNoise', baseFrequency: '0.82', numOctaves: '2', seed: '19', stitchTiles: 'stitch' }, filtG);
  svgEl('rect', { x: 0, y: 0, width: 720, height: 1280, filter: 'url(#grano-editorial-cel)' }, svgGrano);

  const capaVecina = montarCapaDom(papel.raiz, 9);

  // Capa 14: Ancla de permanencia — línea de recorrido con mini-smartphone testigo en y: 842
  const capaAncla = montarCapaDom(papel.raiz, 14);
  const svgAncla = svgEl(
    'svg',
    { viewBox: '0 0 720 1280', width: '720', height: '1280', style: 'position:absolute;inset:0;overflow:visible;' },
    capaAncla
  );
  const gRiel = svgEl('g', { transform: 'translate(0, 842)' }, svgAncla);
  svgEl('line', { x1: 110, y1: 0, x2: 610, y2: 0, stroke: 'rgba(250,246,238,0.18)', 'stroke-width': 4, 'stroke-linecap': 'round' }, gRiel);
  const lineaProg = svgEl('line', { x1: 110, y1: 0, x2: 110, y2: 0, stroke: C_CEL.rojo, 'stroke-width': 5, 'stroke-linecap': 'round' }, gRiel);
  const hitos = [];
  for (let k = 0; k < 5; k += 1) {
    const hx = 110 + (k / 4) * 500;
    const h = svgEl('circle', { cx: hx, cy: 0, r: 5.5, fill: '#1E293B', stroke: 'rgba(250,246,238,0.38)', 'stroke-width': 2 }, gRiel);
    hitos.push(h);
  }
  const gMiniTestigo = svgEl('g', { transform: 'translate(110, -2)' }, gRiel);
  const circTestigo = svgEl('circle', { cx: 0, cy: 0, r: 16, fill: '#090D16', stroke: C_CEL.rojo, 'stroke-width': 3 }, gMiniTestigo);
  svgEl('rect', { x: -6, y: -9.5, width: 12, height: 19, rx: 3, fill: C_CEL.papel, stroke: C_CEL.tinta, 'stroke-width': 1.5 }, gMiniTestigo);
  svgEl('rect', { x: -4, y: -6.5, width: 8, height: 12, rx: 1, fill: C_CEL.cian }, gMiniTestigo);

  papel._mundoCelular = {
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
  return papel._mundoCelular;
}

function asegurarEscenaVecina(papel, m, ctx) {
  const mp = asegurarMundoCelular(papel);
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

function actualizarMundoCelular(papel, { n, tLocal, duracion, viaje }) {
  const mp = asegurarMundoCelular(papel);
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
      m.el.style.opacity = idx === 0 ? '0.50' : '0.15';
    });
  }

  const camX = viaje ? viaje.camMundoX : (PLANO_SEC.posMundo[n]?.[0] || 0);
  const camY = viaje ? viaje.camMundoY : (PLANO_SEC.posMundo[n]?.[1] || 0);
  const zoomF = viaje ? viaje.zoomFondo || 1 : 1;
  const tGlobalAprox = (n - 1) * 7.8 + tLocal;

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

  const pVideo = lim((n - 1 + lim(tLocal / Math.max(0.1, duracion))) / 21);
  const xPos = 110 + pVideo * 500;
  mp.lineaProg.setAttribute('x2', xPos.toFixed(1));
  mp.lineaProg.setAttribute('stroke', pal.acento);
  mp.circTestigo.setAttribute('stroke', pal.acento);
  mp.gMiniTestigo.setAttribute('transform', `translate(${xPos.toFixed(1)}, -2)`);
  const actoIdx = n <= 3 ? 0 : n <= 7 ? 1 : n <= 12 ? 2 : n <= 17 ? 3 : 4;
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
    transicion: { entra: null, sale: null },
  });

  return {
    ...beatBase,
    actualizar(ctx, tLocal, progreso) {
      beatBase.actualizar(ctx, tLocal, progreso);
      const papel = obtenerPapel(ctx);
      ocultarDecorClaro(papel);

      const mp = asegurarMundoCelular(papel);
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
      actualizarMundoCelular(papel, { n, tLocal, duracion: dur, viaje });
    },
  };
}

// Fondo vivo editorial en 4 capas (trama halftone + geometría blueprint + partículas deterministas)
export function poblarFondoCelular(capas, numeroBeat = 1, { semilla = 101 } = {}) {
  const pal = PALETA_POR_BEAT[numeroBeat] || PALETA_POR_BEAT[1];
  const svgF = asegurarSVG(capas.fondo);
  const svgM = asegurarSVG(capas.medio);
  const svgFr = asegurarSVG(capas.frente);

  const gGeo = svgEl('g', { opacity: '0.82' }, svgF);
  if (pal.estilo === 'radial') {
    svgEl('circle', { cx: 360, cy: 590, r: 300, fill: pal.suave, opacity: '0.68' }, gGeo);
    svgEl('circle', { cx: 360, cy: 590, r: 280, fill: 'url(#trama-halftone)', opacity: '0.9' }, gGeo);
    svgEl('circle', { cx: 360, cy: 590, r: 245, fill: 'none', stroke: pal.acento, 'stroke-width': 2.5, 'stroke-dasharray': '14 10', opacity: '0.45' }, gGeo);
  } else if (pal.estilo === 'bandaDiag') {
    svgEl('polygon', { points: '-40,420 760,260 760,720 -40,880', fill: pal.suave, opacity: '0.72' }, gGeo);
    svgEl('polygon', { points: '-40,420 760,260 760,720 -40,880', fill: 'url(#trama-halftone)', opacity: '0.85' }, gGeo);
    svgEl('line', { x1: -20, y1: 420, x2: 740, y2: 260, stroke: pal.acento, 'stroke-width': 3, opacity: '0.45' }, gGeo);
  } else if (pal.estilo === 'mitadVert') {
    svgEl('rect', { x: 0, y: 260, width: 360, height: 610, fill: pal.suave, opacity: '0.72' }, gGeo);
    svgEl('rect', { x: 0, y: 260, width: 360, height: 610, fill: 'url(#trama-halftone)', opacity: '0.85' }, gGeo);
    svgEl('line', { x1: 360, y1: 270, x2: 360, y2: 850, stroke: pal.acento, 'stroke-width': 3, 'stroke-dasharray': '12 10', opacity: '0.5' }, gGeo);
  } else if (pal.estilo === 'radar') {
    for (const r of [110, 190, 275]) {
      svgEl('circle', { cx: 360, cy: 585, r, fill: 'none', stroke: pal.acento, 'stroke-width': 2.2, opacity: '0.34' }, gGeo);
    }
    svgEl('circle', { cx: 360, cy: 585, r: 275, fill: 'url(#trama-halftone)', opacity: '0.65' }, gGeo);
    svgEl('line', { x1: 85, y1: 585, x2: 635, y2: 585, stroke: pal.acento, 'stroke-width': 1.8, opacity: '0.26' }, gGeo);
    svgEl('line', { x1: 360, y1: 310, x2: 360, y2: 850, stroke: pal.acento, 'stroke-width': 1.8, opacity: '0.26' }, gGeo);
  } else if (pal.estilo === 'tablero') {
    for (let r = 0; r < 5; r += 1) {
      for (let c = 0; c < 4; c += 1) {
        if ((r + c) % 2 === 0) {
          svgEl('rect', { x: 64 + c * 150, y: 280 + r * 112, width: 138, height: 100, rx: 14, fill: pal.suave, opacity: '0.56' }, gGeo);
        }
      }
    }
  } else if (pal.estilo === 'bandaHoriz') {
    svgEl('rect', { x: 24, y: 390, width: 672, height: 390, rx: 28, fill: pal.suave, opacity: '0.72' }, gGeo);
    svgEl('rect', { x: 24, y: 390, width: 672, height: 390, rx: 28, fill: 'url(#trama-halftone)', opacity: '0.8' }, gGeo);
    svgEl('rect', { x: 40, y: 406, width: 640, height: 358, rx: 22, fill: 'none', stroke: pal.acento, 'stroke-width': 2.5, opacity: '0.35' }, gGeo);
  } else if (pal.estilo === 'rayos') {
    for (let i = 0; i < 12; i += 1) {
      const a = (i / 12) * Math.PI * 2;
      svgEl('line', {
        x1: (360 + Math.cos(a) * 90).toFixed(1),
        y1: (585 + Math.sin(a) * 90).toFixed(1),
        x2: (360 + Math.cos(a) * 330).toFixed(1),
        y2: (585 + Math.sin(a) * 330).toFixed(1),
        stroke: pal.acento,
        'stroke-width': 4,
        opacity: '0.26',
      }, gGeo);
    }
  } else if (pal.estilo === 'dobleCol') {
    svgEl('rect', { x: 46, y: 315, width: 296, height: 505, rx: 22, fill: pal.suave, opacity: '0.68' }, gGeo);
    svgEl('rect', { x: 378, y: 315, width: 296, height: 505, rx: 22, fill: pal.suave, opacity: '0.68' }, gGeo);
    svgEl('rect', { x: 46, y: 315, width: 296, height: 505, rx: 22, fill: 'url(#trama-halftone)', opacity: '0.75' }, gGeo);
  } else {
    svgEl('rect', { x: 42, y: 300, width: 636, height: 530, rx: 28, fill: pal.suave, opacity: '0.62' }, gGeo);
    svgEl('rect', { x: 42, y: 300, width: 636, height: 530, rx: 28, fill: 'url(#trama-halftone)', opacity: '0.75' }, gGeo);
    svgEl('rect', { x: 58, y: 316, width: 604, height: 498, rx: 22, fill: 'none', stroke: pal.acento, 'stroke-width': 2.5, 'stroke-dasharray': '10 10', opacity: '0.38' }, gGeo);
  }

  const gPart = svgEl('g', {}, svgM);
  const particulas = [];
  for (let i = 0; i < 14; i += 1) {
    const h1 = hash01(semilla + i * 17 + numeroBeat * 31);
    const h2 = hash01(semilla + i * 29 + numeroBeat * 13);
    const h3 = hash01(semilla + i * 43 + numeroBeat * 7);
    const x0 = 56 + h1 * 608;
    const y0 = 290 + h2 * 535;
    const r = 4.5 + h3 * 7.5;
    const col = i % 3 === 0 ? pal.acento : i % 3 === 1 ? pal.alerta : C_CEL.papel;
    const nodo = i % 2 === 0
      ? svgEl('circle', { cx: x0, cy: y0, r: r.toFixed(1), fill: col, opacity: '0.32' }, gPart)
      : svgEl('rect', { x: x0 - r, y: y0 - r, width: (r * 2).toFixed(1), height: (r * 2).toFixed(1), rx: 3, fill: col, opacity: '0.26' }, gPart);
    particulas.push({ nodo, x0, y0, r, vx: (h3 - 0.5) * 18, vy: -10 - h1 * 18, fase: h2 * Math.PI * 2, esCirc: i % 2 === 0 });
  }

  const gFrente = svgEl('g', { opacity: '0.65' }, svgFr);
  const esquinas = [
    'M 42 326 L 42 296 L 72 296',
    'M 648 296 L 678 296 L 678 326',
    'M 42 796 L 42 826 L 72 826',
    'M 648 826 L 678 826 L 678 796',
  ];
  esquinas.forEach((d) => {
    svgEl('path', { d, fill: 'none', stroke: pal.acento, 'stroke-width': 3.5, 'stroke-linecap': 'round' }, gFrente);
  });
  const puntoVivo = svgEl('circle', { cx: 656, cy: 318, r: 5.5, fill: pal.acento }, gFrente);

  return {
    pal,
    animar(t) {
      gGeo.setAttribute('transform', `translate(0, ${(Math.sin(t * 0.9) * 5).toFixed(1)})`);
      for (const p of particulas) {
        const dx = Math.sin(t * 1.1 + p.fase) * 14 + ((t * p.vx) % 40);
        const dy = ((t * p.vy) % 140) + Math.cos(t * 1.4 + p.fase) * 8;
        let yy = p.y0 + dy;
        if (yy < 285) yy += 540;
        if (p.esCirc) {
          p.nodo.setAttribute('cx', (p.x0 + dx).toFixed(1));
          p.nodo.setAttribute('cy', yy.toFixed(1));
        } else {
          p.nodo.setAttribute('x', (p.x0 + dx - p.r).toFixed(1));
          p.nodo.setAttribute('y', (yy - p.r).toFixed(1));
        }
      }
      const pulso = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 5.2));
      puntoVivo.setAttribute('opacity', pulso.toFixed(3));
    },
  };
}

// === PROPS SVG ARTICULADOS DE ESTUDIO ===

export function dibujarSmartphone(
  padre,
  {
    ancho = 236,
    alto = 418,
    pantallaColor = '#0F1B2E',
    bordeColor = C_CEL.papel,
    estado = 'app', // 'app' | 'bloqueado' | 'correo' | 'vacio'
    saldoTexto = '$4,850',
    etiquetaTop = 'BANCO APP',
    colorAcento = C_CEL.cian,
  } = {}
) {
  const g = svgEl('g', {}, padre);
  const hw = ancho / 2;
  const hh = alto / 2;
  sombraPapel(g, -hw, -hh, ancho, alto, 34, 10, 13);

  svgEl('rect', { x: -hw, y: -hh, width: ancho, height: alto, rx: 34, fill: C_CEL.chasis, stroke: bordeColor, 'stroke-width': 6 }, g);
  svgEl('rect', { x: hw + 1, y: -64, width: 6, height: 54, rx: 3, fill: C_CEL.gris }, g);
  svgEl('rect', { x: -hw - 7, y: -84, width: 6, height: 34, rx: 3, fill: C_CEL.gris }, g);
  svgEl('rect', { x: -hw - 7, y: -38, width: 6, height: 34, rx: 3, fill: C_CEL.gris }, g);

  const pad = 14;
  svgEl('rect', { x: -hw + pad, y: -hh + pad, width: ancho - pad * 2, height: alto - pad * 2, rx: 24, fill: pantallaColor, stroke: C_CEL.tinta, 'stroke-width': 3 }, g);
  svgEl('rect', { x: -34, y: -hh + 24, width: 68, height: 14, rx: 7, fill: '#050810' }, g);

  let textoSaldo = null;
  let barraSaldo = null;
  if (estado === 'app') {
    svgEl('rect', { x: -hw + 26, y: -hh + 54, width: ancho - 52, height: 36, rx: 10, fill: 'rgba(255,255,255,0.08)' }, g);
    textoSvg(g, etiquetaTop, { x: 0, y: -hh + 79, fs: 19, color: C_CEL.grisClaro, fuente: FUENTE_MONO });

    svgEl('rect', { x: -hw + 26, y: -hh + 106, width: ancho - 52, height: 112, rx: 16, fill: '#17253D', stroke: colorAcento, 'stroke-width': 3 }, g);
    textoSvg(g, 'SALDO DISPONIBLE', { x: 0, y: -hh + 132, fs: 14, color: C_CEL.gris, peso: 800 });
    textoSaldo = textoSvg(g, saldoTexto, { x: 0, y: -hh + 186, fs: 42, color: C_CEL.blanco, fuente: FUENTE_MONO });
    svgEl('rect', { x: -hw + 42, y: -hh + 200, width: ancho - 84, height: 10, rx: 5, fill: '#0B1220' }, g);
    barraSaldo = svgEl('rect', { x: -hw + 42, y: -hh + 200, width: ancho - 84, height: 10, rx: 5, fill: colorAcento }, g);

    for (let i = 0; i < 3; i += 1) {
      const ry = -hh + 236 + i * 48;
      svgEl('rect', { x: -hw + 26, y: ry, width: ancho - 52, height: 38, rx: 10, fill: 'rgba(255,255,255,0.06)' }, g);
      svgEl('circle', { cx: -hw + 46, cy: ry + 19, r: 9, fill: i === 0 ? C_CEL.rojo : colorAcento }, g);
      svgEl('rect', { x: -hw + 64, y: ry + 12, width: 78, height: 14, rx: 5, fill: 'rgba(255,255,255,0.22)' }, g);
    }
  } else if (estado === 'bloqueado') {
    textoSvg(g, '14:28', { x: 0, y: -hh + 122, fs: 54, color: C_CEL.blanco, fuente: FUENTE_MONO });
    textoSvg(g, 'BLOQUEADO', { x: 0, y: -hh + 150, fs: 16, color: C_CEL.gris });
  } else if (estado === 'correo') {
    svgEl('rect', { x: -hw + 26, y: -hh + 54, width: ancho - 52, height: 36, rx: 10, fill: C_CEL.ambar }, g);
    textoSvg(g, 'CORREO · BANDEJA', { x: 0, y: -hh + 78, fs: 16, color: C_CEL.tinta });
    for (let i = 0; i < 3; i += 1) {
      const ry = -hh + 108 + i * 86;
      const esOtp = i === 0;
      svgEl('rect', {
        x: -hw + 26,
        y: ry,
        width: ancho - 52,
        height: 74,
        rx: 12,
        fill: esOtp ? '#36151B' : 'rgba(255,255,255,0.06)',
        stroke: esOtp ? C_CEL.rojo : 'rgba(255,255,255,0.12)',
        'stroke-width': esOtp ? 3 : 1.5,
      }, g);
      textoSvg(g, esOtp ? 'CÓDIGO BANCO' : 'Mensaje recibido', { x: -hw + 40, y: ry + 28, fs: 16, color: esOtp ? C_CEL.ambar : C_CEL.grisClaro, ancla: 'start' });
      textoSvg(g, esOtp ? 'OTP: 482 910' : '••••••••••', { x: -hw + 40, y: ry + 56, fs: esOtp ? 23 : 15, color: C_CEL.blanco, ancla: 'start', fuente: FUENTE_MONO });
    }
  }

  svgEl('rect', { x: -38, y: hh - 26, width: 76, height: 6, rx: 3, fill: 'rgba(255,255,255,0.45)' }, g);
  svgEl('polygon', { points: `${-hw + 24},${-hh + 20} ${-hw + 84},${-hh + 20} ${-hw + 24},${-hh + 140}`, fill: 'rgba(255,255,255,0.06)' }, g);

  return { g, textoSaldo, barraSaldo };
}

export function dibujarCandadoEscudo(padre, { color = C_CEL.rojo, s = 1, abierto = false } = {}) {
  const g = svgEl('g', { transform: `scale(${s})` }, padre);
  const arcoY = abierto ? -64 : -50;
  const arcoRot = abierto ? 'rotate(-24 -28 -20)' : '';
  const arco = svgEl(
    'path',
    {
      d: `M -28 -18 L -28 ${arcoY} A 28 28 0 0 1 28 ${arcoY} L 28 ${abierto ? -36 : -18}`,
      fill: 'none',
      stroke: C_CEL.grisClaro,
      'stroke-width': 13,
      'stroke-linecap': 'round',
      transform: arcoRot,
    },
    g
  );
  sombraPapel(g, -48, -20, 96, 84, 18, 6, 8);
  svgEl('rect', { x: -48, y: -20, width: 96, height: 84, rx: 18, fill: color, stroke: C_CEL.tinta, 'stroke-width': 6 }, g);
  svgEl('circle', { cx: 0, cy: 14, r: 12, fill: C_CEL.tinta }, g);
  svgEl('path', { d: 'M -5 20 L 5 20 L 8 44 L -8 44 Z', fill: C_CEL.tinta }, g);
  return { g, arco };
}

export function dibujarBancoEdificio(padre, { colorFachada = C_CEL.papel, colorTecho = C_CEL.chasis, acento = C_CEL.cian, s = 1 } = {}) {
  const g = svgEl('g', { transform: `scale(${s})` }, padre);
  sombraPapel(g, -152, -74, 304, 198, 12, 8, 10);
  svgEl('polygon', { points: '-168,-54 0,-142 168,-54', fill: colorTecho, stroke: C_CEL.papel, 'stroke-width': 5.5, 'stroke-linejoin': 'round' }, g);
  svgEl('circle', { cx: 0, cy: -86, r: 20, fill: acento, stroke: C_CEL.tinta, 'stroke-width': 4 }, g);
  textoSvg(g, '$', { x: 0, y: -76, fs: 28, color: C_CEL.tinta });
  svgEl('rect', { x: -162, y: -56, width: 324, height: 24, rx: 6, fill: colorFachada, stroke: C_CEL.tinta, 'stroke-width': 5 }, g);
  svgEl('rect', { x: -146, y: -32, width: 292, height: 132, fill: '#1A2438', stroke: C_CEL.tinta, 'stroke-width': 5 }, g);
  for (const cx of [-110, -40, 40, 110]) {
    svgEl('rect', { x: cx - 16, y: -30, width: 32, height: 128, rx: 4, fill: colorFachada, stroke: C_CEL.tinta, 'stroke-width': 4.5 }, g);
  }
  svgEl('rect', { x: -162, y: 98, width: 324, height: 20, rx: 5, fill: colorFachada, stroke: C_CEL.tinta, 'stroke-width': 5 }, g);
  svgEl('rect', { x: -176, y: 116, width: 352, height: 20, rx: 5, fill: C_CEL.papelOscuro, stroke: C_CEL.tinta, 'stroke-width': 5 }, g);
  return { g };
}

export function dibujarSelloPapel(padre, { texto = 'RECHAZADO', color = C_CEL.rojo, ancho = 320, alto = 94, fs = 38 } = {}) {
  const g = svgEl('g', {}, padre);
  const hw = ancho / 2;
  const hh = alto / 2;
  svgEl('rect', { x: -hw, y: -hh, width: ancho, height: alto, rx: 16, fill: 'rgba(10,14,24,0.90)', stroke: color, 'stroke-width': 8 }, g);
  svgEl('rect', { x: -hw + 10, y: -hh + 10, width: ancho - 20, height: alto - 20, rx: 10, fill: 'none', stroke: color, 'stroke-width': 3, 'stroke-dasharray': '10 6' }, g);
  textoSvg(g, texto, { x: 0, y: Math.round(fs * 0.36), fs, color, fuente: FUENTE });
  return { g };
}

export function dibujarSobreCorreo(padre, { color = C_CEL.papel, acento = C_CEL.ambar, etiqueta = 'OTP', s = 1 } = {}) {
  const g = svgEl('g', { transform: `scale(${s})` }, padre);
  sombraPapel(g, -110, -72, 220, 144, 16, 6, 8);
  svgEl('rect', { x: -110, y: -72, width: 220, height: 144, rx: 16, fill: color, stroke: C_CEL.tinta, 'stroke-width': 5.5 }, g);
  svgEl('polyline', { points: '-104,-66 0,18 104,-66', fill: 'none', stroke: C_CEL.tinta, 'stroke-width': 5.5, 'stroke-linejoin': 'round' }, g);
  svgEl('circle', { cx: 88, cy: -56, r: 28, fill: acento, stroke: C_CEL.tinta, 'stroke-width': 4.5 }, g);
  textoSvg(g, etiqueta, { x: 88, y: -48, fs: 18, color: C_CEL.tinta });
  return { g };
}

export function dibujarTarjetaSim(padre, { color = C_CEL.oro, s = 1, bloqueada = false } = {}) {
  const g = svgEl('g', { transform: `scale(${s})` }, padre);
  svgEl('path', { d: 'M -64 -88 L 42 -88 L 80 -50 L 80 104 L -64 104 Z', fill: 'rgba(2,6,16,0.52)' }, g);
  svgEl('path', { d: 'M -72 -96 L 34 -96 L 72 -58 L 72 96 L -72 96 Z', fill: C_CEL.papel, stroke: C_CEL.tinta, 'stroke-width': 6, 'stroke-linejoin': 'round' }, g);
  svgEl('rect', { x: -46, y: -38, width: 92, height: 96, rx: 14, fill: color, stroke: C_CEL.tinta, 'stroke-width': 4.5 }, g);
  svgEl('line', { x1: -46, y1: 10, x2: 46, y2: 10, stroke: C_CEL.tinta, 'stroke-width': 3.5 }, g);
  svgEl('line', { x1: -14, y1: -38, x2: -14, y2: 58, stroke: C_CEL.tinta, 'stroke-width': 3.5 }, g);
  svgEl('line', { x1: 14, y1: -38, x2: 14, y2: 58, stroke: C_CEL.tinta, 'stroke-width': 3.5 }, g);
  textoSvg(g, bloqueada ? 'SIM PIN' : 'SIM', { x: -6, y: -56, fs: 22, color: C_CEL.tinta, fuente: FUENTE_MONO });
  return { g };
}

export function dibujarTarjetaAlerta(padre, { titulo = 'CÓDIGO SMS', valor = '482 910', color = C_CEL.rojo, ancho = 360 } = {}) {
  const g = svgEl('g', {}, padre);
  const hw = ancho / 2;
  sombraPapel(g, -hw, -50, ancho, 100, 20, 6, 8);
  svgEl('rect', { x: -hw, y: -50, width: ancho, height: 100, rx: 20, fill: C_CEL.tinta, stroke: color, 'stroke-width': 5 }, g);
  svgEl('circle', { cx: -hw + 44, cy: 0, r: 22, fill: color }, g);
  textoSvg(g, '!', { x: -hw + 44, y: 11, fs: 30, color: C_CEL.blanco });
  textoSvg(g, titulo, { x: -hw + 82, y: -10, fs: 18, color: C_CEL.grisClaro, ancla: 'start' });
  textoSvg(g, valor, { x: -hw + 82, y: 28, fs: 30, color: C_CEL.blanco, ancla: 'start', fuente: FUENTE_MONO });
  return { g };
}

export function dibujarLlaveEditorial(padre, { color = C_CEL.oro, s = 1 } = {}) {
  const g = svgEl('g', { transform: `scale(${s})` }, padre);
  // Cabeza de llave + cuerpo + dientes
  svgEl('circle', { cx: -68, cy: 0, r: 42, fill: color, stroke: C_CEL.tinta, 'stroke-width': 6 }, g);
  svgEl('circle', { cx: -68, cy: 0, r: 16, fill: C_CEL.nocheFondo, stroke: C_CEL.tinta, 'stroke-width': 5 }, g);
  svgEl('rect', { x: -30, y: -12, width: 126, height: 24, rx: 8, fill: color, stroke: C_CEL.tinta, 'stroke-width': 6 }, g);
  svgEl('rect', { x: 42, y: 10, width: 18, height: 26, rx: 4, fill: color, stroke: C_CEL.tinta, 'stroke-width': 5 }, g);
  svgEl('rect', { x: 70, y: 10, width: 18, height: 34, rx: 4, fill: color, stroke: C_CEL.tinta, 'stroke-width': 5 }, g);
  return { g };
}

export function dibujarInterruptor(padre, { colorOn = C_CEL.verde, ancho = 136, alto = 68 } = {}) {
  const g = svgEl('g', {}, padre);
  const hw = ancho / 2;
  const hh = alto / 2;
  const pista = svgEl('rect', { x: -hw, y: -hh, width: ancho, height: alto, rx: hh, fill: '#334155', stroke: C_CEL.papel, 'stroke-width': 4.5 }, g);
  const bola = svgEl('circle', { cx: -hw + hh, cy: 0, r: hh - 9, fill: C_CEL.papel, stroke: C_CEL.tinta, 'stroke-width': 4 }, g);
  return {
    g,
    actualizar(p) {
      const k = lim(p);
      const cx = mezcla(-hw + hh, hw - hh, k);
      bola.setAttribute('cx', cx.toFixed(1));
      pista.setAttribute('fill', k > 0.5 ? colorOn : '#334155');
    },
  };
}

export function dibujarCronometro(padre, { color = C_CEL.rojo, texto = '10:00', s = 1 } = {}) {
  const g = svgEl('g', { transform: `scale(${s})` }, padre);
  svgEl('rect', { x: -24, y: -158, width: 48, height: 24, rx: 8, fill: C_CEL.papel, stroke: C_CEL.tinta, 'stroke-width': 5 }, g);
  svgEl('rect', { x: 78, y: -124, width: 28, height: 18, rx: 6, fill: color, stroke: C_CEL.tinta, 'stroke-width': 4, transform: 'rotate(38 92 -115)' }, g);
  svgEl('circle', { cx: 8, cy: 10, r: 124, fill: 'rgba(2,6,16,0.52)' }, g);
  svgEl('circle', { cx: 0, cy: 0, r: 124, fill: C_CEL.papel, stroke: C_CEL.tinta, 'stroke-width': 7 }, g);
  svgEl('circle', { cx: 0, cy: 0, r: 104, fill: '#0F1B2E', stroke: color, 'stroke-width': 5 }, g);
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    svgEl('line', {
      x1: (Math.cos(a) * 86).toFixed(1),
      y1: (Math.sin(a) * 86).toFixed(1),
      x2: (Math.cos(a) * 98).toFixed(1),
      y2: (Math.sin(a) * 98).toFixed(1),
      stroke: C_CEL.grisClaro,
      'stroke-width': i % 3 === 0 ? 4 : 2,
    }, g);
  }
  const aguja = svgEl('line', { x1: 0, y1: 0, x2: 0, y2: -72, stroke: color, 'stroke-width': 6, 'stroke-linecap': 'round' }, g);
  svgEl('circle', { cx: 0, cy: 0, r: 9, fill: color, stroke: C_CEL.blanco, 'stroke-width': 3 }, g);
  const txt = textoSvg(g, texto, { x: 0, y: 52, fs: 34, color: C_CEL.blanco, fuente: FUENTE_MONO });
  return { g, aguja, txt };
}

export function dibujarCajaFuerte(padre, { color = C_CEL.esmeraldaSuave, borde = C_CEL.verde, s = 1 } = {}) {
  const g = svgEl('g', { transform: `scale(${s})` }, padre);
  sombraPapel(g, -110, -110, 220, 220, 24, 9, 11);
  svgEl('rect', { x: -110, y: -110, width: 220, height: 220, rx: 24, fill: color, stroke: borde, 'stroke-width': 6 }, g);
  svgEl('rect', { x: -86, y: -86, width: 172, height: 172, rx: 14, fill: '#081814', stroke: C_CEL.papel, 'stroke-width': 3.5 }, g);
  // Bisagras
  svgEl('rect', { x: -120, y: -62, width: 16, height: 34, rx: 4, fill: C_CEL.grisClaro, stroke: C_CEL.tinta, 'stroke-width': 3 }, g);
  svgEl('rect', { x: -120, y: 28, width: 16, height: 34, rx: 4, fill: C_CEL.grisClaro, stroke: C_CEL.tinta, 'stroke-width': 3 }, g);
  // Volante giratorio
  const volante = svgEl('g', {}, g);
  svgEl('circle', { cx: 0, cy: 0, r: 46, fill: 'none', stroke: C_CEL.oro, 'stroke-width': 10 }, volante);
  for (let i = 0; i < 4; i += 1) {
    const a = (i / 4) * Math.PI * 2;
    svgEl('line', {
      x1: (Math.cos(a) * 14).toFixed(1),
      y1: (Math.sin(a) * 14).toFixed(1),
      x2: (Math.cos(a) * 44).toFixed(1),
      y2: (Math.sin(a) * 44).toFixed(1),
      stroke: C_CEL.oro,
      'stroke-width': 8,
      'stroke-linecap': 'round',
    }, volante);
  }
  svgEl('circle', { cx: 0, cy: 0, r: 15, fill: C_CEL.oro, stroke: C_CEL.tinta, 'stroke-width': 4 }, volante);
  return { g, volante };
}

export function dibujarHuellaBiometrica(padre, { color = C_CEL.verde, s = 1 } = {}) {
  const g = svgEl('g', { transform: `scale(${s})` }, padre);
  svgEl('circle', { cx: 0, cy: 0, r: 96, fill: '#0A221B', stroke: color, 'stroke-width': 5 }, g);
  for (const r of [24, 42, 60, 76]) {
    svgEl('path', {
      d: `M ${-r * 0.85} ${r * 0.45} A ${r} ${r} 0 1 1 ${r * 0.85} ${r * 0.45}`,
      fill: 'none',
      stroke: color,
      'stroke-width': 5.5,
      'stroke-linecap': 'round',
      opacity: '0.88',
    }, g);
  }
  const haz = svgEl('rect', { x: -84, y: -4, width: 168, height: 8, rx: 4, fill: C_CEL.verdeClaro, opacity: '0.85' }, g);
  return { g, haz };
}

export function dibujarBalanzaDebate(padre, { s = 1 } = {}) {
  const g = svgEl('g', { transform: `scale(${s})` }, padre);
  // Pedestal editorial
  svgEl('rect', { x: -76, y: 124, width: 152, height: 24, rx: 8, fill: C_CEL.papel, stroke: C_CEL.tinta, 'stroke-width': 5 }, g);
  svgEl('rect', { x: -12, y: -96, width: 24, height: 224, rx: 8, fill: C_CEL.papelOscuro, stroke: C_CEL.tinta, 'stroke-width': 5 }, g);
  svgEl('circle', { cx: 0, cy: -96, r: 20, fill: C_CEL.oro, stroke: C_CEL.tinta, 'stroke-width': 5 }, g);

  const brazo = svgEl('g', { transform: 'translate(0, -96)' }, g);
  svgEl('rect', { x: -195, y: -8, width: 390, height: 16, rx: 8, fill: C_CEL.oro, stroke: C_CEL.tinta, 'stroke-width': 5 }, brazo);

  // Plato izquierdo (BANCO)
  const platoIzq = svgEl('g', { transform: 'translate(-172, 0)' }, brazo);
  svgEl('line', { x1: 0, y1: 8, x2: -46, y2: 112, stroke: C_CEL.grisClaro, 'stroke-width': 4 }, platoIzq);
  svgEl('line', { x1: 0, y1: 8, x2: 46, y2: 112, stroke: C_CEL.grisClaro, 'stroke-width': 4 }, platoIzq);
  svgEl('path', { d: 'M -64 112 L 64 112 Q 0 152 -64 112 Z', fill: C_CEL.cian, stroke: C_CEL.tinta, 'stroke-width': 5 }, platoIzq);
  textoSvg(platoIzq, 'BANCO', { x: 0, y: 98, fs: 24, color: C_CEL.cianClaro });

  // Plato derecho (USUARIO)
  const platoDer = svgEl('g', { transform: 'translate(172, 0)' }, brazo);
  svgEl('line', { x1: 0, y1: 8, x2: -46, y2: 112, stroke: C_CEL.grisClaro, 'stroke-width': 4 }, platoDer);
  svgEl('line', { x1: 0, y1: 8, x2: 46, y2: 112, stroke: C_CEL.grisClaro, 'stroke-width': 4 }, platoDer);
  svgEl('path', { d: 'M -64 112 L 64 112 Q 0 152 -64 112 Z', fill: C_CEL.carmesi, stroke: C_CEL.tinta, 'stroke-width': 5 }, platoDer);
  textoSvg(platoDer, 'USUARIO', { x: 0, y: 98, fs: 24, color: C_CEL.rojoClaro });

  return {
    g,
    inclinar(grados) {
      brazo.setAttribute('transform', `translate(0, -96) rotate(${grados.toFixed(2)})`);
      platoIzq.setAttribute('transform', `translate(-172, 0) rotate(${(-grados).toFixed(2)})`);
      platoDer.setAttribute('transform', `translate(172, 0) rotate(${(-grados).toFixed(2)})`);
    },
  };
}

export function dibujarMapaAmerica(padre, { s = 1 } = {}) {
  const g = svgEl('g', { transform: `scale(${s})` }, padre);
  // Silueta editorial limpia de América (EE.UU., México, Centroamérica y Sudamérica)
  svgEl('path', {
    d: 'M -150 -190 L 35 -195 L 70 -125 L 15 -80 L -65 -82 L -120 -120 Z',
    fill: '#1E3A5F', stroke: C_CEL.cian, 'stroke-width': 4.5, 'stroke-linejoin': 'round',
  }, g);
  svgEl('path', {
    d: 'M -112 -82 L -20 -82 L 15 -26 L -12 8 L -55 -25 L -95 -48 Z',
    fill: '#164E63', stroke: C_CEL.verdeClaro, 'stroke-width': 4.5, 'stroke-linejoin': 'round',
  }, g);
  svgEl('path', {
    d: 'M 8 18 L 105 42 L 138 118 L 82 215 L 36 226 L 22 140 L -16 62 Z',
    fill: '#1E3A5F', stroke: C_CEL.oro, 'stroke-width': 4.5, 'stroke-linejoin': 'round',
  }, g);
  return { g };
}
