// beat_05 — «TU CEREBRO LLEGA TARDE» · Balón 3D + lag 0,20 s -> rebobinado real a -0,10 s APUESTA (Stupy Doo v5.3)
import { ease, tramo, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { C_PENAL, svgEl, poblarFondoStupy } from '../utileria/estadio.js';
import { armarPorteriaStudio, armarCanchaCenitalStudio, armarBalonCenitalStudio, escribirTexto } from '../utileria/stupy_morph.js';

export const beat05 = componerBeatPapel2D({
  numero: 5,
  anclas: ANCLAS,
  fondo: C_PENAL.obsidiana,
  velos: { color: C_PENAL.obsidiana, opacidadSup: 0.9, opacidadInf: 0.86 },
  titular: {
    texto: 'TU CEREBRO LLEGA TARDE',
    palabraAcento: 'TARDE',
    relleno: '#FFFFFF',
    colorAcento: C_PENAL.bermellon,
    trazoColor: 'transparent',
    sobrio: true,
    fs: 44,
    y: 122,
  },
  bomba: false,
  camara: (_t, { tBomba, duracion }) => ({
    zoom: [1.0, 1.07],
    rot: [0.7, -1.0],
    pan: [[0, -12], [12, 12]],
    orig: [360, 560],
    punch: [{ t: tBomba, amp: 0.055 }, { t: duracion * 0.68, amp: 0.06 }],
    sacudidas: [[duracion * 0.48, 0.28, 7]],
  }),
  transicion: false,
  construir({ ctx, capas }) {
    const atmosfera = poblarFondoStupy(capas, 'obsidiana', { semilla: 505 });
    const porteria = armarPorteriaStudio(capas.heroe, { prefijo: 'st5' });

    armarCanchaCenitalStudio(porteria.gFondoArco);
    const zonaPeligro = svgEl('rect', { x: -310, y: 358, width: 620, height: 452, fill: 'url(#st5_glow_azul)', opacity: 0.22 }, porteria.gFondoArco);

    const L = 22;
    for (const d of [
      `M -320 ${418 + L} L -320 418 L ${-320 + L} 418`,
      `M ${320 - L} 418 L 320 418 L 320 ${418 + L}`,
      `M -320 ${815 - L} L -320 815 L ${-320 + L} 815`,
      `M ${320 - L} 815 L 320 815 L 320 ${815 - L}`,
    ]) {
      svgEl('path', { d, fill: 'none', stroke: C_PENAL.lima, 'stroke-width': 2.2, opacity: 0.8 }, porteria.g);
    }

    // Mismo balón 3D giratorio de beat_04 que vuela hasta la red y luego REBOBINA hacia atrás sin onda falsa
    const balonCen = armarBalonCenitalStudio(porteria.gFrenteArco, { prefijo: 'st5', xIni: 0, yIni: 810, xFin: 215, yFin: 332 });
    const ondaGol = svgEl('circle', { cx: 215, cy: 332, r: 16, fill: 'none', stroke: C_PENAL.bermellon, 'stroke-width': 4.5, opacity: 0 }, porteria.g);

    const lblCerebro = svgEl('text', { x: -290, y: 452, 'font-family': 'JetBrains Mono, monospace', 'font-weight': 700, 'font-size': 20, fill: C_PENAL.bermellon }, porteria.g);
    svgEl('rect', { x: -290, y: 468, width: 240, height: 10, rx: 5, fill: '#22222C' }, porteria.g);
    const barLag = svgEl('rect', { x: -290, y: 468, width: 6, height: 10, rx: 5, fill: C_PENAL.bermellon }, porteria.g);

    const txtReloj = svgEl('text', { x: -290, y: 676, 'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 56, fill: C_PENAL.bermellon }, porteria.g);
    txtReloj.textContent = '0,00 s';
    const txtSub = svgEl('text', { x: -290, y: 716, 'font-family': 'JetBrains Mono, monospace', 'font-weight': 700, 'font-size': 19, fill: '#E5E5EE' }, porteria.g);

    const txtApuesta = svgEl('text', { x: 0, y: 584, 'text-anchor': 'middle', 'font-family': 'Montserrat, sans-serif', 'font-weight': 900, 'font-size': 88, fill: '#FFFFFF', opacity: 0 }, porteria.g);
    txtApuesta.textContent = 'APUESTA';

    const fx = crearFXPantalla(ctx);
    return { atmosfera, porteria, zonaPeligro, balonCen, ondaGol, lblCerebro, barLag, txtReloj, txtSub, txtApuesta, fx };
  },
  render(o, t, { duracion }) {
    o.atmosfera.actualizar(t);
    const pVuelo = tramo(t, 0.05, duracion * 0.50, ease.in);
    const pRewind = tramo(t, duracion * 0.58, duracion * 0.80, ease.inOut);
    const pApuesta = tramo(t, duracion * 0.66, duracion * 0.92, ease.out);
    const pVueloEfectivo = Math.max(0, pVuelo - pRewind);

    const pLag = tramo(t, 0.05, duracion * 0.44, ease.out);
    const pSaltoTarde = tramo(t, duracion * 0.36, duracion * 0.58, ease.out);

    const xCap = pSaltoTarde * 95 * (1 - pRewind) - pApuesta * 115;
    o.porteria.actualizar(1, {
      xCap,
      azulMix: Math.min(1, pSaltoTarde * 2.5 + pApuesta),
      estirarW: pSaltoTarde * 44 * (1 - pRewind) + pApuesta * 52,
      shakeX: pVuelo > 0.9 && pRewind < 0.1 ? Math.sin(t * 36) * 5 : 0,
    });

    o.balonCen.actualizar(pVueloEfectivo, t, {
      mostrarTag: pRewind < 0.25,
      colorTag: C_PENAL.bermellon,
      esRebobinado: pRewind > 0.02,
    });

    o.lblCerebro.textContent = pApuesta > 0.2 ? 'NO REACCIONA · SE ANTICIPA' : `CEREBRO PROCESA: ${(pLag * 0.2).toFixed(2).replace('.', ',')} s`;
    o.lblCerebro.setAttribute('fill', pApuesta > 0.2 ? C_PENAL.lima : C_PENAL.bermellon);
    o.barLag.setAttribute('width', (8 + pLag * 232).toFixed(1));
    o.barLag.setAttribute('fill', pApuesta > 0.2 ? C_PENAL.lima : C_PENAL.bermellon);

    if (pRewind > 0.45) {
      o.txtReloj.setAttribute('fill', C_PENAL.lima);
      o.txtReloj.textContent = `${(-pApuesta * 0.1).toFixed(2).replace('.', ',')} s`;
      o.txtSub.textContent = escribirTexto('antes de que patee', pApuesta);
    } else {
      o.txtReloj.setAttribute('fill', C_PENAL.bermellon);
      o.txtReloj.textContent = `${(pVuelo * 0.38).toFixed(2).replace('.', ',')} s`;
      o.txtSub.textContent = escribirTexto('el balón ya infló la red', tramo(t, duracion * 0.36, duracion * 0.56));
    }

    o.txtApuesta.setAttribute('opacity', pApuesta.toFixed(2));
    o.txtApuesta.setAttribute('transform', `translate(0, ${((1 - pApuesta) * 28).toFixed(1)})`);
    o.zonaPeligro.setAttribute('opacity', (0.18 + pApuesta * 0.25).toFixed(2));

    if (pVuelo >= 0.86 && pRewind < 0.2) {
      const c = (t * 2.4) % 1;
      o.ondaGol.setAttribute('r', (16 + c * 98).toFixed(1));
      o.ondaGol.setAttribute('opacity', ((1 - c) * 0.92).toFixed(2));
    } else {
      o.ondaGol.setAttribute('opacity', '0');
    }
  },
});
