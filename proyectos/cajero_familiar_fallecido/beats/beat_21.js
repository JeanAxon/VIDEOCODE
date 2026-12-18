// beat_21 — «PROTEGE TU DINERO» · Acto 4 cierre: + SEGUIR -> SIGUIENDO + reloj detenido + carpeta TU FAMILIA blindada.
import { ease, tramo, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_CAJERO, PALETA_POR_BEAT, transicionBeatNumero, poblarFondoCajero,
  grupoPapel, ponerGrupo, sombraPapel, textoSvg, svgEl,
} from '../utileria/escenaCajero.js';

function armarCierreProteccion(padre) {
  const g = grupoPapel(padre, 360, 585);

  // Botón superior + SEGUIR -> SIGUIENDO (con palomita SVG limpia, sin emoji Unicode)
  const gBtn = svgEl('g', { transform: 'translate(0, -120)' }, g);
  const gRayos = svgEl('g', { opacity: 0 }, gBtn);
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    svgEl('line', { x1: (Math.cos(a) * 145).toFixed(1), y1: (Math.sin(a) * 48).toFixed(1), x2: (Math.cos(a) * 182).toFixed(1), y2: (Math.sin(a) * 64).toFixed(1), stroke: C_CAJERO.doradoRes, 'stroke-width': 6, 'stroke-linecap': 'round' }, gRayos);
  }
  sombraPapel(gBtn, -155, -42, 310, 84, 42, 6, 8);
  const btnBg = svgEl('rect', { x: -155, y: -42, width: 310, height: 84, rx: 42, fill: C_CAJERO.azulSocial, stroke: C_CAJERO.tinta, 'stroke-width': 6 }, gBtn);
  const btnTxt = textoSvg(gBtn, '+ SEGUIR', { x: 0, y: 12, fs: 34, color: C_CAJERO.blanco });
  const gBtnCheck = svgEl('g', { transform: 'translate(106, 0)', opacity: 0 }, gBtn);
  svgEl('circle', { cx: 0, cy: 0, r: 17, fill: C_CAJERO.blanco }, gBtnCheck);
  svgEl('path', { d: 'M-8,1 L-2,7 L9,-6', fill: 'none', stroke: C_CAJERO.verdeRes, 'stroke-width': 4.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, gBtnCheck);

  // Abajo-izquierda: reloj que desacelera hasta detenerse en calma
  const gReloj = svgEl('g', { transform: 'translate(-145, 76)' }, g);
  sombraPapel(gReloj, -84, -84, 168, 168, 84, 5, 7);
  svgEl('circle', { cx: 0, cy: 0, r: 84, fill: C_CAJERO.blanco, stroke: C_CAJERO.tinta, 'stroke-width': 6 }, gReloj);
  svgEl('circle', { cx: 0, cy: 0, r: 68, fill: '#E8F7EE', stroke: C_CAJERO.verdeRes, 'stroke-width': 4 }, gReloj);
  const manecilla = svgEl('line', { x1: 0, y1: 0, x2: 0, y2: -50, stroke: C_CAJERO.tinta, 'stroke-width': 6.5, 'stroke-linecap': 'round' }, gReloj);
  svgEl('circle', { cx: 0, cy: 0, r: 9, fill: C_CAJERO.verdeRes }, gReloj);
  textoSvg(gReloj, 'EN CALMA', { x: 0, y: 112, fs: 19, color: C_CAJERO.verdeRes });

  // Abajo-derecha: carpeta TU FAMILIA blindada con candado verde luminoso debajo del texto
  const gCarpeta = svgEl('g', { transform: 'translate(105, 76)' }, g);
  sombraPapel(gCarpeta, -125, -88, 250, 176, 18, 6, 8);
  svgEl('path', { d: 'M-125,-72 Q-125,-88 -109,-88 L-15,-88 L4,-64 L109,-64 Q125,-64 125,-48 L125,72 Q125,88 109,88 L-109,88 Q-125,88 -125,72 Z', fill: C_CAJERO.doradoRes, stroke: C_CAJERO.tinta, 'stroke-width': 6 }, gCarpeta);
  textoSvg(gCarpeta, 'TU FAMILIA', { x: 0, y: -34, fs: 23, color: C_CAJERO.tinta });
  svgEl('line', { x1: -86, y1: -16, x2: 86, y2: -16, stroke: C_CAJERO.tinta, 'stroke-width': 3, opacity: 0.25 }, gCarpeta);

  // Candado verde luminoso sobre la zona inferior de la carpeta (sin tapar TU FAMILIA)
  const gCand = svgEl('g', { transform: 'translate(0, 38)', opacity: 0 }, gCarpeta);
  svgEl('path', { d: 'M-17,-14 L-17,-30 Q-17,-44 0,-44 Q17,-44 17,-30 L17,-14', fill: 'none', stroke: C_CAJERO.tinta, 'stroke-width': 7.5, 'stroke-linecap': 'round' }, gCand);
  svgEl('rect', { x: -28, y: -14, width: 56, height: 42, rx: 10, fill: C_CAJERO.verdeRes, stroke: C_CAJERO.tinta, 'stroke-width': 4.5 }, gCand);
  svgEl('path', { d: 'M-10,6 L-2,14 L12,-2', fill: 'none', stroke: C_CAJERO.blanco, 'stroke-width': 5.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, gCand);

  return { el: g, gBtn, gRayos, btnBg, btnTxt, gBtnCheck, gReloj, manecilla, gCarpeta, gCand };
}

export const beat21 = componerBeatPapel2D({
  numero: 21,
  anclas: ANCLAS,
  fondo: PALETA_POR_BEAT[21].fondo,
  titular: {
    texto: 'PROTEGE TU DINERO',
    palabraAcento: 'PROTEGE',
    colorAcento: C_CAJERO.verdeRes,
    y: 138,
  },
  bomba: {
    texto: '+ SEGUIR',
    fondo: C_CAJERO.azulSocial,
    color: C_CAJERO.blanco,
    t: 1.58,
    y: 298,
  },
  transicion: transicionBeatNumero(21),
  construir({ capas }) {
    const amb = poblarFondoCajero(capas, 21, { semilla: 211 });
    const cierre = armarCierreProteccion(capas.heroe);
    return { amb, cierre };
  },
  render(o, t, { sfx }) {
    const tOk = sfx('banco_cc0/ui_confirmar_01', 0.04);
    const tBrillo = sfx('banco_cc0/brillo_cristal_01', 1.58);
    const tReloj = sfx('tictac_reloj', 4.22);
    const tFeliz = sfx('cierre_feliz', 5.87);

    o.amb.animar(t);

    const qEnt = tramo(t, tOk, tOk + 0.42, ease.back);
    const qSeg = t >= tBrillo - 0.05 ? tramo(t, tBrillo - 0.05, tBrillo + 0.42, ease.back) : 0;
    const qReloj = t >= tReloj - 0.05 ? tramo(t, tReloj - 0.05, tFeliz, ease.out) : 0;
    const qFeliz = t >= tFeliz - 0.05 ? tramo(t, tFeliz - 0.05, tFeliz + 0.45, ease.back) : 0;

    ponerGrupo(o.cierre.el, { x: 360, y: 600 + Math.sin(t * 2.0) * 4, s: qEnt });

    // Botón + SEGUIR -> SIGUIENDO con palomita SVG
    const siguiendo = t >= tBrillo;
    const btnS = 1 + (qSeg > 0 ? 0.08 * Math.sin(Math.min(1, qSeg) * Math.PI) : 0);
    o.cierre.gBtn.setAttribute('transform', `translate(0, -120) scale(${btnS.toFixed(3)})`);
    o.cierre.btnBg.setAttribute('fill', siguiendo ? C_CAJERO.verdeRes : C_CAJERO.azulSocial);
    o.cierre.btnTxt.textContent = siguiendo ? 'SIGUIENDO' : '+ SEGUIR';
    o.cierre.btnTxt.setAttribute('x', siguiendo ? '-20' : '0');
    o.cierre.gBtnCheck.style.opacity = String(siguiendo ? Math.min(1, qSeg).toFixed(2) : '0');
    o.cierre.gRayos.style.opacity = String(t >= tBrillo - 0.04 ? (0.55 + 0.45 * Math.sin(t * 9) * qSeg).toFixed(2) : '0');

    // Reloj desacelera hasta detenerse en calma
    const progRel = t < tReloj ? t * 85 : tReloj * 85 + qReloj * 110;
    o.cierre.manecilla.setAttribute('transform', `rotate(${progRel.toFixed(1)})`);
    o.cierre.gReloj.setAttribute('transform', `translate(-145, ${(76 + Math.sin(t * 2.2) * 3).toFixed(1)}) scale(${(0.95 + 0.05 * qFeliz).toFixed(3)})`);

    // Carpeta blindada + candado verde en F3 (sin fantasma antes de tFeliz)
    o.cierre.gCarpeta.setAttribute('transform', `translate(105, ${(76 + Math.sin(t * 2.2 + 0.7) * 3).toFixed(1)}) scale(${(0.96 + 0.06 * qFeliz).toFixed(3)})`);
    o.cierre.gCand.style.opacity = String(t >= tFeliz - 0.04 ? qFeliz.toFixed(2) : '0');
    o.cierre.gCand.setAttribute('transform', `translate(0, 38) scale(${(0.75 + 0.25 * qFeliz).toFixed(3)})`);
  },
});
