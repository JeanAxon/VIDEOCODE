// Beat 09 — «¿BANCO, COOPERATIVA O APP?» · Acto 2 (Micro-gatillo orgánico sin pausa muerta + Cameo Avatar izq).
import {
  armarBeat, C, objeto, FUENTE, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim,
} from '../utileria/quiebraV2.js';
import { crearParticulasAlerta } from '../utileria/componentesUsa.js';

/** Tarjeta de opción limpia con borde iluminable (156×224). */
function crearOpcionCard(padre, { num = '1', titulo = 'BANCO', sub = 'DIRECTO', color = C.azul } = {}) {
  const html = `<svg width="160" height="224" viewBox="0 0 160 224" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect class="op-glow" x="0" y="0" width="160" height="224" rx="24" fill="none" stroke="${color}" stroke-width="8" opacity="0"/>
    <rect x="8" y="8" width="144" height="208" rx="20" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="6"/>
    <rect x="8" y="8" width="144" height="58" rx="18" fill="${color}" stroke="${C.tinta}" stroke-width="5.5"/>
    <rect x="8" y="44" width="144" height="22" fill="${color}"/>
    <line x1="8" y1="66" x2="152" y2="66" stroke="${C.tinta}" stroke-width="4.5"/>
    <text x="80" y="49" text-anchor="middle" font-weight="900" font-size="30" fill="${C.blanco}">${num}</text>
    <text x="80" y="120" text-anchor="middle" font-weight="900" font-size="22" fill="${C.tinta}">${titulo}</text>
    <text x="80" y="150" text-anchor="middle" font-weight="900" font-size="18" fill="${color}">${sub}</text>
    <circle cx="80" cy="186" r="16" fill="${C.papel}" stroke="${C.tinta}" stroke-width="4"/>
    <text x="80" y="193" text-anchor="middle" font-weight="900" font-size="22" fill="${C.tinta}">?</text>
  </svg>`;
  const obj = objeto(padre, html, 160, 224, { sombra: 8 });
  const glow = obj.el.querySelector('.op-glow');
  obj.iluminar = (q) => { if (glow) glow.setAttribute('opacity', lim(q).toFixed(3)); };
  return obj;
}

/** Banda dorada puente hacia el Acto 3 (470×78). */
function crearBandaTruco(padre) {
  const html = `<svg width="470" height="78" viewBox="0 0 470 78" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="6" y="6" width="458" height="66" rx="18" fill="${C.oro}" stroke="${C.tinta}" stroke-width="6"/>
    <text x="218" y="48" text-anchor="middle" font-weight="900" font-size="24" fill="${C.tinta}">AHORA: EL TRUCO LEGAL</text>
    <path d="M402 39 H434 M422 27 L436 39 L422 51" fill="none" stroke="${C.tinta}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;
  return objeto(padre, html, 470, 78, { sombra: 8 });
}

export const beat09 = armarBeat(9, {
  fxImpacto: true,
  camara(t, { palabra, tBomba, duracion }) {
    const tTruco = palabra('truco', 0, 7.02);
    const closeup = t < tTruco - 0.16
      ? { tIni: tBomba, tFin: tTruco - 0.18, orig: [425, 535], zoom: 1.12, vuelta: true }
      : { tIni: tTruco - 0.12, tFin: duracion - 0.24, orig: [410, 680], zoom: 1.15, vuelta: true };
    return {
      closeup,
      punch: [
        { t: palabra('banco', 0, 2.22), amp: 0.045 },
        { t: palabra('cooperativa', 0, 3.06), amp: 0.045 },
        { t: tBomba, amp: 0.075 },
        { t: tTruco, amp: 0.065 },
      ],
    };
  },
  construir(esc) {
    const { capas } = esc;
    const decor = poblarFondoPapel(capas, { semilla: 109, acento: C.azul });
    const lluvia = crearParticulasAlerta(capas.medio, { n: 5, semilla: 91 });
    const op1 = crearOpcionCard(capas.heroe, { num: '1', titulo: 'BANCO', sub: 'DIRECTO', color: C.azul });
    const op2 = crearOpcionCard(capas.heroe, { num: '2', titulo: 'COOP.', sub: 'CREDIT U.', color: C.verde });
    const op3 = crearOpcionCard(capas.heroe, { num: '3', titulo: 'APP', sub: 'FINTECH', color: C.ambar });
    const banda = crearBandaTruco(capas.frente);
    const anillo = crearAnillo(capas.frente, { color: C.oro, grosor: 8 });
    return { decor, lluvia, op1, op2, op3, banda, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    const tBanco = palabra('banco', 0, 2.22);
    const tCoop = palabra('cooperativa', 0, 3.06);
    const tApp = palabra('app', 0, 4.14);
    const tTruco = palabra('truco', 0, 7.02);

    o.decor.actualizar(t);
    o.lluvia.actualizar(t, { xMin: 170, xMax: 630, yMin: 360, alto: 380, vel: 95, op: 0.55 });

    const qEnt = tramo(t, 0.0, 0.42, ease.out);
    const q1 = tramo(t, tBanco - 0.14, tBanco + 0.30, ease.back);
    const q2 = tramo(t, tCoop - 0.14, tCoop + 0.30, ease.back);
    const q3 = tramo(t, tApp - 0.14, tApp + 0.30, ease.back);
    const qTruco = tramo(t, tTruco - 0.25, tTruco + 0.32, ease.back);

    // 3 tarjetas centradas a la derecha del cameo avatar (x: 245, 420, 595, y: 525) -> CERO solape con avatar (x: 84, y: 782)!
    const lift1 = Math.sin(lim(q1) * Math.PI) * 14;
    const lift2 = Math.sin(lim(q2) * Math.PI) * 14;
    const lift3 = Math.sin(lim(q3) * Math.PI) * 14;

    o.op1.iluminar(q1);
    o.op1.poner({ x: 242, y: 524 - lift1 + Math.sin(t * 2.1) * 4, s: 0.88 + 0.08 * q1, r: -2, op: qEnt });

    o.op2.iluminar(q2);
    o.op2.poner({ x: 416, y: 514 - lift2 + Math.cos(t * 2.3) * 4, s: 0.88 + 0.08 * q2, r: 0, op: qEnt });

    o.op3.iluminar(q3);
    o.op3.poner({ x: 590, y: 524 - lift3 + Math.sin(t * 2.2 + 1) * 4, s: 0.88 + 0.08 * q3, r: 2, op: qEnt });

    // Banda dorada "AHORA: EL TRUCO LEGAL" (despejada a la derecha del cameo)
    o.banda.poner({
      x: mezcla(760, 424, lim(qTruco)),
      y: 706 + Math.sin(t * 3.2) * 3,
      s: 0.45 + 0.47 * lim(qTruco),
      r: -1.5,
      op: lim(qTruco * 1.4),
    });

    o.anillo.poner(t, tBomba, { x: 416, y: 520, r0: 36, r1: 220, dur: 0.45 });
  },
});
