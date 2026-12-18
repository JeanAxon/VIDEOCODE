// beat_16 — «PASO 1: BENEFICIARIO» · Acto 4 resolución: contrato verde/dorado + pluma firma + candado se abre limpio.
import { ease, tramo, mezcla, lim, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_CAJERO, PALETA_POR_BEAT, transicionBeatNumero, poblarFondoCajero,
  grupoPapel, ponerGrupo, sombraPapel, textoSvg, svgEl,
} from '../utileria/escenaCajero.js';

function armarContratoBeneficiario(padre) {
  const g = grupoPapel(padre, 360, 585);

  // Contrato bancario al centro-izquierda
  const gCont = svgEl('g', { transform: 'translate(-25, 0)' }, g);
  sombraPapel(gCont, -165, -180, 330, 360, 20, 7, 9);
  svgEl('rect', { x: -165, y: -180, width: 330, height: 360, rx: 20, fill: C_CAJERO.blanco, stroke: C_CAJERO.tinta, 'stroke-width': 6.5 }, gCont);
  svgEl('rect', { x: -165, y: -180, width: 330, height: 56, rx: 14, fill: C_CAJERO.verdeRes, stroke: C_CAJERO.tinta, 'stroke-width': 5 }, gCont);
  textoSvg(gCont, 'CONTRATO CUENTA', { x: 0, y: -144, fs: 22, color: C_CAJERO.blanco });

  // Casilla BENEFICIARIO DIRECTO
  svgEl('rect', { x: -135, y: -74, width: 270, height: 84, rx: 14, fill: '#E4F7EC', stroke: C_CAJERO.verdeRes, 'stroke-width': 4.5 }, gCont);
  svgEl('rect', { x: -115, y: -52, width: 40, height: 40, rx: 8, fill: C_CAJERO.blanco, stroke: C_CAJERO.tinta, 'stroke-width': 4 }, gCont);
  const check = svgEl('path', { d: 'M-106,-32 L-96,-20 L-80,-44', fill: 'none', stroke: C_CAJERO.verdeRes, 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-dasharray': '60', 'stroke-dashoffset': '60' }, gCont);
  textoSvg(gCont, 'BENEFICIARIO', { x: 26, y: -24, fs: 23, color: C_CAJERO.tinta });

  // Línea de firma dorada
  svgEl('line', { x1: -120, y1: 112, x2: 120, y2: 112, stroke: C_CAJERO.tinta, 'stroke-width': 4 }, gCont);
  const firmaPath = svgEl('path', { d: 'M-105,96 Q-75,62 -45,96 Q-15,120 15,82 Q45,58 95,94', fill: 'none', stroke: C_CAJERO.verdeRes, 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-dasharray': '260', 'stroke-dashoffset': '260' }, gCont);

  // Pluma dorada animada
  const gPluma = svgEl('g', { transform: 'translate(-100, 60)', opacity: 0 }, gCont);
  svgEl('polygon', { points: '0,0 14,-28 32,-18', fill: C_CAJERO.doradoRes, stroke: C_CAJERO.tinta, 'stroke-width': 3.5 }, gPluma);
  svgEl('rect', { x: 14, y: -96, width: 20, height: 78, rx: 6, transform: 'rotate(28 24 -56)', fill: C_CAJERO.doradoRes, stroke: C_CAJERO.tinta, 'stroke-width': 4 }, gPluma);

  // Candado verde/dorado a la derecha que se abre limpio
  const gCandado = svgEl('g', { transform: 'translate(165, 55)', opacity: 0 }, g);
  const arcoCandado = svgEl('path', { d: 'M-34,-26 L-34,-62 Q-34,-94 0,-94 Q34,-94 34,-62 L34,-26', fill: 'none', stroke: C_CAJERO.tinta, 'stroke-width': 12, 'stroke-linecap': 'round' }, gCandado);
  sombraPapel(gCandado, -56, -26, 112, 102, 16, 5, 7);
  svgEl('rect', { x: -56, y: -26, width: 112, height: 102, rx: 16, fill: C_CAJERO.doradoRes, stroke: C_CAJERO.tinta, 'stroke-width': 6 }, gCandado);
  svgEl('circle', { cx: 0, cy: 22, r: 14, fill: C_CAJERO.blanco, stroke: C_CAJERO.tinta, 'stroke-width': 4 }, gCandado);
  textoSvg(gCandado, 'ABIERTO', { x: 0, y: 108, fs: 22, color: C_CAJERO.verdeRes });

  // Destellos dorados en F3
  const gBrillo = svgEl('g', { transform: 'translate(165, -20)', opacity: 0 }, g);
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2;
    svgEl('line', { x1: (Math.cos(a) * 68).toFixed(1), y1: (Math.sin(a) * 68).toFixed(1), x2: (Math.cos(a) * 98).toFixed(1), y2: (Math.sin(a) * 98).toFixed(1), stroke: C_CAJERO.doradoRes, 'stroke-width': 7, 'stroke-linecap': 'round' }, gBrillo);
  }

  return { el: g, gCont, check, firmaPath, gPluma, gCandado, arcoCandado, gBrillo };
}

export const beat16 = componerBeatPapel2D({
  numero: 16,
  anclas: ANCLAS,
  fondo: PALETA_POR_BEAT[16].fondo,
  titular: {
    texto: 'PASO 1: BENEFICIARIO',
    palabraAcento: 'BENEFICIARIO',
    colorAcento: C_CAJERO.verdeRes,
    y: 148,
  },
  bomba: {
    texto: 'PASO 1',
    fondo: C_CAJERO.verdeRes,
    color: C_CAJERO.blanco,
    t: 4.05,
    y: 290,
  },
  transicion: transicionBeatNumero(16),
  construir({ capas }) {
    const amb = poblarFondoCajero(capas, 16, { semilla: 166 });
    const cont = armarContratoBeneficiario(capas.heroe);
    return { amb, cont };
  },
  render(o, t, { sfx }) {
    const tAbrir = sfx('banco_cc0/ui_abrir_01', 0.04);
    const tPag = sfx('pagina_voltea', 1.99);
    const tFirma = sfx('pluma_firma', 4.05);
    const tLlave = sfx('llave_abrir', 5.29);
    const tBrillo = sfx('banco_cc0/brillo_cristal_01', 6.39);

    o.amb.animar(t);

    const qEnt = tramo(t, tAbrir, tAbrir + 0.42, ease.back);
    const qPag = t >= tPag - 0.05 ? tramo(t, tPag - 0.05, tPag + 0.45, ease.back) : 0;
    const qFirma = t >= tFirma - 0.05 ? tramo(t, tFirma - 0.05, tLlave - 0.1, ease.out) : 0;
    const qAbre = t >= tLlave - 0.05 ? tramo(t, tLlave - 0.05, tLlave + 0.48, ease.back) : 0;
    const qBrillo = t >= tBrillo - 0.05 ? tramo(t, tBrillo - 0.05, tBrillo + 0.35, ease.out) : 0;

    ponerGrupo(o.cont.el, { x: 360, y: 585 + Math.sin(t * 2.0) * 4, s: qEnt });

    o.cont.gCont.setAttribute('transform', `translate(${mezcla(0, -78, qAbre).toFixed(1)}, 0) scale(${(mezcla(0.9, 1.0, qPag) * mezcla(1.0, 0.88, qAbre)).toFixed(3)})`);

    o.cont.check.setAttribute('stroke-dashoffset', (60 * (1 - lim(qFirma * 2.2))).toFixed(1));
    o.cont.firmaPath.setAttribute('stroke-dashoffset', (260 * (1 - lim((qFirma - 0.25) * 1.35))).toFixed(1));

    o.cont.gPluma.style.opacity = String(t >= tFirma - 0.04 && qFirma < 0.98 ? '1' : '0');
    o.cont.gPluma.setAttribute('transform', `translate(${mezcla(-105, 95, qFirma).toFixed(1)}, ${(88 + Math.sin(t * 16) * 10).toFixed(1)})`);

    o.cont.gCandado.style.opacity = String(t >= tLlave - 0.04 ? qAbre.toFixed(2) : '0');
    o.cont.gCandado.setAttribute('transform', `translate(175, ${(48 + Math.sin(t * 3) * 4).toFixed(1)}) scale(${qAbre.toFixed(3)})`);
    o.cont.arcoCandado.setAttribute('transform', `translate(0, ${(-qAbre * 24).toFixed(1)}) rotate(${(-qAbre * 24).toFixed(1)}, -34, -26)`);

    o.cont.gBrillo.style.opacity = String(t >= tBrillo - 0.04 ? (0.65 + 0.35 * Math.sin(t * 12) * qBrillo).toFixed(2) : '0');
    o.cont.gBrillo.setAttribute('transform', `translate(175, -18) rotate(${(t * 25).toFixed(1)}) scale(${(0.85 + 0.2 * qBrillo).toFixed(3)})`);
  },
});
