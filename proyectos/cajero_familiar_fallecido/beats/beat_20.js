// beat_20 — «¿TÚ QUÉ HARÍAS?» · Acto 4: balanza polarizada A: SACAR HOY vs B: ESPERAR MESES + flecha hacia comentarios.
import { ease, tramo, mezcla, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_CAJERO, PALETA_POR_BEAT, transicionBeatNumero, poblarFondoCajero,
  grupoPapel, ponerGrupo, sombraPapel, textoSvg, svgEl,
} from '../utileria/escenaCajero.js';

function armarDilemaAB(padre) {
  const g = grupoPapel(padre, 360, 585);

  // Viga de balanza polarizada central
  const gPilar = svgEl('g', {}, g);
  svgEl('rect', { x: -12, y: -115, width: 24, height: 175, rx: 8, fill: C_CAJERO.tinta }, gPilar);
  svgEl('rect', { x: -72, y: 48, width: 144, height: 22, rx: 10, fill: C_CAJERO.tinta }, gPilar);
  const gViga = svgEl('g', { transform: 'translate(0, -100)' }, g);
  svgEl('line', { x1: -165, y1: 0, x2: 165, y2: 0, stroke: C_CAJERO.tinta, 'stroke-width': 12, 'stroke-linecap': 'round' }, gViga);
  svgEl('circle', { cx: 0, cy: 0, r: 16, fill: C_CAJERO.doradoRes, stroke: C_CAJERO.tinta, 'stroke-width': 5 }, gViga);

  // Botón A: SACAR HOY (izquierda)
  const gBtnA = svgEl('g', { transform: 'translate(-155, -18)', opacity: 0 }, g);
  sombraPapel(gBtnA, -120, -68, 240, 136, 22, 6, 8);
  svgEl('rect', { x: -120, y: -68, width: 240, height: 136, rx: 22, fill: C_CAJERO.rojo, stroke: C_CAJERO.tinta, 'stroke-width': 6 }, gBtnA);
  textoSvg(gBtnA, 'OPCIÓN A', { x: 0, y: -22, fs: 20, color: C_CAJERO.ambarClaro });
  textoSvg(gBtnA, 'SACAR HOY', { x: 0, y: 24, fs: 30, color: C_CAJERO.blanco });

  // Botón B: ESPERAR MESES (derecha)
  const gBtnB = svgEl('g', { transform: 'translate(155, -18)', opacity: 0 }, g);
  sombraPapel(gBtnB, -120, -68, 240, 136, 22, 6, 8);
  svgEl('rect', { x: -120, y: -68, width: 240, height: 136, rx: 22, fill: C_CAJERO.verdeRes, stroke: C_CAJERO.tinta, 'stroke-width': 6 }, gBtnB);
  textoSvg(gBtnB, 'OPCIÓN B', { x: 0, y: -22, fs: 20, color: C_CAJERO.verdeClaro });
  textoSvg(gBtnB, 'ESPERAR MESES', { x: 0, y: 24, fs: 26, color: C_CAJERO.blanco });

  // Caja de comentarios abajo + flecha vibrante
  const gCom = svgEl('g', { transform: 'translate(0, 152)', opacity: 0 }, g);
  sombraPapel(gCom, -195, -42, 390, 84, 18, 5, 7);
  svgEl('rect', { x: -195, y: -42, width: 390, height: 84, rx: 18, fill: C_CAJERO.blanco, stroke: C_CAJERO.azulSocial, 'stroke-width': 5.5 }, gCom);
  textoSvg(gCom, 'DIME EN COMENTARIOS: ¿A o B?', { x: 0, y: 8, fs: 22, color: C_CAJERO.azulSocial });

  const gFlecha = svgEl('g', { transform: 'translate(0, 88)', opacity: 0 }, g);
  svgEl('polygon', { points: '-18,-18 18,-18 18,4 36,4 0,34 -36,4 -18,4', fill: C_CAJERO.azulSocial, stroke: C_CAJERO.tinta, 'stroke-width': 4, 'stroke-linejoin': 'round' }, gFlecha);

  return { el: g, gViga, gBtnA, gBtnB, gCom, gFlecha };
}

export const beat20 = componerBeatPapel2D({
  numero: 20,
  anclas: ANCLAS,
  fondo: PALETA_POR_BEAT[20].fondo,
  titular: {
    texto: '¿TÚ QUÉ HARÍAS?',
    palabraAcento: 'HARÍAS?',
    colorAcento: C_CAJERO.azulSocial,
    y: 148,
  },
  bomba: {
    texto: '¿A o B?',
    fondo: C_CAJERO.doradoRes,
    color: C_CAJERO.tinta,
    t: 4.94,
    y: 290,
  },
  transicion: transicionBeatNumero(20),
  construir({ capas }) {
    const amb = poblarFondoCajero(capas, 20, { semilla: 200 });
    const ab = armarDilemaAB(capas.heroe);
    return { amb, ab };
  },
  render(o, t, { sfx }) {
    const tInt = sfx('banco_cc0/interruptor_01', 0.04);
    const tBal = sfx('escoba_barrido', 1.78);
    const tClick = sfx('click_ui', 4.94);
    const tVibra = sfx('telefono_vibra', 6.88);

    o.amb.animar(t);

    const qEnt = tramo(t, tInt, tInt + 0.42, ease.back);
    const qBal = t >= tBal - 0.05 ? tramo(t, tBal - 0.05, tBal + 0.5, ease.back) : 0;
    const qClick = t >= tClick - 0.05 ? tramo(t, tClick - 0.05, tClick + 0.45, ease.out) : 0;
    const qVib = t >= tVibra - 0.05 ? tramo(t, tVibra - 0.05, tVibra + 0.35, ease.back) : 0;

    ponerGrupo(o.ab.el, { x: 360, y: 585 + Math.sin(t * 2.0) * 4, s: qEnt });

    const oscBal = Math.sin(t * 3.4) * (4 + qClick * 7);
    o.ab.gViga.setAttribute('transform', `translate(0, -108) rotate(${oscBal.toFixed(1)})`);

    const dyA = oscBal * -2.2;
    const dyB = oscBal * 2.2;
    const pulsoA = qClick > 0 ? 1 + 0.06 * Math.max(0, Math.sin(t * 5.2)) : 1;
    const pulsoB = qClick > 0 ? 1 + 0.06 * Math.max(0, -Math.sin(t * 5.2)) : 1;

    o.ab.gBtnA.style.opacity = String(t >= tBal - 0.04 ? qBal.toFixed(2) : '0');
    o.ab.gBtnA.setAttribute('transform', `translate(${mezcla(-240, -155, qBal).toFixed(1)}, ${(-22 + dyA).toFixed(1)}) scale(${(qBal * pulsoA).toFixed(3)})`);

    o.ab.gBtnB.style.opacity = String(t >= tBal - 0.04 ? qBal.toFixed(2) : '0');
    o.ab.gBtnB.setAttribute('transform', `translate(${mezcla(240, 155, qBal).toFixed(1)}, ${(-22 + dyB).toFixed(1)}) scale(${(qBal * pulsoB).toFixed(3)})`);

    o.ab.gCom.style.opacity = String(t >= tVibra - 0.04 ? qVib.toFixed(2) : '0');
    o.ab.gCom.setAttribute('transform', `translate(${(Math.sin(t * 42) * 3 * qVib).toFixed(1)}, 154) scale(${(0.85 + 0.15 * qVib).toFixed(3)})`);

    o.ab.gFlecha.style.opacity = String(t >= tVibra - 0.04 ? qVib.toFixed(2) : '0');
    o.ab.gFlecha.setAttribute('transform', `translate(0, ${(82 + Math.sin(t * 14) * 8).toFixed(1)}) scale(${qVib.toFixed(3)})`);
  },
});
