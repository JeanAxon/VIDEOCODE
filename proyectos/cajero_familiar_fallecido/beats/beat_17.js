// beat_17 — «PASO 2: FONDO VIVO» · Acto 4: sobre/alcancía 72 HORAS + monedas -> se aparta de bóveda + escudo CUENTA ACTIVA.
import { ease, tramo, mezcla, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_CAJERO, PALETA_POR_BEAT, transicionBeatNumero, poblarFondoCajero,
  grupoPapel, ponerGrupo, sombraPapel, textoSvg, svgEl,
} from '../utileria/escenaCajero.js';

function armarFondoVivo(padre) {
  const g = grupoPapel(padre, 360, 585);

  // Bóveda principal apartada atrás a la izquierda
  const gBov = svgEl('g', { transform: 'translate(-155, -20)', opacity: 0.35 }, g);
  svgEl('rect', { x: -85, y: -95, width: 170, height: 190, rx: 18, fill: '#94A3B8', stroke: C_CAJERO.tinta, 'stroke-width': 5 }, gBov);
  svgEl('circle', { cx: 0, cy: 0, r: 38, fill: C_CAJERO.grisClaro, stroke: C_CAJERO.tinta, 'stroke-width': 4 }, gBov);
  textoSvg(gBov, 'SUCESIÓN', { x: 0, y: 74, fs: 18, color: C_CAJERO.tinta });

  // Sobre / Alcancía dorado 72 HORAS
  const gSobre = svgEl('g', { transform: 'translate(0, 15)' }, g);
  sombraPapel(gSobre, -145, -110, 290, 220, 22, 7, 9);
  svgEl('rect', { x: -145, y: -110, width: 290, height: 220, rx: 22, fill: C_CAJERO.doradoRes, stroke: C_CAJERO.tinta, 'stroke-width': 6.5 }, gSobre);
  svgEl('polygon', { points: '-145,-110 0,8 145,-110', fill: '#F7CE5B', stroke: C_CAJERO.tinta, 'stroke-width': 5.5, 'stroke-linejoin': 'round' }, gSobre);
  svgEl('rect', { x: -102, y: 24, width: 204, height: 58, rx: 12, fill: C_CAJERO.blanco, stroke: C_CAJERO.tinta, 'stroke-width': 4 }, gSobre);
  textoSvg(gSobre, '72 HORAS', { x: 0, y: 63, fs: 30, color: C_CAJERO.tinta, mono: true });

  // Monedas entrando al sobre
  const monedas = [];
  for (let i = 0; i < 3; i += 1) {
    const m = svgEl('g', { opacity: 0 }, gSobre);
    svgEl('circle', { cx: 0, cy: 0, r: 22, fill: C_CAJERO.oro, stroke: C_CAJERO.tinta, 'stroke-width': 4 }, m);
    textoSvg(m, '$', { x: 0, y: 8, fs: 24, color: C_CAJERO.tinta, mono: true });
    monedas.push(m);
  }

  // Escudo protector encima
  const gEscudo = svgEl('g', { transform: 'translate(135, -108)', opacity: 0 }, gSobre);
  svgEl('path', { d: 'M0,-58 L48,-38 L48,6 Q48,44 0,62 Q-48,44 -48,6 L-48,-38 Z', fill: C_CAJERO.verdeRes, stroke: C_CAJERO.tinta, 'stroke-width': 5.5 }, gEscudo);
  svgEl('path', { d: 'M-18,2 L-4,16 L20,-14', fill: 'none', stroke: C_CAJERO.blanco, 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, gEscudo);

  // Sello CUENTA ACTIVA
  const gSello = svgEl('g', { transform: 'translate(85, 165)', opacity: 0 }, g);
  sombraPapel(gSello, -125, -28, 250, 56, 14, 4, 6);
  svgEl('rect', { x: -125, y: -28, width: 250, height: 56, rx: 14, fill: C_CAJERO.verdeRes, stroke: C_CAJERO.tinta, 'stroke-width': 5 }, gSello);
  textoSvg(gSello, 'CUENTA ACTIVA', { x: 0, y: 9, fs: 24, color: C_CAJERO.blanco });

  return { el: g, gBov, gSobre, monedas, gEscudo, gSello };
}

export const beat17 = componerBeatPapel2D({
  numero: 17,
  anclas: ANCLAS,
  fondo: PALETA_POR_BEAT[17].fondo,
  titular: {
    texto: 'PASO 2: FONDO VIVO',
    palabraAcento: 'FONDO VIVO',
    colorAcento: C_CAJERO.doradoRes,
    y: 148,
  },
  bomba: {
    texto: 'PASO 2 · 72H',
    fondo: C_CAJERO.doradoRes,
    color: C_CAJERO.tinta,
    t: 5.41,
    y: 290,
  },
  transicion: transicionBeatNumero(17),
  construir({ capas }) {
    const amb = poblarFondoCajero(capas, 17, { semilla: 177 });
    const fv = armarFondoVivo(capas.heroe);
    return { amb, fv };
  },
  render(o, t, { sfx }) {
    const tPop = sfx('banco_cc0/pop_entrada_01', 0.04);
    const tMon = sfx('moneda_cae', 1.04);
    const tAparta = sfx('banco_cc0/whoosh_corto_01', 2.22);
    const tEsc = sfx('apriete_tuerca', 4.30);
    const tOk = sfx('banco_cc0/ui_confirmar_01', 5.41);
    const tRemate = sfx('banco_cc0/remate_exito_01', 6.45);

    o.amb.animar(t);

    const qEnt = tramo(t, tPop, tPop + 0.42, ease.back);
    const qMon = t >= tMon - 0.05 ? tramo(t, tMon - 0.05, tAparta, ease.inOut) : 0;
    const qAparta = t >= tAparta - 0.05 ? tramo(t, tAparta - 0.05, tAparta + 0.52, ease.back) : 0;
    const qEsc = t >= tEsc - 0.05 ? tramo(t, tEsc - 0.05, tEsc + 0.42, ease.back) : 0;
    const qOk = t >= tOk - 0.05 ? tramo(t, tOk - 0.05, tOk + 0.35, ease.back) : 0;
    const qRem = t >= tRemate - 0.05 ? tramo(t, tRemate - 0.05, tRemate + 0.3, ease.out) : 0;

    ponerGrupo(o.fv.el, { x: 360, y: 585 + Math.sin(t * 2.0) * 4, s: qEnt });

    o.fv.gBov.setAttribute('transform', `translate(${mezcla(-80, -175, qAparta).toFixed(1)}, -20) scale(${mezcla(0.7, 0.9, qAparta).toFixed(3)})`);
    o.fv.gBov.style.opacity = String((0.15 + 0.7 * qAparta).toFixed(2));

    o.fv.gSobre.setAttribute('transform', `translate(${mezcla(0, 88, qAparta).toFixed(1)}, ${(12 + Math.sin(t * 2.5) * 4).toFixed(1)}) scale(${(0.92 + qRem * 0.06).toFixed(3)})`);

    o.fv.monedas.forEach((m, i) => {
      const my = mezcla(-175, -25, Math.min(1, qMon * 1.3 - i * 0.15));
      const mx = (i - 1) * 42;
      m.style.opacity = String(t >= tMon - 0.04 && qAparta < 0.8 ? (1 - qAparta).toFixed(2) : '0');
      m.setAttribute('transform', `translate(${mx}, ${my.toFixed(1)})`);
    });

    o.fv.gEscudo.style.opacity = String(t >= tEsc - 0.04 ? qEsc.toFixed(2) : '0');
    o.fv.gEscudo.setAttribute('transform', `translate(115, -92) scale(${(qEsc * (1 + 0.06 * Math.sin(t * 7) * qRem)).toFixed(3)})`);

    o.fv.gSello.style.opacity = String(t >= tOk - 0.04 ? qOk.toFixed(2) : '0');
    o.fv.gSello.setAttribute('transform', `translate(88, 168) scale(${mezcla(1.3, 1.0, qOk).toFixed(3)})`);
  },
});
