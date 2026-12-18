// beat_07 — «TRES PISTAS EN MILISEGUNDOS» · Tirador en vista cenital (cápsulas, sin monigote) leyendo pie, cadera y hombro (Stupy Doo v5.5)
import { ease, tramo, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { C_PENAL, svgEl, poblarFondoStupy, montarGrupo } from '../utileria/estadio.js';
import { asegurarDefsStudio, escribirTexto } from '../utileria/stupy_morph.js';

const lerp = (a, b, t) => a + (b - a) * t;

// Coloca/rota una cápsula (rect redondeado) centrada en (cx, cy)
function ponerBarra(el, cx, cy, w, h, ang) {
  el.setAttribute('x', (cx - w / 2).toFixed(1));
  el.setAttribute('y', (cy - h / 2).toFixed(1));
  el.setAttribute('width', w.toFixed(1));
  el.setAttribute('height', h.toFixed(1));
  el.setAttribute('rx', (Math.min(w, h) / 2).toFixed(1));
  el.setAttribute('transform', `rotate(${ang.toFixed(1)} ${cx.toFixed(1)} ${cy.toFixed(1)})`);
}

export const beat07 = componerBeatPapel2D({
  numero: 7,
  anclas: ANCLAS,
  fondo: C_PENAL.obsidiana,
  velos: { color: C_PENAL.obsidiana, opacidadSup: 0.9, opacidadInf: 0.86 },
  titular: {
    texto: 'TRES PISTAS EN MILISEGUNDOS',
    palabraAcento: 'TRES PISTAS',
    relleno: '#FFFFFF',
    colorAcento: '#3D52FF',
    trazoColor: 'transparent',
    sobrio: true,
    fs: 40,
    y: 122,
  },
  bomba: false,
  camara: (_t, { duracion }) => ({
    zoom: [0.99, 1.06],
    rot: [0.4, -0.5],
    pan: [[0, 10], [0, -10]],
    orig: [360, 620],
    punch: [
      { t: duracion * 0.44, amp: 0.04 },
      { t: duracion * 0.62, amp: 0.045 },
      { t: duracion * 0.78, amp: 0.05 },
    ],
  }),
  transicion: false,
  construir({ ctx, capas }) {
    const atmosfera = poblarFondoStupy(capas, 'obsidiana', { semilla: 707 });
    const g = montarGrupo(capas.heroe, 360, 0);
    asegurarDefsStudio(g.ownerSVGElement, 'st7');

    // Retícula táctica fina (mismo lenguaje cenital de beats 3–6)
    for (let x = -280; x <= 280; x += 70) {
      svgEl('line', { x1: x, y1: 320, x2: x, y2: 850, stroke: '#FFFFFF', 'stroke-width': 0.8, opacity: 0.07 }, g);
    }
    for (let y = 320; y <= 850; y += 70) {
      svgEl('line', { x1: -280, y1: y, x2: 280, y2: y, stroke: '#FFFFFF', 'stroke-width': 0.8, opacity: 0.07 }, g);
    }
    const lineaScan = svgEl('line', { x1: -300, y1: 340, x2: 300, y2: 340, stroke: '#3D52FF', 'stroke-width': 2, opacity: 0.45 }, g);

    // Trayectoria de carrera punteada + fantasmas de cápsula
    svgEl('path', { d: 'M -215 470 Q -150 590 -40 650', fill: 'none', stroke: '#8B9BFF', 'stroke-width': 2, 'stroke-dasharray': '7 7', opacity: 0.5 }, g);
    const fantasmas = [];
    for (let i = 0; i < 4; i += 1) {
      fantasmas.push(svgEl('rect', { fill: '#F2EEE6', opacity: 0 }, g));
    }

    // Balón 3D
    const balonG = svgEl('g', { transform: 'translate(95, 790)' }, g);
    svgEl('ellipse', { cx: 6, cy: 11, rx: 18, ry: 7, fill: '#000', opacity: 0.5 }, balonG);
    svgEl('circle', { cx: 0, cy: 0, r: 21, fill: 'url(#st7_bola)' }, balonG);
    svgEl('polygon', { points: '0,-9 8.6,-2.8 5.3,7.3 -5.3,7.3 -8.6,-2.8', fill: '#1A1A22', opacity: 0.85 }, balonG);

    // Tirador en vista cenital: pierna de apoyo, pierna de tiro, caderas, hombros y cabeza (todo cápsulas)
    const piernaApoyo = svgEl('rect', { fill: '#D4D5E0' }, g);
    const piernaTiro = svgEl('rect', { fill: '#8E90A4' }, g);
    const pie = svgEl('rect', { fill: C_PENAL.lima }, g);
    const cadera = svgEl('rect', { fill: 'url(#st7_azul)', stroke: '#8B9BFF', 'stroke-width': 1.2 }, g);
    const torso = svgEl('rect', { fill: '#F2EEE6' }, g);
    const hombros = svgEl('rect', { fill: 'url(#st7_roja)' }, g);
    const cabeza = svgEl('circle', { r: 17, fill: '#FFFFFF' }, g);

    function armarNodo(cx, cy, color, num, titulo, dato, tx, ty, align = 'start') {
      const gn = svgEl('g', { opacity: 0 }, g);
      const anillo = svgEl('circle', { cx, cy, r: 22, fill: 'none', stroke: color, 'stroke-width': 2.5, 'stroke-dasharray': '5 4' }, gn);
      svgEl('circle', { cx, cy, r: 6, fill: color }, gn);
      svgEl('line', { x1: cx, y1: cy, x2: tx, y2: ty, stroke: color, 'stroke-width': 1.8, opacity: 0.8 }, gn);
      const dx = align === 'end' ? -8 : 8;
      const tNum = svgEl('text', { x: tx + dx, y: ty - 14, 'text-anchor': align, 'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 15, fill: color }, gn);
      tNum.textContent = num;
      const tTit = svgEl('text', { x: tx + dx, y: ty + 8, 'text-anchor': align, 'font-family': 'Montserrat, sans-serif', 'font-weight': 900, 'font-size': 22, fill: '#FFFFFF' }, gn);
      tTit.textContent = titulo;
      const tDat = svgEl('text', { x: tx + dx, y: ty + 30, 'text-anchor': align, 'font-family': 'JetBrains Mono, monospace', 'font-weight': 700, 'font-size': 15, fill: '#B6B8C8' }, gn);
      tDat.textContent = dato;
      return { gn, anillo };
    }
    // Posiciones finales del cuerpo: centro (-40, 650)
    const nodoHom = armarNodo(-40, 616, C_PENAL.bermellon, 'PISTA 03', 'HOMBRO', 'apertura 18°', 150, 500);
    const nodoCad = armarNodo(-40, 690, '#4A60FF', 'PISTA 02', 'CADERA', 'rotación +42°', 170, 640);
    const nodoPie = armarNodo(32, 768, C_PENAL.lima, 'PISTA 01', 'PIE DE APOYO', 'apunta → 28° DER', -150, 826, 'end');

    // Predicción final (arriba, lejos de subtítulos)
    const gPred = svgEl('g', { transform: 'translate(0, 300)', opacity: 0 }, g);
    svgEl('rect', { x: -245, y: -22, width: 490, height: 42, rx: 8, fill: '#151620', stroke: C_PENAL.lima, 'stroke-width': 1.6 }, gPred);
    const txtPred = svgEl('text', { x: 0, y: 6, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 16, fill: C_PENAL.lima }, gPred);

    const fx = crearFXPantalla(ctx);
    return {
      atmosfera, lineaScan, fantasmas, piernaApoyo, piernaTiro, pie, cadera, torso, hombros, cabeza,
      nodoPie, nodoCad, nodoHom, gPred, txtPred, fx,
    };
  },
  render(o, t, { duracion }) {
    o.atmosfera.actualizar(t);
    const pCarrera = tramo(t, 0.0, duracion * 0.52, ease.out);
    const pPie = tramo(t, duracion * 0.42, duracion * 0.60, ease.out);
    const pCad = tramo(t, duracion * 0.56, duracion * 0.74, ease.out);
    const pHom = tramo(t, duracion * 0.70, duracion * 0.86, ease.out);
    const pPred = tramo(t, duracion * 0.80, duracion * 0.96, ease.out);

    const yScan = 340 + ((Math.sin(t * 2.4) + 1) / 2) * 500;
    o.lineaScan.setAttribute('y1', yScan.toFixed(1));
    o.lineaScan.setAttribute('y2', yScan.toFixed(1));

    // Posición del centro del cuerpo a lo largo de la curva de carrera
    const u = pCarrera;
    const bx = lerp(-215, -40, u) + Math.sin(u * Math.PI) * 28;
    const by = lerp(470, 650, u);
    const sway = Math.sin(t * 6) * 2 * (1 - u);

    // Ángulos: los hombros y caderas rotan durante la carrera hasta su pose final
    const angHom = lerp(-4, -18, ease.inOut(u));
    const angCad = lerp(6, 42, ease.inOut(u));

    // Cuerpo grande y limpio: hombros, tronco y caderas como cápsulas (sin piernas)
    ponerBarra(o.hombros, bx, by - 34 + sway, 128, 36, angHom);
    ponerBarra(o.torso, bx, by + sway, 40, 84, angHom * 0.5);
    ponerBarra(o.cadera, bx, by + 40 + sway, 98, 34, angCad);
    o.cabeza.setAttribute('cx', (bx - 2).toFixed(1));
    o.cabeza.setAttribute('cy', (by - 34 + sway).toFixed(1));
    o.cabeza.setAttribute('r', '22');

    // Solo el pie de apoyo (cápsula lima) junto al balón
    ponerBarra(o.piernaApoyo, -999, -999, 1, 1, 0);
    ponerBarra(o.piernaTiro, -999, -999, 1, 1, 0);
    const fx0 = bx + 72;
    const fy0 = by + 118;
    ponerBarra(o.pie, fx0 + 4, fy0 + 2, 64, 22, 8);

    // Fantasmas de la carrera (estela)
    o.fantasmas.forEach((f, i) => {
      const uu = Math.max(0, u - (i + 1) * 0.14);
      const gx = lerp(-215, -40, uu) + Math.sin(uu * Math.PI) * 28;
      const gy = lerp(470, 650, uu);
      ponerBarra(f, gx, gy - 34, 128, 36, angHom);
      f.setAttribute('opacity', (u > 0.05 && u < 0.98 ? 0.22 - i * 0.045 : 0).toFixed(2));
    });

    for (const [nd, pr] of [[o.nodoPie, pPie], [o.nodoCad, pCad], [o.nodoHom, pHom]]) {
      nd.gn.setAttribute('opacity', pr.toFixed(2));
      nd.anillo.setAttribute('r', (18 + Math.sin(t * 7) * 4 + (1 - pr) * 18).toFixed(1));
    }

    o.gPred.setAttribute('opacity', pPred.toFixed(2));
    o.txtPred.textContent = escribirTexto('LECTURA COMPLETADA → TIRO A LA DERECHA', pPred);
  },
});
