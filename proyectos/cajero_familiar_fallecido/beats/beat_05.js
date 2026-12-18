// beat_05 — «EL RELOJ YA CORRE» · Acto 1: lente oculta REC ● -> flash Polaroid -> hora 14:22:08 + huella roja.
import { ease, tramo, mezcla, lim, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_CAJERO, PALETA_POR_BEAT, transicionBeatNumero, poblarFondoCajero,
  grupoPapel, ponerGrupo, sombraPapel, textoSvg, svgEl,
} from '../utileria/escenaCajero.js';

function armarCamaraYFoto(padre) {
  const g = grupoPapel(padre, 360, 585);

  // Borde superior del cajero con lente oculta y LED REC ●
  sombraPapel(g, -225, -210, 450, 96, 16, 6, 8);
  svgEl('rect', { x: -225, y: -210, width: 450, height: 96, rx: 16, fill: '#2B313C', stroke: C_CAJERO.tinta, 'stroke-width': 6 }, g);
  svgEl('circle', { cx: 0, cy: -162, r: 34, fill: C_CAJERO.tinta, stroke: '#94A3B8', 'stroke-width': 5 }, g);
  svgEl('circle', { cx: 0, cy: -162, r: 16, fill: '#3B82F6', stroke: C_CAJERO.tinta, 'stroke-width': 3 }, g);
  svgEl('circle', { cx: -5, cy: -167, r: 5, fill: C_CAJERO.blanco }, g);

  const ledRec = svgEl('circle', { cx: 120, cy: -162, r: 11, fill: C_CAJERO.rojo }, g);
  textoSvg(g, 'REC', { x: 168, y: -154, fs: 22, color: C_CAJERO.rojo, mono: true });

  // Retícula activa de enfoque antes del disparo de foto
  const gVisor = svgEl('g', { transform: 'translate(-20, 40)' }, g);
  svgEl('rect', { x: -145, y: -120, width: 290, height: 225, rx: 16, fill: '#E8EEF5', stroke: C_CAJERO.azul, 'stroke-width': 4, 'stroke-dasharray': '14 8' }, gVisor);
  svgEl('circle', { cx: 0, cy: -28, r: 40, fill: 'none', stroke: C_CAJERO.rojo, 'stroke-width': 4 }, gVisor);
  svgEl('path', { d: 'M-58,72 Q-58,12 0,12 Q58,12 58,72', fill: 'none', stroke: C_CAJERO.azul, 'stroke-width': 4, 'stroke-dasharray': '8 6' }, gVisor);
  const txtVisor = textoSvg(gVisor, 'CAPTURANDO...', { x: 0, y: 92, fs: 20, color: C_CAJERO.rojo, mono: true });

  // Marco Polaroid central con silueta congelada
  const gFoto = svgEl('g', { transform: 'translate(-20, 40) rotate(-3)', opacity: 0 }, g);
  sombraPapel(gFoto, -155, -135, 310, 315, 16, 8, 10);
  svgEl('rect', { x: -155, y: -135, width: 310, height: 315, rx: 16, fill: C_CAJERO.blanco, stroke: C_CAJERO.tinta, 'stroke-width': 6.5 }, gFoto);
  svgEl('rect', { x: -132, y: -112, width: 264, height: 205, rx: 8, fill: '#D4E4F7', stroke: C_CAJERO.tinta, 'stroke-width': 4 }, gFoto);
  // Silueta de rostro en el visor
  svgEl('circle', { cx: 0, cy: -36, r: 42, fill: C_CAJERO.tinta }, gFoto);
  svgEl('path', { d: 'M-64,90 Q-64,20 0,20 Q64,20 64,90 Z', fill: C_CAJERO.tinta }, gFoto);
  // Retícula verde de reconocimiento
  svgEl('rect', { x: -58, y: -92, width: 116, height: 116, rx: 6, fill: 'none', stroke: C_CAJERO.rojo, 'stroke-width': 3.5, 'stroke-dasharray': '12 8' }, gFoto);

  const txtHora = textoSvg(gFoto, '--:--:--', { x: 0, y: 146, fs: 34, color: C_CAJERO.rojo, mono: true });

  // Sello de huella dactilar concéntrica roja
  const gHuella = svgEl('g', { transform: 'translate(168, 128)' }, g);
  svgEl('circle', { cx: 0, cy: 0, r: 62, fill: C_CAJERO.rojoClaro, stroke: C_CAJERO.rojo, 'stroke-width': 5 }, gHuella);
  for (const r of [14, 26, 38, 48]) {
    svgEl('circle', { cx: 0, cy: 0, r, fill: 'none', stroke: C_CAJERO.rojo, 'stroke-width': 4, 'stroke-dasharray': `${r * 2.2} 9` }, gHuella);
  }

  return { el: g, ledRec, gVisor, txtVisor, gFoto, txtHora, gHuella };
}

export const beat05 = componerBeatPapel2D({
  numero: 5,
  anclas: ANCLAS,
  fondo: PALETA_POR_BEAT[5].fondo,
  titular: {
    texto: 'EL RELOJ YA CORRE',
    palabraAcento: 'CORRE',
    colorAcento: C_CAJERO.rojo,
    y: 148,
  },
  bomba: {
    texto: 'REC ●',
    fondo: C_CAJERO.rojo,
    color: C_CAJERO.blanco,
    t: 1.27,
    y: 290,
  },
  transicion: transicionBeatNumero(5),
  construir({ capas, ctx }) {
    const amb = poblarFondoCajero(capas, 5, { semilla: 55 });
    const cam = armarCamaraYFoto(capas.heroe);
    const fx = crearFXPantalla(null, { ctx });
    return { amb, cam, fx };
  },
  render(o, t, { sfx, duracion }) {
    const tPop = sfx('pop_titulo', 0.04);
    const tPing = sfx('alerta_ping', 1.27);
    const tFoto = sfx('banco_cc0/obturador_01', 3.49);
    const tTecla = sfx('tecla_maquina', 5.95);
    const tHuella = sfx('impacto_suave', 7.14);

    o.amb.animar(t);

    const qEnt = tramo(t, tPop, tPop + 0.4, ease.back);
    const qRec = tramo(t, tPing - 0.05, tPing + 0.25, ease.out);
    const qFoto = tramo(t, tFoto - 0.05, tFoto + 0.45, ease.back);
    const qTecla = tramo(t, tTecla - 0.05, tTecla + 0.9, ease.lineal);
    const qHuella = tramo(t, tHuella - 0.05, tHuella + 0.35, ease.back);

    ponerGrupo(o.cam.el, { x: 360, y: 590 + Math.sin(t * 2.0) * 4, s: qEnt });

    const parpadeo = t >= tPing ? (Math.sin(t * 10) > -0.2 ? 1 : 0.2) : 0.25;
    o.cam.ledRec.setAttribute('opacity', String((parpadeo * (0.3 + 0.7 * qRec)).toFixed(2)));

    // Visor previo activo en F1, Polaroid aparece en F2 con obturador
    const visorVis = t < tFoto - 0.04 ? 1 : Math.max(0, 1 - qFoto * 2);
    o.cam.gVisor.style.opacity = String(visorVis.toFixed(2));
    o.cam.gVisor.setAttribute('transform', `translate(-20, 40) scale(${(1 + 0.03 * Math.sin(t * 5)).toFixed(3)})`);
    o.cam.txtVisor.setAttribute('opacity', String((0.55 + 0.45 * Math.sin(t * 8)).toFixed(2)));

    o.cam.gFoto.setAttribute('transform', `translate(-20, ${mezcla(90, 42, qFoto).toFixed(1)}) rotate(${(-3 + Math.sin(t * 1.9) * 1.6).toFixed(2)}) scale(${mezcla(0.45, 1.0, qFoto).toFixed(3)})`);
    o.cam.gFoto.style.opacity = String(t >= tFoto - 0.04 ? qFoto.toFixed(2) : '0');

    // Hora 14:22:08 se estampa dígito a dígito en F3
    const horaTxt = '14:22:08';
    const visChars = Math.floor(qTecla * horaTxt.length);
    o.cam.txtHora.textContent = qTecla > 0.05 ? horaTxt.slice(0, visChars) + '--:--:--'.slice(visChars) : '--:--:--';

    // Huella dactilar estampa en F3
    const escH = qHuella * (1.28 - 0.28 * qHuella) * (1 + 0.04 * Math.sin(t * 7));
    o.cam.gHuella.setAttribute('transform', `translate(168, 128) rotate(${(t * 14).toFixed(1)}) scale(${escH.toFixed(3)})`);
    o.cam.gHuella.style.opacity = String(qHuella.toFixed(2));

    // Flash corto en obturador@3.49s (44% del beat — nunca en 92%) + viñeta roja en huella
    o.fx.flash(t / duracion, { inicio: tFoto / duracion, duracion: 0.05, opacidad: 0.55 });
    o.fx.vigneta(qHuella * 0.42, { color: 'rgba(217,56,41,0.45)' });
  },
});
