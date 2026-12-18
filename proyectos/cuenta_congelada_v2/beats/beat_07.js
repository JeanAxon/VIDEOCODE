// Beat 07 — «CUENTA CONJUNTA TRAMPA» · Comparativa Cotitular vs Firma Autorizada bloqueada.
import {
  armarBeat, C, objeto, poblarFondoPapel, crearAnillo, FUENTE,
  ease, tramo, mezcla,
} from '../utileria/congelada.js';
import { SVG_CHECK, SVG_X } from '../utileria/componentesHielo.js';

export const beat07 = armarBeat(7, {
  fxImpacto: true,
  sacudidaFuerte: true,
  camara(t, { palabra, tBomba, duracion }) {
    const tBloq = palabra('bloquea', 0, 7.04);
    const closeup = t < tBloq - 0.1
      ? { tIni: tBomba, tFin: tBloq - 0.12, orig: [450, 560], zoom: 1.09, vuelta: true }
      : { tIni: tBloq, tFin: duracion - 0.22, orig: [360, 575], zoom: 1.11, vuelta: true };
    return { closeup, punch: [{ t: tBomba, amp: 0.07 }, { t: tBloq, amp: 0.06 }] };
  },
  construir({ capas }) {
    const decor = poblarFondoPapel(capas, { semilla: 77, acento: C.rojo });

    // Cabecera de cuenta conjunta en capas.medio
    const encabezadoConj = objeto(
      capas.medio,
      `<svg width="480" height="110" viewBox="0 0 480 110" style="display:block;font-family:${FUENTE}">
        <rect x="8" y="8" width="464" height="94" rx="22" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6"/>
        <text x="240" y="48" text-anchor="middle" font-weight="900" font-size="24" fill="${C.azul}">CUENTA CONJUNTA</text>
        <text x="240" y="78" text-anchor="middle" font-weight="800" font-size="18" fill="${C.gris}">NO SIEMPRE TE SALVA</text>
      </svg>`,
      480, 110, { sombra: 6 }
    );

    // Lado izquierdo: COTITULAR (dueño real)
    const cardCotitular = objeto(
      capas.heroe,
      `<svg width="246" height="258" viewBox="0 0 246 258" style="display:block;font-family:${FUENTE}">
        <rect x="8" y="8" width="230" height="242" rx="20" fill="${C.verdeClaro}" stroke="${C.tinta}" stroke-width="6"/>
        <rect x="8" y="8" width="230" height="52" rx="17" fill="${C.verde}" stroke="${C.tinta}" stroke-width="6"/>
        <text x="123" y="42" text-anchor="middle" font-weight="900" font-size="20" fill="${C.blanco}">COTITULAR</text>
        <circle cx="123" cy="116" r="34" fill="${C.papel}" stroke="${C.tinta}" stroke-width="4.5"/>
        <circle cx="123" cy="108" r="12" fill="${C.verde}"/>
        <path d="M98 136 Q123 118 148 136" fill="${C.verde}"/>
        <g transform="translate(108 164)">${SVG_CHECK(C.verde, 30)}</g>
        <text x="123" y="224" text-anchor="middle" font-weight="900" font-size="19" fill="${C.tinta}">ES DUEÑO</text>
      </svg>`,
      246, 258, { sombra: 7 }
    );

    // Lado derecho: SOLO FIRMA AUTORIZADA (se bloquea)
    const cardAutorizado = objeto(
      capas.heroe,
      `<svg width="246" height="258" viewBox="0 0 246 258" style="display:block;overflow:visible;font-family:${FUENTE}">
        <rect x="8" y="8" width="230" height="242" rx="20" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6"/>
        <rect x="8" y="8" width="230" height="52" rx="17" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="6"/>
        <text x="123" y="42" text-anchor="middle" font-weight="900" font-size="18" fill="${C.blanco}">AUTORIZADO</text>
        <circle cx="123" cy="116" r="34" fill="${C.azulClaro}" stroke="${C.tinta}" stroke-width="4.5"/>
        <circle cx="123" cy="108" r="12" fill="${C.azul}"/>
        <path d="M98 136 Q123 118 148 136" fill="${C.azul}"/>
        <g transform="translate(108 164)">${SVG_X(C.rojo, 30)}</g>
        <text x="123" y="224" text-anchor="middle" font-weight="900" font-size="18" fill="${C.rojo}">SOLO FIRMA</text>
        <!-- Reja roja de bloqueo -->
        <g class="bloqueo-aut" opacity="0">
          <rect x="16" y="68" width="214" height="174" rx="14" fill="rgba(196,59,46,0.22)" stroke="${C.rojo}" stroke-width="5"/>
          <rect x="34" y="132" width="178" height="44" rx="10" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="4.5"/>
          <text x="123" y="161" text-anchor="middle" font-weight="900" font-size="21" fill="${C.blanco}">BLOQUEADO</text>
        </g>
      </svg>`,
      246, 258, { sombra: 8 }
    );

    const etiquetaVs = objeto(
      capas.frente,
      `<svg width="78" height="78" viewBox="0 0 78 78" style="display:block;font-family:${FUENTE}">
        <circle cx="39" cy="39" r="34" fill="${C.oro}" stroke="${C.tinta}" stroke-width="5.5"/>
        <text x="39" y="48" text-anchor="middle" font-weight="900" font-size="26" fill="${C.tinta}">≠</text>
      </svg>`,
      78, 78, { sombra: 5 }
    );

    const anillo = crearAnillo(capas.frente, { color: C.rojo, grosor: 8 });
    return { decor, encabezadoConj, cardCotitular, cardAutorizado, etiquetaVs, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    const tCotit = palabra('cotitular', 0, 5.28);
    const tBloq = palabra('bloquea', 0, 7.04);

    o.decor.actualizar(t);

    const qEnt = tramo(t, 0.0, 0.45, ease.back);
    const qAut = tramo(t, tBomba - 0.12, tBomba + 0.30, ease.back);
    const qCot = tramo(t, tCotit - 0.15, tCotit + 0.28, ease.back);
    const qBloq = tramo(t, tBloq - 0.12, tBloq + 0.30, ease.back);

    o.encabezadoConj.poner({
      x: 360,
      y: 422 + Math.sin(t * 2.0) * 3,
      s: 0.94 * qEnt,
      op: qEnt,
    });

    o.cardCotitular.poner({
      x: 218,
      y: 632 + Math.sin(t * 2.3) * 5,
      s: 0.94 * qEnt * (1 + 0.05 * qCot),
      r: -2 + Math.sin(t * 1.8) * 1.5,
      op: qEnt,
    });

    const dtB = Math.max(0, t - tBomba);
    const golpeAut = t >= tBomba ? 1 + 0.07 * Math.sin(dtB * 13) * Math.exp(-dtB * 2.6) : 1;
    o.cardAutorizado.poner({
      x: 502,
      y: 632 + Math.sin(t * 2.5 + 1) * 5,
      s: 0.96 * qEnt * golpeAut * (1 + 0.03 * qAut),
      r: 2 + Math.sin(t * 1.9) * 1.5,
      op: qEnt,
    });
    const bloq = o.cardAutorizado.el.querySelector('.bloqueo-aut');
    if (bloq) bloq.setAttribute('opacity', qBloq.toFixed(3));

    o.etiquetaVs.poner({
      x: 360,
      y: 632 + Math.sin(t * 3.4) * 5,
      s: 0.96 * qEnt * (1 + 0.08 * Math.sin(t * 5)),
      r: Math.sin(t * 3.0) * 6,
      op: qEnt,
    });

    o.anillo.poner(t, tBomba, { x: 502, y: 632, r0: 55, r1: 225, dur: 0.36, col: C.rojo });
  },
});
