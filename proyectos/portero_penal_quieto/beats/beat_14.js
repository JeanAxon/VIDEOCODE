// beat_14 — «LA CULPA DUELE EL DOBLE» · Balanza editorial en papel crema #F2EEE6 -> puente directo a Berger 2009 (Stupy Doo v5)
import { ease, tramo, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { C_PENAL, svgEl, poblarFondoStupy, montarGrupo } from '../utileria/estadio.js';
import { escribirTexto } from '../utileria/stupy_morph.js';

export const beat14 = componerBeatPapel2D({
  numero: 14,
  anclas: ANCLAS,
  fondo: C_PENAL.papel,
  velos: { color: C_PENAL.papel, opacidadSup: 0.92, opacidadInf: 0.88 },
  titular: {
    texto: 'LA CULPA DUELE EL DOBLE',
    palabraAcento: 'EL DOBLE',
    relleno: '#111116',
    colorAcento: C_PENAL.bermellon,
    trazoColor: 'transparent',
    sobrio: true,
    fs: 44,
    y: 122,
  },
  bomba: false,
  camara: (_t, { duracion }) => ({
    zoom: [1.0, 1.06],
    rot: [-0.4, 0.7],
    pan: [[0, 0], [0, -10]],
    orig: [360, 560],
    punch: [{ t: duracion * 0.34, amp: 0.06 }, { t: duracion * 0.78, amp: 0.05 }],
    sacudidas: [[duracion * 0.34, 0.28, 7]],
  }),
  transicion: false,
  construir({ ctx, capas }) {
    const atmosfera = poblarFondoStupy(capas, 'papel', { semilla: 1414 });
    const g = montarGrupo(capas.heroe, 360, 0);

    // Marcador idéntico superior: "0 - 1" igual en ambos casos
    const tSub = svgEl('text', { x: 0, y: 244, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 20, fill: '#555562' }, g);
    const tMarc = svgEl('text', { x: 0, y: 312, 'text-anchor': 'middle', 'font-family': 'Montserrat, sans-serif', 'font-weight': 900, 'font-size': 64, fill: '#111116' }, g);
    tMarc.textContent = '0 — 1';

    // Balanza arquitectónica minimalista (eje central + viga rotatoria + 2 platos)
    svgEl('line', { x1: -110, y1: 758, x2: 110, y2: 758, stroke: '#111116', 'stroke-width': 6, 'stroke-linecap': 'round' }, g);
    svgEl('line', { x1: 0, y1: 506, x2: 0, y2: 758, stroke: '#111116', 'stroke-width': 5 }, g);
    svgEl('circle', { cx: 0, cy: 506, r: 12, fill: '#111116' }, g);

    const gViga = svgEl('g', { transform: 'translate(0, 506) rotate(0)' }, g);
    svgEl('line', { x1: -236, y1: 0, x2: 236, y2: 0, stroke: '#111116', 'stroke-width': 6, 'stroke-linecap': 'round' }, gViga);
    svgEl('circle', { cx: -236, cy: 0, r: 7, fill: '#3347FF' }, gViga);
    svgEl('circle', { cx: 236, cy: 0, r: 7, fill: C_PENAL.bermellon }, gViga);

    // Plato izquierdo (gol lanzándose: peso normal)
    const gPlatoIzq = svgEl('g', { transform: 'translate(-236, 506)' }, g);
    svgEl('line', { x1: 0, y1: 0, x2: -46, y2: 96, stroke: '#111116', 'stroke-width': 2, opacity: 0.45 }, gPlatoIzq);
    svgEl('line', { x1: 0, y1: 0, x2: 46, y2: 96, stroke: '#111116', 'stroke-width': 2, opacity: 0.45 }, gPlatoIzq);
    svgEl('rect', { x: -78, y: 96, width: 156, height: 12, rx: 6, fill: '#111116' }, gPlatoIzq);
    svgEl('rect', { x: -58, y: 42, width: 116, height: 52, rx: 8, fill: '#3347FF' }, gPlatoIzq);
    const tPI1 = svgEl('text', { x: 0, y: 66, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 15, fill: '#FFFFFF' }, gPlatoIzq);
    tPI1.textContent = 'VOLANDO';
    const tPI2 = svgEl('text', { x: 0, y: 84, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 700, 'font-size': 13, fill: '#D5DCFF' }, gPlatoIzq);
    tPI2.textContent = '1 GOL';

    // Plato derecho (gol quieto: recibe bloque pesado CULPA PÚBLICA x2!)
    const gPlatoDer = svgEl('g', { transform: 'translate(236, 506)' }, g);
    svgEl('line', { x1: 0, y1: 0, x2: -46, y2: 96, stroke: '#111116', 'stroke-width': 2, opacity: 0.45 }, gPlatoDer);
    svgEl('line', { x1: 0, y1: 0, x2: 46, y2: 96, stroke: '#111116', 'stroke-width': 2, opacity: 0.45 }, gPlatoDer);
    svgEl('rect', { x: -78, y: 96, width: 156, height: 12, rx: 6, fill: '#111116' }, gPlatoDer);
    svgEl('rect', { x: -58, y: 42, width: 116, height: 52, rx: 8, fill: '#22222A' }, gPlatoDer);
    const tPD1 = svgEl('text', { x: 0, y: 66, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 15, fill: '#FFFFFF' }, gPlatoDer);
    tPD1.textContent = 'QUIETO';
    const tPD2 = svgEl('text', { x: 0, y: 84, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 700, 'font-size': 13, fill: '#B8BAC8' }, gPlatoDer);
    tPD2.textContent = '1 GOL';

    // Bloque masivo bermellón que cae desde arriba sobre el plato derecho!
    const gPeso = svgEl('g', { transform: 'translate(0, -180)', opacity: 0 }, gPlatoDer);
    svgEl('rect', { x: -72, y: -56, width: 144, height: 94, rx: 10, fill: C_PENAL.bermellon }, gPeso);
    const tP1 = svgEl('text', { x: 0, y: -16, 'text-anchor': 'middle', 'font-family': 'Montserrat, sans-serif', 'font-weight': 900, 'font-size': 22, fill: '#FFFFFF' }, gPeso);
    tP1.textContent = 'CULPA';
    const tP2 = svgEl('text', { x: 0, y: 18, 'text-anchor': 'middle', 'font-family': 'Montserrat, sans-serif', 'font-weight': 900, 'font-size': 34, fill: C_PENAL.lima }, gPeso);
    tP2.textContent = '×2';

    // Puente editorial limpio hacia el giro brutal de Roger Berger 2009 (100% libre de subtítulos!)
    const lineaGiro = svgEl('line', { x1: -312, y1: 796, x2: -312, y2: 796, stroke: '#111116', 'stroke-width': 2 }, g);
    const tGiro = svgEl('text', { x: 0, y: 832, 'text-anchor': 'middle', 'font-family': 'Montserrat, sans-serif', 'font-weight': 900, 'font-size': 25, fill: C_PENAL.bermellon, opacity: 0 }, g);

    const fx = crearFXPantalla(ctx);
    return { atmosfera, tSub, gViga, gPlatoIzq, gPlatoDer, gPeso, lineaGiro, tGiro, fx };
  },
  render(o, t, { duracion }) {
    o.atmosfera.actualizar(t);
    const pIntro = tramo(t, 0.0, duracion * 0.28);
    const pCae = tramo(t, duracion * 0.22, duracion * 0.42, ease.in);
    const pInclina = tramo(t, duracion * 0.34, duracion * 0.68, ease.out);
    const pGiro = tramo(t, duracion * 0.72, duracion * 0.96, ease.out);

    o.tSub.textContent = escribirTexto('el gol vale exactamente lo mismo', pIntro);

    // Caída física + rebote amortiguado de la viga (+22°)
    const rebote = pInclina > 0 && pInclina < 1 ? Math.sin(pInclina * Math.PI * 3) * (1 - pInclina) * 4.5 : 0;
    const angDeg = pInclina * 21 + rebote;
    const angRad = (angDeg * Math.PI) / 180;
    const r = 236;

    o.gViga.setAttribute('transform', `translate(0, 506) rotate(${angDeg.toFixed(2)})`);
    o.gPlatoIzq.setAttribute('transform', `translate(${(-Math.cos(angRad) * r).toFixed(1)}, ${(506 - Math.sin(angRad) * r).toFixed(1)})`);
    o.gPlatoDer.setAttribute('transform', `translate(${(Math.cos(angRad) * r).toFixed(1)}, ${(506 + Math.sin(angRad) * r).toFixed(1)})`);

    o.gPeso.setAttribute('opacity', Math.min(1, pCae * 3).toFixed(2));
    o.gPeso.setAttribute('transform', `translate(0, ${(-210 * (1 - pCae)).toFixed(1)})`);

    o.lineaGiro.setAttribute('x2', (-312 + pGiro * 624).toFixed(1));
    o.tGiro.setAttribute('opacity', pGiro.toFixed(2));
    o.tGiro.textContent = escribirTexto('PERO APARECE UN GIRO BRUTAL →', pGiro);
  },
});
