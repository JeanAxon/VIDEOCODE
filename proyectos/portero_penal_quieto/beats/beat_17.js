// beat_17 — «ESTRATEGIA MIXTA · TU MISMA TRAMPA» · Rueda táctica de Nash + puente al botón cotidiano (Stupy Doo v5)
import { ease, tramo, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { C_PENAL, svgEl, poblarFondoStupy, montarGrupo } from '../utileria/estadio.js';
import { asegurarDefsStudio, escribirTexto } from '../utileria/stupy_morph.js';

export const beat17 = componerBeatPapel2D({
  numero: 17,
  anclas: ANCLAS,
  fondo: C_PENAL.obsidiana,
  velos: { color: C_PENAL.obsidiana, opacidadSup: 0.9, opacidadInf: 0.86 },
  titular: {
    texto: 'MEZCLAR PARA GANAR',
    palabraAcento: 'MEZCLAR',
    relleno: '#FFFFFF',
    colorAcento: C_PENAL.lima,
    trazoColor: 'transparent',
    sobrio: true,
    fs: 46,
    y: 122,
  },
  bomba: false,
  camara: (_t, { duracion }) => ({
    zoom: [0.99, 1.07],
    rot: [-0.6, 0.7],
    pan: [[0, 10], [0, -10]],
    orig: [360, 560],
    punch: [{ t: duracion * 0.64, amp: 0.06 }],
  }),
  transicion: false,
  construir({ ctx, capas }) {
    const atmosfera = poblarFondoStupy(capas, 'obsidiana', { semilla: 1717 });
    const g = montarGrupo(capas.heroe, 360, 556);
    asegurarDefsStudio(g.ownerSVGElement, 'st17');

    // Rueda de Equilibrio de Nash (3 arcos limpios: Lectura / Saltos / Pausas al centro)
    const gRueda = svgEl('g', {}, g);
    svgEl('circle', { cx: 0, cy: 0, r: 214, fill: 'none', stroke: '#FFFFFF', 'stroke-width': 1, opacity: 0.12 }, gRueda);
    const C = 2 * Math.PI * 192;
    const arcoLect = svgEl('circle', { cx: 0, cy: 0, r: 192, fill: 'none', stroke: C_PENAL.lima, 'stroke-width': 16, 'stroke-dasharray': `${(C * 0.31).toFixed(1)} ${C.toFixed(1)}`, 'stroke-dashoffset': '0', 'stroke-linecap': 'round' }, gRueda);
    const arcoSalt = svgEl('circle', { cx: 0, cy: 0, r: 192, fill: 'none', stroke: '#3D52FF', 'stroke-width': 16, 'stroke-dasharray': `${(C * 0.38).toFixed(1)} ${C.toFixed(1)}`, 'stroke-dashoffset': `${(-C * 0.34).toFixed(1)}`, 'stroke-linecap': 'round' }, gRueda);
    const arcoPaus = svgEl('circle', { cx: 0, cy: 0, r: 192, fill: 'none', stroke: C_PENAL.bermellon, 'stroke-width': 16, 'stroke-dasharray': `${(C * 0.22).toFixed(1)} ${C.toFixed(1)}`, 'stroke-dashoffset': `${(-C * 0.75).toFixed(1)}`, 'stroke-linecap': 'round' }, gRueda);

    // Cápsula 3D central que alterna suavemente entre izquierda, centro y derecha (estrategia mixta real!)
    const capCentro = svgEl('rect', { x: -22, y: -64, width: 44, height: 128, rx: 22, fill: 'url(#st17_roja)' }, gRueda);
    const capCentroAz = svgEl('rect', { x: -22, y: -64, width: 44, height: 128, rx: 22, fill: 'url(#st17_azul)', opacity: 0 }, gRueda);

    // 3 etiquetas periféricas fijas bien separadas
    function armarTag(x, y, txt, col) {
      const gt = svgEl('g', { transform: `translate(${x}, ${y})`, opacity: 0 }, g);
      svgEl('rect', { x: -102, y: -17, width: 204, height: 34, rx: 7, fill: '#141620', stroke: col, 'stroke-width': 1.5 }, gt);
      const tx = svgEl('text', { x: 0, y: 6, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 15, fill: col }, gt);
      tx.textContent = txt;
      return gt;
    }
    const tagLect = armarTag(0, -258, '01 · LECTURA CORPORAL', C_PENAL.lima);
    const tagSalt = armarTag(-172, 244, '02 · SALTOS', '#7B8DFF');
    const tagPaus = armarTag(172, 244, '03 · PAUSAS CENTRO', C_PENAL.bermellon);

    // Fase C (giro al espectador): la rueda se transforma en un pulso de botón cotidiano ("TÚ CAES TODOS LOS DÍAS")
    const gTrampa = svgEl('g', { opacity: 0 }, g);
    const anilloPulso = svgEl('circle', { cx: 0, cy: 0, r: 96, fill: 'none', stroke: C_PENAL.bermellon, 'stroke-width': 3.5, 'stroke-dasharray': '8 6' }, gTrampa);
    svgEl('circle', { cx: 0, cy: 0, r: 78, fill: '#181922', stroke: C_PENAL.bermellon, 'stroke-width': 3 }, gTrampa);
    const tTu = svgEl('text', { x: 0, y: -6, 'text-anchor': 'middle', 'font-family': 'Montserrat, sans-serif', 'font-weight': 900, 'font-size': 46, fill: '#FFFFFF' }, gTrampa);
    tTu.textContent = 'TÚ';
    const tTu2 = svgEl('text', { x: 0, y: 28, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 16, fill: C_PENAL.bermellon }, gTrampa);
    tTu2.textContent = 'TODOS LOS DÍAS';
    const tAviso = svgEl('text', { x: 0, y: 146, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 20, fill: C_PENAL.lima }, gTrampa);

    const fx = crearFXPantalla(ctx);
    return { atmosfera, gRueda, arcoLect, arcoSalt, arcoPaus, capCentro, capCentroAz, tagLect, tagSalt, tagPaus, gTrampa, anilloPulso, tAviso, fx };
  },
  render(o, t, { duracion }) {
    o.atmosfera.actualizar(t);
    const p1 = tramo(t, 0.04, duracion * 0.28, ease.out);
    const p2 = tramo(t, duracion * 0.18, duracion * 0.42, ease.out);
    const p3 = tramo(t, duracion * 0.32, duracion * 0.56, ease.out);
    const pTrampa = tramo(t, duracion * 0.62, duracion * 0.94, ease.inOut);

    // Rotación continua de la rueda táctica
    const scRueda = 1 - pTrampa * 0.42;
    o.gRueda.setAttribute('transform', `rotate(${(t * 28).toFixed(1)}) scale(${scRueda.toFixed(3)})`);
    o.gRueda.setAttribute('opacity', (1 - pTrampa * 0.82).toFixed(2));

    // Cápsula alterna entre salto izq (-40°), centro (0°) y salto der (+40°)
    const ciclo = Math.sin(t * 3.8);
    const angCap = Math.abs(ciclo) < 0.32 ? 0 : Math.sign(ciclo) * 38;
    const mixAz = Math.abs(ciclo) < 0.32 ? 0 : 1;
    o.capCentro.setAttribute('transform', `rotate(${(-t * 28 + angCap).toFixed(1)})`);
    o.capCentroAz.setAttribute('transform', `rotate(${(-t * 28 + angCap).toFixed(1)})`);
    o.capCentro.setAttribute('opacity', (1 - mixAz).toFixed(2));
    o.capCentroAz.setAttribute('opacity', mixAz.toFixed(2));

    o.tagLect.setAttribute('opacity', (p1 * (1 - pTrampa)).toFixed(2));
    o.tagSalt.setAttribute('opacity', (p2 * (1 - pTrampa)).toFixed(2));
    o.tagPaus.setAttribute('opacity', (p3 * (1 - pTrampa)).toFixed(2));

    o.gTrampa.setAttribute('opacity', pTrampa.toFixed(2));
    o.anilloPulso.setAttribute('r', (96 + ((t * 1.4) % 1) * 56).toFixed(1));
    o.anilloPulso.setAttribute('opacity', ((1 - ((t * 1.4) % 1)) * 0.85).toFixed(2));
    o.tAviso.textContent = escribirTexto('caes en esta misma trampa cada día', pTrampa);
  },
});
