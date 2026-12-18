// beat_16 — «LA VENTAJA MORIRÍA» · Continuidad invisible desde beat_15 (#F2EEE6) + fuga real de tiros a esquinas (Stupy Doo v5)
import { ease, tramo, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { C_PENAL, svgEl, poblarFondoStupy } from '../utileria/estadio.js';
import { armarPorteriaPapelStudio, escribirTexto } from '../utileria/stupy_morph.js';

export const beat16 = componerBeatPapel2D({
  numero: 16,
  anclas: ANCLAS,
  fondo: C_PENAL.papel,
  velos: { color: C_PENAL.papel, opacidadSup: 0.92, opacidadInf: 0.88 },
  titular: {
    texto: 'LA VENTAJA MORIRÍA',
    palabraAcento: 'MORIRÍA',
    relleno: '#111116',
    colorAcento: C_PENAL.bermellon,
    trazoColor: 'transparent',
    sobrio: true,
    fs: 46,
    y: 122,
  },
  bomba: false,
  camara: (_t, { duracion }) => ({
    zoom: [1.0, 1.06],
    rot: [-0.4, 0.5],
    pan: [[0, 0], [0, -10]],
    orig: [360, 580],
    punch: [{ t: duracion * 0.56, amp: 0.055 }],
    sacudidas: [[duracion * 0.72, 0.24, 5]],
  }),
  transicion: false,
  construir({ ctx, capas }) {
    const atmosfera = poblarFondoStupy(capas, 'papel', { semilla: 1616 });
    // Misma portería negra y posición EXACTA de beat_15 para continuidad invisible!
    const porteria = armarPorteriaPapelStudio(capas.heroe, { prefijo: 'st16', yTop: 530, alto: 192, mitadW: 316 });
    porteria.trazar(1);

    // Zonas de peligro en ambas esquinas que se encienden al migrar los puntos
    const pelIzq = svgEl('rect', { x: -316, y: 530, width: 132, height: 192, fill: C_PENAL.bermellon, opacity: 0 }, porteria.gMalla);
    const pelDer = svgEl('rect', { x: 184, y: 530, width: 132, height: 192, fill: C_PENAL.bermellon, opacity: 0 }, porteria.gMalla);

    // 260 puntos idénticos a beat_15: los del centro huyen hacia los postes al avanzar el beat!
    const puntos = [];
    for (let i = 0; i < 260; i += 1) {
      const h1 = Math.sin(i * 19.137 + 3.11) * 43758.5453;
      const u1 = h1 - Math.floor(h1);
      const h2 = Math.sin(i * 63.719 + 7.42) * 28461.137;
      const u2 = h2 - Math.floor(h2);
      const x0 = -302 + u1 * 604;
      const y0 = 542 + u2 * 168;
      // Destino expulsado fuera del tercio central (-125..+125) hacia las esquinas
      const lado = x0 < 0 ? -1 : 1;
      const xFin = Math.abs(x0) < 130 ? lado * (192 + ((i * 37) % 108)) : lado * Math.min(302, Math.abs(x0) + 26);
      const c = svgEl('circle', { cx: x0.toFixed(1), cy: y0.toFixed(1), r: 3.2, fill: '#111116', opacity: 0.88 }, porteria.gPuntos);
      puntos.push({ c, x0, xFin, y0, esCentro: Math.abs(x0) < 130 });
    }

    // Misma cápsula roja 3D quieta al centro de beat_15 (y=576 -> 722)
    svgEl('ellipse', { cx: 0, cy: 724, rx: 32, ry: 7, fill: '#000000', opacity: 0.4 }, porteria.gFrente);
    svgEl('rect', { x: -24, y: 576, width: 48, height: 146, rx: 24, fill: 'url(#st16_roja)' }, porteria.gFrente);
    svgEl('rect', { x: -8, y: 588, width: 5, height: 122, rx: 2.5, fill: '#FFFFFF', opacity: 0.3 }, porteria.gFrente);

    // Dos flechas curvas de fuga expulsando tiros desde el centro hacia ambos ángulos
    const flIzq = svgEl('path', { d: 'M -36 624 Q -135 550 -250 568', fill: 'none', stroke: C_PENAL.bermellon, 'stroke-width': 4, 'stroke-dasharray': '8 6', opacity: 0 }, porteria.gFrente);
    const flDer = svgEl('path', { d: 'M 36 624 Q 135 550 250 568', fill: 'none', stroke: C_PENAL.bermellon, 'stroke-width': 4, 'stroke-dasharray': '8 6', opacity: 0 }, porteria.gFrente);
    const golIzq = svgEl('circle', { cx: -268, cy: 568, r: 15, fill: C_PENAL.bermellon, opacity: 0 }, porteria.gFrente);
    const golDer = svgEl('circle', { cx: 268, cy: 568, r: 15, fill: C_PENAL.bermellon, opacity: 0 }, porteria.gFrente);

    // Lectura superior: tasa central colapsando de 28,7% -> 0%
    const tHip = svgEl('text', { x: 0, y: 248, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 19, fill: '#555562' }, porteria.g);
    const tCenPct = svgEl('text', { x: 0, y: 364, 'text-anchor': 'middle', 'font-family': 'Montserrat, sans-serif', 'font-weight': 900, 'font-size': 102, fill: C_PENAL.bermellon }, porteria.g);
    tCenPct.textContent = '29%';
    const tCenSub = svgEl('text', { x: 0, y: 404, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 20, fill: '#111116' }, porteria.g);
    tCenSub.textContent = 'tiros al centro';
    const tachaPct = svgEl('line', { x1: -115, y1: 332, x2: 115, y2: 332, stroke: '#111116', 'stroke-width': 7, 'stroke-dasharray': '240', 'stroke-dashoffset': '240' }, porteria.g);

    // Veredicto inferior editorial (despejado sobre la zona de subtítulos)
    const gVer = svgEl('g', { transform: 'translate(0, 774)', opacity: 0 }, porteria.g);
    const tVer1 = svgEl('text', { x: 0, y: 0, 'text-anchor': 'middle', 'font-family': 'Montserrat, sans-serif', 'font-weight': 900, 'font-size': 32, fill: C_PENAL.bermellon }, gVer);
    tVer1.textContent = 'ESQUINAS INDEFENDIBLES';
    const tVer2 = svgEl('text', { x: 0, y: 34, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 700, 'font-size': 18, fill: '#555562' }, gVer);

    const fx = crearFXPantalla(ctx);
    return { atmosfera, porteria, pelIzq, pelDer, puntos, flIzq, flDer, golIzq, golDer, tHip, tCenPct, tachaPct, gVer, tVer2, fx };
  },
  render(o, t, { duracion }) {
    o.atmosfera.actualizar(t);
    const pMigra = tramo(t, duracion * 0.16, duracion * 0.68, ease.inOut);
    const pEsquinas = tramo(t, duracion * 0.56, duracion * 0.90, ease.out);

    o.tHip.textContent = escribirTexto('si el portero se quedara SIEMPRE al centro…', tramo(t, 0.0, duracion * 0.34));
    const pct = Math.max(0, Math.round(29 * (1 - pMigra)));
    o.tCenPct.textContent = `${pct}%`;
    o.tachaPct.setAttribute('stroke-dashoffset', (240 * (1 - Math.max(0, (pMigra - 0.65) / 0.35))).toFixed(1));

    o.pelIzq.setAttribute('opacity', (pEsquinas * 0.24).toFixed(2));
    o.pelDer.setAttribute('opacity', (pEsquinas * 0.24).toFixed(2));
    o.flIzq.setAttribute('opacity', (pMigra * 0.85).toFixed(2));
    o.flDer.setAttribute('opacity', (pMigra * 0.85).toFixed(2));
    o.golIzq.setAttribute('opacity', pEsquinas.toFixed(2));
    o.golIzq.setAttribute('r', (12 + Math.sin(t * 9) * 3).toFixed(1));
    o.golDer.setAttribute('opacity', pEsquinas.toFixed(2));
    o.golDer.setAttribute('r', (12 + Math.sin(t * 9 + 1.5) * 3).toFixed(1));

    for (const pt of o.puntos) {
      const cx = pt.x0 + (pt.xFin - pt.x0) * pMigra;
      pt.c.setAttribute('cx', cx.toFixed(1));
      pt.c.setAttribute('fill', pt.esCentro && pMigra > 0.35 ? C_PENAL.bermellon : '#111116');
    }

    o.gVer.setAttribute('opacity', pEsquinas.toFixed(2));
    o.tVer2.textContent = escribirTexto('los tiradores se adaptan y la ventaja desaparece', pEsquinas);
  },
});
