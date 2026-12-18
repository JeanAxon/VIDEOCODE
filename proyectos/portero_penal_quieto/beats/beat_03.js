// beat_03 — «¿TE QUEDAS O TE LANZAS?» + MORPH 2.5D TEMPRANO frontal -> cenital didáctico (Stupy Doo v5.3)
import { ease, tramo, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { C_PENAL, svgEl, poblarFondoStupy } from '../utileria/estadio.js';
import {
  armarPorteriaStudio, armarAbanicoProgresivo, armarTextoArcoStudio,
  armarCanchaCenitalStudio, armarBalonCenitalStudio, escribirTexto,
} from '../utileria/stupy_morph.js';

export const beat03 = componerBeatPapel2D({
  numero: 3,
  anclas: ANCLAS,
  fondo: C_PENAL.obsidiana,
  velos: { color: C_PENAL.obsidiana, opacidadSup: 0.9, opacidadInf: 0.86 },
  titular: {
    texto: 'PONTE BAJO EL ARCO',
    palabraAcento: 'ARCO',
    relleno: '#FFFFFF',
    colorAcento: C_PENAL.lima,
    trazoColor: 'transparent',
    sobrio: true,
    fs: 44,
    y: 122,
  },
  bomba: false,
  camara: (_t, { duracion }) => ({
    zoom: [1.0, 1.0],
    rot: [0, 0],
    orig: [360, 560],
    punch: [{ t: duracion * 0.45, amp: 0.055 }],
  }),
  transicion: false,
  construir({ capas }) {
    const atmosfera = poblarFondoStupy(capas, 'obsidiana', { semilla: 303 });
    const porteria = armarPorteriaStudio(capas.heroe, { prefijo: 'st3' });
    const abanico = armarAbanicoProgresivo(porteria.gFondoArco, { prefijo: 'st3', yPivote: 706 });
    const arcoTxt = armarTextoArcoStudio(capas.heroe, { x: 360, y: 368 });

    const tPonte = svgEl('text', {
      x: 0, y: 245, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace',
      'font-weight': 700, 'font-size': 21, fill: '#D4D4DC',
    }, porteria.g);

    const gVisor = svgEl('g', { opacity: 0 }, porteria.gFondoArco);
    armarCanchaCenitalStudio(gVisor);

    // Cono táctico de ángulos de disparo desde el balón hacia ambos postes (hace el seg 17 vivo y didáctico!)
    const conoAngulo = svgEl('polygon', {
      points: '0,810 -240,358 240,358',
      fill: 'url(#st3_glow_azul)', opacity: 0.24,
    }, gVisor);
    const rayIzq = svgEl('line', { x1: 0, y1: 810, x2: -232, y2: 358, stroke: '#FFFFFF', 'stroke-width': 1.5, 'stroke-dasharray': '6 6', opacity: 0.35 }, gVisor);
    const rayDer = svgEl('line', { x1: 0, y1: 810, x2: 232, y2: 358, stroke: '#FFFFFF', 'stroke-width': 1.5, 'stroke-dasharray': '6 6', opacity: 0.35 }, gVisor);
    // Láser de puntería que barre entre poste izquierdo y derecho
    const rayMira = svgEl('line', { x1: 0, y1: 810, x2: 0, y2: 358, stroke: C_PENAL.lima, 'stroke-width': 2.6, 'stroke-dasharray': '10 6', opacity: 0.85 }, gVisor);
    const miraArco = svgEl('circle', { cx: 0, cy: 358, r: 12, fill: 'none', stroke: C_PENAL.lima, 'stroke-width': 2.5, opacity: 0.9 }, gVisor);
    const miraCentro = svgEl('circle', { cx: 0, cy: 358, r: 4, fill: C_PENAL.lima, opacity: 0.95 }, gVisor);

    // Dianas discretas en los postes ("¿LLEGAR AL POSTE?")
    const dianaIzq = svgEl('circle', { cx: -232, cy: 358, r: 10, fill: 'none', stroke: C_PENAL.bermellon, 'stroke-width': 2, opacity: 0.6 }, gVisor);
    const dianaDer = svgEl('circle', { cx: 232, cy: 358, r: 10, fill: 'none', stroke: C_PENAL.bermellon, 'stroke-width': 2, opacity: 0.6 }, gVisor);

    // Escuadras del visor táctico (idénticas a beat_04 y beat_05)
    const L = 22;
    for (const d of [
      `M -320 ${418 + L} L -320 418 L ${-320 + L} 418`,
      `M ${320 - L} 418 L 320 418 L 320 ${418 + L}`,
      `M -320 ${815 - L} L -320 815 L ${-320 + L} 815`,
      `M ${320 - L} 815 L 320 815 L 320 ${815 - L}`,
    ]) {
      svgEl('path', { d, fill: 'none', stroke: C_PENAL.lima, 'stroke-width': 2.2, opacity: 0.78 }, gVisor);
    }

    // Etiqueta editorial central sobre el césped explicando la distancia real del duelo
    const gCota = svgEl('g', { opacity: 0 }, gVisor);
    svgEl('rect', { x: -116, y: 604, width: 232, height: 34, rx: 6, fill: C_PENAL.obsidiana, stroke: '#FFFFFF', 'stroke-width': 1, 'stroke-opacity': 0.25, opacity: 0.88 }, gCota);
    const txtCota = svgEl('text', {
      x: 0, y: 627, 'text-anchor': 'middle',
      'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 16, fill: '#E8E9F0',
    }, gCota);
    txtCota.textContent = '11 m AL ARCO · 3 ZONAS';

    // Balón 3D real giratorio esperando en el punto penal (empata 1:1 con beat_04!)
    const gBalonVis = svgEl('g', { opacity: 0 }, porteria.gFrenteArco);
    const balonSpot = armarBalonCenitalStudio(gBalonVis, { prefijo: 'st3', xIni: 0, yIni: 810, xFin: 215, yFin: 332 });
    const lblSpot = svgEl('text', {
      x: 0, y: 862, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace',
      'font-weight': 800, 'font-size': 17, fill: C_PENAL.lima,
    }, gBalonVis);
    lblSpot.textContent = 'PUNTO PENAL · 11 m';

    return {
      atmosfera, porteria, abanico, arcoTxt, tPonte, gVisor, gBalonVis, balonSpot,
      conoAngulo, rayIzq, rayDer, rayMira, miraArco, miraCentro, dianaIzq, dianaDer, gCota,
    };
  },
  render(o, t, { duracion }) {
    o.atmosfera.actualizar(t);
    const pPonte = tramo(t, 0.0, 0.85);
    const pTxtIn = tramo(t, 0.35, duracion * 0.38, ease.out);
    const pTxtOut = tramo(t, duracion * 0.42, duracion * 0.56, ease.in);
    const pPliega = tramo(t, duracion * 0.32, duracion * 0.48, ease.inOut);
    const pMorph = tramo(t, duracion * 0.44, duracion * 0.86, ease.inOut);
    const pCenital = Math.max(0, (pMorph - 0.32) / 0.68);

    o.tPonte.textContent = escribirTexto('ponte bajo la portería', pPonte);
    o.tPonte.setAttribute('opacity', (1 - pTxtOut).toFixed(2));
    o.arcoTxt.actualizar(pTxtIn, pTxtOut, t);

    o.abanico.actualizar(Math.max(0, 1 - pPliega), t);
    o.abanico.g.style.opacity = String(Math.max(0, 1 - pMorph * 2.5).toFixed(2));

    // En vista cenital, la cápsula del portero oscila en tensión esperando el disparo
    const xTenso = pCenital > 0.2 ? Math.sin(t * 7.5) * 8 * pCenital : 0;
    o.porteria.actualizar(pMorph, { xCap: xTenso });

    o.gVisor.setAttribute('opacity', pCenital.toFixed(2));
    o.gBalonVis.setAttribute('opacity', pCenital.toFixed(2));
    o.gCota.setAttribute('opacity', Math.max(0, (pCenital - 0.3) / 0.7).toFixed(2));

    // Barrido del láser de tiro de poste a poste terminando apuntando al poste derecho (empata con el disparo real en beat_04!)
    const pBarrido = tramo(t, duracion * 0.58, duracion * 0.98, ease.inOut);
    const xMira = Math.sin(pBarrido * Math.PI * 1.45 - 0.6) * 218;
    const xFinal = pBarrido > 0.72 ? xMira + (215 - xMira) * ((pBarrido - 0.72) / 0.28) : xMira;
    o.rayMira.setAttribute('x2', xFinal.toFixed(1));
    o.miraArco.setAttribute('cx', xFinal.toFixed(1));
    o.miraArco.setAttribute('r', (11 + Math.sin(t * 9) * 2.5).toFixed(1));
    o.miraCentro.setAttribute('cx', xFinal.toFixed(1));
    o.dianaDer.setAttribute('opacity', (0.45 + Math.max(0, xFinal / 220) * 0.55).toFixed(2));
    o.dianaIzq.setAttribute('opacity', (0.45 + Math.max(0, -xFinal / 220) * 0.55).toFixed(2));

    o.balonSpot.actualizar(0, t, { mostrarTag: false });
  },
});
