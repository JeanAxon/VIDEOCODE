// Beat 04 — «¿Y LOS HEREDEROS?» · Ventanilla cerrada + identificación rechazada -> dinero seguro + proceso legal.
import {
  armarBeat, C, objeto, poblarFondoPapel, crearAnillo, FUENTE, FUENTE_MONO,
  ease, tramo, mezcla,
} from '../utileria/congelada.js';
import { SVG_X, SVG_MONEDA } from '../utileria/componentesHielo.js';

export const beat04 = armarBeat(4, {
  fxImpacto: false,
  camara(t, { palabra, tBomba, duracion }) {
    const tProceso = palabra('proceso', 0, 7.56);
    const closeup = t < tProceso - 0.15
      ? { tIni: tBomba, tFin: tProceso - 0.18, orig: [250, 560], zoom: 1.09, vuelta: true }
      : { tIni: tProceso, tFin: duracion - 0.22, orig: [440, 565], zoom: 1.10, vuelta: true };
    return { closeup, punch: [{ t: tBomba, amp: 0.065 }, { t: tProceso, amp: 0.06 }] };
  },
  construir({ capas }) {
    const decor = poblarFondoPapel(capas, { semilla: 44, acento: C.violeta });

    // Ventanilla bancaria con reja deslizable en capas.medio
    const ventanilla = objeto(
      capas.medio,
      `<svg width="310" height="270" viewBox="0 0 310 270" style="display:block;overflow:visible;font-family:${FUENTE}">
        <rect x="10" y="10" width="290" height="250" rx="22" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6.5"/>
        <rect x="10" y="10" width="290" height="58" rx="18" fill="${C.azul}" stroke="${C.tinta}" stroke-width="6.5"/>
        <text x="155" y="47" text-anchor="middle" font-weight="900" font-size="22" fill="${C.blanco}">VENTANILLA</text>
        <rect x="34" y="88" width="242" height="146" rx="14" fill="${C.azulClaro}" stroke="${C.tinta}" stroke-width="4.5"/>
        <!-- Reja que baja -->
        <g class="reja" opacity="0">
          <rect x="34" y="88" width="242" height="146" rx="14" fill="rgba(196,59,46,0.20)"/>
          <line x1="82" y1="88" x2="82" y2="234" stroke="${C.tinta}" stroke-width="6"/>
          <line x1="130" y1="88" x2="130" y2="234" stroke="${C.tinta}" stroke-width="6"/>
          <line x1="178" y1="88" x2="178" y2="234" stroke="${C.tinta}" stroke-width="6"/>
          <line x1="226" y1="88" x2="226" y2="234" stroke="${C.tinta}" stroke-width="6"/>
          <rect x="64" y="138" width="182" height="44" rx="10" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="4.5"/>
          <text x="155" y="168" text-anchor="middle" font-weight="900" font-size="22" fill="${C.blanco}">CERRADA</text>
        </g>
      </svg>`,
      310, 270, { sombra: 6 }
    );

    // Credencial de identificación
    const credencial = objeto(
      capas.heroe,
      `<svg width="246" height="156" viewBox="0 0 246 156" style="display:block;overflow:visible;font-family:${FUENTE}">
        <rect x="8" y="8" width="230" height="140" rx="18" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6"/>
        <rect x="8" y="8" width="230" height="38" rx="15" fill="${C.violeta}" stroke="${C.tinta}" stroke-width="6"/>
        <text x="123" y="34" text-anchor="middle" font-weight="900" font-size="18" fill="${C.blanco}">IDENTIFICACIÓN</text>
        <circle cx="52" cy="90" r="24" fill="${C.azulClaro}" stroke="${C.tinta}" stroke-width="4"/>
        <circle cx="52" cy="84" r="9" fill="${C.azul}"/>
        <path d="M36 108 Q52 94 68 108" fill="${C.azul}"/>
        <rect x="92" y="70" width="124" height="14" rx="6" fill="rgba(26,26,26,0.22)"/>
        <rect x="92" y="96" width="96" height="14" rx="6" fill="rgba(26,26,26,0.18)"/>
        <rect x="92" y="120" width="110" height="12" rx="6" fill="rgba(26,26,26,0.15)"/>
      </svg>`,
      246, 156, { sombra: 7 }
    );

    // Balanza legal + caja intacta a la derecha (Fase C)
    const procesoLegal = objeto(
      capas.heroe,
      `<svg width="266" height="290" viewBox="0 0 266 290" style="display:block;overflow:visible;font-family:${FUENTE}">
        <rect x="10" y="14" width="246" height="262" rx="22" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6.5"/>
        <rect x="10" y="14" width="246" height="58" rx="18" fill="${C.verde}" stroke="${C.tinta}" stroke-width="6.5"/>
        <text x="133" y="51" text-anchor="middle" font-weight="900" font-size="21" fill="${C.blanco}">NO SE PIERDE</text>
        <!-- Balanza -->
        <g transform="translate(133 145)">
          <rect x="-6" y="-44" width="12" height="92" rx="5" fill="${C.tinta}"/>
          <rect x="-44" y="42" width="88" height="16" rx="7" fill="${C.oro}" stroke="${C.tinta}" stroke-width="4"/>
          <g class="brazo-bal">
            <line x1="-66" y1="-34" x2="66" y2="-34" stroke="${C.tinta}" stroke-width="7" stroke-linecap="round"/>
            <path d="M-66 -34 L-84 8 H-48 Z" fill="${C.oroRealce}" stroke="${C.tinta}" stroke-width="3.5"/>
            <path d="M66 -34 L48 8 H84 Z" fill="${C.oroRealce}" stroke="${C.tinta}" stroke-width="3.5"/>
          </g>
        </g>
        <g transform="translate(115 210)">${SVG_MONEDA(36)}</g>
        <rect x="28" y="218" width="210" height="44" rx="12" fill="${C.violeta}" stroke="${C.tinta}" stroke-width="4.5"/>
        <text x="133" y="247" text-anchor="middle" font-weight="900" font-size="20" fill="${C.blanco}">PROCESO LEGAL</text>
      </svg>`,
      266, 290, { sombra: 8 }
    );

    const tacha = objeto(capas.frente, SVG_X(C.rojo, 68), 68, 68, { sombra: 4 });
    const anillo = crearAnillo(capas.frente, { color: C.violeta, grosor: 8 });
    return { decor, ventanilla, credencial, procesoLegal, tacha, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    const tId = palabra('identificacion', 0, 2.62);
    const tPero = palabra('pero', 0, 4.96);
    const tProceso = palabra('proceso', 0, 7.56);

    o.decor.actualizar(t);

    const qEnt = tramo(t, 0.0, 0.45, ease.out);
    const qId = tramo(t, tId - 0.25, tId + 0.30, ease.back);
    const qReja = tramo(t, tBomba - 0.10, tBomba + 0.32, ease.back);
    const qFase2 = tramo(t, tPero - 0.12, tPero + 0.45, ease.inOut);

    o.ventanilla.poner({
      x: mezcla(360, 210, qFase2),
      y: 530 + Math.sin(t * 2.0) * 4,
      s: mezcla(1.0, 0.86, qFase2) * qEnt,
      r: Math.sin(t * 1.5) * 1.2,
      op: qEnt,
    });
    const reja = o.ventanilla.el.querySelector('.reja');
    if (reja) reja.setAttribute('opacity', qReja.toFixed(3));

    o.credencial.poner({
      x: mezcla(360, 210, qFase2),
      y: mezcla(760, 690, qId) + Math.sin(t * 2.8) * 5,
      s: 0.94 * qId * mezcla(1, 0.85, qFase2),
      r: -4 + Math.sin(t * 2.4) * 2,
      op: qId,
    });

    o.tacha.poner({
      x: mezcla(465, 290, qFase2),
      y: 678 + Math.sin(t * 3.5) * 4,
      s: qReja * mezcla(1, 0.88, qFase2),
      r: Math.sin(t * 4) * 5,
      op: qReja,
    });

    const dtP = Math.max(0, t - tProceso);
    const pulsoPr = t >= tProceso ? 1 + 0.06 * Math.sin(dtP * 11) * Math.exp(-dtP * 2.5) : 1;
    o.procesoLegal.poner({
      x: 506,
      y: 568 + Math.sin(t * 2.3 + 1) * 5,
      s: 0.95 * qFase2 * pulsoPr,
      r: 2 + Math.sin(t * 1.9) * 1.8,
      op: qFase2,
    });
    const bal = o.procesoLegal.el.querySelector('.brazo-bal');
    if (bal) bal.setAttribute('transform', `rotate(${(Math.sin(t * 3.4) * 11).toFixed(1)})`);

    o.anillo.poner(t, tBomba, { x: 360, y: 540, r0: 60, r1: 240, dur: 0.36, col: C.rojo });
  },
});
