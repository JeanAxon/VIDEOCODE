// Beat 03 — «POR QUÉ SE CONGELA» · Puerta de bóveda giratoria + tarjetas y transferencias bloqueadas.
import {
  armarBeat, C, objeto, poblarFondoPapel, crearAnillo, FUENTE,
  ease, tramo, mezcla, lim,
} from '../utileria/congelada.js';
import { SVG_X } from '../utileria/componentesHielo.js';

export const beat03 = armarBeat(3, {
  fxImpacto: true,
  sacudidaFuerte: true,
  camara(t, { palabra, tBomba, duracion }) {
    const tTarjetas = palabra('tarjetas', 0, 6.16);
    const closeup = t < tTarjetas - 0.1
      ? { tIni: tBomba, tFin: tTarjetas - 0.12, orig: [360, 540], zoom: 1.10, vuelta: true }
      : { tIni: tTarjetas, tFin: duracion - 0.25, orig: [360, 620], zoom: 1.09, vuelta: true };
    return { closeup, punch: [{ t: tBomba, amp: 0.07 }, { t: tTarjetas, amp: 0.055 }] };
  },
  construir({ capas }) {
    const decor = poblarFondoPapel(capas, { semilla: 33, acento: C.azul });

    // Engranajes de seguridad en capas.medio
    const engranaje = objeto(
      capas.medio,
      `<svg width="420" height="420" viewBox="0 0 420 420" style="display:block;overflow:visible">
        <g class="eng-izq" transform="translate(115 210)">
          <circle cx="0" cy="0" r="82" fill="none" stroke="${C.hieloOsc}" stroke-width="18" stroke-dasharray="22 14"/>
          <circle cx="0" cy="0" r="62" fill="${C.papel}" stroke="${C.tinta}" stroke-width="5"/>
        </g>
        <g class="eng-der" transform="translate(305 210)">
          <circle cx="0" cy="0" r="82" fill="none" stroke="${C.azulClaro}" stroke-width="18" stroke-dasharray="22 14"/>
          <circle cx="0" cy="0" r="62" fill="${C.papel}" stroke="${C.tinta}" stroke-width="5"/>
        </g>
      </svg>`,
      420, 420, { sombra: 0 }
    );

    // Puerta de bóveda articulada en capas.heroe
    const boveda = objeto(
      capas.heroe,
      `<svg width="290" height="290" viewBox="0 0 290 290" style="display:block;overflow:visible;font-family:${FUENTE}">
        <rect x="14" y="14" width="262" height="262" rx="36" fill="${C.azul}" stroke="${C.tinta}" stroke-width="7"/>
        <rect x="34" y="34" width="222" height="222" rx="24" fill="${C.azulClaro}" stroke="${C.tinta}" stroke-width="5"/>
        <!-- Pasadores -->
        <g class="pasadores">
          <rect x="8" y="88" width="32" height="24" rx="6" fill="${C.oro}" stroke="${C.tinta}" stroke-width="4.5"/>
          <rect x="8" y="178" width="32" height="24" rx="6" fill="${C.oro}" stroke="${C.tinta}" stroke-width="4.5"/>
          <rect x="250" y="88" width="32" height="24" rx="6" fill="${C.oro}" stroke="${C.tinta}" stroke-width="4.5"/>
          <rect x="250" y="178" width="32" height="24" rx="6" fill="${C.oro}" stroke="${C.tinta}" stroke-width="4.5"/>
        </g>
        <!-- Timón central -->
        <g class="timon" transform="translate(145 145)">
          <circle cx="0" cy="0" r="64" fill="${C.oroRealce}" stroke="${C.tinta}" stroke-width="6"/>
          <circle cx="0" cy="0" r="46" fill="${C.papel}" stroke="${C.tinta}" stroke-width="4"/>
          <line x1="-58" y1="0" x2="58" y2="0" stroke="${C.tinta}" stroke-width="9" stroke-linecap="round"/>
          <line x1="0" y1="-58" x2="0" y2="58" stroke="${C.tinta}" stroke-width="9" stroke-linecap="round"/>
          <circle cx="0" cy="0" r="16" fill="${C.oro}" stroke="${C.tinta}" stroke-width="4.5"/>
        </g>
      </svg>`,
      290, 290, { sombra: 9 }
    );

    const placaAlbacea = objeto(
      capas.frente,
      `<svg width="346" height="68" viewBox="0 0 346 68" style="display:block;font-family:${FUENTE}">
        <rect x="4" y="4" width="338" height="60" rx="16" fill="${C.papel}" stroke="${C.tinta}" stroke-width="5.5"/>
        <text x="173" y="42" text-anchor="middle" font-weight="900" font-size="20" fill="${C.azul}">EXIGE HEREDEROS / ALBACEA</text>
      </svg>`,
      346, 68, { sombra: 5 }
    );

    const chipTarjeta = objeto(
      capas.frente,
      `<svg width="210" height="92" viewBox="0 0 210 92" style="display:block;font-family:${FUENTE}">
        <rect x="4" y="4" width="202" height="84" rx="16" fill="${C.papel}" stroke="${C.tinta}" stroke-width="5"/>
        <rect x="18" y="22" width="44" height="30" rx="6" fill="${C.oro}" stroke="${C.tinta}" stroke-width="3.5"/>
        <text x="128" y="44" text-anchor="middle" font-weight="900" font-size="21" fill="${C.tinta}">TARJETAS</text>
        <text x="128" y="68" text-anchor="middle" font-weight="800" font-size="16" fill="${C.rojo}">BLOQUEADAS</text>
        <g transform="translate(170 4)">${SVG_X(C.rojo, 34)}</g>
      </svg>`,
      210, 92, { sombra: 5 }
    );

    const chipTransfer = objeto(
      capas.frente,
      `<svg width="224" height="92" viewBox="0 0 224 92" style="display:block;font-family:${FUENTE}">
        <rect x="4" y="4" width="216" height="84" rx="16" fill="${C.papel}" stroke="${C.tinta}" stroke-width="5"/>
        <path d="M22 46 H56 M44 34 L56 46 L44 58" fill="none" stroke="${C.azul}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
        <text x="136" y="44" text-anchor="middle" font-weight="900" font-size="20" fill="${C.tinta}">TRANSFER.</text>
        <text x="136" y="68" text-anchor="middle" font-weight="800" font-size="16" fill="${C.rojo}">DETENIDAS</text>
        <g transform="translate(184 4)">${SVG_X(C.rojo, 34)}</g>
      </svg>`,
      224, 92, { sombra: 5 }
    );

    const anillo = crearAnillo(capas.frente, { color: C.rojo, grosor: 8 });
    return { decor, engranaje, boveda, placaAlbacea, chipTarjeta, chipTransfer, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    const tAlbacea = palabra('albacea', 0, 5.24);
    const tTarjetas = palabra('tarjetas', 0, 6.16);
    const tTransfer = palabra('transferencias', 0, 6.98);

    o.decor.actualizar(t);

    const qEnt = tramo(t, 0.0, 0.45, ease.back);
    const qCierre = tramo(t, tBomba - 0.08, tBomba + 0.45, ease.out);
    const qAlb = tramo(t, tAlbacea - 0.15, tAlbacea + 0.30, ease.back);
    const qTar = tramo(t, tTarjetas - 0.10, tTarjetas + 0.28, ease.back);
    const qTra = tramo(t, tTransfer - 0.10, tTransfer + 0.28, ease.back);

    o.engranaje.poner({ x: 360, y: 525, s: 1.0, op: 0.72 * qEnt });
    const eIzq = o.engranaje.el.querySelector('.eng-izq');
    const eDer = o.engranaje.el.querySelector('.eng-der');
    if (eIzq) eIzq.setAttribute('transform', `translate(115 210) rotate(${(t * 28).toFixed(1)})`);
    if (eDer) eDer.setAttribute('transform', `translate(305 210) rotate(${(-t * 28).toFixed(1)})`);

    const dtB = Math.max(0, t - tBomba);
    const pulso = t >= tBomba ? 1 + 0.07 * Math.sin(dtB * 14) * Math.exp(-dtB * 2.8) : 1;
    o.boveda.poner({
      x: 360,
      y: mezcla(535, 498, qTar) + Math.sin(t * 2.1) * 4,
      s: mezcla(0.98, 0.86, qTar) * qEnt * pulso,
      r: Math.sin(t * 1.6) * 1.5,
      op: qEnt,
    });
    const timon = o.boveda.el.querySelector('.timon');
    if (timon) {
      const angTimon = t * 25 + qCierre * 220;
      timon.setAttribute('transform', `translate(145 145) rotate(${angTimon.toFixed(1)})`);
    }

    o.placaAlbacea.poner({
      x: 360,
      y: 660 + Math.sin(t * 2.5) * 4,
      s: 0.96 * qAlb,
      r: -1.5,
      op: qAlb,
    });

    o.chipTarjeta.poner({
      x: 246,
      y: mezcla(786, 748, qTar) + Math.sin(t * 3.1) * 4,
      s: 0.94 * qTar,
      r: -3 + Math.sin(t * 2.4) * 2,
      op: qTar,
    });

    o.chipTransfer.poner({
      x: 492,
      y: mezcla(786, 748, qTra) + Math.sin(t * 3.3 + 1.2) * 4,
      s: 0.94 * qTra,
      r: 3 + Math.sin(t * 2.6) * 2,
      op: qTra,
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 525, r0: 70, r1: 255, dur: 0.36, col: C.rojo });
  },
});
