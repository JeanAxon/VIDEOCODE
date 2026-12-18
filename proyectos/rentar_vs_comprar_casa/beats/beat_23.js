// Beat 23 — «NI OBLIGACIÓN NI FRACASO» · Acto 6 (estándar v4 Papel 2D Cinético).
// Dos tarjetas mito con X roja -> se apartan y entra casa verde luminosa + medalla PATRIMONIO + PAZ + lluvia de monedas.
import {
  armarBeat, C, objeto, FUENTE, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim, hash01,
} from '../utileria/casa.js';
import { crearCasaFachada, crearLluviaMonedas } from '../utileria/componentesCasa.js';

function crearTarjetaMito(padre, { etiqueta, verbo }) {
  const html = `<svg width="254" height="166" viewBox="0 0 254 166" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="8" y="8" width="238" height="150" rx="22" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6"/>
    <text x="127" y="48" text-anchor="middle" font-weight="900" font-size="20" fill="${C.gris}">${verbo}</text>
    <text x="127" y="136" text-anchor="middle" font-weight="900" font-size="22" fill="${C.rojo}">${etiqueta}</text>
    <g class="mito-x" opacity="0">
      <circle cx="127" cy="84" r="28" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="5"/>
      <path d="M114 71 L140 97 M140 71 L114 97" fill="none" stroke="${C.blanco}" stroke-width="6.5" stroke-linecap="round"/>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 254, 166, { sombra: 6 });
  const xEl = obj.el.querySelector('.mito-x');
  obj.mostrarX = (p) => { if (xEl) xEl.style.opacity = lim(p).toFixed(3); };
  return obj;
}

function crearRayosLuz(padre) {
  const rayos = Array.from({ length: 10 }, (_, i) => {
    const ang = i * 36;
    return `<rect x="-12" y="-185" width="24" height="72" rx="10" fill="${C.oroRealce}" opacity="0.55" transform="rotate(${ang})"/>`;
  }).join('');
  const html = `<svg width="420" height="420" viewBox="0 0 420 420" style="display:block">
    <g transform="translate(210 210)">
      <circle cx="0" cy="0" r="126" fill="${C.verdePapel}" opacity="0.55"/>
      ${rayos}
    </g>
  </svg>`;
  return objeto(padre, html, 420, 420, { sombra: 0 });
}

function crearMedallaPaz(padre) {
  const html = `<svg width="440" height="96" viewBox="0 0 440 96" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="8" y="8" width="424" height="80" rx="22" fill="${C.verde}" stroke="${C.tinta}" stroke-width="6.5"/>
    <circle cx="58" cy="48" r="25" fill="${C.oro}" stroke="${C.tinta}" stroke-width="4.5"/>
    <path d="M58 31 L63 42 L75 44 L66 52 L68 64 L58 58 L48 64 L50 52 L41 44 L53 42 Z" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="2.5" stroke-linejoin="round"/>
    <text x="246" y="58" text-anchor="middle" font-weight="900" font-size="27" fill="${C.blanco}">PATRIMONIO + PAZ</text>
  </svg>`;
  return objeto(padre, html, 440, 96, { sombra: 7 });
}

export const beat23 = armarBeat(23, {
  fxImpacto: true,
  sacudidaFuerte: false,
  camara(t, { tBomba, duracion }) {
    return {
      closeup: {
        tIni: Math.max(0.4, tBomba - 0.12),
        tFin: Math.min(duracion - 0.18, tBomba + 1.4),
        orig: [360, 575],
        zoom: 1.12,
        vuelta: true,
      },
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 23, acento: C.verde });
    const rayos = crearRayosLuz(capas.medio);
    const mitoCompra = crearTarjetaMito(capas.heroe, { verbo: 'COMPRAR CASA', etiqueta: 'NO OBLIGACIÓN' });
    const mitoRenta = crearTarjetaMito(capas.heroe, { verbo: 'RENTAR', etiqueta: 'NO FRACASO' });
    const casa = crearCasaFachada(capas.heroe, {
      etiqueta: 'PATRIMONIO',
      colorTecho: C.verde,
      colorMuro: C.papel,
      colorPuerta: C.oro,
    });
    const medalla = crearMedallaPaz(capas.heroe);
    const monedas = crearLluviaMonedas(capas.frente, { n: 7, semilla: 23 });
    const anillo = crearAnillo(capas.frente, { color: C.verde, grosor: 9 });
    return { fondo, rayos, mitoCompra, mitoRenta, casa, medalla, monedas, anillo };
  },
  render(o, t, { palabra, tBomba, duracion }) {
    o.fondo.actualizar(t);

    const tOblig = palabra('obligacion', 0, duracion * 0.16);
    const tFracaso = palabra('fracaso', 0, duracion * 0.34);
    const tDecision = palabra('decision', 0, Math.max(1.4, tBomba - 1.15));

    // Sub-momentos 1 y 2: Tarjetas mito con X roja se presentan y luego se apartan
    const qM1 = tramo(t, 0.0, 0.34, ease.back);
    const qX1 = tramo(t, tOblig - 0.06, tOblig + 0.22, ease.back);
    const qM2 = tramo(t, tFracaso - 0.26, tFracaso + 0.16, ease.back);
    const qX2 = tramo(t, tFracaso - 0.04, tFracaso + 0.24, ease.back);
    const qAparta = tramo(t, tDecision - 0.12, tDecision + 0.38, ease.inOut);

    o.mitoCompra.mostrarX(qX1);
    o.mitoCompra.poner({
      x: mezcla(206, -120, qAparta),
      y: 548 + Math.sin(t * 2.2) * 5,
      s: mezcla(0.95, 0.65, qAparta) * qM1,
      r: mezcla(-2.5, -14, qAparta),
      op: lim(qM1 * (1 - qAparta * 1.15)),
    });

    o.mitoRenta.mostrarX(qX2);
    o.mitoRenta.poner({
      x: mezcla(514, 840, qAparta),
      y: 548 + Math.cos(t * 2.2) * 5,
      s: mezcla(0.95, 0.65, qAparta) * qM2,
      r: mezcla(2.5, 14, qAparta),
      op: lim(qM2 * (1 - qAparta * 1.15)),
    });

    // Sub-momento 3: Entra casa verde luminosa + rayos en "decisión"
    const qCasa = tramo(t, tDecision - 0.04, tDecision + 0.42, ease.back);
    o.rayos.poner({
      x: 360,
      y: 536,
      s: mezcla(0.55, 0.96, qCasa) * (1 + 0.04 * Math.sin(t * 2.4)),
      r: t * 14 + hash01(23) * 30,
      op: lim(qCasa * 0.92),
    });
    o.casa.poner({
      x: 360,
      y: mezcla(730, 536, qCasa) + Math.sin(t * 2.1) * 5,
      s: mezcla(0.52, 0.95, qCasa) * (1 + 0.02 * Math.sin(t * 3.0)),
      r: Math.sin(t * 1.8) * 1.6,
      op: lim(qCasa * 1.25),
    });

    // Sub-momento 4: Medalla PATRIMONIO + PAZ + anillo verde + lluvia de monedas en tBomba ("tranquilidad")
    const qMed = tramo(t, tBomba - 0.06, tBomba + 0.30, ease.back);
    o.medalla.poner({
      x: 360,
      y: mezcla(825, 732, qMed) + Math.sin(t * 2.5) * 4,
      s: mezcla(1.32, 0.96, qMed) * (1 + 0.025 * Math.sin(t * 3.8)),
      r: mezcla(-6, -1.2, qMed) + Math.sin(t * 2.0) * 1.0,
      op: lim(qMed * 1.25),
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 540, r0: 50, r1: 255, dur: 0.48, col: C.verde });

    const opMonedas = lim(qCasa * 0.35 + qMed * 0.60);
    o.monedas.actualizar(t, { xMin: 88, xMax: 632, yMin: 380, alto: 395, vel: 118, op: opMonedas });
  },
});
