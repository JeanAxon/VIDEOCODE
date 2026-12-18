// beat_13 — «HERENCIA CONGELADA» · Acto 3: bóveda cerrada -> candado hielo + balanza legal -> reparto herederos.
import { ease, tramo, mezcla, lim, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_CAJERO, PALETA_POR_BEAT, transicionBeatNumero, poblarFondoCajero,
  grupoPapel, ponerGrupo, sombraPapel, textoSvg, svgEl,
} from '../utileria/escenaCajero.js';

function armarHerenciaCongelada(padre) {
  const g = grupoPapel(padre, 360, 585);

  // Bóveda blindada con fajo dentro + puerta que cierra
  const gBoveda = svgEl('g', { transform: 'translate(0, -10)' }, g);
  sombraPapel(gBoveda, -135, -135, 270, 270, 28, 8, 10);
  svgEl('rect', { x: -135, y: -135, width: 270, height: 270, rx: 28, fill: '#94A3B8', stroke: C_CAJERO.tinta, 'stroke-width': 7 }, gBoveda);
  svgEl('rect', { x: -102, y: -102, width: 204, height: 204, rx: 18, fill: C_CAJERO.tinta }, gBoveda);
  // Fajo dentro
  svgEl('rect', { x: -64, y: -36, width: 128, height: 72, rx: 12, fill: C_CAJERO.verde, stroke: C_CAJERO.blanco, 'stroke-width': 3.5 }, gBoveda);
  textoSvg(gBoveda, '$5,000', { x: 0, y: 10, fs: 28, color: C_CAJERO.blanco, mono: true });

  // Puerta blindada que se cierra desde la izquierda
  const gPuerta = svgEl('g', { opacity: 0 }, gBoveda);
  svgEl('rect', { x: -112, y: -112, width: 224, height: 224, rx: 20, fill: '#CBD5E1', stroke: C_CAJERO.tinta, 'stroke-width': 6 }, gPuerta);
  const rueda = svgEl('g', {}, gPuerta);
  svgEl('circle', { cx: 0, cy: 0, r: 54, fill: C_CAJERO.acero, stroke: C_CAJERO.tinta, 'stroke-width': 5 }, rueda);
  for (let a = 0; a < 4; a += 1) {
    const rad = (a * Math.PI) / 2;
    svgEl('line', { x1: (-Math.cos(rad) * 46).toFixed(1), y1: (-Math.sin(rad) * 46).toFixed(1), x2: (Math.cos(rad) * 46).toFixed(1), y2: (Math.sin(rad) * 46).toFixed(1), stroke: C_CAJERO.tinta, 'stroke-width': 7, 'stroke-linecap': 'round' }, rueda);
  }
  svgEl('circle', { cx: 0, cy: 0, r: 16, fill: C_CAJERO.tinta }, rueda);

  // Candado de hielo
  const gHielo = svgEl('g', { transform: 'translate(75, -60)', opacity: 0 }, gBoveda);
  svgEl('polygon', { points: '-58,-48 -18,-90 22,-54 64,-82 74,-20 56,58 -52,58 -72,-8', fill: '#CBEBFB', stroke: C_CAJERO.acero, 'stroke-width': 5, opacity: 0.92 }, gHielo);
  svgEl('path', { d: 'M-22,-12 L-22,-36 Q-22,-56 0,-56 Q22,-56 22,-36 L22,-12', fill: 'none', stroke: C_CAJERO.tinta, 'stroke-width': 8, 'stroke-linecap': 'round' }, gHielo);
  svgEl('rect', { x: -34, y: -14, width: 68, height: 54, rx: 10, fill: C_CAJERO.acero, stroke: C_CAJERO.tinta, 'stroke-width': 5 }, gHielo);
  svgEl('circle', { cx: 0, cy: 12, r: 7, fill: C_CAJERO.blanco }, gHielo);

  // Balanza legal + 3 siluetas de herederos abajo/derecha
  const gBalanza = svgEl('g', { transform: 'translate(115, 78)', opacity: 0 }, g);
  svgEl('rect', { x: -64, y: 84, width: 128, height: 18, rx: 8, fill: C_CAJERO.cafe, stroke: C_CAJERO.tinta, 'stroke-width': 4 }, gBalanza);
  svgEl('rect', { x: -9, y: -64, width: 18, height: 150, rx: 6, fill: C_CAJERO.oro, stroke: C_CAJERO.tinta, 'stroke-width': 4 }, gBalanza);
  const gBrazo = svgEl('g', { transform: 'translate(0, -52)' }, gBalanza);
  svgEl('line', { x1: -118, y1: 0, x2: 118, y2: 0, stroke: C_CAJERO.tinta, 'stroke-width': 8, 'stroke-linecap': 'round' }, gBrazo);
  // Platillo izquierdo y derecho
  for (const px of [-110, 110]) {
    svgEl('line', { x1: px, y1: 0, x2: px - 24, y2: 56, stroke: C_CAJERO.tinta, 'stroke-width': 3 }, gBrazo);
    svgEl('line', { x1: px, y1: 0, x2: px + 24, y2: 56, stroke: C_CAJERO.tinta, 'stroke-width': 3 }, gBrazo);
    svgEl('path', { d: `M${px - 38},56 Q${px},78 ${px + 38},56 Z`, fill: C_CAJERO.oro, stroke: C_CAJERO.tinta, 'stroke-width': 4 }, gBrazo);
    svgEl('circle', { cx: px, cy: 44, r: 14, fill: C_CAJERO.acero, stroke: C_CAJERO.tinta, 'stroke-width': 3.5 }, gBrazo);
  }
  textoSvg(gBalanza, 'SUCESIÓN', { x: 0, y: 126, fs: 22, color: C_CAJERO.carmesi });

  // Tres monedas/siluetas repartidas en F3
  const gHer = svgEl('g', { transform: 'translate(-135, 138)', opacity: 0 }, g);
  for (let i = 0; i < 3; i += 1) {
    const hx = (i - 1) * 68;
    svgEl('circle', { cx: hx, cy: -16, r: 20, fill: C_CAJERO.acero, stroke: C_CAJERO.tinta, 'stroke-width': 4 }, gHer);
    svgEl('path', { d: `M${hx - 26},36 Q${hx - 26},8 ${hx},8 Q${hx + 26},8 ${hx + 26},36 Z`, fill: C_CAJERO.aceroClaro, stroke: C_CAJERO.tinta, 'stroke-width': 4 }, gHer);
    svgEl('circle', { cx: hx, cy: 52, r: 14, fill: C_CAJERO.oro, stroke: C_CAJERO.tinta, 'stroke-width': 3 }, gHer);
    textoSvg(gHer, '$', { x: hx, y: 58, fs: 18, color: C_CAJERO.tinta, mono: true });
  }

  return { el: g, gBoveda, gPuerta, rueda, gHielo, gBalanza, gBrazo, gHer };
}

export const beat13 = componerBeatPapel2D({
  numero: 13,
  anclas: ANCLAS,
  fondo: PALETA_POR_BEAT[13].fondo,
  titular: {
    texto: 'HERENCIA CONGELADA',
    palabraAcento: 'CONGELADA',
    colorAcento: C_CAJERO.acero,
    y: 148,
  },
  bomba: {
    texto: 'CONGELADA',
    fondo: C_CAJERO.acero,
    color: C_CAJERO.blanco,
    t: 2.03,
    y: 290,
  },
  transicion: transicionBeatNumero(13),
  construir({ capas, ctx }) {
    const amb = poblarFondoCajero(capas, 13, { semilla: 133 });
    const her = armarHerenciaCongelada(capas.heroe);
    const fx = crearFXPantalla(null, { ctx });
    return { amb, her, fx };
  },
  render(o, t, { sfx }) {
    const tAct = sfx('banco_cc0/ui_activar_01', 0.04);
    const tBov = sfx('puerta_boveda', 1.01);
    const tHielo = sfx('hielo_crujir', 2.03);
    const tBal = sfx('clank_metal', 4.20);
    const tMon = sfx('moneda_cae', 5.57);
    const tSuc = sfx('succion_boveda', 6.65);

    o.amb.animar(t);

    const qEnt = tramo(t, tAct, tAct + 0.42, ease.back);
    const qCierra = t >= tBov - 0.05 ? tramo(t, tBov - 0.05, tBov + 0.45, ease.back) : 0;
    const qHielo = t >= tHielo - 0.05 ? tramo(t, tHielo - 0.05, tHielo + 0.48, ease.back) : 0;
    const qBal = t >= tBal - 0.05 ? tramo(t, tBal - 0.05, tBal + 0.45, ease.back) : 0;
    const qMon = t >= tMon - 0.05 ? tramo(t, tMon - 0.05, tMon + 0.45, ease.back) : 0;
    const qSuc = t >= tSuc - 0.05 ? tramo(t, tSuc - 0.05, tSuc + 0.35, ease.out) : 0;

    ponerGrupo(o.her.el, { x: 360, y: 585 + Math.sin(t * 2.0) * 4, s: qEnt });

    // Bóveda se compacta a la izquierda-arriba cuando aparece la balanza
    const bovX = mezcla(0, -135, qBal);
    const bovY = mezcla(-10, -76, qBal);
    const bovS = mezcla(1.0, 0.72, qBal) * (1 - qSuc * 0.04);
    o.her.gBoveda.setAttribute('transform', `translate(${bovX.toFixed(1)}, ${bovY.toFixed(1)}) scale(${bovS.toFixed(3)})`);

    o.her.gPuerta.style.opacity = String(t >= tBov - 0.04 ? qCierra.toFixed(2) : '0');
    o.her.gPuerta.setAttribute('transform', `translate(${mezcla(-140, 0, qCierra).toFixed(1)}, 0)`);
    o.her.rueda.setAttribute('transform', `rotate(${(qCierra * 180 + qHielo * 45).toFixed(1)})`);

    o.her.gHielo.style.opacity = String(t >= tHielo - 0.04 ? qHielo.toFixed(2) : '0');
    o.her.gHielo.setAttribute('transform', `translate(75, -60) scale(${(qHielo * (1 + 0.05 * Math.sin(t * 7))).toFixed(3)})`);

    o.her.gBalanza.style.opacity = String(t >= tBal - 0.04 ? qBal.toFixed(2) : '0');
    o.her.gBalanza.setAttribute('transform', `translate(120, ${mezcla(120, 62, qBal).toFixed(1)}) scale(${(0.75 + 0.25 * qBal).toFixed(3)})`);
    o.her.gBrazo.setAttribute('transform', `translate(0, -52) rotate(${(Math.sin(t * 3.2) * 8).toFixed(1)})`);

    o.her.gHer.style.opacity = String(t >= tMon - 0.04 ? qMon.toFixed(2) : '0');
    o.her.gHer.setAttribute('transform', `translate(-135, ${(142 + Math.sin(t * 3.5) * 4).toFixed(1)}) scale(${qMon.toFixed(3)})`);

    o.fx.vigneta(lim(qHielo * 0.25 + qSuc * 0.25), { color: 'rgba(58,130,168,0.45)' });
  },
});
