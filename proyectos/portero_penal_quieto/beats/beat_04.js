// beat_04 — «0,38 s» · Balón 3D giratorio con estela cinética, golpeo y cota 0 -> 11 m (Stupy Doo v5.3)
import { ease, tramo, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { C_PENAL, svgEl, poblarFondoStupy } from '../utileria/estadio.js';
import { armarPorteriaStudio, armarCanchaCenitalStudio, armarBalonCenitalStudio, escribirTexto } from '../utileria/stupy_morph.js';

export const beat04 = componerBeatPapel2D({
  numero: 4,
  anclas: ANCLAS,
  fondo: C_PENAL.obsidiana,
  velos: { color: C_PENAL.obsidiana, opacidadSup: 0.9, opacidadInf: 0.86 },
  titular: {
    texto: 'MENOS DE MEDIO SEGUNDO',
    palabraAcento: 'MEDIO SEGUNDO',
    relleno: '#FFFFFF',
    colorAcento: C_PENAL.lima,
    trazoColor: 'transparent',
    sobrio: true,
    fs: 42,
    y: 122,
  },
  bomba: false,
  camara: (_t, { tBomba }) => ({
    zoom: [1.0, 1.07],
    rot: [-0.6, 0.9],
    pan: [[-10, 16], [14, -14]],
    orig: [360, 560],
    punch: [{ t: tBomba, amp: 0.055 }],
    sacudidas: [[tBomba, 0.28, 6]],
  }),
  transicion: false,
  construir({ ctx, capas }) {
    const atmosfera = poblarFondoStupy(capas, 'obsidiana', { semilla: 404 });
    const porteria = armarPorteriaStudio(capas.heroe, { prefijo: 'st4' });

    armarCanchaCenitalStudio(porteria.gFondoArco);
    const conoTiro = svgEl('polygon', { points: '0,810 0,810 0,810', fill: 'url(#st4_glow_azul)', opacity: 0.62 }, porteria.gFondoArco);

    const L = 22;
    for (const d of [
      `M -320 ${418 + L} L -320 418 L ${-320 + L} 418`,
      `M ${320 - L} 418 L 320 418 L 320 ${418 + L}`,
      `M -320 ${815 - L} L -320 815 L ${-320 + L} 815`,
      `M ${320 - L} 815 L 320 815 L 320 ${815 - L}`,
    ]) {
      svgEl('path', { d, fill: 'none', stroke: C_PENAL.lima, 'stroke-width': 2.2, opacity: 0.8 }, porteria.g);
    }

    const regla = svgEl('line', { x1: -305, y1: 810, x2: -305, y2: 810, stroke: C_PENAL.lima, 'stroke-width': 2.5, opacity: 0.7 }, porteria.g);
    // Balón 3D real giratorio con estela, fantasmas y etiqueta 0->11 m sin recortes
    const balonCen = armarBalonCenitalStudio(porteria.gFrenteArco, { prefijo: 'st4', xIni: 0, yIni: 810, xFin: 215, yFin: 332 });

    const onda1 = svgEl('circle', { cx: 215, cy: 332, r: 16, fill: 'none', stroke: C_PENAL.lima, 'stroke-width': 4, opacity: 0 }, porteria.g);
    const onda2 = svgEl('circle', { cx: 215, cy: 332, r: 16, fill: 'none', stroke: '#3D52FF', 'stroke-width': 3, opacity: 0 }, porteria.g);
    const lineaBrecha = svgEl('line', { x1: 68, y1: 384, x2: 215, y2: 384, stroke: C_PENAL.lima, 'stroke-width': 2.4, 'stroke-dasharray': '6 6', opacity: 0 }, porteria.g);

    const txtReloj = svgEl('text', { x: -282, y: 646, 'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 58, fill: C_PENAL.lima }, porteria.g);
    txtReloj.textContent = '0,00 s';
    const txtNarr1 = svgEl('text', { x: -282, y: 688, 'font-family': 'JetBrains Mono, monospace', 'font-weight': 700, 'font-size': 19, fill: '#E5E5EE' }, porteria.g);
    const txtNarr2 = svgEl('text', { x: -282, y: 716, 'font-family': 'JetBrains Mono, monospace', 'font-weight': 700, 'font-size': 19, fill: C_PENAL.grisTexto }, porteria.g);
    const barraVel = svgEl('rect', { x: -282, y: 734, width: 8, height: 8, rx: 4, fill: C_PENAL.lima }, porteria.g);

    const fx = crearFXPantalla(ctx);
    return { atmosfera, porteria, conoTiro, regla, balonCen, onda1, onda2, lineaBrecha, txtReloj, txtNarr1, txtNarr2, barraVel, fx };
  },
  render(o, t, { duracion }) {
    o.atmosfera.actualizar(t);
    const pVuelo = tramo(t, 0.14, duracion * 0.78, ease.inOut);
    const pPost = tramo(t, duracion * 0.65, duracion * 0.96, ease.out);
    const pEstira = Math.max(0, (pVuelo - 0.45) / 0.55);

    o.porteria.actualizar(1, {
      xCap: pEstira * 74 + pPost * 26,
      azulMix: Math.min(1, pEstira * 2.4),
      estirarW: pEstira * 40 + pPost * 14,
      shakeX: pPost > 0.1 ? Math.sin(t * 32) * (1 - pPost) * 5 : 0,
    });

    const yReg = 810 - pVuelo * 478;
    o.regla.setAttribute('y2', yReg.toFixed(1));
    o.conoTiro.setAttribute('points', `0,810 ${(pVuelo * 155).toFixed(1)},${yReg.toFixed(1)} ${(pVuelo * 275).toFixed(1)},${yReg.toFixed(1)}`);
    o.balonCen.actualizar(pVuelo, t, { mostrarTag: true, colorTag: C_PENAL.lima });

    o.txtReloj.textContent = `${(pVuelo * 0.38).toFixed(2).replace('.', ',')} s`;
    o.txtNarr1.textContent = escribirTexto('11 metros · >100 km/h', tramo(t, 0.15, 1.8));
    o.txtNarr2.textContent = escribirTexto('menos de cuatro décimas', tramo(t, duracion * 0.45, duracion * 0.85));
    o.barraVel.setAttribute('width', (12 + pVuelo * 210 + pPost * 65).toFixed(1));
    o.lineaBrecha.setAttribute('x1', (39 + pEstira * 94 + pPost * 33).toFixed(1));
    o.lineaBrecha.setAttribute('opacity', (pPost * (0.65 + 0.35 * Math.sin(t * 7))).toFixed(2));

    if (pPost > 0.05) {
      const c1 = (t * 2.1) % 1;
      const c2 = (t * 2.1 + 0.5) % 1;
      o.onda1.setAttribute('r', (16 + c1 * 135).toFixed(1));
      o.onda1.setAttribute('opacity', ((1 - c1) * 0.92).toFixed(2));
      o.onda2.setAttribute('r', (16 + c2 * 135).toFixed(1));
      o.onda2.setAttribute('opacity', ((1 - c2) * 0.72).toFixed(2));
    }
  },
});
