// beat_19 — «QUIETO ES LA JUGADA QUE MÁS ATAJA» · Apertura de puertas -> portería frontal + atajada pura (Stupy Doo v5)
import { ease, tramo, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { C_PENAL, svgEl, poblarFondoStupy } from '../utileria/estadio.js';
import { armarPorteriaStudio, armarBalonFisicaStudio, escribirTexto } from '../utileria/stupy_morph.js';

export const beat19 = componerBeatPapel2D({
  numero: 19,
  anclas: ANCLAS,
  fondo: C_PENAL.obsidiana,
  velos: { color: C_PENAL.obsidiana, opacidadSup: 0.9, opacidadInf: 0.86 },
  titular: {
    texto: 'QUIETO ATAJA MÁS',
    palabraAcento: 'QUIETO',
    relleno: '#FFFFFF',
    colorAcento: C_PENAL.lima,
    trazoColor: 'transparent',
    sobrio: true,
    fs: 50,
    y: 122,
  },
  bomba: false,
  camara: (_t, { duracion }) => ({
    zoom: [1.06, 1.0],
    rot: [-0.5, 0.4],
    pan: [[0, 0], [0, -8]],
    orig: [360, 610],
    punch: [{ t: duracion * 0.56, amp: 0.065 }],
    sacudidas: [[duracion * 0.56, 0.24, 6]],
  }),
  transicion: false,
  construir({ ctx, capas }) {
    const atmosfera = poblarFondoStupy(capas, 'obsidiana', { semilla: 1919 });
    const porteria = armarPorteriaStudio(capas.heroe, { prefijo: 'st19' });
    const balon = armarBalonFisicaStudio(porteria.gFrenteArco, { prefijo: 'st19', numFantasmas: 7 });

    // Presión psicológica rodeando al portero antes del tiro (dos arcos bermellón/cobalto empujándolo a saltar)
    const auraPresion = svgEl('circle', { cx: 0, cy: 632, r: 120, fill: 'none', stroke: C_PENAL.bermellon, 'stroke-width': 2.5, 'stroke-dasharray': '10 8', opacity: 0 }, porteria.gFondoArco);
    const ondaExito = svgEl('circle', { cx: 0, cy: 626, r: 18, fill: 'none', stroke: C_PENAL.lima, 'stroke-width': 5, opacity: 0 }, porteria.gFrenteArco);
    const ondaExito2 = svgEl('circle', { cx: 0, cy: 626, r: 14, fill: 'none', stroke: '#FFFFFF', 'stroke-width': 3, opacity: 0 }, porteria.gFrenteArco);

    // Contraste tipográfico limpio arriba de la portería
    const tArriba = svgEl('text', { x: 0, y: 294, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 700, 'font-size': 21, fill: '#B8BAC8' }, porteria.g);
    const tVerdad = svgEl('text', { x: 0, y: 368, 'text-anchor': 'middle', 'font-family': 'Montserrat, sans-serif', 'font-weight': 900, 'font-size': 52, fill: C_PENAL.lima, opacity: 0 }, porteria.g);
    tVerdad.textContent = 'ACCIÓN ≠ CONTROL';

    // Barra limpia inferior de probabilidad ganadora
    const gInf = svgEl('g', { transform: 'translate(0, 796)', opacity: 0 }, porteria.g);
    svgEl('rect', { x: -246, y: -24, width: 492, height: 48, rx: 10, fill: '#151822', stroke: C_PENAL.lima, 'stroke-width': 1.8 }, gInf);
    const tInf = svgEl('text', { x: 0, y: 8, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 19, fill: '#FFFFFF' }, gInf);
    tInf.textContent = 'QUEDARTE QUIETO = JUGADA QUE MÁS ATAJA';

    // Puertas metálicas del cierre de beat_18 abriéndose suavemente en los primeros 18% del beat!
    const puertaIzq = svgEl('rect', { x: -360, y: 220, width: 360, height: 760, fill: '#12131A', stroke: '#3D52FF', 'stroke-width': 2 }, porteria.gFrenteArco);
    const puertaDer = svgEl('rect', { x: 0, y: 220, width: 360, height: 760, fill: '#12131A', stroke: '#3D52FF', 'stroke-width': 2 }, porteria.gFrenteArco);

    const fx = crearFXPantalla(ctx);
    return { atmosfera, porteria, balon, auraPresion, ondaExito, ondaExito2, tArriba, tVerdad, gInf, puertaIzq, puertaDer, fx };
  },
  render(o, t, { duracion }) {
    o.atmosfera.actualizar(t);
    const pAbre = tramo(t, 0.0, duracion * 0.22, ease.out);
    const pPresion = tramo(t, duracion * 0.16, duracion * 0.48, ease.out);
    const pTiroInicio = duracion * 0.48;
    const pExito = tramo(t, duracion * 0.56, duracion * 0.90, ease.out);

    // Puertas del elevador abren limpiamente revelando la portería!
    o.puertaIzq.setAttribute('x', (-360 - pAbre * 380).toFixed(1));
    o.puertaDer.setAttribute('x', (pAbre * 380).toFixed(1));
    const opPuertas = 1 - Math.max(0, (pAbre - 0.7) / 0.3);
    o.puertaIzq.setAttribute('opacity', opPuertas.toFixed(2));
    o.puertaDer.setAttribute('opacity', opPuertas.toFixed(2));

    // Disparo limpio al pecho del portero inmóvil justo en t = duracion * 0.56!
    const tBal = t >= pTiroInicio ? (t - pTiroInicio) : -1;
    const dtImp = Math.abs(tBal - 0.32);
    const squash = tBal >= 0 && dtImp < 0.22 ? Math.cos((dtImp / 0.22) * (Math.PI / 2)) : 0;
    const shake = tBal >= 0 && dtImp < 0.26 ? Math.sin(t * 46) * (1 - dtImp / 0.26) * 6 : 0;
    o.porteria.actualizar(0, { squash, shakeX: shake });

    if (tBal >= 0) {
      o.balon.g.setAttribute('opacity', '1');
      o.balon.actualizar(Math.min(1.28, tBal));
    } else {
      o.balon.g.setAttribute('opacity', '0');
    }

    o.auraPresion.setAttribute('opacity', (pPresion * (1 - pExito) * 0.75).toFixed(2));
    o.auraPresion.setAttribute('r', (126 - pPresion * 28 + Math.sin(t * 9) * 5).toFixed(1));
    o.auraPresion.setAttribute('transform', `rotate(${(t * 35).toFixed(1)} 0 632)`);

    if (tBal >= 0.32 && tBal <= 0.95) {
      const k = (tBal - 0.32) / 0.63;
      o.ondaExito.setAttribute('r', (18 + k * 145).toFixed(1));
      o.ondaExito.setAttribute('opacity', ((1 - k) * 0.95).toFixed(2));
      o.ondaExito2.setAttribute('r', (14 + k * 90).toFixed(1));
      o.ondaExito2.setAttribute('opacity', ((1 - k) * 0.8).toFixed(2));
    } else {
      o.ondaExito.setAttribute('opacity', '0');
      o.ondaExito2.setAttribute('opacity', '0');
    }

    o.tArriba.textContent = escribirTexto('esperar se siente como rendirte…', tramo(t, duracion * 0.14, duracion * 0.44));
    o.tVerdad.setAttribute('opacity', pExito.toFixed(2));
    o.tVerdad.setAttribute('transform', `translate(0, ${((1 - pExito) * 24).toFixed(1)})`);
    o.gInf.setAttribute('opacity', pExito.toFixed(2));
  },
});
