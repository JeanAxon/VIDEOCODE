// beat_19 — «ENVÍALO A TU FAMILIA» · Acto 4: chat GRUPO FAMILIA -> escudo frena grieta -> factura ABOGADO $$$ doblada.
import { ease, tramo, mezcla, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_CAJERO, PALETA_POR_BEAT, transicionBeatNumero, poblarFondoCajero,
  grupoPapel, ponerGrupo, sombraPapel, textoSvg, svgEl,
} from '../utileria/escenaCajero.js';

function armarGrupoFamilia(padre) {
  const g = grupoPapel(padre, 360, 585);

  // Arriba: Burbuja de chat azul GRUPO FAMILIA + tarjeta video compartido
  const gChat = svgEl('g', { transform: 'translate(0, -108)' }, g);
  sombraPapel(gChat, -210, -86, 420, 172, 24, 6, 8);
  svgEl('rect', { x: -210, y: -86, width: 420, height: 172, rx: 24, fill: C_CAJERO.azulSocial, stroke: C_CAJERO.tinta, 'stroke-width': 6 }, gChat);
  textoSvg(gChat, 'GRUPO FAMILIA', { x: -85, y: -44, fs: 22, color: C_CAJERO.blanco });
  const gBadge = svgEl('g', { transform: 'translate(160, -52)', opacity: 0 }, gChat);
  svgEl('circle', { cx: 0, cy: 0, r: 22, fill: C_CAJERO.rojo, stroke: C_CAJERO.tinta, 'stroke-width': 4 }, gBadge);
  textoSvg(gBadge, '1', { x: 0, y: 8, fs: 22, color: C_CAJERO.blanco });

  // Tarjeta de video dentro de la burbuja
  const gVideo = svgEl('g', { transform: 'translate(0, 18)', opacity: 0 }, gChat);
  svgEl('rect', { x: -182, y: -36, width: 364, height: 84, rx: 14, fill: C_CAJERO.blanco, stroke: C_CAJERO.tinta, 'stroke-width': 4.5 }, gVideo);
  svgEl('circle', { cx: -132, cy: 6, r: 24, fill: C_CAJERO.rojo, stroke: C_CAJERO.tinta, 'stroke-width': 3.5 }, gVideo);
  svgEl('polygon', { points: '-138,-6 -138,18 -118,6', fill: C_CAJERO.blanco }, gVideo);
  textoSvg(gVideo, 'VIDEO: CAJERO LEGAL', { x: 26, y: 12, fs: 21, color: C_CAJERO.tinta });

  // Abajo-izquierda: Dos siluetas familiares + escudo verde frenando fractura
  const gFam = svgEl('g', { transform: 'translate(-78, 118)' }, g);
  const sA = svgEl('g', { transform: 'translate(-95, 0)' }, gFam);
  svgEl('circle', { cx: 0, cy: -42, r: 26, fill: C_CAJERO.azulSocial, stroke: C_CAJERO.tinta, 'stroke-width': 4.5 }, sA);
  svgEl('path', { d: 'M-38,44 Q-38,-12 0,-12 Q38,-12 38,44 Z', fill: C_CAJERO.azulSocial, stroke: C_CAJERO.tinta, 'stroke-width': 4.5 }, sA);

  const sB = svgEl('g', { transform: 'translate(95, 0)' }, gFam);
  svgEl('circle', { cx: 0, cy: -42, r: 26, fill: C_CAJERO.doradoRes, stroke: C_CAJERO.tinta, 'stroke-width': 4.5 }, sB);
  svgEl('path', { d: 'M-38,44 Q-38,-12 0,-12 Q38,-12 38,44 Z', fill: C_CAJERO.doradoRes, stroke: C_CAJERO.tinta, 'stroke-width': 4.5 }, sB);

  const gEscudo = svgEl('g', { transform: 'translate(0, -4)', opacity: 0 }, gFam);
  svgEl('path', { d: 'M0,-58 L48,-38 L48,10 Q48,46 0,62 Q-48,46 -48,10 L-48,-38 Z', fill: C_CAJERO.verdeRes, stroke: C_CAJERO.tinta, 'stroke-width': 5.5 }, gEscudo);
  svgEl('path', { d: 'M-16,2 L-3,15 L18,-12', fill: 'none', stroke: C_CAJERO.blanco, 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, gEscudo);

  // Abajo-derecha: Factura ABOGADO $$$ apartada y doblada
  const gAbogado = svgEl('g', { transform: 'translate(168, 120) rotate(6)' }, g);
  sombraPapel(gAbogado, -84, -76, 168, 152, 14, 5, 6);
  svgEl('rect', { x: -84, y: -76, width: 168, height: 152, rx: 14, fill: C_CAJERO.blanco, stroke: C_CAJERO.tinta, 'stroke-width': 5 }, gAbogado);
  textoSvg(gAbogado, 'ABOGADO', { x: 0, y: -28, fs: 21, color: C_CAJERO.tinta });
  textoSvg(gAbogado, '$$$', { x: 0, y: 18, fs: 34, color: C_CAJERO.rojo, mono: true });
  const tacheAbg = svgEl('line', { x1: -58, y1: -48, x2: 58, y2: 46, stroke: C_CAJERO.verdeRes, 'stroke-width': 10, 'stroke-linecap': 'round', opacity: 0 }, gAbogado);

  return { el: g, gBadge, gVideo, gFam, sA, sB, gEscudo, gAbogado, tacheAbg };
}

export const beat19 = componerBeatPapel2D({
  numero: 19,
  anclas: ANCLAS,
  fondo: PALETA_POR_BEAT[19].fondo,
  titular: {
    texto: 'ENVÍALO A TU FAMILIA',
    palabraAcento: 'FAMILIA',
    colorAcento: C_CAJERO.azulSocial,
    y: 136,
  },
  bomba: {
    texto: 'COMPARTE',
    fondo: C_CAJERO.azulSocial,
    color: C_CAJERO.blanco,
    t: 3.22,
    y: 298,
  },
  transicion: transicionBeatNumero(19),
  construir({ capas, ctx }) {
    const amb = poblarFondoCajero(capas, 19, { semilla: 199 });
    const fam = armarGrupoFamilia(capas.heroe);
    const fx = crearFXPantalla(null, { ctx });
    return { amb, fam, fx };
  },
  render(o, t, { sfx, duracion }) {
    const tClick = sfx('banco_cc0/click_suave_01', 0.04);
    const tPing = sfx('alerta_ping', 1.05);
    const tEsc = sfx('banco_cc0/whoosh_aire_01', 3.22);
    const tChoque = sfx('clank_metal', 4.34);
    const tPapel = sfx('banco_cc0/papel_01', 5.81);

    o.amb.animar(t);

    const qEnt = tramo(t, tClick, tClick + 0.42, ease.back);
    const qPing = t >= tPing - 0.05 ? tramo(t, tPing - 0.05, tPing + 0.4, ease.back) : 0;
    const qEsc = t >= tEsc - 0.05 ? tramo(t, tEsc - 0.05, tEsc + 0.45, ease.back) : 0;
    const qCho = t >= tChoque - 0.05 ? tramo(t, tChoque - 0.05, tChoque + 0.38, ease.back) : 0;
    const qPap = t >= tPapel - 0.05 ? tramo(t, tPapel - 0.05, tPapel + 0.45, ease.back) : 0;

    ponerGrupo(o.fam.el, { x: 360, y: 598 + Math.sin(t * 2.0) * 4, s: qEnt });

    o.fam.gBadge.style.opacity = String(t >= tPing - 0.04 ? qPing.toFixed(2) : '0');
    o.fam.gVideo.style.opacity = String(t >= tPing - 0.04 ? qPing.toFixed(2) : '0');
    o.fam.gVideo.setAttribute('transform', `translate(0, ${mezcla(34, 18, qPing).toFixed(1)}) scale(${(0.85 + 0.15 * qPing).toFixed(3)})`);

    o.fam.gEscudo.style.opacity = String(t >= tEsc - 0.04 ? qEsc.toFixed(2) : '0');
    o.fam.gEscudo.setAttribute('transform', `translate(0, ${mezcla(-95, -4, qEsc).toFixed(1)}) scale(${(qEsc * (1 + 0.06 * Math.sin(t * 10) * qCho)).toFixed(3)})`);

    o.fam.sA.setAttribute('transform', `translate(${(-95 + qCho * 12).toFixed(1)}, ${(Math.sin(t * 2.8) * 3).toFixed(1)})`);
    o.fam.sB.setAttribute('transform', `translate(${(95 - qCho * 12).toFixed(1)}, ${(Math.cos(t * 2.8) * 3).toFixed(1)})`);

    // Factura abogado se tacha y dobla/aparta en F3
    o.fam.tacheAbg.setAttribute('opacity', String(t >= tPapel - 0.04 ? qPap.toFixed(2) : '0'));
    o.fam.gAbogado.setAttribute('transform', `translate(${mezcla(168, 198, qPap).toFixed(1)}, ${(120 + qPap * 26).toFixed(1)}) rotate(${(6 + qPap * 18).toFixed(1)}) scale(${mezcla(1.0, 0.72, qPap).toFixed(3)})`);
    o.fam.gAbogado.style.opacity = String((1 - qPap * 0.45).toFixed(2));

    o.fx.lineasImpacto(t / duracion, { inicio: tChoque / duracion, duracion: 0.12, color: C_CAJERO.verdeRes });
  },
});
