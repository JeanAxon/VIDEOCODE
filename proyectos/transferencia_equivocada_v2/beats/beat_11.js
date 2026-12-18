// beat_11 — «PAUSA: COMPÁRTELO» · Acto 3 (#BFD9FF).
// CTA explícito estilo Facebook (#1877F2): PAUSA RÁPIDA, ME GUSTA / COMENTAR / COMPARTIR + 18 burbujas SVG.
import { ease, tramo, mezcla, objeto, crearAnillo, hash01 } from '@libreria/papel2d/index.js';
import { armarBeat, poblarDecorBeat, PAL, FUENTE } from '../utileria/buzonV2.js';
import { dibujarBurbujaSocial } from '../utileria/componentesBuzon.js';

export const beat11 = armarBeat(11, {
  fxImpacto: true,
  camara: (_t, { tBomba, duracion }) => ({
    closeup: { tIni: tBomba - 0.14, tFin: duracion - 0.25, orig: [360, 585], zoom: 1.1, vuelta: true },
  }),
  construir({ capas }) {
    const decor = poblarDecorBeat(capas, { color: PAL.fbAzul, x: 360, y: 580, radio: 230, semilla: 111 });
    const tarjetaFb = objeto(
      capas.heroe,
      `<svg width="552" height="392" viewBox="0 0 552 392" style="display:block;overflow:visible">
        <rect x="6" y="6" width="540" height="380" rx="26" fill="${PAL.blanco}" stroke="${PAL.tinta}" stroke-width="6"/>
        <rect x="6" y="6" width="540" height="76" rx="24" fill="${PAL.fbAzul}" stroke="${PAL.tinta}" stroke-width="6"/>
        <rect x="6" y="54" width="540" height="28" fill="${PAL.fbAzul}"/>
        <line x1="6" y1="82" x2="546" y2="82" stroke="${PAL.tinta}" stroke-width="5"/>
        <circle cx="48" cy="44" r="23" fill="${PAL.blanco}" stroke="${PAL.tinta}" stroke-width="3.5"/>
        <path d="M51 64.5 V47 H57.2 L58.2 39.8 H51 V35.6 C51 33.4 51.8 32 54.8 32 H58.4 V25.8 C57.4 25.6 55.2 25.4 52.8 25.4 C46.9 25.4 43.2 28.9 43.2 35.1 V39.8 H37.4 V47 H43.2 V64.5 Z" fill="${PAL.fbAzul}"/>
        <text x="88" y="54" text-anchor="start" font-family="${FUENTE}" font-weight="900" font-size="30" fill="${PAL.blanco}">PAUSA RÁPIDA</text>
        <rect x="488" y="28" width="10" height="32" rx="3.5" fill="${PAL.blanco}"/>
        <rect x="506" y="28" width="10" height="32" rx="3.5" fill="${PAL.blanco}"/>
        <text x="276" y="148" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="34" fill="${PAL.tinta}">¿TE SIRVIÓ ESTA</text>
        <text x="276" y="192" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="40" fill="${PAL.fbAzul}">GUÍA BANCARIA?</text>
        <line x1="22" y1="248" x2="530" y2="248" stroke="${PAL.azulClaro}" stroke-width="4"/>
        <g class="fb-btn-gusta" transform="translate(101 316)">
          <rect class="bg" x="-80" y="-46" width="160" height="92" rx="18" fill="${PAL.papel}" stroke="${PAL.tinta}" stroke-width="4.5"/>
          <g transform="translate(0 -16)"><path d="M-9 14 V-3 H-1 L4 -15 C5.2 -17.8 9.2 -17.2 9.4 -13.8 L8.4 -5 H18.5 C21.8 -5 23.6 -2.2 22.8 1 L20.2 13 C19.5 15.8 17.2 17 14.4 17 H-4 C-7 17 -9 15.8 -9 14 Z M-21 -3 H-12.5 V17 H-21 Z" fill="${PAL.fbAzul}"/></g>
          <text x="0" y="32" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="22" fill="${PAL.tinta}">ME GUSTA</text>
        </g>
        <g class="fb-btn-comenta" transform="translate(276 316)">
          <rect class="bg" x="-80" y="-46" width="160" height="92" rx="18" fill="${PAL.papel}" stroke="${PAL.tinta}" stroke-width="4.5"/>
          <g transform="translate(0 -16)"><path d="M-19 -14 H19 A5 5 0 0 1 24 -9 V7 A5 5 0 0 1 19 12 H4 L-8 21 V12 H-19 A5 5 0 0 1 -24 7 V-9 A5 5 0 0 1 -19 -14 Z" fill="${PAL.azul}"/><circle cx="-10" cy="-1" r="3" fill="${PAL.blanco}"/><circle cx="0" cy="-1" r="3" fill="${PAL.blanco}"/><circle cx="10" cy="-1" r="3" fill="${PAL.blanco}"/></g>
          <text x="0" y="32" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="22" fill="${PAL.tinta}">COMENTAR</text>
        </g>
        <g class="fb-btn-comparte" transform="translate(451 316)">
          <rect class="bg" x="-80" y="-46" width="160" height="92" rx="18" fill="${PAL.papel}" stroke="${PAL.tinta}" stroke-width="4.5"/>
          <g transform="translate(0 -16)"><path d="M-14 14 C-14 0 -4 -6 7 -6 V-14 L22 -1 L7 12 V4 C-2 4 -9 7 -14 14 Z" fill="${PAL.verde}"/></g>
          <text x="0" y="32" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="22" fill="${PAL.tinta}">COMPARTIR</text>
        </g>
      </svg>`,
      552, 392, { sombra: 9, colorSombra: PAL.tinta }
    );
    const btnGusta = tarjetaFb.el.querySelector('.fb-btn-gusta .bg');
    const btnComenta = tarjetaFb.el.querySelector('.fb-btn-comenta .bg');
    const btnComparte = tarjetaFb.el.querySelector('.fb-btn-comparte .bg');
    const burbujas = Array.from({ length: 18 }, (_, i) =>
      dibujarBurbujaSocial(capas.frente, { tipo: i % 2 === 0 ? 'like' : 'corazon', tam: 42 + (i % 3) * 6 })
    );
    const anillo = crearAnillo(capas.frente, { color: PAL.fbAzul, grosor: 8 });
    return { decor, tarjetaFb, btnGusta, btnComenta, btnComparte, burbujas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.decor.actualizar(t, tBomba);
    const tDime = palabra('dime', 0, 6.24);
    const qEnt = tramo(t, 0.08, 0.55, ease.back);
    const qSirvio = tramo(t, 1.4, 2.5, ease.out);
    const qComp = tramo(t, tBomba - 0.15, tBomba + 0.25, ease.back);
    const qCom = tramo(t, tDime - 0.15, tDime + 0.25, ease.back);

    if (o.btnGusta) o.btnGusta.setAttribute('fill', qSirvio > 0.4 ? PAL.fbAzulClaro : PAL.papel);
    if (o.btnComparte) o.btnComparte.setAttribute('fill', qComp > 0.4 ? PAL.menta : PAL.papel);
    if (o.btnComenta) o.btnComenta.setAttribute('fill', qCom > 0.4 ? PAL.azulClaro : PAL.papel);

    o.tarjetaFb.poner({
      x: 360,
      y: 575 + Math.sin(t * 2.2) * 5,
      s: 0.94 * qEnt + qComp * 0.04,
      r: Math.sin(t * 1.8) * 1.2,
      op: qEnt,
    });

    o.burbujas.forEach((b, i) => {
      const retraso = (i % 6) * 0.14;
      const qb = tramo(t, tBomba - 0.25 + retraso, tBomba + 1.8 + retraso, ease.out);
      const bx = 95 + hash01(110 + i * 7) * 530;
      const by = mezcla(740, 350 + hash01(120 + i * 9) * 120, qb);
      b.poner({
        x: bx + Math.sin(t * 4 + i) * 12,
        y: by,
        s: qb * (0.75 + hash01(130 + i) * 0.35),
        r: Math.sin(t * 3 + i) * 14,
        op: qb > 0.05 && qb < 0.96 ? 1 : 0,
      });
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 575, r0: 70, r1: 270, dur: 0.48, col: PAL.fbAzul });
  },
});
