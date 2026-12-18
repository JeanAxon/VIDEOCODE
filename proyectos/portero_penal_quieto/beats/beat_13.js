// beat_13 — «SESGO DE ACCIÓN» · Explosión 1 -> 32 cápsulas (4x8) y 25 voltean a cobalto (\ / \ /) (Stupy Doo v5)
import { ease, tramo, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { C_PENAL, svgEl, poblarFondoStupy } from '../utileria/estadio.js';
import { armarPorteriaStudio, armarGrilla32Studio, escribirTexto } from '../utileria/stupy_morph.js';

export const beat13 = componerBeatPapel2D({
  numero: 13,
  anclas: ANCLAS,
  fondo: C_PENAL.obsidiana,
  velos: { color: C_PENAL.obsidiana, opacidadSup: 0.9, opacidadInf: 0.86 },
  titular: {
    texto: 'SESGO DE ACCIÓN',
    palabraAcento: 'ACCIÓN',
    relleno: '#FFFFFF',
    colorAcento: C_PENAL.bermellon,
    trazoColor: 'transparent',
    sobrio: true,
    fs: 48,
    y: 122,
  },
  bomba: false,
  camara: (_t, { duracion }) => ({
    zoom: [1.0, 1.06],
    rot: [0.4, -0.5],
    pan: [[0, 0], [0, -10]],
    orig: [360, 620],
    punch: [{ t: duracion * 0.28, amp: 0.06 }, { t: duracion * 0.56, amp: 0.05 }],
  }),
  transicion: false,
  construir({ ctx, capas }) {
    const atmosfera = poblarFondoStupy(capas, 'obsidiana', { semilla: 1313 });
    // Fase A: portería frontal con 1 portero que se disuelve al explotar en 32 cápsulas!
    const porteria = armarPorteriaStudio(capas.heroe, { prefijo: 'st13a' });
    const grilla32 = armarGrilla32Studio(capas.heroe, { prefijo: 'st13b', yCentro: 516 });

    const tSubTop = svgEl('text', {
      x: 0, y: 214, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace',
      'font-weight': 700, 'font-size': 21, fill: '#D4D4DC',
    }, porteria.g);
    const tSesgo = svgEl('text', {
      x: 0, y: 262, 'text-anchor': 'middle', 'font-family': 'Montserrat, sans-serif',
      'font-weight': 900, 'font-size': 36, fill: '#FFFFFF', opacity: 0,
    }, porteria.g);
    tSesgo.textContent = '32 PORTEROS ENTREVISTADOS';

    // Contador de volteo debajo de la cuadrícula 4x8: 01 de 32 -> 25 de 32
    const gCont = svgEl('g', { transform: 'translate(0, 728)', opacity: 0 }, porteria.g);
    const tNum = svgEl('text', { x: -16, y: 0, 'text-anchor': 'end', 'font-family': 'Montserrat, sans-serif', 'font-weight': 900, 'font-size': 56, fill: '#4A60FF' }, gCont);
    tNum.textContent = '00';
    const tDe = svgEl('text', { x: -4, y: -2, 'text-anchor': 'start', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 26, fill: '#FFFFFF' }, gCont);
    tDe.textContent = 'de 32';

    // Dos micro-tarjetas editoriales comparando el juicio social (100% despejadas sobre subtítulos!)
    const gComp = svgEl('g', { transform: 'translate(0, 796)', opacity: 0 }, porteria.g);
    svgEl('rect', { x: -316, y: -26, width: 302, height: 52, rx: 8, fill: '#15182A', stroke: '#3D52FF', 'stroke-width': 1.5 }, gComp);
    const tIzq = svgEl('text', { x: -165, y: 6, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 16, fill: '#8B9BFF' }, gComp);
    tIzq.textContent = 'VOLANDO · «CUMPLISTE»';

    svgEl('rect', { x: 14, y: -26, width: 302, height: 52, rx: 8, fill: '#221416', stroke: C_PENAL.bermellon, 'stroke-width': 1.5 }, gComp);
    const tDer = svgEl('text', { x: 165, y: 6, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 16, fill: C_PENAL.bermellon }, gComp);
    tDer.textContent = 'PARADO · «NO HICISTE NADA»';

    const fx = crearFXPantalla(ctx);
    return { atmosfera, porteria, grilla32, tSubTop, tSesgo, gCont, tNum, gComp, fx };
  },
  render(o, t, { duracion }) {
    o.atmosfera.actualizar(t);
    const pIntro = tramo(t, 0.0, duracion * 0.24, ease.out);
    const pExpande = tramo(t, duracion * 0.22, duracion * 0.50, ease.out);
    const pVolteo = tramo(t, duracion * 0.48, duracion * 0.84, ease.inOut);
    const pComp = tramo(t, duracion * 0.66, duracion * 0.94, ease.out);

    o.porteria.actualizar(0);
    // La portería y la cápsula única se funden justo cuando explota la cuadrícula 4x8
    const opArco = 1 - tramo(t, duracion * 0.20, duracion * 0.34);
    for (const ch of o.porteria.g.children) {
      if (ch !== o.tSubTop && ch !== o.tSesgo && ch !== o.gCont && ch !== o.gComp) {
        ch.setAttribute('opacity', opArco.toFixed(2));
      }
    }

    o.grilla32.g.setAttribute('opacity', Math.min(1, pExpande * 4).toFixed(2));
    const volcadas = o.grilla32.actualizar(pExpande, pVolteo, t);

    o.tSubTop.textContent = escribirTexto('Bar-Eli lo llamó sesgo de acción', pIntro);
    o.tSesgo.setAttribute('opacity', Math.min(1, pExpande * 1.8).toFixed(2));

    o.gCont.setAttribute('opacity', Math.min(1, pVolteo * 3).toFixed(2));
    o.tNum.textContent = String(volcadas).padStart(2, '0');
    o.gComp.setAttribute('opacity', pComp.toFixed(2));
    o.gComp.setAttribute('transform', `translate(0, ${(796 + (1 - pComp) * 18).toFixed(1)})`);
  },
});
