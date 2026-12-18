// beat_15 — «¿Y SI ERA EL FUNERAL?» · Acto 3: factura en blanco ? -> marcador tacha firmas -> flecha devuelve billetes a bóveda judicial.
import { ease, tramo, mezcla, lim, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_CAJERO, PALETA_POR_BEAT, transicionBeatNumero, poblarFondoCajero,
  grupoPapel, ponerGrupo, sombraPapel, textoSvg, svgEl,
} from '../utileria/escenaCajero.js';

function armarFacturaFuneral(padre) {
  const g = grupoPapel(padre, 360, 585);

  // Factura en blanco con ? y firmas vacías
  const gFact = svgEl('g', { transform: 'translate(0, -15)' }, g);
  sombraPapel(gFact, -165, -185, 330, 360, 18, 7, 9);
  svgEl('rect', { x: -165, y: -185, width: 330, height: 360, rx: 18, fill: C_CAJERO.blanco, stroke: C_CAJERO.tinta, 'stroke-width': 6.5 }, gFact);
  svgEl('rect', { x: -165, y: -185, width: 330, height: 56, rx: 14, fill: C_CAJERO.cafe, stroke: C_CAJERO.tinta, 'stroke-width': 5 }, gFact);
  textoSvg(gFact, 'FACTURA FUNERAL', { x: 0, y: -149, fs: 22, color: C_CAJERO.blanco });
  textoSvg(gFact, '?', { x: 0, y: -48, fs: 72, color: C_CAJERO.carmesi });
  textoSvg(gFact, 'SIN VALIDEZ FISCAL', { x: 0, y: -6, fs: 19, color: C_CAJERO.carmesi });

  // Casillas de firma vacías
  svgEl('rect', { x: -125, y: 24, width: 250, height: 48, rx: 10, fill: '#F8FAFC', stroke: C_CAJERO.tinta, 'stroke-width': 3.5, 'stroke-dasharray': '8 5' }, gFact);
  textoSvg(gFact, 'ACUERDO HEREDEROS:', { x: 0, y: 54, fs: 17, color: C_CAJERO.gris });
  svgEl('rect', { x: -125, y: 90, width: 250, height: 48, rx: 10, fill: '#F8FAFC', stroke: C_CAJERO.tinta, 'stroke-width': 3.5, 'stroke-dasharray': '8 5' }, gFact);
  textoSvg(gFact, 'FIRMA: __________', { x: 0, y: 120, fs: 19, color: C_CAJERO.gris });

  // Tache rojo del marcador sobre firmas vacías
  const tache1 = svgEl('line', { x1: -115, y1: 30, x2: 115, y2: 132, stroke: C_CAJERO.carmesi, 'stroke-width': 11, 'stroke-linecap': 'round', 'stroke-dasharray': '260', 'stroke-dashoffset': '260' }, gFact);
  const tache2 = svgEl('line', { x1: 115, y1: 30, x2: -115, y2: 132, stroke: C_CAJERO.carmesi, 'stroke-width': 11, 'stroke-linecap': 'round', 'stroke-dasharray': '260', 'stroke-dashoffset': '260' }, gFact);

  // Flecha roja de devolución + billetes volando hacia bóveda judicial a la derecha
  const gFlecha = svgEl('g', { transform: 'translate(-20, 145)', opacity: 0 }, g);
  svgEl('path', { d: 'M-155,10 Q-10,-48 115,-8', fill: 'none', stroke: C_CAJERO.carmesi, 'stroke-width': 14, 'stroke-linecap': 'round' }, gFlecha);
  svgEl('polygon', { points: '105,-30 142,-4 100,16', fill: C_CAJERO.carmesi, stroke: C_CAJERO.tinta, 'stroke-width': 4 }, gFlecha);
  textoSvg(gFlecha, 'REINTEGRAR', { x: -20, y: 38, fs: 22, color: C_CAJERO.carmesi });

  // Bóveda judicial derecha
  const gBov = svgEl('g', { transform: 'translate(165, 55)', opacity: 0 }, g);
  sombraPapel(gBov, -92, -96, 184, 192, 20, 6, 8);
  svgEl('rect', { x: -92, y: -96, width: 184, height: 192, rx: 20, fill: C_CAJERO.acero, stroke: C_CAJERO.tinta, 'stroke-width': 6 }, gBov);
  svgEl('circle', { cx: 0, cy: -6, r: 44, fill: C_CAJERO.blanco, stroke: C_CAJERO.tinta, 'stroke-width': 5 }, gBov);
  textoSvg(gBov, 'JUEZ', { x: 0, y: 4, fs: 24, color: C_CAJERO.tinta });
  const puertaBov = svgEl('rect', { x: -72, y: -74, width: 144, height: 148, rx: 14, fill: C_CAJERO.carmesi, stroke: C_CAJERO.tinta, 'stroke-width': 5, opacity: 0 }, gBov);
  const txtRetenido = textoSvg(gBov, 'RETENIDO', { x: 0, y: 54, fs: 19, color: C_CAJERO.blanco });
  txtRetenido.style.opacity = '0';

  // Billete viajando por el arco hacia la bóveda
  const gBillete = svgEl('g', { opacity: 0 }, g);
  svgEl('rect', { x: -46, y: -24, width: 92, height: 48, rx: 8, fill: C_CAJERO.verde, stroke: C_CAJERO.tinta, 'stroke-width': 4 }, gBillete);
  textoSvg(gBillete, '$5,000', { x: 0, y: 8, fs: 20, color: C_CAJERO.blanco, mono: true });

  return { el: g, gFact, tache1, tache2, gFlecha, gBov, puertaBov, txtRetenido, gBillete };
}

export const beat15 = componerBeatPapel2D({
  numero: 15,
  anclas: ANCLAS,
  fondo: PALETA_POR_BEAT[15].fondo,
  titular: {
    texto: '¿Y SI ERA EL FUNERAL?',
    palabraAcento: 'FUNERAL?',
    colorAcento: C_CAJERO.carmesi,
    y: 148,
  },
  bomba: {
    texto: 'SIN FACTURA',
    fondo: C_CAJERO.carmesi,
    color: C_CAJERO.blanco,
    t: 2.30,
    y: 290,
  },
  transicion: transicionBeatNumero(15),
  construir({ capas }) {
    const amb = poblarFondoCajero(capas, 15, { semilla: 155 });
    const fact = armarFacturaFuneral(capas.heroe);
    return { amb, fact };
  },
  render(o, t, { sfx }) {
    const tPop = sfx('banco_cc0/pop_01', 0.04);
    const tPapel = sfx('banco_cc0/papel_01', 1.12);
    const tTacha = sfx('tachon_marcador', 2.30);
    const tFlecha = sfx('whoosh_entrada', 4.53);
    const tVuela = sfx('banco_cc0/whoosh_rapido_01', 5.72);
    const tCierra = sfx('puerta_boveda', 6.91);

    o.amb.animar(t);

    const qEnt = tramo(t, tPop, tPop + 0.42, ease.back);
    const qPap = t >= tPapel - 0.05 ? tramo(t, tPapel - 0.05, tPapel + 0.45, ease.out) : 0;
    const qTach = t >= tTacha - 0.05 ? tramo(t, tTacha - 0.05, tTacha + 0.45, ease.out) : 0;
    const qFle = t >= tFlecha - 0.05 ? tramo(t, tFlecha - 0.05, tFlecha + 0.45, ease.back) : 0;
    const qVue = t >= tVuela - 0.05 ? tramo(t, tVuela - 0.05, tCierra, ease.inOut) : 0;
    const qCie = t >= tCierra - 0.05 ? tramo(t, tCierra - 0.05, tCierra + 0.35, ease.back) : 0;

    ponerGrupo(o.fact.el, { x: 360, y: 585 + Math.sin(t * 2.0) * 4, s: qEnt });

    // Factura se corre a la izquierda cuando entra la bóveda judicial
    o.fact.gFact.setAttribute('transform', `translate(${mezcla(0, -135, qFle).toFixed(1)}, ${mezcla(-15, -35, qFle).toFixed(1)}) scale(${(mezcla(0.95, 1.0, qPap) * mezcla(1.0, 0.74, qFle)).toFixed(3)})`);

    o.fact.tache1.setAttribute('stroke-dashoffset', (260 * (1 - lim(qTach * 1.4))).toFixed(1));
    o.fact.tache2.setAttribute('stroke-dashoffset', (260 * (1 - lim(qTach * 1.4 - 0.35))).toFixed(1));

    o.fact.gFlecha.style.opacity = String(t >= tFlecha - 0.04 ? qFle.toFixed(2) : '0');
    o.fact.gBov.style.opacity = String(t >= tFlecha - 0.04 ? qFle.toFixed(2) : '0');
    o.fact.gBov.setAttribute('transform', `translate(${mezcla(260, 165, qFle).toFixed(1)}, 40) scale(${(0.8 + 0.2 * qFle).toFixed(3)})`);
    o.fact.puertaBov.setAttribute('opacity', String((qCie * 0.92).toFixed(2)));
    o.fact.txtRetenido.style.opacity = String(t >= tCierra - 0.04 ? qCie.toFixed(2) : '0');

    // Billete vuela en arco desde factura hasta bóveda
    const bx = mezcla(-135, 155, qVue);
    const by = 45 - Math.sin(qVue * Math.PI) * 95;
    o.fact.gBillete.style.opacity = String(t >= tVuela - 0.04 ? (1 - qCie * 0.8).toFixed(2) : '0');
    o.fact.gBillete.setAttribute('transform', `translate(${bx.toFixed(1)}, ${by.toFixed(1)}) rotate(${(qVue * 24).toFixed(1)})`);
  },
});
