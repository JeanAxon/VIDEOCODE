// beat_09 — «ALERTA 3: LA FAMILIA» · Acto 2: 2 siluetas + estado de cuenta -> lupa -$5,000 -> grieta divide la hoja.
import { ease, tramo, mezcla, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_CAJERO, PALETA_POR_BEAT, transicionBeatNumero, poblarFondoCajero,
  grupoPapel, ponerGrupo, sombraPapel, textoSvg, svgEl,
} from '../utileria/escenaCajero.js';

function armarFamiliaYEstadoCuenta(padre) {
  const g = grupoPapel(padre, 360, 585);

  // Siluetas familiares laterales
  const silIzq = svgEl('g', { transform: 'translate(-205, 85)' }, g);
  svgEl('circle', { cx: 0, cy: -88, r: 34, fill: C_CAJERO.azul, stroke: C_CAJERO.tinta, 'stroke-width': 5 }, silIzq);
  svgEl('path', { d: 'M-52,48 Q-52,-38 0,-38 Q52,-38 52,48 Z', fill: C_CAJERO.azul, stroke: C_CAJERO.tinta, 'stroke-width': 5 }, silIzq);

  const silDer = svgEl('g', { transform: 'translate(205, 85)' }, g);
  svgEl('circle', { cx: 0, cy: -88, r: 34, fill: C_CAJERO.rojo, stroke: C_CAJERO.tinta, 'stroke-width': 5 }, silDer);
  svgEl('path', { d: 'M-52,48 Q-52,-38 0,-38 Q52,-38 52,48 Z', fill: C_CAJERO.rojo, stroke: C_CAJERO.tinta, 'stroke-width': 5 }, silDer);

  // Estado de cuenta partido en dos hojas por una grieta vertical
  const gHojaIzq = svgEl('g', { transform: 'translate(0, -10)' }, g);
  sombraPapel(gHojaIzq, -155, -180, 155, 340, 12, 5, 7);
  svgEl('path', { d: 'M-155,-166 Q-155,-180 -141,-180 L0,-180 L-16,-75 L18,12 L-14,95 L0,160 L-141,160 Q-155,160 -155,146 Z', fill: C_CAJERO.blanco, stroke: C_CAJERO.tinta, 'stroke-width': 6 }, gHojaIzq);
  textoSvg(gHojaIzq, 'ESTADO DE', { x: -75, y: -135, fs: 19, color: C_CAJERO.azul });
  svgEl('line', { x1: -125, y1: -92, x2: -28, y2: -92, stroke: C_CAJERO.grisClaro, 'stroke-width': 9, 'stroke-linecap': 'round' }, gHojaIzq);
  svgEl('line', { x1: -125, y1: -56, x2: -24, y2: -56, stroke: C_CAJERO.grisClaro, 'stroke-width': 9, 'stroke-linecap': 'round' }, gHojaIzq);

  const gHojaDer = svgEl('g', { transform: 'translate(0, -10)' }, g);
  sombraPapel(gHojaDer, 4, -180, 151, 340, 12, 5, 7);
  svgEl('path', { d: 'M0,-180 L141,-180 Q155,-180 155,-166 L155,146 Q155,160 141,160 L0,160 L-14,95 L18,12 L-16,-75 Z', fill: C_CAJERO.blanco, stroke: C_CAJERO.tinta, 'stroke-width': 6 }, gHojaDer);
  textoSvg(gHojaDer, 'CUENTA', { x: 75, y: -135, fs: 19, color: C_CAJERO.azul });
  svgEl('line', { x1: 24, y1: -92, x2: 124, y2: -92, stroke: C_CAJERO.grisClaro, 'stroke-width': 9, 'stroke-linecap': 'round' }, gHojaDer);
  svgEl('line', { x1: 24, y1: -56, x2: 124, y2: -56, stroke: C_CAJERO.grisClaro, 'stroke-width': 9, 'stroke-linecap': 'round' }, gHojaDer);

  // Grieta roja central (detrás de la lupa para no tapar -$5,000)
  const grieta = svgEl('path', { d: 'M0,-192 L-18,-85 L22,2 L-16,88 L4,168', fill: 'none', stroke: C_CAJERO.rojo, 'stroke-width': 8, 'stroke-linecap': 'round', opacity: 0 }, g);

  // Línea roja destacada -$5,000 + Lupa
  const gLupa = svgEl('g', { transform: 'translate(0, 18)', opacity: 0 }, g);
  svgEl('line', { x1: 68, y1: 68, x2: 132, y2: 132, stroke: C_CAJERO.cafe, 'stroke-width': 18, 'stroke-linecap': 'round' }, gLupa);
  svgEl('line', { x1: 68, y1: 68, x2: 132, y2: 132, stroke: C_CAJERO.tinta, 'stroke-width': 22, 'stroke-linecap': 'round', opacity: 0.3 }, gLupa);
  svgEl('circle', { cx: 0, cy: 0, r: 96, fill: C_CAJERO.rojoClaro, stroke: C_CAJERO.tinta, 'stroke-width': 8 }, gLupa);
  svgEl('circle', { cx: 0, cy: 0, r: 80, fill: C_CAJERO.blanco, stroke: C_CAJERO.rojo, 'stroke-width': 5 }, gLupa);
  textoSvg(gLupa, 'RETIRO', { x: 0, y: -22, fs: 20, color: C_CAJERO.tinta });
  textoSvg(gLupa, '-$5,000', { x: 0, y: 24, fs: 38, color: C_CAJERO.rojo, mono: true });

  return { el: g, silIzq, silDer, gHojaIzq, gHojaDer, gLupa, grieta };
}

export const beat09 = componerBeatPapel2D({
  numero: 9,
  anclas: ANCLAS,
  fondo: PALETA_POR_BEAT[9].fondo,
  titular: {
    texto: 'ALERTA 3: LA FAMILIA',
    palabraAcento: 'FAMILIA',
    colorAcento: C_CAJERO.rojo,
    y: 148,
  },
  bomba: {
    texto: 'ALERTA #3',
    fondo: C_CAJERO.rojo,
    color: C_CAJERO.blanco,
    t: 4.43,
    y: 290,
  },
  transicion: transicionBeatNumero(9),
  construir({ capas, ctx }) {
    const amb = poblarFondoCajero(capas, 9, { semilla: 99 });
    const fam = armarFamiliaYEstadoCuenta(capas.heroe);
    const fx = crearFXPantalla(null, { ctx });
    return { amb, fam, fx };
  },
  render(o, t, { sfx, duracion }) {
    const tPop = sfx('banco_cc0/pop_01', 0.04);
    const tBar = sfx('barrido_papel', 1.51);
    const tLupa = sfx('tachon_marcador', 4.43);
    const tGrieta = sfx('babilonia_vidrio_roto', 6.61);
    const tPulso = sfx('latido_grave', 7.70);

    o.amb.animar(t);

    const qEnt = tramo(t, tPop, tPop + 0.45, ease.back);
    const qBar = t >= tBar - 0.05 ? tramo(t, tBar - 0.05, tBar + 0.5, ease.out) : 0;
    const qLupa = t >= tLupa - 0.05 ? tramo(t, tLupa - 0.05, tLupa + 0.42, ease.back) : 0;
    const qGrieta = t >= tGrieta - 0.05 ? tramo(t, tGrieta - 0.05, tGrieta + 0.45, ease.back) : 0;
    const qPulso = t >= tPulso - 0.05 ? tramo(t, tPulso - 0.05, tPulso + 0.3, ease.out) : 0;

    ponerGrupo(o.fam.el, { x: 360, y: 585 + Math.sin(t * 2.0) * 4, s: qEnt });

    // Hojas y siluetas se separan en F3 con la grieta
    const sep = qGrieta * 34;
    o.fam.gHojaIzq.setAttribute('transform', `translate(${(-sep).toFixed(1)}, ${mezcla(20, -10, qBar).toFixed(1)}) rotate(${(-qGrieta * 5).toFixed(1)})`);
    o.fam.gHojaDer.setAttribute('transform', `translate(${sep.toFixed(1)}, ${mezcla(20, -10, qBar).toFixed(1)}) rotate(${(qGrieta * 5).toFixed(1)})`);
    o.fam.silIzq.setAttribute('transform', `translate(${(-205 - qGrieta * 24).toFixed(1)}, ${(85 + Math.sin(t * 2.8) * 4).toFixed(1)})`);
    o.fam.silDer.setAttribute('transform', `translate(${(205 + qGrieta * 24).toFixed(1)}, ${(85 + Math.cos(t * 2.8) * 4).toFixed(1)})`);

    // Lupa resalta -$5,000 en F2
    const scLupa = qLupa * (1 + qPulso * 0.08 * Math.sin(t * 10));
    o.fam.gLupa.style.opacity = String(t >= tLupa - 0.04 ? qLupa.toFixed(2) : '0');
    o.fam.gLupa.setAttribute('transform', `translate(0, ${(18 - qGrieta * 18).toFixed(1)}) scale(${scLupa.toFixed(3)})`);

    o.fam.grieta.style.opacity = String(t >= tGrieta - 0.04 ? qGrieta.toFixed(2) : '0');
    o.fx.lineasImpacto(t / duracion, { inicio: tGrieta / duracion, duracion: 0.14, color: C_CAJERO.rojo });
    o.fx.vigneta(qPulso * 0.45, { color: 'rgba(217,56,41,0.5)' });
  },
});
