// beat_12 — «EL PERMISO MUERE» · Acto 3: llave + hoja AUTORIZACIÓN -> reloj se detiene -> papel rasgado + sello EXPIRADO.
import { ease, tramo, mezcla, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_CAJERO, PALETA_POR_BEAT, transicionBeatNumero, poblarFondoCajero,
  grupoPapel, ponerGrupo, sombraPapel, textoSvg, svgEl,
} from '../utileria/escenaCajero.js';

function armarPermisoExpirado(padre) {
  const g = grupoPapel(padre, 360, 585);

  // Hoja AUTORIZACIÓN dividida en 2 partes para rasgarse en F3
  const gHojaSup = svgEl('g', { transform: 'translate(35, 0)' }, g);
  sombraPapel(gHojaSup, -145, -175, 290, 175, 16, 6, 8);
  svgEl('path', { d: 'M-145,-159 Q-145,-175 -129,-175 L129,-175 Q145,-175 145,-159 L145,-6 L72,14 L0,-8 L-72,12 L-145,-6 Z', fill: C_CAJERO.blanco, stroke: C_CAJERO.tinta, 'stroke-width': 6 }, gHojaSup);
  svgEl('rect', { x: -145, y: -175, width: 290, height: 50, rx: 14, fill: C_CAJERO.acero, stroke: C_CAJERO.tinta, 'stroke-width': 5 }, gHojaSup);
  textoSvg(gHojaSup, 'AUTORIZACIÓN', { x: 0, y: -142, fs: 22, color: C_CAJERO.blanco });
  textoSvg(gHojaSup, 'PODER / CLAVE', { x: 0, y: -74, fs: 24, color: C_CAJERO.tinta });

  const gHojaInf = svgEl('g', { transform: 'translate(35, 0)' }, g);
  sombraPapel(gHojaInf, -145, 10, 290, 165, 16, 6, 8);
  svgEl('path', { d: 'M-145,-6 L-72,12 L0,-8 L72,14 L145,-6 L145,159 Q145,175 129,175 L-129,175 Q-145,175 -145,159 Z', fill: C_CAJERO.blanco, stroke: C_CAJERO.tinta, 'stroke-width': 6 }, gHojaInf);
  textoSvg(gHojaInf, 'FIRMA EN VIDA', { x: 0, y: 78, fs: 22, color: C_CAJERO.cafe });
  svgEl('line', { x1: -95, y1: 122, x2: 95, y2: 122, stroke: C_CAJERO.tinta, 'stroke-width': 4, 'stroke-dasharray': '8 6' }, gHojaInf);

  // Llave dorada a la izquierda sin tapar el texto PODER
  const gLlave = svgEl('g', { transform: 'translate(-172, -108) rotate(-24) scale(0.86)' }, g);
  svgEl('circle', { cx: -42, cy: 0, r: 28, fill: C_CAJERO.oro, stroke: C_CAJERO.tinta, 'stroke-width': 5 }, gLlave);
  svgEl('circle', { cx: -42, cy: 0, r: 10, fill: C_CAJERO.pergamino, stroke: C_CAJERO.tinta, 'stroke-width': 3 }, gLlave);
  svgEl('rect', { x: -16, y: -10, width: 92, height: 20, rx: 6, fill: C_CAJERO.oro, stroke: C_CAJERO.tinta, 'stroke-width': 4.5 }, gLlave);
  svgEl('rect', { x: 38, y: 10, width: 14, height: 18, fill: C_CAJERO.oro, stroke: C_CAJERO.tinta, 'stroke-width': 4 }, gLlave);
  svgEl('rect', { x: 60, y: 10, width: 14, height: 24, fill: C_CAJERO.oro, stroke: C_CAJERO.tinta, 'stroke-width': 4 }, gLlave);

  // Reloj de pulso a la izquierda (entra en F2 y se detiene)
  const gReloj = svgEl('g', { transform: 'translate(-192, 68)', opacity: 0 }, g);
  svgEl('rect', { x: -30, y: -115, width: 60, height: 230, rx: 14, fill: C_CAJERO.cafe, stroke: C_CAJERO.tinta, 'stroke-width': 5 }, gReloj);
  svgEl('circle', { cx: 0, cy: 0, r: 66, fill: C_CAJERO.blanco, stroke: C_CAJERO.tinta, 'stroke-width': 6 }, gReloj);
  const manecilla = svgEl('line', { x1: 0, y1: 0, x2: 0, y2: -46, stroke: C_CAJERO.carmesi, 'stroke-width': 6, 'stroke-linecap': 'round' }, gReloj);
  svgEl('circle', { cx: 0, cy: 0, r: 8, fill: C_CAJERO.tinta }, gReloj);

  // Sello EXPIRADO al centro en F3
  const gSello = svgEl('g', { transform: 'translate(35, 0) rotate(-10)', opacity: 0 }, g);
  sombraPapel(gSello, -145, -42, 290, 84, 14, 5, 7);
  svgEl('rect', { x: -145, y: -42, width: 290, height: 84, rx: 14, fill: C_CAJERO.carmesi, stroke: C_CAJERO.tinta, 'stroke-width': 6 }, gSello);
  textoSvg(gSello, 'EXPIRADO', { x: 0, y: 14, fs: 40, color: C_CAJERO.blanco });

  return { el: g, gHojaSup, gHojaInf, gLlave, gReloj, manecilla, gSello };
}

export const beat12 = componerBeatPapel2D({
  numero: 12,
  anclas: ANCLAS,
  fondo: PALETA_POR_BEAT[12].fondo,
  titular: {
    texto: 'EL PERMISO MUERE',
    palabraAcento: 'MUERE',
    colorAcento: C_CAJERO.carmesi,
    y: 148,
  },
  bomba: {
    texto: 'EXPIRADO',
    fondo: C_CAJERO.carmesi,
    color: C_CAJERO.blanco,
    t: 6.55,
    y: 290,
  },
  transicion: transicionBeatNumero(12),
  construir({ capas, ctx }) {
    const amb = poblarFondoCajero(capas, 12, { semilla: 122 });
    const perm = armarPermisoExpirado(capas.heroe);
    const fx = crearFXPantalla(null, { ctx });
    return { amb, perm, fx };
  },
  render(o, t, { sfx, duracion }) {
    const tPop = sfx('banco_cc0/pop_entrada_01', 0.04);
    const tLlave = sfx('llave_abrir', 1.44);
    const tReloj = sfx('tictac_reloj', 3.46);
    const tRasga = sfx('rasgado_ticket', 5.40);
    const tSello = sfx('sello_goma', 6.55);

    o.amb.animar(t);

    const qEnt = tramo(t, tPop, tPop + 0.42, ease.back);
    const qLlave = t >= tLlave - 0.05 ? tramo(t, tLlave - 0.05, tLlave + 0.45, ease.back) : 0;
    const qReloj = t >= tReloj - 0.05 ? tramo(t, tReloj - 0.05, tReloj + 0.35, ease.back) : 0;
    const qRasga = t >= tRasga - 0.05 ? tramo(t, tRasga - 0.05, tRasga + 0.45, ease.back) : 0;
    const qSello = t >= tSello - 0.05 ? tramo(t, tSello - 0.05, tSello + 0.3, ease.back) : 0;

    ponerGrupo(o.perm.el, { x: 360, y: 585 + Math.sin(t * 2.0) * 4, s: qEnt });

    o.perm.gLlave.setAttribute('transform', `translate(${mezcla(-186, -158, qLlave).toFixed(1)}, ${mezcla(-118, -104, qLlave).toFixed(1)}) rotate(${(-24 + qLlave * 34 + Math.sin(t * 2.4) * 3).toFixed(1)}) scale(0.86)`);

    // Reloj de pulso hace tictac y se clava en tRasga
    o.perm.gReloj.style.opacity = String(t >= tReloj - 0.04 ? qReloj.toFixed(2) : '0');
    const angManecilla = t < tRasga ? ((t - tReloj) / Math.max(0.1, tRasga - tReloj)) * 320 : 360;
    o.perm.manecilla.setAttribute('transform', `rotate(${angManecilla.toFixed(1)})`);

    // Papel se parte en dos mitades + sello EXPIRADO
    o.perm.gHojaSup.setAttribute('transform', `translate(${(35 - qRasga * 14).toFixed(1)}, ${(-qRasga * 44).toFixed(1)}) rotate(${(-qRasga * 6).toFixed(1)})`);
    o.perm.gHojaInf.setAttribute('transform', `translate(${(35 + qRasga * 14).toFixed(1)}, ${(qRasga * 52).toFixed(1)}) rotate(${(qRasga * 6).toFixed(1)})`);

    o.perm.gSello.style.opacity = String(t >= tSello - 0.04 ? qSello.toFixed(2) : '0');
    o.perm.gSello.setAttribute('transform', `translate(35, 0) rotate(-10) scale(${(mezcla(1.4, 1.0, qSello) * (1 + 0.04 * Math.sin(t * 9) * qSello)).toFixed(3)})`);

    o.fx.lineasImpacto(t / duracion, { inicio: tSello / duracion, duracion: 0.12, color: C_CAJERO.carmesi });
  },
});
