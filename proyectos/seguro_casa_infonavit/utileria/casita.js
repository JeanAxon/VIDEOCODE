// Utilería cinematográfica del concepto LA CASITA Y SUS DOS BOTONES — `seguro_casa_infonavit`.
// Estándar Papel 2D Cinético 4 capas (inspirado en `firma_de_aval/utileria/contrato.js`).
// Paleta cálida/talavera propia; sin logos reales; determinismo puro (sin Math.random / Date.now).
import {
  objeto, crearPegatina, crearTitular, crearBomba, crearSubtitulos, camaraCapas, transicionBeat,
  obtenerPapel, sfxEn, ease, tramo, mezcla, lim, hash01, formatoMiles, FUENTE, FUENTE_MONO,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from './anclasPalabras.js';

export { crearPegatina };
export * from './componentes_casita.js';

const NS_SVG = 'http://www.w3.org/2000/svg';

export function hexNum(hex) {
  const h = String(hex || '#000000').replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  return parseInt(full, 16) || 0;
}

export function svgEl(tag, attrs = {}, padre = null) {
  const el = document.createElementNS(NS_SVG, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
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

export function crearGrupoPapel(padre, x = 360, y = 585) {
  return svgEl('g', { transform: `translate(${x}, ${y})` }, asegurarSVG(padre));
}

/** Paleta propia del proyecto (sec. 8.2). */
export const C = {
  solPastel: '#FFE08A',      // acto 1 y 6 (fondo)
  duraznoRosado: '#FFD1C2',  // acto 2 (fondo, trampa)
  turquesaPalido: '#C5ECE6', // acto 3 (fondo, pasos)
  crema: '#FFF3D6',          // acto 4 (fondo, casa)
  talaveraPalido: '#D6E4FF', // acto 5 (fondo, Afore)
  rosa: '#E91E75',           // botón 1 AUTOSEGURO / acento principal
  cobalto: '#1F4FBF',        // botón 2 BENEFICIARIOS / ley / institución
  turquesa: '#12A9A0',       // pasos / teléfono
  nopal: '#2E9E4F',          // solución, "libre de deuda", checks
  terracota: '#E8704A',      // casita, alcancía
  rojo: '#E5392E',           // deuda, plazo, peligro (uso escaso)
  amarillo: '#FFD23F',       // énfasis, bombas
  tinta: '#1A1423',          // contornos y texto
  blanco: '#FFFFFF',
};

// ---------------------------------------------------------------- tablas por beat
const TOTAL = 25;
export const FONDO_BEAT = Object.fromEntries(
  Array.from({ length: TOTAL }, (_, i) => {
    const n = i + 1;
    const col = n <= 5 ? C.solPastel
      : n <= 8 ? C.duraznoRosado
      : n <= 15 ? C.turquesaPalido
      : n <= 17 ? C.crema
      : n <= 22 ? C.talaveraPalido
      : C.solPastel;
    return [n, col];
  })
);

export const ESTILO_ACTO = (n) =>
  n <= 5 ? 'gancho' : n <= 8 ? 'trampa' : n <= 15 ? 'pasos' : n <= 17 ? 'casa' : n <= 22 ? 'afore' : 'cierre';

/** Palabra bomba por beat (aparece literalmente en el guion). Sincronizada con definir_bombas.mjs. */
export const BOMBAS = {
  1:  { texto: 'CANCELA',    fondo: C.amarillo, color: C.tinta, fs: 66 },
  2:  { texto: 'SIN CASA',   fondo: C.rojo,     color: '#FFFFFF', fs: 64 },
  3:  { texto: 'SEGURO',     fondo: C.amarillo, color: C.tinta, fs: 68 },
  4:  { texto: 'SOLO',       fondo: C.rojo,     color: '#FFFFFF', fs: 72 },
  5:  { texto: 'PLAZO',      fondo: C.amarillo, color: C.tinta, fs: 68 },
  6:  { texto: 'COBRO',      fondo: C.rojo,     color: '#FFFFFF', fs: 68 },
  7:  { texto: 'AUNQUE',     fondo: C.amarillo, color: C.tinta, fs: 66 },
  8:  { texto: 'TOTAL',      fondo: C.amarillo, color: C.tinta, fs: 70 },
  9:  { texto: 'LLAMA',      fondo: C.amarillo, color: C.tinta, fs: 68 },
  10: { texto: 'CINCO',      fondo: C.rojo,     color: '#FFFFFF', fs: 70 },
  11: { texto: 'CUATRO',     fondo: C.amarillo, color: C.tinta, fs: 68 },
  12: { texto: 'CITA',       fondo: C.amarillo, color: C.tinta, fs: 72 },
  13: { texto: 'HIPOTECA',   fondo: C.amarillo, color: C.tinta, fs: 60 },
  14: { texto: 'PAREJA',     fondo: C.rojo,     color: '#FFFFFF', fs: 68 },
  15: { texto: 'BANCO',      fondo: C.amarillo, color: C.tinta, fs: 68 },
  16: { texto: 'DEUDA',      fondo: C.amarillo, color: C.tinta, fs: 68 },
  17: { texto: 'TESTAMENTO', fondo: C.amarillo, color: C.tinta, fs: 54 },
  18: { texto: 'AFORE',      fondo: C.amarillo, color: C.tinta, fs: 68 },
  19: { texto: 'NOVENTA',    fondo: C.amarillo, color: C.tinta, fs: 64 },
  20: { texto: 'LEY',        fondo: C.rojo,     color: '#FFFFFF', fs: 74 },
  21: { texto: 'GRATIS',     fondo: C.amarillo, color: C.tinta, fs: 68 },
  22: { texto: 'SARTEL',     fondo: C.amarillo, color: C.tinta, fs: 68 },
  23: { texto: 'HOJA',       fondo: C.amarillo, color: C.tinta, fs: 72 },
  24: { texto: 'CONFIRMA',   fondo: C.amarillo, color: C.tinta, fs: 62 },
  25: { texto: 'FELICIDADES',fondo: C.amarillo, color: C.tinta, fs: 54 },
};

/** Titulares y acento por beat (sec. 5). */
export const TITULO = {
  1:  { texto: 'SI MUERES DEBIENDO TU CASA', acento: 'MUERES',     color: C.rosa },
  2:  { texto: 'MUCHOS CREEN LO CONTRARIO',  acento: 'CONTRARIO',  color: C.rojo },
  3:  { texto: 'UN SEGURO ESCONDIDO',        acento: 'ESCONDIDO',  color: C.rosa },
  4:  { texto: 'NO SE ACTIVA SOLO',          acento: 'SOLO',       color: C.rojo },
  5:  { texto: 'LO QUE VAS A SABER',         acento: 'SABER',      color: C.cobalto },
  6:  { texto: 'SI NADIE AVISA',             acento: 'NADIE',      color: C.rojo },
  7:  { texto: 'AUNQUE ESTÉ ATRASADO',       acento: 'ATRASADO',   color: C.nopal },
  8:  { texto: 'YA ESTÁ EN TU CRÉDITO',      acento: 'CRÉDITO',    color: C.nopal },
  9:  { texto: '1. LLAMA A INFONATEL',       acento: 'LLAMA',      color: C.turquesa },
  10: { texto: '2. SOLO 5 DÍAS HÁBILES',     acento: '5 DÍAS',     color: C.rojo },
  11: { texto: 'LOS CUATRO DOCUMENTOS',      acento: 'CUATRO',     color: C.turquesa },
  12: { texto: '3. ACUDE A TU CITA',         acento: 'CITA',       color: C.turquesa },
  13: { texto: '4. CANCELA LA HIPOTECA',     acento: 'HIPOTECA',   color: C.nopal },
  14: { texto: '¿CRÉDITO DE PAREJA?',        acento: 'PAREJA',     color: C.rojo },
  15: { texto: '¿Y SI ES DE BANCO?',         acento: 'BANCO',      color: C.cobalto },
  16: { texto: 'LA CASA SÍ SE HEREDA',       acento: 'CASA',       color: C.nopal },
  17: { texto: 'DEJA UN TESTAMENTO',         acento: 'TESTAMENTO', color: C.cobalto },
  18: { texto: 'EL SEGUNDO BOTÓN',           acento: 'SEGUNDO',    color: C.cobalto },
  19: { texto: 'MÁS DEL 90 %',               acento: '90 %',       color: C.rojo },
  20: { texto: 'DECIDE LA LEY',              acento: 'LEY',        color: C.rojo },
  21: { texto: 'REGÍSTRALOS GRATIS',         acento: 'GRATIS',     color: C.nopal },
  22: { texto: '¿NO SABES TU AFORE?',        acento: 'AFORE',      color: C.cobalto },
  23: { texto: 'LA HOJA PARA TU FAMILIA',    acento: 'HOJA',       color: C.nopal },
  24: { texto: 'INFORMACIÓN GENERAL',        acento: 'GENERAL',    color: C.cobalto },
  25: { texto: 'FELICIDADES',                acento: 'FELICIDADES',color: C.nopal },
};

/** Transición de la frontera n -> n+1 (sin repetir tipo seguido; X5 prohibida). */
export const TRANSICIONES = {
  1:  { tipo: 'X1', color: C.rosa, dir: 'der' },
  2:  { tipo: 'X2', color: C.blanco },
  3:  { tipo: 'X3', color: C.rosa },
  4:  { tipo: 'X1', color: C.turquesa, dir: 'izq' },
  5:  { tipo: 'X4', color: C.blanco },
  6:  { tipo: 'X2', color: C.rojo },
  7:  { tipo: 'X1', color: C.nopal, dir: 'der' },
  8:  { tipo: 'X3', color: C.turquesa },
  9:  { tipo: 'X1', color: C.blanco, dir: 'izq' },
  10: { tipo: 'X4', color: C.blanco },
  11: { tipo: 'X2', color: C.turquesa },
  12: { tipo: 'X1', color: C.amarillo, dir: 'der' },
  13: { tipo: 'X3', color: C.nopal },
  14: { tipo: 'X2', color: C.blanco },
  15: { tipo: 'X1', color: C.terracota, dir: 'izq' },
  16: { tipo: 'X4', color: C.blanco },
  17: { tipo: 'X1', color: C.cobalto, dir: 'der' },
  18: { tipo: 'X2', color: C.blanco },
  19: { tipo: 'X3', color: C.cobalto },
  20: { tipo: 'X1', color: C.blanco, dir: 'izq' },
  21: { tipo: 'X4', color: C.blanco },
  22: { tipo: 'X2', color: C.amarillo },
  23: { tipo: 'X1', color: C.nopal, dir: 'der' },
  24: { tipo: 'X3', color: C.amarillo },
};

// ---------------------------------------------------------------- fondo vivo 4 capas (estilo firma_de_aval)
export function poblarFondoCasita(capas, estilo = 'gancho', { semilla = 17, particulaColor = C.rosa } = {}) {
  // 1) capas.fondo: cuadrícula editorial que se desliza + papel picado ondeando
  const gFondo = crearGrupoPapel(capas.fondo, 360, 585);
  const gGrid = svgEl('g', { opacity: 0.06 }, gFondo);
  for (let gx = -420; gx <= 420; gx += 64) {
    svgEl('line', { x1: gx, y1: -660, x2: gx, y2: 660, stroke: C.tinta, 'stroke-width': 1.5 }, gGrid);
  }
  for (let gy = -660; gy <= 660; gy += 64) {
    svgEl('line', { x1: -420, y1: gy, x2: 420, y2: gy, stroke: C.tinta, 'stroke-width': 1.5 }, gGrid);
  }

  // Banderines de papel picado sutiles arriba (opacidad 0.30)
  const gPicado = crearGrupoPapel(capas.fondo, 0, 0);
  svgEl('path', { d: 'M0 28 Q360 54 720 28', fill: 'none', stroke: C.tinta, 'stroke-width': 2.5, opacity: 0.25 }, gPicado);
  const colsPic = [C.rosa, C.turquesa, C.amarillo, C.nopal, C.cobalto];
  const banderines = [];
  for (let i = 0; i < 10; i += 1) {
    const x = 16 + i * 70;
    const gB = svgEl('g', { transform: `translate(${x + 26}, 34)`, opacity: 0.30 }, gPicado);
    svgEl('polygon', { points: '-26,0 26,0 0,36', fill: colsPic[i % colsPic.length], stroke: C.tinta, 'stroke-width': 2.5 }, gB);
    banderines.push({ el: gB, x: x + 26, fase: i * 0.65 });
  }

  // 2) capas.medio: escenografía contextual por acto
  const gMedio = crearGrupoPapel(capas.medio, 360, 585);
  if (estilo === 'gancho' || estilo === 'cierre') {
    for (let i = 0; i < 8; i += 1) {
      const a = (i * Math.PI) / 4;
      svgEl('line', { x1: 0, y1: 0, x2: Math.cos(a) * 340, y2: Math.sin(a) * 340, stroke: C.terracota, 'stroke-width': 22, opacity: 0.08 }, gMedio);
    }
    svgEl('circle', { cx: 0, cy: 0, r: 230, fill: C.blanco, opacity: 0.24 }, gMedio);
  } else if (estilo === 'trampa') {
    for (let i = -4; i <= 4; i += 1) {
      svgEl('line', { x1: i * 90 - 200, y1: -360, x2: i * 90 + 200, y2: 360, stroke: C.rojo, 'stroke-width': 14, opacity: 0.06 }, gMedio);
    }
  } else if (estilo === 'pasos') {
    for (let r = 110; r <= 310; r += 65) {
      svgEl('circle', { cx: 0, cy: 0, r, fill: 'none', stroke: C.turquesa, 'stroke-width': 3, opacity: 0.14, 'stroke-dasharray': '12 10' }, gMedio);
    }
  } else if (estilo === 'afore') {
    for (let r = 120; r <= 300; r += 60) {
      svgEl('circle', { cx: 0, cy: 0, r, fill: 'none', stroke: C.cobalto, 'stroke-width': 2.5, opacity: 0.12 }, gMedio);
    }
  } else {
    svgEl('ellipse', { cx: 0, cy: 210, rx: 280, ry: 34, fill: C.tinta, opacity: 0.08 }, gMedio);
  }

  // 3) capas.frente: 12 partículas físicas deterministas continuas
  const gFrente = crearGrupoPapel(capas.frente, 360, 585);
  const particulas = [];
  for (let i = 0; i < 12; i += 1) {
    const x0 = -285 + hash01(semilla * 31 + i * 7) * 570;
    const y0 = -220 + hash01(semilla * 17 + i * 13) * 440;
    const vel = 20 + hash01(semilla * 11 + i * 5) * 32;
    const radio = 4 + hash01(semilla * 23 + i * 3) * 5;
    const col = i % 3 === 0 ? particulaColor : (i % 3 === 1 ? C.amarillo : C.turquesa);
    const el = i % 2 === 0
      ? svgEl('rect', { x: -radio, y: -radio, width: radio * 2, height: radio * 1.4, rx: 2, fill: col, stroke: C.tinta, 'stroke-width': 1.5, opacity: 0.65 }, gFrente)
      : svgEl('circle', { cx: 0, cy: 0, r: radio, fill: col, opacity: 0.50 }, gFrente);
    particulas.push({ el, x0, y0, vel, fase: i * 0.75 });
  }

  return {
    animar(t) {
      const dx = (t * 12) % 64;
      const dy = (t * 9) % 64;
      gGrid.setAttribute('transform', `translate(${dx.toFixed(1)}, ${dy.toFixed(1)})`);
      if (estilo === 'gancho' || estilo === 'cierre') {
        gMedio.setAttribute('transform', `translate(360, 585) rotate(${(t * 5).toFixed(2)})`);
      }
      for (const b of banderines) {
        const ang = Math.sin(t * 2.4 + b.fase) * 5;
        b.el.setAttribute('transform', `translate(${b.x}, 34) rotate(${ang.toFixed(2)})`);
      }
      for (const p of particulas) {
        const py = ((p.y0 - t * p.vel + 660) % 440) - 220;
        const px = p.x0 + Math.sin(t * 2.0 + p.fase) * 14;
        p.el.setAttribute('transform', `translate(${px.toFixed(1)}, ${py.toFixed(1)}) rotate(${(t * 40 + p.fase * 25).toFixed(1)})`);
      }
    },
  };
}

// ---------------------------------------------------------------- componentes héroe articulados
export function etiquetaVertical(p, { texto, fondo = C.blanco, color = C.tinta, x = 86, y = 600, s = 1, op = 1 }) {
  p.poner({ texto, fondo, color, x, y, s, r: -90, op });
}

/** Casita de papel mexicana articulada (tinaco, pretil, puerta, ventana con brillo, nube/sol). 380×360. */
export function crearCasita(padre, { rotulo = 'MI CASA' } = {}) {
  const html = `<div style="width:380px;height:360px;position:relative;font-family:${FUENTE}">
    <svg width="380" height="360" viewBox="0 0 380 360" style="display:block;overflow:visible">
      <ellipse cx="190" cy="346" rx="164" ry="12" fill="${C.tinta}" opacity="0.22"/>
      <!-- Tinaco en el techo -->
      <rect x="248" y="24" width="66" height="58" rx="12" fill="${C.cobalto}" stroke="${C.tinta}" stroke-width="6"/>
      <rect x="256" y="34" width="12" height="36" rx="6" fill="#60A5FA" opacity="0.55"/>
      <rect x="242" y="18" width="78" height="14" rx="7" fill="${C.tinta}"/>
      <!-- Pretil / techo plano -->
      <rect x="34" y="82" width="312" height="28" rx="10" fill="${C.terracota}" stroke="${C.tinta}" stroke-width="6"/>
      <!-- Cuerpo de la casita -->
      <rect class="pared" x="48" y="110" width="284" height="222" rx="16" fill="#FFF8EC" stroke="${C.tinta}" stroke-width="7"/>
      <!-- Zócalo -->
      <rect x="52" y="302" width="276" height="26" fill="${C.terracota}" opacity="0.22"/>
      <!-- Puerta -->
      <rect class="puerta" x="82" y="196" width="84" height="136" rx="12" fill="${C.terracota}" stroke="${C.tinta}" stroke-width="6"/>
      <rect x="94" y="210" width="60" height="44" rx="6" fill="#FFFFFF" opacity="0.22"/>
      <circle cx="150" cy="264" r="7" fill="${C.amarillo}" stroke="${C.tinta}" stroke-width="3"/>
      <!-- Ventana con reflejo -->
      <rect class="ventana" x="198" y="168" width="98" height="86" rx="14" fill="${C.turquesaPalido}" stroke="${C.tinta}" stroke-width="6"/>
      <polygon points="208,176 238,176 208,214" fill="#FFFFFF" opacity="0.55"/>
      <line x1="247" y1="168" x2="247" y2="254" stroke="${C.tinta}" stroke-width="5"/>
      <line x1="198" y1="211" x2="296" y2="211" stroke="${C.tinta}" stroke-width="5"/>
      <!-- Macetita bajo ventana -->
      <rect x="216" y="256" width="62" height="18" rx="6" fill="${C.terracota}" stroke="${C.tinta}" stroke-width="4"/>
      <!-- Rótulo superior -->
      <rect x="96" y="122" width="188" height="32" rx="10" fill="${C.amarillo}" stroke="${C.tinta}" stroke-width="4"/>
      <text class="rot" x="190" y="145" text-anchor="middle" font-size="18" font-weight="900" fill="${C.tinta}" font-family="${FUENTE}">${rotulo}</text>
      <!-- Base -->
      <rect x="24" y="330" width="332" height="16" rx="8" fill="${C.tinta}"/>
    </svg>
  </div>`;
  const obj = objeto(padre, html, 380, 360);
  const elPared = obj.el.querySelector('.pared');
  const elVent = obj.el.querySelector('.ventana');
  const elRot = obj.el.querySelector('.rot');
  obj.animo = (estado = 'calma') => {
    if (!elPared || !elVent) return;
    if (estado === 'preocupada') {
      elPared.setAttribute('fill', '#CBD5E1');
      elVent.setAttribute('fill', '#334155');
    } else if (estado === 'libre') {
      elPared.setAttribute('fill', '#FFFDF5');
      elVent.setAttribute('fill', '#FFE08A');
    } else {
      elPared.setAttribute('fill', '#FFF8EC');
      elVent.setAttribute('fill', C.turquesaPalido);
    }
  };
  obj.rotulo = (texto) => { if (elRot) elRot.textContent = texto; };
  return obj;
}

/** Caja de emergencia con cristal quebradizo SVG, polvo limpiable y botón 3D hundible. 260×240. */
export function crearCajaBoton(padre, { color = C.rosa, rotulo = 'AUTOSEGURO' } = {}) {
  const html = `<div style="width:260px;height:240px;position:relative;font-family:${FUENTE}">
    <div style="position:absolute;inset:0;border:7px solid ${C.tinta};border-radius:26px;background:#FFF8EC;box-sizing:border-box;overflow:hidden">
      <div style="height:52px;background:${C.tinta};display:flex;align-items:center;justify-content:center;color:#fff;font-weight:900;font-size:17px;letter-spacing:.04em;padding:0 8px;text-align:center">${rotulo}</div>
      <div class="aro" style="position:absolute;left:50%;top:138px;width:136px;height:136px;transform:translate(-50%,-50%);border-radius:50%;border:6px solid ${C.tinta};background:#E2E8F0;display:flex;align-items:center;justify-content:center">
        <div class="btn" style="width:102px;height:102px;border-radius:50%;border:6px solid ${C.tinta};background:${color};display:flex;align-items:center;justify-content:center;color:#fff;font-weight:900;font-size:18px;box-shadow:0 8px 0 ${C.tinta}">PEDIR</div>
      </div>
      <div class="cristal" style="position:absolute;left:12px;top:58px;right:12px;bottom:12px;border:4px solid ${C.tinta};border-radius:16px;background:linear-gradient(125deg,rgba(197,236,230,0.45) 0%,rgba(255,255,255,0.68) 45%,rgba(197,236,230,0.35) 100%)">
        <svg class="grietas" width="224" height="158" viewBox="0 0 224 158" style="display:block;opacity:0">
          <path d="M112 79 L42 22 M112 79 L188 30 M112 79 L196 128 M112 79 L32 134 M112 79 L118 14" stroke="${C.tinta}" stroke-width="3.5" stroke-linecap="round"/>
        </svg>
      </div>
      <div class="polvo" style="position:absolute;left:12px;top:58px;right:12px;bottom:12px;border-radius:16px;background:repeating-linear-gradient(135deg,rgba(100,116,139,0.28) 0 8px,transparent 8px 18px);opacity:0"></div>
    </div>
  </div>`;
  const obj = objeto(padre, html, 260, 240);
  const elBtn = obj.el.querySelector('.btn');
  const elCristal = obj.el.querySelector('.cristal');
  const elGrietas = obj.el.querySelector('.grietas');
  const elPolvo = obj.el.querySelector('.polvo');
  obj.polvo = (q) => { if (elPolvo) elPolvo.style.opacity = String(lim(q)); };
  obj.romperCristal = (q) => {
    const qq = lim(q);
    if (elGrietas) elGrietas.style.opacity = String(qq > 0.05 && qq < 0.85 ? 1 : 0);
    if (elCristal) elCristal.style.opacity = String(1 - qq);
  };
  obj.presionar = (q) => {
    if (!elBtn) return;
    const h = lim(q);
    elBtn.style.transform = `translateY(${(h * 7).toFixed(1)}px) scale(${mezcla(1, 0.94, h).toFixed(3)})`;
    elBtn.style.boxShadow = `0 ${(8 - h * 7).toFixed(1)}px 0 ${C.tinta}`;
  };
  obj.luz = (q) => {
    if (!elBtn) return;
    elBtn.style.background = lim(q) > 0.5 ? C.nopal : color;
    elBtn.textContent = lim(q) > 0.5 ? 'ACTIVO' : 'PEDIR';
  };
  return obj;
}

/** Contador ilustrativo de deuda (odómetro mono + barra viva + chip EJEMPLO). 400×132. */
export function crearContadorDeuda(padre) {
  const html = `<div style="width:400px;height:132px;position:relative;font-family:${FUENTE}">
    <div style="position:absolute;inset:0;border:6px solid ${C.tinta};border-radius:20px;background:#161B26;padding:12px 18px;box-sizing:border-box;display:flex;flex-direction:column;justify-content:space-between">
      <div style="display:flex;justify-content:space-between;align-items:center">
        <div style="font-size:14px;font-weight:800;letter-spacing:.12em;color:#94A3B8">SALDO DEL CRÉDITO</div>
        <div style="padding:2px 10px;border-radius:8px;background:${C.amarillo};color:${C.tinta};font-weight:900;font-size:13px;letter-spacing:.08em">EJEMPLO</div>
      </div>
      <div class="val" style="font-family:'JetBrains Mono',monospace;font-weight:800;font-size:48px;line-height:1;color:${C.rojo};letter-spacing:-.02em">$ 480,000</div>
      <div style="height:10px;border-radius:5px;background:#334155;overflow:hidden">
        <div class="bar" style="height:100%;width:100%;background:${C.rojo};border-radius:5px"></div>
      </div>
    </div>
  </div>`;
  const obj = objeto(padre, html, 400, 132);
  const elVal = obj.el.querySelector('.val');
  const elBar = obj.el.querySelector('.bar');
  obj.valor = (v, max = 480000) => {
    const n = Math.max(0, Math.round(v));
    if (elVal) {
      elVal.textContent = `$ ${formatoMiles(n)}`;
      elVal.style.color = n === 0 ? C.nopal : C.rojo;
    }
    if (elBar) {
      const pct = lim(n / max) * 100;
      elBar.style.width = `${pct.toFixed(1)}%`;
      elBar.style.background = n === 0 ? C.nopal : C.rojo;
    }
  };
  return obj;
}

/** Siluetas de familia + silueta punteada opcional que se desvanece. 320×200. */
export function crearSiluetaFamilia(padre, { conRecuerdo = false } = {}) {
  const persona = (x, s, col) => `<g transform="translate(${x} 0) scale(${s})">
    <circle cx="40" cy="36" r="24" fill="${col}" stroke="${C.tinta}" stroke-width="6"/>
    <path d="M8 148 C8 94 72 94 72 148 Z" fill="${col}" stroke="${C.tinta}" stroke-width="6" stroke-linejoin="round"/>
  </g>`;
  const rec = conRecuerdo
    ? `<g class="recuerdo" transform="translate(220 12)">
        <circle cx="40" cy="36" r="24" fill="none" stroke="${C.tinta}" stroke-width="5" stroke-dasharray="8 6"/>
        <path d="M8 148 C8 94 72 94 72 148 Z" fill="none" stroke="${C.tinta}" stroke-width="5" stroke-dasharray="8 6"/>
      </g>`
    : '';
  const html = `<svg width="320" height="200" viewBox="0 0 320 200" style="display:block;overflow:visible">
    ${persona(16, 1.0, C.cobalto)}
    ${persona(92, 0.88, C.turquesa)}
    ${persona(156, 0.68, C.amarillo)}
    ${rec}
  </svg>`;
  const obj = objeto(padre, html, 320, 200, { sombra: 0 });
  const elRec = obj.el.querySelector('.recuerdo');
  obj.recuerdo = (q) => { if (elRec) elRec.style.opacity = String(lim(q)); };
  return obj;
}

// ---------------------------------------------------------------- fábrica de beats
const idBeat = (n) => `beat_${String(n).padStart(2, '0')}`;

function personalizarFondo(papel) {
  if (papel._casita) return;
  for (const el of papel.raiz.children) {
    const s = el.style;
    if (s.borderRadius === '50%' || s.backgroundColor.startsWith('rgba(20, 18, 31') || s.backgroundImage.includes('radial-gradient')) {
      el.style.display = 'none';
    }
  }
  papel._casita = true;
}

function crearUI(esc, n) {
  const A = ANCLAS[idBeat(n)];
  const B = BOMBAS[n];
  const T = TITULO[n] || {};
  return {
    tBomba: Math.max(0.2, (A.tBomba ?? A.duracion * 0.4) - 0.04),
    titular: crearTitular(esc.ui.titular, { texto: T.texto || A.titular, palabraAcento: T.acento || '', colorAcento: T.color || B.fondo }),
    bomba: crearBomba(esc.ui.bomba, { texto: B.texto, fondo: B.fondo, color: B.color, fs: B.fs, x: 360, y: 292, rotFinal: n % 2 ? -3 : 3, extrusion: true }),
    subtitulos: crearSubtitulos(esc.ui.subtitulos, A, { colorBomba: { bg: B.fondo, fg: B.color } }),
  };
}

export function crearBeat(n, { construir, render, camara = {} }) {
  const A = ANCLAS[idBeat(n)];
  const S = sfxEn(ANCLAS, n);
  const sfx = (nombre, respaldo = A.duracion * 0.5, i = 0) => (S[nombre] && S[nombre][i] !== undefined ? S[nombre][i] : respaldo);
  const tBomba = A.tBomba ?? S.bomba_riser_hit?.[0] ?? Number((A.duracion * 0.4).toFixed(3));
  const ctxT = { A, S, sfx, tBomba };
  const base = { zoom: [1.0, 1.05], rot: n % 2 ? [-0.4, 0.4] : [0.4, -0.4], punch: [{ t: tBomba, amp: 0.06 }] };
  return {
    id: idBeat(n),
    duracion: A.duracion,
    papel2d: true,
    actualizar(ctx, tLocal, progreso) {
      const papel = obtenerPapel(ctx);
      personalizarFondo(papel);
      const esc = papel.escena(
        n,
        FONDO_BEAT[n],
        (cont) => {
          const amb = poblarFondoCasita(cont.capas, ESTILO_ACTO(n), { semilla: 100 + n * 13, particulaColor: BOMBAS[n].fondo });
          return { amb, ...(construir(cont, ctx) || {}), ui: crearUI(cont, n) };
        },
        progreso
      );
      const o = esc.api;
      if (o.amb) o.amb.animar(tLocal);
      render(o, tLocal, ctxT);
      o.ui.titular.poner(tLocal);
      o.ui.bomba.poner(tLocal, o.ui.tBomba, { durBeat: A.duracion });
      o.ui.subtitulos.poner(tLocal);
      const extra = typeof camara === 'function' ? camara(tLocal, ctxT) : camara;
      camaraCapas(esc, progreso, A.duracion, { ...base, ...extra, punch: extra.punch || base.punch });
      transicionEntre(papel, progreso, A.duracion, n);
    },
  };
}

export function transicionEntre(papel, p, durSeg, n) {
  transicionBeat(papel, p, durSeg, {
    // Frame 0 de beat 1 100% descubierto (sin iris negro tapando portada ni titular)
    entra: n === 1 ? null : TRANSICIONES[n - 1] || null,
    sale: TRANSICIONES[n] || null,
  });
}
