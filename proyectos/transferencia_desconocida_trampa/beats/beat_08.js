// Beat 08: Balanza física de los dos bandos — devolver al instante (rojo) vs. dejar quieto (verde).
import { tramo, ease, llegadaConPeso, respirarSutil } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_TRAMPA,
  montarBeatPlanoSecuencia,
  poblarFondoTrampa,
  grupoPapel,
  ponerGrupo,
  svgEl,
  textoSvg,
  sombraPapel,
} from '../utileria/escenaTrampa.js';

export const beat08 = montarBeatPlanoSecuencia({
  numero: 8,
  anclas: ANCLAS,
  fondo: C_TRAMPA.borgonaFondo,
  titular: { texto: 'DOS FORMAS DE REACCIONAR', palabraAcento: 'DOS', colorAcento: C_TRAMPA.ambar },
  bomba: { texto: 'DEVOLVER ES EL ERROR', fondo: C_TRAMPA.carmesi, color: C_TRAMPA.blanco },
  construir({ capas }) {
    const fondo = poblarFondoTrampa(capas, 8, { semilla: 808 });

    // Base y mástil de la balanza
    const gBase = grupoPapel(capas.heroe, 360, 625);
    svgEl('rect', { x: -12, y: -155, width: 24, height: 290, rx: 10, fill: C_TRAMPA.grisClaro, stroke: C_TRAMPA.tinta, 'stroke-width': 4 }, gBase);
    svgEl('polygon', { points: '-86,155 86,155 52,115 -52,115', fill: C_TRAMPA.chasisLuz, stroke: C_TRAMPA.bordeLuz, 'stroke-width': 4 }, gBase);

    // Brazo basculante
    const gBrazo = svgEl('g', { transform: 'translate(0, -135)' }, gBase);
    svgEl('rect', { x: -235, y: -10, width: 470, height: 20, rx: 10, fill: C_TRAMPA.ambar, stroke: C_TRAMPA.tinta, 'stroke-width': 4 }, gBrazo);
    svgEl('circle', { cx: 0, cy: 0, r: 22, fill: C_TRAMPA.negro, stroke: C_TRAMPA.ambar, 'stroke-width': 5 }, gBrazo);

    // Platillo Izquierdo: DEVOLVER YA (riesgo rojo)
    const gIzq = svgEl('g', { transform: 'translate(-205, 86)' }, gBrazo);
    svgEl('line', { x1: 0, y1: -86, x2: -44, y2: 0, stroke: C_TRAMPA.grisClaro, 'stroke-width': 4 }, gIzq);
    svgEl('line', { x1: 0, y1: -86, x2: 44, y2: 0, stroke: C_TRAMPA.grisClaro, 'stroke-width': 4 }, gIzq);
    sombraPapel(gIzq, -102, 0, 204, 114, 18, 6, 8);
    svgEl('rect', { x: -102, y: 0, width: 204, height: 114, rx: 18, fill: '#3B121D', stroke: C_TRAMPA.carmesi, 'stroke-width': 4 }, gIzq);
    textoSvg(gIzq, 'DEVOLVER', { x: 0, y: 48, fs: 24, color: C_TRAMPA.rojoClaro, peso: 900 });
    textoSvg(gIzq, 'AL INSTANTE', { x: 0, y: 82, fs: 22, color: C_TRAMPA.blanco, peso: 800 });

    // Platillo Derecho: NO TOCAR (seguro verde)
    const gDer = svgEl('g', { transform: 'translate(205, 86)' }, gBrazo);
    svgEl('line', { x1: 0, y1: -86, x2: -44, y2: 0, stroke: C_TRAMPA.grisClaro, 'stroke-width': 4 }, gDer);
    svgEl('line', { x1: 0, y1: -86, x2: 44, y2: 0, stroke: C_TRAMPA.grisClaro, 'stroke-width': 4 }, gDer);
    sombraPapel(gDer, -102, 0, 204, 114, 18, 6, 8);
    svgEl('rect', { x: -102, y: 0, width: 204, height: 114, rx: 18, fill: '#0E2E24', stroke: C_TRAMPA.verde, 'stroke-width': 4 }, gDer);
    textoSvg(gDer, 'NO TOCAR', { x: 0, y: 48, fs: 24, color: C_TRAMPA.verdeClaro, peso: 900 });
    textoSvg(gDer, 'NADA', { x: 0, y: 82, fs: 24, color: C_TRAMPA.blanco, peso: 800 });

    return { fondo, gBase, gBrazo, gIzq, gDer };
  },
  render(o, t, { tBomba }) {
    o.fondo.actualizar(t);
    const pIn = tramo(t, 0.05, 0.45, llegadaConPeso);
    const pTilt = tramo(t, tBomba - 0.2, tBomba + 0.55, ease.back);
    const ang = -12 * pTilt + Math.sin(t * 2.6) * 4.5;

    ponerGrupo(o.gBase, { x: 360, y: 625 + respirarSutil(t, 2.3, 4), s: 0.92 + 0.08 * pIn, op: 1 });
    o.gBrazo.setAttribute('transform', `translate(0, -135) rotate(${ang.toFixed(2)})`);
    // Contrarrotación para que los platillos cuelguen verticales por gravedad
    o.gIzq.setAttribute('transform', `translate(-190, 92) rotate(${(-ang).toFixed(2)})`);
    o.gDer.setAttribute('transform', `translate(190, 92) rotate(${(-ang).toFixed(2)})`);
  },
});
