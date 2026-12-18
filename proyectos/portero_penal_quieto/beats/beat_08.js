// beat_08 — «LA FINTA QUE TE VENDE» + IRIS EXPANSIVO AL PAPEL CREMA (#F2EEE6 -> beat_09) (Stupy Doo v5)
import { ease, tramo, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { C_PENAL, svgEl, poblarFondoStupy } from '../utileria/estadio.js';
import { armarPorteriaStudio, armarIrisBalon, escribirTexto } from '../utileria/stupy_morph.js';

export const beat08 = componerBeatPapel2D({
  numero: 8,
  anclas: ANCLAS,
  fondo: C_PENAL.obsidiana,
  velos: { color: C_PENAL.obsidiana, opacidadSup: 0.9, opacidadInf: 0.86 },
  titular: {
    texto: 'LA FINTA QUE TE VENDE',
    palabraAcento: 'FINTA',
    relleno: '#FFFFFF',
    colorAcento: C_PENAL.bermellon,
    trazoColor: 'transparent',
    sobrio: true,
    fs: 44,
    y: 122,
  },
  bomba: false,
  camara: (_t, { duracion }) => ({
    zoom: [1.0, 1.07],
    rot: [-0.8, 1.0],
    pan: [[0, 0], [-14, -8]],
    orig: [360, 600],
    punch: [{ t: duracion * 0.44, amp: 0.065 }],
    sacudidas: [[duracion * 0.48, 0.28, 7]],
  }),
  transicion: false,
  construir({ ctx, capas }) {
    const atmosfera = poblarFondoStupy(capas, 'obsidiana', { semilla: 808 });
    const porteria = armarPorteriaStudio(capas.heroe, { prefijo: 'st8' });

    // Panel superior de señal de cadera: amaga DERECHA (→), rompe a IZQUIERDA (← FINTA!)
    const gSenal = svgEl('g', { transform: 'translate(0, 326)' }, porteria.g);
    const lblAmague = svgEl('text', { x: 0, y: -22, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 700, 'font-size': 19, fill: '#B8BAC8' }, gSenal);
    const flechaFalsa = svgEl('path', { d: 'M -70 18 L 78 18 M 48 -4 L 78 18 L 48 40', fill: 'none', stroke: '#3D52FF', 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, gSenal);
    const flechaReal = svgEl('path', { d: 'M 70 18 L -78 18 M -48 -4 L -78 18 L -48 40', fill: 'none', stroke: C_PENAL.bermellon, 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0 }, gSenal);
    const txtVendido = svgEl('text', { x: 0, y: 84, 'text-anchor': 'middle', 'font-family': 'Montserrat, sans-serif', 'font-weight': 900, 'font-size': 36, fill: C_PENAL.bermellon, opacity: 0 }, gSenal);
    txtVendido.textContent = 'VENDIDO';

    // Estela + balón 3D entrando limpio al lado IZQUIERDO vacío (-212, 588) mientras el portero vuela a la derecha!
    const estelaGol = svgEl('line', { x1: 0, y1: 860, x2: 0, y2: 860, stroke: C_PENAL.bermellon, 'stroke-width': 4, 'stroke-dasharray': '10 6', opacity: 0 }, porteria.gFrenteArco);
    const bola = svgEl('circle', { cx: 0, cy: 860, r: 22, fill: 'url(#st8_bola)', opacity: 0 }, porteria.gFrenteArco);
    const bolaCentro = svgEl('circle', { cx: 0, cy: 860, r: 8, fill: '#1A1A22', opacity: 0 }, porteria.gFrenteArco);
    const ondaGol = svgEl('circle', { cx: -212, cy: 588, r: 16, fill: 'none', stroke: C_PENAL.bermellon, 'stroke-width': 4.5, opacity: 0 }, porteria.gFrenteArco);

    // Cápsula lanzada en diagonal extrema a la derecha (vendido!)
    const capVendida = svgEl('rect', { x: -25, y: -154, width: 50, height: 154, rx: 25, fill: 'url(#st8_azul)', opacity: 0 }, porteria.gFrenteArco);

    // Subtítulo puente justo antes del iris crema
    const tDato = svgEl('text', { x: 0, y: 786, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 700, 'font-size': 21, fill: C_PENAL.lima, opacity: 0 }, porteria.g);

    // TRANSICIÓN FIRMA STUPY DOO: Iris expansivo desde el balón hacia papel crema #F2EEE6 (empata exacto con beat_09!)
    const iris = armarIrisBalon(capas.frente, { color: C_PENAL.papel });

    const fx = crearFXPantalla(ctx);
    return {
      atmosfera, porteria, lblAmague, flechaFalsa, flechaReal, txtVendido,
      estelaGol, bola, bolaCentro, ondaGol, capVendida, tDato, iris, fx,
    };
  },
  render(o, t, { duracion }) {
    o.atmosfera.actualizar(t);
    const pAmague = tramo(t, 0.04, duracion * 0.36, ease.out);
    const pFinta = tramo(t, duracion * 0.34, duracion * 0.60, ease.inOut);
    const pGol = tramo(t, duracion * 0.42, duracion * 0.68, ease.out);
    const pDato = tramo(t, duracion * 0.62, duracion * 0.84, ease.out);
    const pIris = tramo(t, duracion * 0.78, duracion * 0.99, ease.in);

    // El portero frontal se vuelve azul y despega vendido a la derecha mientras la finta rompe a la izquierda
    o.porteria.actualizar(0, {
      xCap: pAmague * 42 + pFinta * 165,
      azulMix: Math.min(1, pAmague * 1.4),
      shakeX: pGol > 0.6 ? Math.sin(t * 36) * (1 - pIris) * 5 : 0,
    });
    // Inclinación vendida del salto a la derecha
    o.capVendida.setAttribute('transform', `translate(${(pAmague * 45 + pFinta * 115).toFixed(1)}, 708) rotate(${(pAmague * 22 + pFinta * 56).toFixed(1)})`);
    o.capVendida.setAttribute('opacity', (pFinta * 0.55).toFixed(2));

    o.lblAmague.textContent = pFinta > 0.25 ? 'FINTA DE CADERA · CAMBIO DE LADO' : escribirTexto('AMAGUE DE CADERA → DERECHA', pAmague);
    o.lblAmague.setAttribute('fill', pFinta > 0.25 ? C_PENAL.bermellon : '#8B9BFF');
    o.flechaFalsa.setAttribute('opacity', Math.max(0.12, 1 - pFinta * 1.4).toFixed(2));
    o.flechaReal.setAttribute('opacity', pFinta.toFixed(2));
    o.txtVendido.setAttribute('opacity', Math.min(1, pGol * 2.2).toFixed(2));

    // Balón 3D vuela al ángulo izquierdo vacío y luego regresa al centro para disparar el iris crema
    const bx = pIris > 0.01 ? -212 * (1 - pIris * 1.6) : -212 * pGol;
    const by = pIris > 0.01 ? 588 : 860 - pGol * 272;
    const sc = 1.4 - pGol * 0.45;
    o.estelaGol.setAttribute('x2', (-212 * pGol).toFixed(1));
    o.estelaGol.setAttribute('y2', (860 - pGol * 272).toFixed(1));
    o.estelaGol.setAttribute('opacity', (pGol > 0.05 && pIris < 0.1 ? 0.8 : 0).toFixed(2));
    o.bola.setAttribute('cx', bx.toFixed(1));
    o.bola.setAttribute('cy', by.toFixed(1));
    o.bola.setAttribute('r', (22 * sc).toFixed(1));
    o.bola.setAttribute('opacity', (pGol > 0.02 ? 1 : 0).toFixed(2));
    o.bolaCentro.setAttribute('cx', bx.toFixed(1));
    o.bolaCentro.setAttribute('cy', by.toFixed(1));
    o.bolaCentro.setAttribute('r', (8 * sc).toFixed(1));
    o.bolaCentro.setAttribute('opacity', (pGol > 0.02 && pIris < 0.25 ? 0.85 : 0).toFixed(2));

    if (pGol > 0.72 && pIris < 0.2) {
      const c = (t * 2.4) % 1;
      o.ondaGol.setAttribute('r', (16 + c * 92).toFixed(1));
      o.ondaGol.setAttribute('opacity', ((1 - c) * 0.9).toFixed(2));
    } else {
      o.ondaGol.setAttribute('opacity', '0');
    }

    o.tDato.setAttribute('opacity', (pDato * (1 - pIris * 1.8)).toFixed(2));
    o.tDato.textContent = escribirTexto('el dato que ningún entrenador quiere admitir…', pDato);

    // Iris crema cubre toda la pantalla para el corte invisible hacia beat_09 (#F2EEE6)!
    o.iris.actualizar(pIris, 0, 0);
  },
});
