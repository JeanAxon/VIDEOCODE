// beat_06 — «ADIVINAN ANTES DEL IMPACTO» · Continuidad cenital desde beat_05 + atajada anticipada (Stupy Doo v5)
import { ease, tramo, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { C_PENAL, svgEl, poblarFondoStupy } from '../utileria/estadio.js';
import { armarPorteriaStudio, armarCanchaCenitalStudio, armarBalonCenitalStudio, escribirTexto } from '../utileria/stupy_morph.js';

export const beat06 = componerBeatPapel2D({
  numero: 6,
  anclas: ANCLAS,
  fondo: C_PENAL.obsidiana,
  velos: { color: C_PENAL.obsidiana, opacidadSup: 0.9, opacidadInf: 0.86 },
  titular: {
    texto: 'ADIVINAN ANTES DEL IMPACTO',
    palabraAcento: 'ADIVINAN',
    relleno: '#FFFFFF',
    colorAcento: C_PENAL.lima,
    trazoColor: 'transparent',
    sobrio: true,
    fs: 42,
    y: 122,
  },
  bomba: false,
  camara: (_t, { tBomba, duracion }) => ({
    zoom: [1.0, 1.09],
    rot: [-0.6, 0.7],
    pan: [[0, 0], [0, 34]],
    orig: [360, 620],
    punch: [{ t: tBomba, amp: 0.06 }, { t: duracion * 0.84, amp: 0.04 }],
    sacudidas: [[duracion * 0.56, 0.25, 6]],
  }),
  transicion: false,
  construir({ ctx, capas }) {
    const atmosfera = poblarFondoStupy(capas, 'obsidiana', { semilla: 606 });
    const porteria = armarPorteriaStudio(capas.heroe, { prefijo: 'st6' });
    armarCanchaCenitalStudio(porteria.gFondoArco);

    // Visor táctico idéntico al de beat_05 para corte 100% invisible
    const L = 22;
    for (const d of [
      `M -320 ${418 + L} L -320 418 L ${-320 + L} 418`,
      `M ${320 - L} 418 L 320 418 L 320 ${418 + L}`,
      `M -320 ${815 - L} L -320 815 L ${-320 + L} 815`,
      `M ${320 - L} 815 L 320 815 L 320 ${815 - L}`,
    ]) {
      svgEl('path', { d, fill: 'none', stroke: C_PENAL.lima, 'stroke-width': 2.2, opacity: 0.78 }, porteria.g);
    }

    // Arco de apuesta anticipada (el portero despega a la izquierda ANTES del golpeo!)
    const arcoAntic = svgEl('path', {
      d: 'M 0 384 Q -95 430 -185 384', fill: 'none', stroke: '#3D52FF',
      'stroke-width': 3.5, 'stroke-dasharray': '7 5', opacity: 0,
    }, porteria.gFondoArco);
    const zonaAtajada = svgEl('circle', { cx: -185, cy: 384, r: 44, fill: 'url(#st6_glow_azul)', opacity: 0 }, porteria.gFondoArco);

    // Balón 3D disparado hacia la izquierda (-185, 384) donde el portero YA espera!
    const balonCen = armarBalonCenitalStudio(porteria.gFrenteArco, { prefijo: 'st6', xIni: 0, yIni: 810, xFin: -185, yFin: 384 });
    // Bola de rebote desviada hacia afuera tras la atajada
    const bolaReb = svgEl('circle', { cx: -185, cy: 384, r: 19, fill: 'url(#st6_bola)', opacity: 0 }, porteria.gFrenteArco);
    const ondaAtaja = svgEl('circle', { cx: -185, cy: 384, r: 18, fill: 'none', stroke: C_PENAL.lima, 'stroke-width': 4.5, opacity: 0 }, porteria.gFrenteArco);
    const ondaAtaja2 = svgEl('circle', { cx: -185, cy: 384, r: 14, fill: 'none', stroke: '#FFFFFF', 'stroke-width': 2.5, opacity: 0 }, porteria.gFrenteArco);

    // Lectura telemétrica editorial limpia en la zona derecha (despejada del disparo izquierdo)
    const gInfo = svgEl('g', { transform: 'translate(22, 560)' }, porteria.g);
    const tCrono = svgEl('text', { x: 0, y: 0, 'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 52, fill: C_PENAL.lima }, gInfo);
    tCrono.textContent = '-0,10 s';
    const tLinea1 = svgEl('text', { x: 0, y: 40, 'font-family': 'JetBrains Mono, monospace', 'font-weight': 700, 'font-size': 18, fill: '#E8E9F0' }, gInfo);
    const tLinea2 = svgEl('text', { x: 0, y: 68, 'font-family': 'JetBrains Mono, monospace', 'font-weight': 700, 'font-size': 18, fill: C_PENAL.grisTexto }, gInfo);

    // Sello limpio de atajada editorial sobre el área
    const gBadge = svgEl('g', { transform: 'translate(-185, 444)', opacity: 0 }, porteria.g);
    svgEl('rect', { x: -102, y: -18, width: 204, height: 34, rx: 6, fill: C_PENAL.obsidiana, stroke: C_PENAL.lima, 'stroke-width': 1.8 }, gBadge);
    const tBadge = svgEl('text', { x: 0, y: 5, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 16, fill: C_PENAL.lima }, gBadge);
    tBadge.textContent = 'ATAJADA · ANTICIPADA';

    // Retícula de escaneo que nace en el punto penal al cierre (puente orgánico hacia el escáner biomecánico de beat_07!)
    const gPuente = svgEl('g', { transform: 'translate(0, 810)', opacity: 0 }, porteria.g);
    const anilloScan = svgEl('circle', { cx: 0, cy: 0, r: 42, fill: 'none', stroke: '#3D52FF', 'stroke-width': 2.5, 'stroke-dasharray': '10 6' }, gPuente);
    const txtScan = svgEl('text', { x: 0, y: -56, 'text-anchor': 'middle', 'font-family': 'JetBrains Mono, monospace', 'font-weight': 800, 'font-size': 16, fill: '#8B9BFF' }, gPuente);
    txtScan.textContent = 'ESCANEANDO AL TIRADOR…';

    const fx = crearFXPantalla(ctx);
    return {
      atmosfera, porteria, arcoAntic, zonaAtajada, balonCen, bolaReb,
      ondaAtaja, ondaAtaja2, tCrono, tLinea1, tLinea2, gBadge, gPuente, anilloScan, fx,
    };
  },
  render(o, t, { duracion }) {
    o.atmosfera.actualizar(t);
    // Fase A (0..32%): portero ya despega hacia la izquierda ANTES del disparo (-0,10 s -> 0,00 s)
    const pDespega = tramo(t, 0.0, duracion * 0.48, ease.out);
    // Fase B (24%..56%): tiro 3D vuela a la izquierda y CHOCA contra el portero en 56%!
    const pVuelo = tramo(t, duracion * 0.22, duracion * 0.56, ease.inOut);
    // Fase C (56%..100%): rebote desviado + badge ATAJADA + pulso escaneo al tirador
    const pRebote = tramo(t, duracion * 0.56, duracion * 0.88, ease.out);
    const pPuente = tramo(t, duracion * 0.76, duracion * 0.98, ease.out);

    const xCap = -65 - pDespega * 120;
    const dtImp = Math.abs(t - duracion * 0.56);
    const shake = dtImp < 0.24 ? Math.sin(t * 44) * (1 - dtImp / 0.24) * 5.5 : 0;
    o.porteria.actualizar(1, {
      xCap,
      azulMix: 1,
      estirarW: 36 + pDespega * 44,
      shakeX: shake,
    });

    o.arcoAntic.setAttribute('opacity', (0.35 + pDespega * 0.55).toFixed(2));
    o.zonaAtajada.setAttribute('opacity', (pDespega * 0.65).toFixed(2));

    // Cuando ocurre la atajada (pRebote > 0), ocultamos el balón principal y sale el rebote desviado
    o.balonCen.g.setAttribute('opacity', pRebote > 0.04 ? '0.28' : '1');
    o.balonCen.actualizar(pVuelo, t, { mostrarTag: pRebote < 0.05, colorTag: C_PENAL.lima });

    if (pRebote > 0.01) {
      const rx = -185 - pRebote * 135;
      const ry = 384 + pRebote * 140;
      o.bolaReb.setAttribute('cx', rx.toFixed(1));
      o.bolaReb.setAttribute('cy', ry.toFixed(1));
      o.bolaReb.setAttribute('opacity', (1 - Math.max(0, (pRebote - 0.55) / 0.45)).toFixed(2));
      o.ondaAtaja.setAttribute('r', (18 + pRebote * 115).toFixed(1));
      o.ondaAtaja.setAttribute('opacity', ((1 - pRebote) * 0.95).toFixed(2));
      o.ondaAtaja2.setAttribute('r', (14 + pRebote * 74).toFixed(1));
      o.ondaAtaja2.setAttribute('opacity', ((1 - pRebote) * 0.8).toFixed(2));
    } else {
      o.bolaReb.setAttribute('opacity', '0');
      o.ondaAtaja.setAttribute('opacity', '0');
      o.ondaAtaja2.setAttribute('opacity', '0');
    }

    const seg = -0.10 + pVuelo * 0.44;
    o.tCrono.textContent = `${seg >= 0 ? '+' : ''}${seg.toFixed(2).replace('.', ',')} s`;
    o.tCrono.setAttribute('fill', pRebote > 0.05 ? C_PENAL.lima : '#3D52FF');
    o.tLinea1.textContent = escribirTexto('no reacciona al vuelo', tramo(t, 0.2, duracion * 0.42));
    o.tLinea2.textContent = escribirTexto('apuesta antes del golpeo', tramo(t, duracion * 0.42, duracion * 0.78));
    o.gBadge.setAttribute('opacity', Math.min(1, pRebote * 2.6).toFixed(2));

    o.gPuente.setAttribute('opacity', pPuente.toFixed(2));
    o.anilloScan.setAttribute('r', (42 + pPuente * 58).toFixed(1));
    o.anilloScan.setAttribute('transform', `rotate(${(t * 55).toFixed(1)})`);
  },
});
