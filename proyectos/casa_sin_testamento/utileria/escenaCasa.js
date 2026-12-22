// Utilería Papel 2D Cinético para `casa_sin_testamento`.
// Paletas pastel por acto (brillo > 0.50, contraste editorial limpio), transiciones sin X5,
// fondo vivo en 4 capas y primitivas SVG deterministas con prefijos armar*/montar*/poblar* (sin alias crear*).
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

export const C_CASA = {
  // Base oscura estilo Stupy Doo y tintas
  negro: '#0B0E14',
  tinta: '#141821',
  bordeLuz: '#E2E8F0',
  blanco: '#FFFFFF',
  papel: '#FFFDF7',
  gris: '#94A3B8',
  grisClaro: '#CBD5E1',
  // Acto 1 (beats 1–3) — obsidiana hogar
  crema: '#0B0E14',
  cremaSuave: '#191E2B',
  terracota: '#F26444',
  terracotaClaro: '#F7A894',
  madera: '#C67B42',
  maderaClara: '#F0C89B',
  // Acto 2 (beats 4–7) — azul noche judicial
  azulFondo: '#09101C',
  azulSuave: '#152540',
  azul: '#3B9EFF',
  azulClaro: '#93C5FD',
  rojo: '#FF453A',
  rojoClaro: '#FCA5A5',
  // Acto 3 (beats 8–12) — carbón tensión familiar
  pergamino: '#130B0E',
  pergaminoSuave: '#2A161D',
  ambar: '#FFB020',
  ambarClaro: '#FDE68A',
  carmesi: '#FF4D4F',
  // Acto 4 (beats 13–17) — esmeralda nocturna resolución
  mentaFondo: '#081410',
  mentaSuave: '#122B22',
  verde: '#22C55E',
  verdeClaro: '#86EFAC',
  oro: '#F5B82E',
  oroClaro: '#FEF08A',
  // Acto 5 (beats 18–21) — índigo oscuro / esmeralda final
  arenaFondo: '#0B121A',
  arenaSuave: '#172638',
  azulMapa: '#38BDF8',
};

export function hexNum(hex) {
  return Number.parseInt(String(hex).replace('#', ''), 16);
}

export const PALETA_POR_BEAT = {
  1: { fondo: C_CASA.crema, acento: C_CASA.terracota, alerta: C_CASA.rojo, suave: C_CASA.cremaSuave, estilo: 'radial' },
  2: { fondo: C_CASA.crema, acento: C_CASA.ambar, alerta: C_CASA.rojo, suave: '#1B1E2E', estilo: 'bandaDiag' },
  3: { fondo: C_CASA.crema, acento: C_CASA.verde, alerta: C_CASA.rojo, suave: '#1B222C', estilo: 'mitadVert' },
  4: { fondo: C_CASA.azulFondo, acento: C_CASA.azul, alerta: C_CASA.terracota, suave: C_CASA.azulSuave, estilo: 'tablero' },
  5: { fondo: C_CASA.azulFondo, acento: C_CASA.verde, alerta: C_CASA.rojo, suave: '#152742', estilo: 'bandaHoriz' },
  6: { fondo: C_CASA.azulFondo, acento: C_CASA.azul, alerta: C_CASA.ambar, suave: C_CASA.azulSuave, estilo: 'rayos' },
  7: { fondo: C_CASA.azulFondo, acento: C_CASA.rojo, alerta: C_CASA.azul, suave: '#1A243C', estilo: 'marco' },
  8: { fondo: C_CASA.pergamino, acento: C_CASA.carmesi, alerta: C_CASA.ambar, suave: C_CASA.pergaminoSuave, estilo: 'mitadDiag' },
  9: { fondo: C_CASA.pergamino, acento: C_CASA.ambar, alerta: C_CASA.carmesi, suave: '#28181C', estilo: 'dobleCol' },
  10: { fondo: C_CASA.pergamino, acento: C_CASA.carmesi, alerta: C_CASA.ambar, suave: '#2F151D', estilo: 'radar' },
  11: { fondo: C_CASA.pergamino, acento: C_CASA.azul, alerta: C_CASA.carmesi, suave: C_CASA.pergaminoSuave, estilo: 'visor' },
  12: { fondo: C_CASA.pergamino, acento: C_CASA.carmesi, alerta: C_CASA.ambar, suave: '#2B151A', estilo: 'marco' },
  13: { fondo: C_CASA.mentaFondo, acento: C_CASA.verde, alerta: C_CASA.oro, suave: C_CASA.mentaSuave, estilo: 'rayos' },
  14: { fondo: C_CASA.mentaFondo, acento: C_CASA.verde, alerta: C_CASA.azul, suave: '#132D24', estilo: 'radial' },
  15: { fondo: C_CASA.mentaFondo, acento: C_CASA.oro, alerta: C_CASA.verde, suave: '#162F24', estilo: 'bandaDiag' },
  16: { fondo: C_CASA.mentaFondo, acento: C_CASA.verde, alerta: C_CASA.oro, suave: C_CASA.mentaSuave, estilo: 'visor' },
  17: { fondo: C_CASA.mentaFondo, acento: C_CASA.azul, alerta: C_CASA.verde, suave: '#11292A', estilo: 'tablero' },
  18: { fondo: C_CASA.arenaFondo, acento: C_CASA.azulMapa, alerta: C_CASA.oro, suave: C_CASA.arenaSuave, estilo: 'radar' },
  19: { fondo: C_CASA.arenaFondo, acento: C_CASA.verde, alerta: C_CASA.azulMapa, suave: '#152836', estilo: 'mitadVert' },
  20: { fondo: C_CASA.arenaFondo, acento: C_CASA.azulMapa, alerta: C_CASA.terracota, suave: C_CASA.arenaSuave, estilo: 'bandaHoriz' },
  21: { fondo: C_CASA.mentaFondo, acento: C_CASA.verde, alerta: C_CASA.oro, suave: C_CASA.mentaSuave, estilo: 'radial' },
};

// 20 viajes de cámara narrativamente justificados entre los 21 beats (cero cortinillas opacas):
// 1->2 zoomIn (entrar a la casa/escritura), 2->3 der (Estado vs pleito), 3->4 zoomIn (entrar por la grieta),
// 4->5 abajo (bajar al techo/riel), 5->6 abajo (caer al juzgado), 6->7 der (cuentas que siguen),
// 7->8 zoomOut (abrir plano al giro familiar), 8->9 zoomIn (entrar al 1 solo hijo), 9->10 der (3 crisis + debate),
// 10->11 abajo (caída a herederos ajenos), 11->12 izq (volver a los padres), 12->13 zoomOut (abrir a los 3 pasos),
// 13->14 zoomIn (Paso 1 testamento), 14->15 der (Paso 2 usufructo), 15->16 zoomIn (llave -> escudo),
// 16->17 der (Paso 3 registro), 17->18 zoomOut (abrir al continente), 18->19 zoomIn (zoom a MX/EEUU),
// 19->20 abajo (viajar al sur LatAm), 20->21 zoomOut (cierre amplio hogar familiar unido).
export const VIAJES_MOTIVADOS = [
  'zoomIn', 'der', 'zoomIn', 'abajo',
  'abajo', 'der', 'zoomOut', 'zoomIn',
  'der', 'abajo', 'izq', 'zoomOut',
  'zoomIn', 'der', 'zoomIn', 'der',
  'zoomOut', 'zoomIn', 'abajo', 'zoomOut',
];

const PLANO_SEC = crearPlanoSecuencia2D({
  totalBeats: 21,
  ordenViaje: VIAJES_MOTIVADOS,
  durViajeMitad: 0.38,
});
const REGISTRO_BEATS = new Map();

export function transicionBeatNumero() {
  // Cero cortinillas opacas: las transiciones son plano secuencia real con cámara continua.
  return { entra: null, sale: null };
}

function ocultarDecorClaro(papel) {
  if (papel._casaDecorLimpio) return;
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
  papel._casaDecorLimpio = true;
}

function crearCapaDomCasa(padre, zIndex) {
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

function asegurarMundoCasa(papel) {
  if (papel._mundoCasaOscuro) return papel._mundoCasaOscuro;

  // Capa 5: Nebulosas oscuras de paralaje + retícula arquitectónica continua en espacio de mundo
  const capaAtm = crearCapaDomCasa(papel.raiz, 5);
  const nebulosas = [
    { w: 680, h: 680, bx: 140, by: 320, rx: 95, ry: 70, vx: 0.32, vy: 0.24, fase: 0.0 },
    { w: 720, h: 720, bx: 580, by: 620, rx: 105, ry: 75, vx: -0.28, vy: 0.30, fase: 1.8 },
    { w: 620, h: 620, bx: 240, by: 920, rx: 85, ry: 65, vx: 0.26, vy: -0.25, fase: 3.4 },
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

  // Retícula arquitectónica fina que se desplaza con la cámara (sensación física de plano secuencia)
  const gridEl = document.createElement('div');
  Object.assign(gridEl.style, {
    position: 'absolute',
    left: '-96px',
    top: '-96px',
    width: '912px',
    height: '1472px',
    backgroundImage:
      'linear-gradient(to right, rgba(255,255,255,0.038) 1px, transparent 1px), ' +
      'linear-gradient(to bottom, rgba(255,255,255,0.038) 1px, transparent 1px)',
    backgroundSize: '72px 72px',
    pointerEvents: 'none',
  });
  capaAtm.appendChild(gridEl);

  // Capa 9: Escena vecina simultánea durante el travelling de 0.76 s
  const capaVecina = crearCapaDomCasa(papel.raiz, 9);

  // Capa 14: Ancla de permanencia — línea de recorrido de la casa familiar (y: 842, libre de bomba y subtítulos)
  const capaAncla = crearCapaDomCasa(papel.raiz, 14);
  const svgAncla = svgEl(
    'svg',
    { viewBox: '0 0 720 1280', width: '720', height: '1280', style: 'position:absolute;inset:0;overflow:visible;' },
    capaAncla
  );
  const gRiel = svgEl('g', { transform: 'translate(0, 842)' }, svgAncla);
  svgEl('line', { x1: 110, y1: 0, x2: 610, y2: 0, stroke: 'rgba(255,255,255,0.16)', 'stroke-width': 4, 'stroke-linecap': 'round' }, gRiel);
  const lineaProg = svgEl('line', { x1: 110, y1: 0, x2: 110, y2: 0, stroke: C_CASA.terracota, 'stroke-width': 5, 'stroke-linecap': 'round' }, gRiel);
  // 5 hitos de acto
  const hitos = [];
  for (let k = 0; k < 5; k += 1) {
    const hx = 110 + (k / 4) * 500;
    const h = svgEl('circle', { cx: hx, cy: 0, r: 5.5, fill: '#1E2533', stroke: 'rgba(255,255,255,0.35)', 'stroke-width': 2 }, gRiel);
    hitos.push(h);
  }
  // Mini-casa testigo permanente que viaja a lo largo de todo el video
  const gMiniTestigo = svgEl('g', { transform: 'translate(110, -2)' }, gRiel);
  svgEl('circle', { cx: 0, cy: 0, r: 16, fill: '#0B0E14', stroke: C_CASA.terracota, 'stroke-width': 3 }, gMiniTestigo);
  svgEl('polygon', { points: '-9,1 0,-8 9,1', fill: C_CASA.terracota }, gMiniTestigo);
  svgEl('rect', { x: -6, y: 1, width: 12, height: 8, rx: 1.5, fill: C_CASA.papel }, gMiniTestigo);

  papel._mundoCasaOscuro = {
    capaAtm,
    nebulosas,
    gridEl,
    capaVecina,
    escenasVecinas: new Map(),
    lineaProg,
    hitos,
    gMiniTestigo,
    ultimaClaveNeb: '',
  };
  return papel._mundoCasaOscuro;
}

function asegurarEscenaVecinaCasa(papel, m, ctx) {
  const mp = asegurarMundoCasa(papel);
  if (mp.escenasVecinas.has(m)) return mp.escenasVecinas.get(m);
  const reg = REGISTRO_BEATS.get(m);
  if (!reg) return null;
  const cont = crearCapaDomCasa(mp.capaVecina, 1);
  const capas = {
    fondo: crearCapaDomCasa(cont, 1),
    medio: crearCapaDomCasa(cont, 2),
    heroe: crearCapaDomCasa(cont, 3),
    frente: crearCapaDomCasa(cont, 4),
  };
  const api = reg.construir({ capas, ctx }) || {};
  if (api && api.fx) {
    // Evita que la escena vecina dispare flashes/viñetas sobre la pantalla principal durante el travelling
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

function actualizarMundoCasa(papel, { n, tLocal, duracion, viaje }) {
  const mp = asegurarMundoCasa(papel);
  const pal = PALETA_POR_BEAT[n] || PALETA_POR_BEAT[1];

  // Interpolación suave del color de fondo oscuro entre actos durante el viaje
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

  // Nebulosas atmosféricas sutiles con paralaje real
  const claveNeb = `${pal.acento}|${pal.alerta}|${pal.suave}`;
  if (mp.ultimaClaveNeb !== claveNeb) {
    mp.ultimaClaveNeb = claveNeb;
    const cols = [pal.suave, pal.acento, pal.alerta];
    mp.nebulosas.forEach((m, idx) => {
      const col = cols[idx % cols.length];
      m.el.style.background = `radial-gradient(circle at 50% 50%, ${col} 0%, transparent 68%)`;
      m.el.style.opacity = idx === 0 ? '0.45' : '0.12';
    });
  }

  const camX = viaje ? viaje.camMundoX : (PLANO_SEC.posMundo[n]?.[0] || 0);
  const camY = viaje ? viaje.camMundoY : (PLANO_SEC.posMundo[n]?.[1] || 0);
  const zoomF = viaje ? viaje.zoomFondo || 1 : 1;
  const tGlobalAprox = (n - 1) * 7.4 + tLocal;

  // Retícula desplazándose en paralaje real con el travelling de cámara
  const gx = -(((camX * 0.35) % 72 + 72) % 72);
  const gy = -(((camY * 0.35) % 72 + 72) % 72);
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

  // Mini-casa testigo permanente recorriendo suavemente la línea de 21 beats
  const pVideo = lim((n - 1 + lim(tLocal / Math.max(0.1, duracion))) / 21);
  const xCasa = 110 + pVideo * 500;
  mp.lineaProg.setAttribute('x2', xCasa.toFixed(1));
  mp.lineaProg.setAttribute('stroke', pal.acento);
  mp.gMiniTestigo.setAttribute('transform', `translate(${xCasa.toFixed(1)}, -2)`);
  const actoIdx = n <= 3 ? 0 : n <= 7 ? 1 : n <= 12 ? 2 : n <= 17 ? 3 : 4;
  mp.hitos.forEach((h, idx) => {
    h.setAttribute('fill', idx <= actoIdx ? pal.acento : '#1E2533');
  });
}

/**
 * Envuelve componerBeatPapel2D con Plano Secuencia cinematográfico real (crearPlanoSecuencia2D):
 * - Cero cortinillas opacas (X1/X2/X6 eliminadas).
 * - Travelling continuo con ambas escenas visibles durante 0.76 s y empate exacto en u = 0.5.
 * - Mundo oscuro persistente con paralaje real y mini-casa testigo permanente.
 */
export function montarBeatPlanoSecuencia(cfg) {
  const n = cfg.numero;
  const idStr = `beat_${String(n).padStart(2, '0')}`;
  const A = cfg.anclas?.[idStr] || { duracion: 6 };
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

      const mp = asegurarMundoCasa(papel);
      mp.escenasVecinas.forEach((ev) => {
        ev.raiz.style.display = 'none';
      });

      const dur = A.duracion || beatBase.duracion || 6;
      const vPlan = PLANO_SEC.evaluarViaje({ n, tLocal, duracion: dur });
      const viaje = vPlan.modo !== 'quieto' ? vPlan : null;

      // Localizar el contenedor raíz de la escena activa (zIndex: 10)
      const contEscenas = [...papel.raiz.children].find((el) => el.style.zIndex === '10');
      const escRaiz = contEscenas
        ? [...contEscenas.children].find((el) => el.style.display !== 'none')
        : null;

      if (viaje && viaje.vecino) {
        const escVec = asegurarEscenaVecinaCasa(papel, viaje.vecino, ctx);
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
      actualizarMundoCasa(papel, { n, tLocal, duracion: dur, viaje });
    },
  };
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
  el.style.opacity = String(lim(op));
}

export function sombraPapel(g, x, y, w, h, rx = 16, dx = 7, dy = 9) {
  return svgEl(
    'rect',
    { x: x + dx, y: y + dy, width: w, height: h, rx, fill: C_CASA.tinta, opacity: 0.88 },
    g
  );
}

export function textoSvg(
  g,
  texto,
  { x = 0, y = 0, fs = 28, peso = 900, color = C_CASA.tinta, ancla = 'middle', mono = false } = {}
) {
  const el = svgEl(
    'text',
    {
      x,
      y,
      'text-anchor': ancla,
      'font-family': mono ? FUENTE_MONO : FUENTE,
      'font-weight': peso,
      'font-size': fs,
      fill: color,
    },
    g
  );
  el.textContent = texto;
  return el;
}

/**
 * Puebla las capas `fondo`, `medio` y `frente` de forma determinista y única por beat.
 * Mantiene movimiento vivo continuo en `medio` y `frente` dentro del área segura (y: 340..850).
 */
export function poblarFondoCasa(capas, numBeat = 1, { semilla = 211 } = {}) {
  const pal = PALETA_POR_BEAT[numBeat] || PALETA_POR_BEAT[1];

  // 1) capas.fondo: geometría editorial transparente por beat (el fondo oscuro continuo vive en el mundo persistente)
  const gFondo = grupoPapel(capas.fondo, 360, 595);
  if (pal.estilo === 'radial') {
    svgEl('circle', { cx: 0, cy: -8, r: 295, fill: pal.suave, opacity: 0.88 }, gFondo);
    svgEl('circle', { cx: 0, cy: -8, r: 220, fill: 'none', stroke: pal.acento, 'stroke-width': 3.5, 'stroke-dasharray': '14 10', opacity: 0.35 }, gFondo);
  } else if (pal.estilo === 'bandaDiag' || pal.estilo === 'mitadDiag') {
    svgEl('polygon', { points: '-420,-190 420,-400 420,170 -420,380', fill: pal.suave, opacity: 0.82 }, gFondo);
    if (pal.estilo === 'mitadDiag') {
      svgEl('line', { x1: -400, y1: 115, x2: 400, y2: -135, stroke: pal.acento, 'stroke-width': 5, opacity: 0.35 }, gFondo);
    }
  } else if (pal.estilo === 'tablero') {
    for (let gx = -300; gx <= 300; gx += 75) {
      svgEl('line', { x1: gx, y1: -340, x2: gx, y2: 330, stroke: C_CASA.blanco, 'stroke-width': 1.5, opacity: 0.08 }, gFondo);
    }
    for (let gy = -320; gy <= 320; gy += 75) {
      svgEl('line', { x1: -330, y1: gy, x2: 330, y2: gy, stroke: C_CASA.blanco, 'stroke-width': 1.5, opacity: 0.08 }, gFondo);
    }
    svgEl('rect', { x: -292, y: -245, width: 584, height: 475, rx: 28, fill: pal.suave, opacity: 0.72 }, gFondo);
  } else if (pal.estilo === 'rayos') {
    for (let k = 0; k < 10; k += 1) {
      const ang = (k / 10) * Math.PI * 2;
      svgEl('line', {
        x1: 0,
        y1: -8,
        x2: (Math.cos(ang) * 380).toFixed(1),
        y2: (-8 + Math.sin(ang) * 380).toFixed(1),
        stroke: pal.suave,
        'stroke-width': 34,
        opacity: 0.72,
      }, gFondo);
    }
  } else if (pal.estilo === 'mitadVert' || pal.estilo === 'dobleCol') {
    svgEl('rect', { x: -318, y: -245, width: 306, height: 482, rx: 22, fill: pal.suave, opacity: 0.80 }, gFondo);
    svgEl('rect', { x: 12, y: -245, width: 306, height: 482, rx: 22, fill: pal.acento, opacity: 0.14 }, gFondo);
  } else if (pal.estilo === 'radar') {
    for (const r of [112, 196, 278]) {
      svgEl('circle', { cx: 0, cy: -8, r, fill: 'none', stroke: pal.acento, 'stroke-width': 3, opacity: 0.24 }, gFondo);
    }
    svgEl('circle', { cx: 0, cy: -8, r: 238, fill: pal.suave, opacity: 0.52 }, gFondo);
  } else if (pal.estilo === 'bandaHoriz') {
    svgEl('rect', { x: -340, y: -155, width: 680, height: 300, rx: 24, fill: pal.suave, opacity: 0.80 }, gFondo);
    svgEl('line', { x1: -320, y1: 145, x2: 320, y2: 145, stroke: pal.acento, 'stroke-width': 4, opacity: 0.35 }, gFondo);
  } else {
    svgEl('rect', { x: -302, y: -242, width: 604, height: 472, rx: 26, fill: pal.suave, opacity: 0.74 }, gFondo);
    svgEl('rect', { x: -282, y: -222, width: 564, height: 432, rx: 18, fill: 'none', stroke: pal.acento, 'stroke-width': 3, opacity: 0.28 }, gFondo);
  }

  // 2) capas.medio: piezas geométricas luminosas flotando en profundidad media
  const gMedio = grupoPapel(capas.medio, 360, 595);
  const piezasMedio = [];
  for (let i = 0; i < 6; i += 1) {
    const sem = semilla * 29 + numBeat * 19 + i * 17;
    const xBase = (hash01(sem + 1) - 0.5) * 490;
    const yBase = -205 + (i / 5) * 405 + (hash01(sem + 2) - 0.5) * 32;
    const tam = 16 + hash01(sem + 3) * 18;
    const col = i % 2 === 0 ? pal.acento : pal.alerta;
    const fig =
      i % 3 === 0
        ? svgEl('rect', { x: -tam / 2, y: -tam / 2, width: tam, height: tam, rx: 4, fill: col, stroke: C_CASA.blanco, 'stroke-width': 2, opacity: 0.42 }, gMedio)
        : i % 3 === 1
          ? svgEl('circle', { cx: 0, cy: 0, r: tam * 0.5, fill: col, stroke: C_CASA.blanco, 'stroke-width': 2, opacity: 0.40 }, gMedio)
          : svgEl('polygon', { points: `0,${-tam * 0.6} ${tam * 0.55},${tam * 0.5} ${-tam * 0.55},${tam * 0.5}`, fill: col, stroke: C_CASA.blanco, 'stroke-width': 2, opacity: 0.40 }, gMedio);
    piezasMedio.push({
      el: fig,
      xBase,
      yBase,
      velX: (hash01(sem + 4) - 0.5) * 18,
      velY: (hash01(sem + 5) - 0.5) * 15,
      fase: hash01(sem + 6) * Math.PI * 2,
      velR: (hash01(sem + 7) - 0.5) * 28,
    });
  }

  // 3) capas.frente: chispas/motas editoriales en primer plano (evitan congestión y mantienen vida en Fase C)
  const gFrente = grupoPapel(capas.frente, 360, 595);
  const motasFrente = [];
  for (let i = 0; i < 6; i += 1) {
    const sem = semilla * 43 + numBeat * 23 + i * 11;
    const xBase = (i % 2 === 0 ? -1 : 1) * (205 + hash01(sem + 1) * 95);
    const yBase = -195 + (i / 5) * 395;
    const r = 5 + hash01(sem + 2) * 5;
    const el = svgEl('circle', {
      cx: 0,
      cy: 0,
      r: r.toFixed(1),
      fill: i % 2 === 0 ? pal.acento : pal.alerta,
      stroke: C_CASA.blanco,
      'stroke-width': 1.8,
      opacity: 0.72,
    }, gFrente);
    motasFrente.push({
      el,
      xBase,
      yBase,
      ampX: 12 + hash01(sem + 3) * 14,
      ampY: 16 + hash01(sem + 4) * 16,
      fase: hash01(sem + 5) * Math.PI * 2,
      freq: 0.9 + hash01(sem + 6) * 0.9,
    });
  }

  return {
    pal,
    animar(t) {
      gFondo.setAttribute(
        'transform',
        `translate(${(360 + Math.sin(t * 0.45) * 6).toFixed(1)}, ${(595 + Math.cos(t * 0.35) * 4).toFixed(1)})`
      );
      for (const p of piezasMedio) {
        const x = p.xBase + Math.sin(t * 0.8 + p.fase) * 16 + p.velX * t * 0.25;
        const y = p.yBase + Math.cos(t * 0.7 + p.fase) * 14 + p.velY * t * 0.22;
        const r = (t * p.velR) % 360;
        p.el.setAttribute('transform', `translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${r.toFixed(1)})`);
      }
      for (const m of motasFrente) {
        const x = m.xBase + Math.sin(t * m.freq + m.fase) * m.ampX;
        const y = m.yBase + Math.cos(t * (m.freq * 0.85) + m.fase) * m.ampY;
        const sc = 0.88 + 0.22 * Math.sin(t * 2.1 + m.fase);
        m.el.setAttribute('transform', `translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${sc.toFixed(3)})`);
      }
    },
  };
}

/**
 * Dibuja la casa familiar editorial (ancla visual del proyecto) dentro de un grupo `<g>`.
 * Centro geométrico en (0, 0), ancho ~260 px, alto ~230 px.
 */
export function dibujarCasaBase(
  padre,
  { colorTecho = C_CASA.terracota, colorFachada = C_CASA.papel, colorPuerta = C_CASA.madera, conChimenea = true } = {}
) {
  const g = svgEl('g', {}, padre);
  // Sombra desplazada estilo recorte de papel
  svgEl('polygon', { points: '-128,-12 10,-122 148,-12 132,-12 132,116 -112,116 -112,-12', fill: C_CASA.tinta, opacity: 0.88 }, g);

  // Chimenea trasera
  let gHumo = null;
  if (conChimenea) {
    svgEl('rect', { x: 54, y: -112, width: 32, height: 64, rx: 5, fill: colorTecho, stroke: C_CASA.tinta, 'stroke-width': 6 }, g);
    svgEl('rect', { x: 48, y: -118, width: 44, height: 14, rx: 4, fill: C_CASA.tinta }, g);
    gHumo = svgEl('g', { transform: 'translate(70, -132)' }, g);
    svgEl('circle', { cx: 0, cy: 0, r: 10, fill: C_CASA.blanco, stroke: C_CASA.tinta, 'stroke-width': 3, opacity: 0.85 }, gHumo);
    svgEl('circle', { cx: 14, cy: -18, r: 13, fill: C_CASA.blanco, stroke: C_CASA.tinta, 'stroke-width': 3, opacity: 0.72 }, gHumo);
  }

  // Cuerpo de fachada
  svgEl('rect', { x: -114, y: -22, width: 228, height: 128, rx: 10, fill: colorFachada, stroke: C_CASA.tinta, 'stroke-width': 7 }, g);
  // Zócalo inferior
  svgEl('rect', { x: -114, y: 86, width: 228, height: 20, rx: 6, fill: C_CASA.grisClaro, stroke: C_CASA.tinta, 'stroke-width': 5 }, g);

  // Techo a dos aguas
  svgEl('polygon', {
    points: '-136,-18 0,-128 136,-18',
    fill: colorTecho,
    stroke: C_CASA.tinta,
    'stroke-width': 7,
    'stroke-linejoin': 'round',
  }, g);
  // Borde crema decorativo bajo alero
  svgEl('line', { x1: -114, y1: -18, x2: 114, y2: -18, stroke: C_CASA.tinta, 'stroke-width': 6 }, g);
  // Ventana redonda en el ático
  svgEl('circle', { cx: 0, cy: -58, r: 22, fill: C_CASA.ambarClaro, stroke: C_CASA.tinta, 'stroke-width': 5 }, g);
  svgEl('line', { x1: -20, y1: -58, x2: 20, y2: -58, stroke: C_CASA.tinta, 'stroke-width': 4 }, g);
  svgEl('line', { x1: 0, y1: -78, x2: 0, y2: -38, stroke: C_CASA.tinta, 'stroke-width': 4 }, g);

  // Puerta central
  svgEl('rect', { x: -26, y: 24, width: 52, height: 82, rx: 8, fill: colorPuerta, stroke: C_CASA.tinta, 'stroke-width': 6 }, g);
  svgEl('circle', { cx: 14, cy: 66, r: 5, fill: C_CASA.oroClaro, stroke: C_CASA.tinta, 'stroke-width': 2.5 }, g);

  // Dos ventanas laterales cálidas
  for (const wx of [-88, 44]) {
    svgEl('rect', { x: wx, y: 12, width: 44, height: 48, rx: 6, fill: '#FCE7A2', stroke: C_CASA.tinta, 'stroke-width': 5 }, g);
    svgEl('line', { x1: wx + 22, y1: 12, x2: wx + 22, y2: 60, stroke: C_CASA.tinta, 'stroke-width': 4 }, g);
    svgEl('line', { x1: wx, y1: 36, x2: wx + 44, y2: 36, stroke: C_CASA.tinta, 'stroke-width': 4 }, g);
  }

  return { g, gHumo };
}

/**
 * Dibuja una silueta humana editorial simple (busto + cabeza) reutilizable para padres o hermanos.
 */
export function dibujarPersonaBusto(
  padre,
  { x = 0, y = 0, s = 1, camisa = C_CASA.azul, piel = '#F2C6A0', pelo = C_CASA.tinta, etiqueta = '', expresion = 'feliz' } = {}
) {
  const g = svgEl('g', { transform: `translate(${x}, ${y}) scale(${s})` }, padre);
  // Cuerpo/hombros
  svgEl('path', {
    d: 'M -34 52 C -34 18 -20 8 0 8 C 20 8 34 18 34 52 Z',
    fill: camisa,
    stroke: C_CASA.tinta,
    'stroke-width': 5.5,
    'stroke-linejoin': 'round',
  }, g);
  // Cabeza
  svgEl('circle', { cx: 0, cy: -18, r: 22, fill: piel, stroke: C_CASA.tinta, 'stroke-width': 5.5 }, g);
  // Cabello
  svgEl('path', {
    d: 'M -22 -20 C -22 -42 22 -42 22 -20 C 14 -28 -14 -28 -22 -20 Z',
    fill: pelo,
    stroke: C_CASA.tinta,
    'stroke-width': 4,
  }, g);
  // Ojos
  svgEl('circle', { cx: -7, cy: -17, r: 2.9, fill: C_CASA.tinta }, g);
  svgEl('circle', { cx: 7, cy: -17, r: 2.9, fill: C_CASA.tinta }, g);
  // Expresión facial
  if (expresion === 'enojado') {
    svgEl('line', { x1: -13, y1: -24, x2: -3, y2: -21, stroke: C_CASA.tinta, 'stroke-width': 3.2, 'stroke-linecap': 'round' }, g);
    svgEl('line', { x1: 13, y1: -24, x2: 3, y2: -21, stroke: C_CASA.tinta, 'stroke-width': 3.2, 'stroke-linecap': 'round' }, g);
    svgEl('path', { d: 'M -7 -5 Q 0 -11 7 -5', fill: 'none', stroke: C_CASA.tinta, 'stroke-width': 3, 'stroke-linecap': 'round' }, g);
  } else if (expresion === 'sorpresa') {
    svgEl('circle', { cx: 0, cy: -7, r: 4.5, fill: C_CASA.tinta }, g);
    svgEl('path', { d: 'M 24 -30 Q 28 -22 24 -18 Q 20 -22 24 -30 Z', fill: '#5BC0F8', stroke: C_CASA.tinta, 'stroke-width': 2 }, g);
  } else {
    svgEl('path', { d: 'M -7 -9 Q 0 -3 7 -9', fill: 'none', stroke: C_CASA.tinta, 'stroke-width': 3, 'stroke-linecap': 'round' }, g);
  }
  if (etiqueta) {
    svgEl('rect', { x: -34, y: 56, width: 68, height: 26, rx: 8, fill: C_CASA.blanco, stroke: C_CASA.tinta, 'stroke-width': 3.5 }, g);
    textoSvg(g, etiqueta, { x: 0, y: 74, fs: 15, color: C_CASA.tinta });
  }
  return g;
}

/**
 * Dibuja un candado editorial robusto con arco móvil opcional.
 */
export function dibujarCandado(padre, { color = C_CASA.rojo, s = 1 } = {}) {
  const g = svgEl('g', { transform: `scale(${s})` }, padre);
  const gArco = svgEl('g', {}, g);
  svgEl('path', {
    d: 'M -30 -8 L -30 -40 C -30 -64 30 -64 30 -40 L 30 -8',
    fill: 'none',
    stroke: C_CASA.tinta,
    'stroke-width': 18,
    'stroke-linecap': 'round',
  }, gArco);
  svgEl('path', {
    d: 'M -30 -8 L -30 -40 C -30 -64 30 -64 30 -40 L 30 -8',
    fill: 'none',
    stroke: C_CASA.grisClaro,
    'stroke-width': 9,
    'stroke-linecap': 'round',
  }, gArco);
  sombraPapel(g, -48, -14, 96, 82, 16, 6, 8);
  svgEl('rect', { x: -48, y: -14, width: 96, height: 82, rx: 16, fill: color, stroke: C_CASA.tinta, 'stroke-width': 6.5 }, g);
  svgEl('circle', { cx: 0, cy: 20, r: 10, fill: C_CASA.tinta }, g);
  svgEl('polygon', { points: '-5,24 5,24 8,48 -8,48', fill: C_CASA.tinta }, g);
  return { g, gArco };
}
