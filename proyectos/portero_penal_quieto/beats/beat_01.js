// beat_01 — «NO MOVERSE» · Arranque explosivo (impacto a 0,32 s + doble atajada + 33% vs 14%) (Stupy Doo v5.4)
import { ease, tramo, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { C_PENAL, svgEl, poblarFondoStupy } from '../utileria/estadio.js';
import { armarPorteriaStudio, armarBalonFisicaStudio, escribirTexto } from '../utileria/stupy_morph.js';

export const beat01 = componerBeatPapel2D({
  numero: 1,
  anclas: ANCLAS,
  fondo: C_PENAL.obsidiana,
  velos: { color: C_PENAL.obsidiana, opacidadSup: 0.9, opacidadInf: 0.86 },
  titular: {
    texto: 'NO MOVERSE',
    palabraAcento: 'MOVERSE',
    relleno: '#FFFFFF',
    colorAcento: C_PENAL.bermellon,
    trazoColor: 'transparent',
    sobrio: true,
    fs: 58,
    y: 162,
  },
  bomba: false,
  camara: (_t, { duracion }) => ({
    zoom: [1.14, 1.02],
    rot: [-1.1, 0.5],
    orig: [360, 620],
    punch: [
      { t: 0.32, amp: 0.065 },
      { t: 1.80, amp: 0.055 },
      { t: duracion * 0.58, amp: 0.045 },
    ],
    sacudidas: [[0.32, 0.24, 7], [1.80, 0.22, 6]],
  }),
  transicion: false,
  construir({ ctx, capas }) {
    const atmosfera = poblarFondoStupy(capas, 'obsidiana', { semilla: 101 });
    const porteria = armarPorteriaStudio(capas.heroe, { prefijo: 'st1' });
    const balon = armarBalonFisicaStudio(porteria.gFrenteArco, { prefijo: 'st1', numFantasmas: 7 });

    // Onda expansiva y destello radial en el pecho del portero al atajar (0,32 s y 1,80 s)
    const ondaImp1 = svgEl('circle', { cx: 0, cy: 626, r: 16, fill: 'none', stroke: C_PENAL.lima, 'stroke-width': 4.5, opacity: 0 }, porteria.gFrenteArco);
    const ondaImp2 = svgEl('circle', { cx: 0, cy: 626, r: 16, fill: 'none', stroke: '#FFFFFF', 'stroke-width': 3, opacity: 0 }, porteria.gFrenteArco);
    const tagAtaja = svgEl('text', {
      x: 0, y: 472, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace',
      'font-weight': 800, 'font-size': 20, fill: C_PENAL.lima, opacity: 0,
    }, porteria.g);
    tagAtaja.textContent = 'ATAJADA · QUIETO AL CENTRO';

    const glowAzul = svgEl('ellipse', { cx: 0, cy: 640, rx: 240, ry: 75, fill: 'url(#st1_glow_azul)', opacity: 0 }, porteria.gFondoArco);
    const saltoDer = svgEl('rect', { x: -18, y: -195, width: 36, height: 195, rx: 18, fill: 'url(#st1_azul)', opacity: 0 }, porteria.gFondoArco);
    const saltoIzq = svgEl('rect', { x: -18, y: -195, width: 36, height: 195, rx: 18, fill: 'url(#st1_azul)', opacity: 0 }, porteria.gFondoArco);

    const leadTop = svgEl('text', { x: 0, y: 236, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 700, 'font-size': 20, fill: '#D4D4DC' }, porteria.g);
    const nota1 = svgEl('text', { x: 0, y: 270, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 700, 'font-size': 18, fill: C_PENAL.lima, opacity: 0.92 }, porteria.g);
    const nota2 = svgEl('text', { x: 0, y: 298, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 700, 'font-size': 16, fill: C_PENAL.grisTexto, opacity: 0.85 }, porteria.g);

    const gBarras = svgEl('g', { transform: 'translate(-292, 742)', opacity: 0 }, porteria.g);
    const l1 = svgEl('text', { x: 0, y: -6, 'font-family': 'JetBrains Mono, monospace', 'font-weight': 700, 'font-size': 18, fill: '#E5E5EE' }, gBarras);
    l1.textContent = 'quieto al centro';
    const b1 = svgEl('rect', { x: 0, y: 4, width: 8, height: 20, rx: 10, fill: C_PENAL.bermellon }, gBarras);
    const v1 = svgEl('text', { x: 260, y: 21, 'font-family': 'Montserrat, sans-serif', 'font-weight': 900, 'font-size': 28, fill: '#FFFFFF' }, gBarras);
    v1.textContent = '33%';

    const l2 = svgEl('text', { x: 0, y: 54, 'font-family': 'JetBrains Mono, monospace', 'font-weight': 700, 'font-size': 18, fill: C_PENAL.grisTexto }, gBarras);
    l2.textContent = 'lanzándose';
    const b2 = svgEl('rect', { x: 0, y: 64, width: 8, height: 20, rx: 10, fill: '#364BFF' }, gBarras);
    const v2 = svgEl('text', { x: 132, y: 81, 'font-family': 'Montserrat, sans-serif', 'font-weight': 900, 'font-size': 28, fill: '#FFFFFF' }, gBarras);
    v2.textContent = '14%';

    const ratioTag = svgEl('text', { x: 465, y: 48, 'font-family': 'Montserrat, sans-serif', 'font-weight': 900, 'font-size': 42, fill: C_PENAL.lima, opacity: 0 }, gBarras);
    ratioTag.textContent = '2,3×';

    const fx = crearFXPantalla(ctx);
    return {
      atmosfera, porteria, balon, ondaImp1, ondaImp2, tagAtaja,
      glowAzul, saltoDer, saltoIzq, leadTop, nota1, nota2, gBarras, b1, b2, v1, v2, ratioTag, fx,
    };
  },
  render(o, t, { duracion }) {
    o.atmosfera.actualizar(t);
    // Ritmo rápido desde el segundo 0: barra 33% entra a los 0,38 s, 2,3x entra en el 2do impacto (1,80 s), saltos cobalto a 2,65 s
    const pBar1 = tramo(t, 0.36, 1.35, ease.out);
    const pRatio = tramo(t, 1.78, 2.35, ease.out);
    const pSaltoDer = tramo(t, 2.60, 3.85, ease.out);
    const pBar2 = tramo(t, 2.70, 3.95, ease.out);
    const pSaltoIzq = tramo(t, 3.65, duracion * 0.94, ease.out);

    // Squash + vibración de red en ambos impactos (0,32 s y 1,80 s)
    const dt1 = Math.abs(t - 0.32);
    const dt2 = Math.abs(t - 1.80);
    const dtImp = Math.min(dt1, dt2);
    const squash = dtImp < 0.22 ? Math.cos((dtImp / 0.22) * (Math.PI / 2)) : 0;
    const shake = dtImp < 0.26 ? Math.sin(t * 48) * (1 - dtImp / 0.26) * 6.5 : 0;
    o.porteria.actualizar(0, { squash, shakeX: shake });
    o.balon.actualizar(t);

    // Ondas expansivas inmediatas al atajar (0,32..0,82 s y 1,80..2,30 s)
    const pOnda1 = t >= 0.32 && t <= 0.84 ? (t - 0.32) / 0.52 : -1;
    const pOnda2 = t >= 1.80 && t <= 2.32 ? (t - 1.80) / 0.52 : -1;
    const pOnda = pOnda2 >= 0 ? pOnda2 : pOnda1;
    if (pOnda >= 0) {
      o.ondaImp1.setAttribute('r', (18 + pOnda * 115).toFixed(1));
      o.ondaImp1.setAttribute('opacity', ((1 - pOnda) * 0.95).toFixed(2));
      o.ondaImp2.setAttribute('r', (12 + pOnda * 72).toFixed(1));
      o.ondaImp2.setAttribute('opacity', ((1 - pOnda) * 0.78).toFixed(2));
    } else {
      o.ondaImp1.setAttribute('opacity', '0');
      o.ondaImp2.setAttribute('opacity', '0');
    }

    const opTag = tramo(t, 0.32, 0.52) * (1 - tramo(t, 2.45, 2.85));
    o.tagAtaja.setAttribute('opacity', opTag.toFixed(2));
    o.tagAtaja.textContent = t >= 1.80 ? 'ATAJADA ×2 · MÁS DEL DOBLE' : 'ATAJADA · QUIETO AL CENTRO';

    // Textos ágiles desde el arranque
    o.leadTop.textContent = escribirTexto('si un portero elige', 0.25 + tramo(t, 0.0, 0.36) * 0.75);
    o.nota1.textContent = escribirTexto('según Bar-Eli y su equipo · 2007', tramo(t, 0.45, 1.35));
    o.nota2.textContent = escribirTexto('286 penales de primer nivel', tramo(t, 1.05, 1.95));

    o.glowAzul.setAttribute('opacity', (pSaltoDer * 0.58 + pSaltoIzq * 0.38).toFixed(2));
    o.saltoDer.setAttribute('transform', `translate(0, 706) rotate(${(pSaltoDer * 64).toFixed(1)})`);
    o.saltoDer.setAttribute('opacity', (pSaltoDer * 0.92).toFixed(2));
    o.saltoIzq.setAttribute('transform', `translate(0, 706) rotate(${(-pSaltoIzq * 64).toFixed(1)})`);
    o.saltoIzq.setAttribute('opacity', (pSaltoIzq * 0.92).toFixed(2));

    o.gBarras.setAttribute('opacity', Math.min(1, pBar1 * 2.5).toFixed(2));
    const w1 = 12 + pBar1 * 270;
    const w2 = 12 + pBar2 * 116;
    o.b1.setAttribute('width', w1.toFixed(1));
    o.v1.setAttribute('x', (w1 + 14).toFixed(1));
    o.b2.setAttribute('width', w2.toFixed(1));
    o.v2.setAttribute('x', (w2 + 14).toFixed(1));
    o.ratioTag.setAttribute('opacity', pRatio.toFixed(2));
    o.ratioTag.setAttribute('transform', `scale(${(0.82 + pRatio * 0.22).toFixed(3)})`);
  },
});
