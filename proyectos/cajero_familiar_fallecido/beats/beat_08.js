// beat_08 — «ALERTA 2: SEGUROS» · Acto 2: póliza SEGURO DE VIDA -> tijeras cortan tarjeta -> campana roja.
import { ease, tramo, mezcla, lim, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_CAJERO, PALETA_POR_BEAT, transicionBeatNumero, poblarFondoCajero,
  grupoPapel, ponerGrupo, sombraPapel, textoSvg, svgEl,
} from '../utileria/escenaCajero.js';

function armarSegurosYAlarma(padre) {
  const g = grupoPapel(padre, 360, 585);

  // Póliza SEGURO DE VIDA a la izquierda
  const gPoliza = svgEl('g', { transform: 'translate(-115, -35) rotate(-4)' }, g);
  sombraPapel(gPoliza, -125, -155, 250, 310, 18, 6, 8);
  svgEl('rect', { x: -125, y: -155, width: 250, height: 310, rx: 18, fill: C_CAJERO.blanco, stroke: C_CAJERO.tinta, 'stroke-width': 6 }, gPoliza);
  svgEl('rect', { x: -125, y: -155, width: 250, height: 54, rx: 14, fill: C_CAJERO.azul, stroke: C_CAJERO.tinta, 'stroke-width': 5 }, gPoliza);
  textoSvg(gPoliza, 'SEGURO', { x: 0, y: -120, fs: 24, color: C_CAJERO.blanco });
  textoSvg(gPoliza, 'DE VIDA', { x: 0, y: -64, fs: 28, color: C_CAJERO.azul });
  svgEl('path', { d: 'M0,-42 L34,-28 L34,0 Q34,26 0,38 Q-34,26 -34,0 L-34,-28 Z', fill: C_CAJERO.oro, stroke: C_CAJERO.tinta, 'stroke-width': 4.5 }, gPoliza);
  textoSvg(gPoliza, 'RECLAMO', { x: 0, y: 82, fs: 22, color: C_CAJERO.rojo });
  svgEl('line', { x1: -85, y1: 112, x2: 85, y2: 112, stroke: C_CAJERO.grisClaro, 'stroke-width': 8, 'stroke-linecap': 'round' }, gPoliza);

  // Tarjeta cortada en dos mitades + tijeras a la derecha
  const gTarj = svgEl('g', { transform: 'translate(135, 80)' }, g);
  const gMitIzq = svgEl('g', {}, gTarj);
  svgEl('path', { d: 'M-110,-52 L10,-52 L-8,52 L-110,52 Z', fill: C_CAJERO.azul, stroke: C_CAJERO.tinta, 'stroke-width': 5 }, gMitIzq);
  svgEl('rect', { x: -90, y: -28, width: 32, height: 22, rx: 4, fill: C_CAJERO.oro, stroke: C_CAJERO.tinta, 'stroke-width': 2.5 }, gMitIzq);
  const gMitDer = svgEl('g', {}, gTarj);
  svgEl('path', { d: 'M14,-52 L110,-52 L110,52 L-4,52 Z', fill: C_CAJERO.rojo, stroke: C_CAJERO.tinta, 'stroke-width': 5 }, gMitDer);
  textoSvg(gMitDer, 'LOCK', { x: 54, y: 12, fs: 20, color: C_CAJERO.blanco });

  // Tijeras animadas
  const gTijeras = svgEl('g', { transform: 'translate(135, 80)' }, g);
  const hojaA = svgEl('path', { d: 'M0,0 L-68,-44 L-58,-54 L8,-6 Z', fill: '#CBD5E1', stroke: C_CAJERO.tinta, 'stroke-width': 4 }, gTijeras);
  const hojaB = svgEl('path', { d: 'M0,0 L-68,44 L-58,54 L8,6 Z', fill: '#94A3B8', stroke: C_CAJERO.tinta, 'stroke-width': 4 }, gTijeras);
  svgEl('circle', { cx: 30, cy: -22, r: 16, fill: 'none', stroke: C_CAJERO.rojo, 'stroke-width': 6 }, gTijeras);
  svgEl('circle', { cx: 30, cy: 22, r: 16, fill: 'none', stroke: C_CAJERO.rojo, 'stroke-width': 6 }, gTijeras);
  svgEl('circle', { cx: 0, cy: 0, r: 7, fill: C_CAJERO.tinta }, gTijeras);

  // Campana de alarma roja arriba a la derecha
  const gCampana = svgEl('g', { transform: 'translate(145, -110)', opacity: 0 }, g);
  const ondas = svgEl('g', {}, gCampana);
  svgEl('path', { d: 'M-82,-22 Q-98,0 -82,22 M82,-22 Q98,0 82,22', fill: 'none', stroke: C_CAJERO.rojo, 'stroke-width': 6, 'stroke-linecap': 'round' }, ondas);
  svgEl('path', { d: 'M-52,32 L-40,-34 Q0,-74 40,-34 L52,32 Z', fill: C_CAJERO.rojo, stroke: C_CAJERO.tinta, 'stroke-width': 6, 'stroke-linejoin': 'round' }, gCampana);
  svgEl('rect', { x: -64, y: 30, width: 128, height: 22, rx: 11, fill: C_CAJERO.oro, stroke: C_CAJERO.tinta, 'stroke-width': 5 }, gCampana);
  svgEl('circle', { cx: 0, cy: 60, r: 14, fill: C_CAJERO.tinta }, gCampana);

  // Etiqueta BLOQUEO sobre el escritorio
  const gBloq = svgEl('g', { transform: 'translate(0, 195)', opacity: 0 }, g);
  sombraPapel(gBloq, -165, -30, 330, 60, 14, 5, 6);
  svgEl('rect', { x: -165, y: -30, width: 330, height: 60, rx: 14, fill: C_CAJERO.tinta, stroke: C_CAJERO.rojo, 'stroke-width': 4 }, gBloq);
  textoSvg(gBloq, 'TARJETAS BLOQUEADAS', { x: 0, y: 9, fs: 24, color: C_CAJERO.oro });

  return { el: g, gPoliza, gMitIzq, gMitDer, gTijeras, hojaA, hojaB, gCampana, ondas, gBloq };
}

export const beat08 = componerBeatPapel2D({
  numero: 8,
  anclas: ANCLAS,
  fondo: PALETA_POR_BEAT[8].fondo,
  titular: {
    texto: 'ALERTA 2: SEGUROS',
    palabraAcento: 'SEGUROS',
    colorAcento: C_CAJERO.rojo,
    y: 148,
  },
  bomba: {
    texto: 'ALERTA #2',
    fondo: C_CAJERO.rojo,
    color: C_CAJERO.blanco,
    t: 6.86,
    y: 290,
  },
  transicion: transicionBeatNumero(8),
  construir({ capas }) {
    const amb = poblarFondoCajero(capas, 8, { semilla: 88 });
    const seg = armarSegurosYAlarma(capas.heroe);
    return { amb, seg };
  },
  render(o, t, { sfx }) {
    const tAct = sfx('banco_cc0/ui_activar_01', 0.04);
    const tPapel = sfx('banco_cc0/papel_01', 2.11);
    const tCorte = sfx('rasgado_ticket', 4.49);
    const tCamp = sfx('anillo_tintineo', 6.86);
    const tBloq = sfx('banco_cc0/impacto_madera_01', 8.01);

    o.amb.animar(t);

    const qEnt = tramo(t, tAct, tAct + 0.45, ease.back);
    const qPol = t >= tPapel - 0.05 ? tramo(t, tPapel - 0.05, tPapel + 0.45, ease.back) : 0;
    const qCorte = t >= tCorte - 0.05 ? tramo(t, tCorte - 0.05, tCorte + 0.55, ease.back) : 0;
    const qCamp = t >= tCamp - 0.05 ? tramo(t, tCamp - 0.05, tCamp + 0.40, ease.back) : 0;
    const qBloq = t >= tBloq - 0.05 ? tramo(t, tBloq - 0.05, tBloq + 0.35, ease.back) : 0;

    ponerGrupo(o.seg.el, { x: 360, y: 575 + Math.sin(t * 2.1) * 4, s: qEnt });

    o.seg.gPoliza.setAttribute('transform', `translate(${mezcla(-140, -125, qPol).toFixed(1)}, -35) rotate(${(-4 + Math.sin(t * 2.2) * 2).toFixed(2)}) scale(${mezcla(0.92, 1.0, qPol).toFixed(3)})`);

    // Tarjeta partida y tijeras
    const sep = qCorte * 26;
    o.seg.gMitIzq.setAttribute('transform', `translate(${(-sep).toFixed(1)}, ${(qCorte * 10).toFixed(1)}) rotate(${(-qCorte * 12).toFixed(1)})`);
    o.seg.gMitDer.setAttribute('transform', `translate(${sep.toFixed(1)}, ${(-qCorte * 8).toFixed(1)}) rotate(${(qCorte * 12).toFixed(1)})`);
    const angTij = qCorte > 0.05 ? (1 - Math.sin(Math.min(1, qCorte) * Math.PI)) * 18 : 22;
    o.seg.gTijeras.setAttribute('transform', `translate(${mezcla(210, 128, qCorte).toFixed(1)}, ${mezcla(95, 75, qCorte).toFixed(1)})`);
    o.seg.hojaA.setAttribute('transform', `rotate(${(-angTij).toFixed(1)})`);
    o.seg.hojaB.setAttribute('transform', `rotate(${angTij.toFixed(1)})`);

    // Campana roja repicando en F3
    const ringRot = t >= tCamp ? Math.sin(t * 28) * 14 : 0;
    o.seg.gCampana.setAttribute('transform', `translate(145, -108) rotate(${ringRot.toFixed(1)}) scale(${(qCamp * (1 + 0.06 * Math.sin(t * 10))).toFixed(3)})`);
    o.seg.gCampana.style.opacity = String(t >= tCamp - 0.04 ? qCamp.toFixed(2) : '0');
    o.seg.ondas.setAttribute('opacity', String((0.45 + 0.55 * Math.sin(t * 16)).toFixed(2)));

    // Bloqueo en escritorio
    o.seg.gBloq.style.opacity = String(t >= tBloq - 0.04 ? qBloq.toFixed(2) : '0');
    o.seg.gBloq.setAttribute('transform', `translate(0, ${mezcla(230, 196, qBloq).toFixed(1)}) scale(${mezcla(1.2, 1.0, qBloq).toFixed(3)})`);
  },
});
