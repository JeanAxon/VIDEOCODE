// beat_06 — «¿QUIÉN DA EL AVISO?» · Acto 2: banco con megáfono ? + 3 fichas Solari (1,2,3) + sirenas rojas.
import { ease, tramo, mezcla, lim, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_CAJERO, PALETA_POR_BEAT, transicionBeatNumero, poblarFondoCajero,
  grupoPapel, ponerGrupo, sombraPapel, textoSvg, svgEl,
} from '../utileria/escenaCajero.js';

function armarTresAlertas(padre) {
  const g = grupoPapel(padre, 360, 585);

  // Banco + megáfono ? en la parte superior del área héroe
  const gBanco = svgEl('g', { transform: 'translate(0, -135)' }, g);
  sombraPapel(gBanco, -155, -80, 210, 145, 16, 6, 8);
  svgEl('rect', { x: -155, y: -80, width: 210, height: 145, rx: 16, fill: C_CAJERO.azul, stroke: C_CAJERO.tinta, 'stroke-width': 6 }, gBanco);
  textoSvg(gBanco, 'BANCO', { x: -50, y: -12, fs: 30, color: C_CAJERO.blanco });
  textoSvg(gBanco, '?', { x: -50, y: 42, fs: 52, color: C_CAJERO.oro });

  const gMega = svgEl('g', { transform: 'translate(128, -10)' }, gBanco);
  svgEl('polygon', { points: '-38,-18 44,-54 44,44 -38,14', fill: C_CAJERO.oro, stroke: C_CAJERO.tinta, 'stroke-width': 5, 'stroke-linejoin': 'round' }, gMega);
  svgEl('rect', { x: -56, y: -12, width: 26, height: 30, rx: 6, fill: C_CAJERO.rojo, stroke: C_CAJERO.tinta, 'stroke-width': 4 }, gMega);
  textoSvg(gMega, '?!', { x: 82, y: 6, fs: 38, color: C_CAJERO.rojo });

  // Tres fichas inferiores: 1 (REGISTRO), 2 (SEGUROS), 3 (FAMILIA)
  const fichasMeta = [
    { num: '1', label: 'REGISTRO', x: -190 },
    { num: '2', label: 'SEGUROS', x: 0 },
    { num: '3', label: 'FAMILIA', x: 190 },
  ];
  const fichas = fichasMeta.map((fm) => {
    const gf = svgEl('g', { transform: `translate(${fm.x}, 110)` }, g);
    sombraPapel(gf, -80, -100, 160, 215, 18, 5, 7);
    svgEl('rect', { x: -80, y: -100, width: 160, height: 215, rx: 18, fill: C_CAJERO.blanco, stroke: C_CAJERO.tinta, 'stroke-width': 6 }, gf);
    const luz = svgEl('circle', { cx: 0, cy: -106, r: 22, fill: C_CAJERO.rojo, stroke: C_CAJERO.tinta, 'stroke-width': 4, opacity: 0 }, gf);
    svgEl('rect', { x: -50, y: -68, width: 100, height: 74, rx: 12, fill: C_CAJERO.tinta }, gf);
    const txtNum = textoSvg(gf, '?', { x: 0, y: -16, fs: 48, color: C_CAJERO.oro, mono: true });
    const txtSub = textoSvg(gf, fm.label, { x: 0, y: 42, fs: 19, color: C_CAJERO.azul });
    const gMini = svgEl('g', { transform: 'translate(0, 78)', opacity: 0 }, gf);
    if (fm.num === '1') {
      svgEl('rect', { x: -24, y: -16, width: 48, height: 32, rx: 5, fill: C_CAJERO.azulClaro, stroke: C_CAJERO.tinta, 'stroke-width': 3 }, gMini);
      svgEl('line', { x1: -14, y1: -4, x2: 14, y2: -4, stroke: C_CAJERO.rojo, 'stroke-width': 4 }, gMini);
      svgEl('line', { x1: -14, y1: 6, x2: 8, y2: 6, stroke: C_CAJERO.tinta, 'stroke-width': 3 }, gMini);
    } else if (fm.num === '2') {
      svgEl('path', { d: 'M0,-18 L22,-10 L22,4 Q22,18 0,24 Q-22,18 -22,4 L-22,-10 Z', fill: C_CAJERO.oro, stroke: C_CAJERO.tinta, 'stroke-width': 3 }, gMini);
      svgEl('path', { d: 'M-8,2 L-2,8 L10,-6', fill: 'none', stroke: C_CAJERO.tinta, 'stroke-width': 3.5, 'stroke-linecap': 'round' }, gMini);
    } else {
      svgEl('circle', { cx: -14, cy: -6, r: 9, fill: C_CAJERO.rojo, stroke: C_CAJERO.tinta, 'stroke-width': 2.5 }, gMini);
      svgEl('circle', { cx: 14, cy: -6, r: 9, fill: C_CAJERO.azul, stroke: C_CAJERO.tinta, 'stroke-width': 2.5 }, gMini);
      svgEl('path', { d: 'M-26,16 Q-14,4 -2,16 M2,16 Q14,4 26,16', fill: 'none', stroke: C_CAJERO.tinta, 'stroke-width': 3.5, 'stroke-linecap': 'round' }, gMini);
    }
    return { gf, luz, txtNum, txtSub, gMini, num: fm.num, x: fm.x };
  });

  return { el: g, gMega, fichas };
}

export const beat06 = componerBeatPapel2D({
  numero: 6,
  anclas: ANCLAS,
  fondo: PALETA_POR_BEAT[6].fondo,
  titular: {
    texto: '¿QUIÉN DA EL AVISO?',
    palabraAcento: 'AVISO?',
    colorAcento: C_CAJERO.rojo,
    y: 148,
  },
  bomba: {
    texto: '3 ALERTAS',
    fondo: C_CAJERO.rojo,
    color: C_CAJERO.blanco,
    t: 4.35,
    y: 290,
  },
  transicion: transicionBeatNumero(6),
  construir({ capas, ctx }) {
    const amb = poblarFondoCajero(capas, 6, { semilla: 66 });
    const alertas = armarTresAlertas(capas.heroe);
    const fx = crearFXPantalla(null, { ctx });
    return { amb, alertas, fx };
  },
  render(o, t, { sfx, duracion }) {
    const tPop = sfx('banco_cc0/pop_entrada_01', 0.04);
    const tWhoosh = sfx('whoosh_entrada', 1.76);
    const tFlip = sfx('solari_flip', 4.35);
    const tIcon = sfx('banco_cc0/pop_01', 5.69);
    const tSirena = sfx('alerta_ping', 7.45);

    o.amb.animar(t);

    const qEnt = tramo(t, tPop, tPop + 0.45, ease.back);
    const qFichas = tramo(t, tWhoosh - 0.05, tWhoosh + 0.55, ease.back);
    const qFlip = tramo(t, tFlip - 0.05, tFlip + 0.45, ease.back);
    const qIcon = tramo(t, tIcon - 0.05, tIcon + 0.45, ease.back);
    const qSirena = tramo(t, tSirena - 0.05, tSirena + 0.35, ease.out);

    ponerGrupo(o.alertas.el, { x: 360, y: 585 + Math.sin(t * 2.0) * 4, s: qEnt });
    o.alertas.gMega.setAttribute('transform', `translate(128, -10) rotate(${(Math.sin(t * 5) * 6).toFixed(1)})`);

    o.alertas.fichas.forEach((f, i) => {
      const qF = lim(qFichas * 1.4 - i * 0.2);
      const scaleX = qFlip > 0.02 && qFlip < 0.98 ? Math.abs(Math.cos(qFlip * Math.PI)) : 1;
      const yOff = 110 + Math.sin(t * 3.2 + i * 1.2) * 5;
      f.gf.setAttribute('transform', `translate(${f.x}, ${yOff.toFixed(1)}) scale(${(qF * scaleX).toFixed(3)}, ${qF.toFixed(3)})`);
      f.gf.style.opacity = String(qF.toFixed(2));
      f.txtNum.textContent = qFlip >= 0.5 ? f.num : '?';
      f.txtSub.style.opacity = String(qIcon.toFixed(2));
      f.gMini.style.opacity = String(qIcon.toFixed(2));
      f.gMini.setAttribute('transform', `translate(0, 78) scale(${(0.75 + 0.25 * qIcon).toFixed(3)})`);
      const blink = qSirena > 0 ? 0.5 + 0.5 * Math.sin(t * 14 + i * 2.1) : 0;
      f.luz.setAttribute('opacity', String((qSirena * blink).toFixed(2)));
    });

    o.fx.lineasImpacto(t / duracion, { inicio: tSirena / duracion, duracion: 0.12, color: C_CAJERO.rojo });
  },
});
