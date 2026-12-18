// Beat 14 — «EL COLCHÓN TAMPOCO TE SALVA» · Acto 3 (Colchón bajo 3 amenazas: robo, incendio, inflación -> sin respaldo).
import {
  armarBeat, C, objeto, FUENTE, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim,
} from '../utileria/quiebraV2.js';
import {
  crearColchon, crearSelloImpacto, crearParticulasAlerta,
} from '../utileria/componentesUsa.js';

/** Píldora de riesgo compacta y nítida (188×92). */
function crearChipRiesgo(padre, { titulo = 'ROBO', sub = 'PÉRDIDA 100%', color = C.rojo } = {}) {
  const html = `<svg width="192" height="94" viewBox="0 0 192 94" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="6" y="6" width="180" height="82" rx="18" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="5.5"/>
    <rect x="6" y="6" width="180" height="38" rx="16" fill="${color}" stroke="${C.tinta}" stroke-width="5"/>
    <rect x="6" y="28" width="180" height="16" fill="${color}"/>
    <line x1="6" y1="44" x2="186" y2="44" stroke="${C.tinta}" stroke-width="4"/>
    <text x="96" y="33" text-anchor="middle" font-weight="900" font-size="20" fill="${C.blanco}">${titulo}</text>
    <text x="96" y="73" text-anchor="middle" font-weight="900" font-size="18" fill="${C.tinta}">${sub}</text>
  </svg>`;
  return objeto(padre, html, 192, 94, { sombra: 7 });
}

export const beat14 = armarBeat(14, {
  fxImpacto: true,
  sacudidaFuerte: true,
  camara(t, { palabra, tBomba, duracion }) {
    const tInf = palabra('inflacion', 0, 5.62);
    const closeup = t < tInf - 0.20
      ? { tIni: tBomba, tFin: tInf - 0.24, orig: [360, 515], zoom: 1.13, vuelta: true }
      : { tIni: tInf, tFin: duracion - 0.26, orig: [360, 665], zoom: 1.14, vuelta: true };
    return {
      closeup,
      punch: [
        { t: tBomba, amp: 0.075 },
        { t: palabra('incendio', 0, 4.96), amp: 0.06 },
        { t: palabra('respaldo', 0, 7.68), amp: 0.08 },
      ],
    };
  },
  construir(esc) {
    const { capas } = esc;
    const decor = poblarFondoPapel(capas, { semilla: 114, acento: C.rojo });
    const lluvia = crearParticulasAlerta(capas.medio, { n: 5, semilla: 141 });
    const colchon = crearColchon(capas.heroe);
    const r1 = crearChipRiesgo(capas.heroe, { titulo: '1. ROBO', sub: 'SIN SEGURO', color: C.rojo });
    const r2 = crearChipRiesgo(capas.heroe, { titulo: '2. INCENDIO', sub: 'IRREVERSIBLE', color: C.ambar });
    const r3 = crearChipRiesgo(capas.heroe, { titulo: '3. INFLACIÓN', sub: 'VALE MENOS', color: C.violeta });
    const sello = crearSelloImpacto(capas.frente, { texto: '0 % RESPALDO', color: C.rojo, textoColor: C.blanco });
    const anillo = crearAnillo(capas.frente, { color: C.rojo, grosor: 8 });
    return { decor, lluvia, colchon, r1, r2, r3, sello, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    const tRobo = palabra('robo', 0, 4.34);
    const tInc = palabra('incendio', 0, 4.96);
    const tInf = palabra('inflacion', 0, 5.62);
    const tResp = palabra('respaldo', 0, 7.68);

    o.decor.actualizar(t);
    o.lluvia.actualizar(t, { xMin: 100, xMax: 610, yMin: 360, alto: 380, vel: 100, op: 0.45 });

    const qEnt = tramo(t, 0.0, 0.42, ease.out);
    const q1 = tramo(t, tRobo - 0.14, tRobo + 0.30, ease.back);
    const q2 = tramo(t, tInc - 0.14, tInc + 0.30, ease.back);
    const q3 = tramo(t, tInf - 0.14, tInf + 0.30, ease.back);
    const qSello = tramo(t, tResp - 0.18, tResp + 0.28, ease.back);

    o.colchon.ponerFuego(q2);
    const sac = t >= tInc && t < tInc + 0.45 ? Math.sin((t - tInc) * 42) * Math.exp(-(t - tInc) * 4.5) * 8 : 0;
    o.colchon.poner({
      x: 360 + sac,
      y: mezcla(548, 496, q1) + Math.sin(t * 2.1) * 4,
      s: mezcla(1.12, 0.94, q1) * qEnt,
      r: Math.sin(t * 2.0) * 1.5,
      op: 1,
    });

    o.r1.poner({ x: 158, y: 676 + Math.sin(t * 2.3) * 4, s: 0.4 + 0.56 * lim(q1), r: -3, op: lim(q1 * 1.4) });
    o.r2.poner({ x: 360, y: 668 + Math.cos(t * 2.5) * 4, s: 0.4 + 0.58 * lim(q2), r: 0, op: lim(q2 * 1.4) });
    o.r3.poner({ x: 562, y: 676 + Math.sin(t * 2.2 + 1) * 4, s: 0.4 + 0.56 * lim(q3), r: 3, op: lim(q3 * 1.4) });

    o.sello.poner({
      x: 360,
      y: 520,
      s: 0.45 + 0.58 * lim(qSello),
      r: -8 + Math.sin(t * 4) * 1.5,
      op: lim(qSello * 1.5),
    });

    o.anillo.poner(t, tResp, { x: 360, y: 520, r0: 36, r1: 220, dur: 0.45 });
  },
});
