// Beat 10 — «PODER NOTARIAL» · Pergamino dividido en dos mitades que se rasgan al fallecer.
import {
  armarBeat, C, objeto, poblarFondoPapel, crearAnillo, FUENTE,
  ease, tramo, mezcla,
} from '../utileria/congelada.js';
import { SVG_X } from '../utileria/componentesHielo.js';

export const beat10 = armarBeat(10, {
  fxImpacto: true,
  sacudidaFuerte: true,
  camara(t, { palabra, tBomba, duracion }) {
    const tNoSirve = palabra('sirve', 0, 5.94);
    const closeup = t < tNoSirve - 0.1
      ? { tIni: tBomba, tFin: tNoSirve - 0.12, orig: [360, 545], zoom: 1.10, vuelta: true }
      : { tIni: tNoSirve, tFin: duracion - 0.22, orig: [360, 595], zoom: 1.09, vuelta: true };
    return { closeup, punch: [{ t: tBomba, amp: 0.08 }, { t: tNoSirve, amp: 0.06 }] };
  },
  construir({ capas }) {
    const decor = poblarFondoPapel(capas, { semilla: 100, acento: C.rojo });

    // Respaldo de sello notarial en capas.medio
    const respaldo = objeto(
      capas.medio,
      `<svg width="340" height="340" viewBox="0 0 340 340" style="display:block">
        <circle cx="170" cy="170" r="142" fill="rgba(253,246,232,0.55)" stroke="${C.oro}" stroke-width="8" stroke-dasharray="18 12"/>
      </svg>`,
      340, 340, { sombra: 0 }
    );

    // Mitad izquierda del poder notarial
    const mitadIzq = objeto(
      capas.heroe,
      `<svg width="160" height="270" viewBox="0 0 160 270" style="display:block;overflow:visible;font-family:${FUENTE}">
        <path d="M14 14 H144 L132 76 L152 138 L130 200 L146 256 H14 Z"
          fill="${C.papel}" stroke="${C.tinta}" stroke-width="6" stroke-linejoin="round"/>
        <rect x="24" y="28" width="110" height="44" rx="8" fill="${C.azul}" stroke="${C.tinta}" stroke-width="4"/>
        <text x="79" y="57" text-anchor="middle" font-weight="900" font-size="20" fill="${C.blanco}">PODER</text>
        <rect x="28" y="96" width="94" height="12" rx="6" fill="rgba(26,26,26,0.18)"/>
        <rect x="28" y="124" width="84" height="12" rx="6" fill="rgba(26,26,26,0.18)"/>
        <circle cx="76" cy="206" r="24" fill="${C.oro}" stroke="${C.tinta}" stroke-width="4.5"/>
      </svg>`,
      160, 270, { sombra: 7 }
    );

    // Mitad derecha del poder notarial
    const mitadDer = objeto(
      capas.heroe,
      `<svg width="160" height="270" viewBox="0 0 160 270" style="display:block;overflow:visible;font-family:${FUENTE}">
        <path d="M16 14 H146 V256 H18 L2 200 L24 138 L4 76 Z"
          fill="${C.papel}" stroke="${C.tinta}" stroke-width="6" stroke-linejoin="round"/>
        <rect x="26" y="28" width="108" height="44" rx="8" fill="${C.azul}" stroke="${C.tinta}" stroke-width="4"/>
        <text x="80" y="57" text-anchor="middle" font-weight="900" font-size="18" fill="${C.blanco}">NOTARIAL</text>
        <rect x="34" y="96" width="92" height="12" rx="6" fill="rgba(26,26,26,0.18)"/>
        <rect x="34" y="124" width="82" height="12" rx="6" fill="rgba(26,26,26,0.18)"/>
        <rect x="36" y="186" width="84" height="36" rx="8" fill="${C.azulClaro}" stroke="${C.tinta}" stroke-width="3.5"/>
      </svg>`,
      160, 270, { sombra: 7 }
    );

    // Sello CANCELADO AL MORIR + aviso NO SIRVE
    const selloCancelado = objeto(
      capas.frente,
      `<svg width="268" height="84" viewBox="0 0 268 84" style="display:block;font-family:${FUENTE}">
        <rect x="6" y="6" width="256" height="72" rx="16" fill="${C.papel}" stroke="${C.rojo}" stroke-width="7"/>
        <text x="134" y="42" text-anchor="middle" font-weight="900" font-size="24" fill="${C.rojo}">CANCELADO</text>
        <text x="134" y="65" text-anchor="middle" font-weight="800" font-size="16" fill="${C.tinta}">AL MORIR EL OTORGANTE</text>
      </svg>`,
      268, 84, { sombra: 6 }
    );

    const avisoNoRetiro = objeto(
      capas.frente,
      `<svg width="308" height="66" viewBox="0 0 308 66" style="display:block;font-family:${FUENTE}">
        <rect x="4" y="4" width="300" height="58" rx="15" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="5"/>
        <g transform="translate(18 17)">${SVG_X(C.blanco, 30)}</g>
        <text x="172" y="40" text-anchor="middle" font-weight="900" font-size="18" fill="${C.blanco}">NO PUEDE RETIRAR</text>
      </svg>`,
      308, 66, { sombra: 5 }
    );

    const anillo = crearAnillo(capas.frente, { color: C.rojo, grosor: 8 });
    return { decor, respaldo, mitadIzq, mitadDer, selloCancelado, avisoNoRetiro, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    const tNoSirve = palabra('sirve', 0, 5.94);

    o.decor.actualizar(t);

    const qEnt = tramo(t, 0.0, 0.45, ease.back);
    const qRasga = tramo(t, tBomba - 0.08, tBomba + 0.40, ease.out);
    const qNo = tramo(t, tNoSirve - 0.12, tNoSirve + 0.30, ease.back);

    o.respaldo.poner({
      x: 360,
      y: 545,
      s: 0.96 * qEnt,
      r: t * 14,
      op: qEnt,
    });

    const sep = mezcla(0, 48, qRasga);
    const ang = mezcla(0, 11, qRasga);
    o.mitadIzq.poner({
      x: 288 - sep,
      y: 545 + Math.sin(t * 2.2) * 4,
      s: 0.96 * qEnt,
      r: -ang + Math.sin(t * 1.8) * 1.5,
      op: qEnt,
    });
    o.mitadDer.poner({
      x: 432 + sep,
      y: 545 + Math.sin(t * 2.2 + 0.8) * 4,
      s: 0.96 * qEnt,
      r: ang + Math.sin(t * 1.8 + 0.8) * 1.5,
      op: qEnt,
    });

    const dtB = Math.max(0, t - tBomba);
    const pulsoS = t >= tBomba ? 1 + 0.09 * Math.sin(dtB * 13) * Math.exp(-dtB * 2.5) : 1;
    o.selloCancelado.poner({
      x: 360,
      y: 550 + Math.sin(t * 2.6) * 4,
      s: 0.96 * qRasga * pulsoS,
      r: -5 + Math.sin(t * 2.0) * 1.5,
      op: qRasga,
    });

    o.avisoNoRetiro.poner({
      x: 340,
      y: 745 + Math.sin(t * 3.1) * 4,
      s: 0.94 * qNo,
      r: Math.sin(t * 2.5) * 1.5,
      op: qNo,
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 545, r0: 65, r1: 245, dur: 0.36, col: C.rojo });
  },
});
