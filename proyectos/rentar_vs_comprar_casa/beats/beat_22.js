// Beat 22 — «LA CONCLUSIÓN DE ORO» · Acto 6 (estándar v4 Papel 2D Cinético).
// Balanza nivelándose con calma + dos tarjetas de síntesis (COMPRA BIEN vs RENTA + INVIERTE).
import {
  armarBeat, C, objeto, FUENTE, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim, hash01,
} from '../utileria/casa.js';
import { crearBalanzaCasa } from '../utileria/componentesCasa.js';

function crearAuraOro(padre) {
  const html = `<svg width="460" height="220" viewBox="0 0 460 220" style="display:block">
    <circle cx="230" cy="110" r="98" fill="none" stroke="${C.oro}" stroke-width="6" stroke-dasharray="18 12" opacity="0.45"/>
    <circle cx="230" cy="110" r="70" fill="${C.oroRealce}" opacity="0.16"/>
  </svg>`;
  return objeto(padre, html, 460, 220, { sombra: 0 });
}

function crearTarjetaSintesis(padre, { titulo, subtitulo, color }) {
  const html = `<svg width="270" height="132" viewBox="0 0 270 132" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect class="tarj-borde" x="8" y="8" width="254" height="116" rx="20" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6"/>
    <rect x="8" y="8" width="254" height="46" rx="16" fill="${color}" stroke="${C.tinta}" stroke-width="6"/>
    <rect x="8" y="38" width="254" height="16" fill="${color}"/>
    <line x1="8" y1="54" x2="262" y2="54" stroke="${C.tinta}" stroke-width="4.5"/>
    <text x="135" y="39" text-anchor="middle" font-weight="900" font-size="21" fill="${C.blanco}">${titulo}</text>
    <text x="135" y="96" text-anchor="middle" font-weight="900" font-size="20" fill="${C.tinta}">${subtitulo}</text>
  </svg>`;
  const obj = objeto(padre, html, 270, 132, { sombra: 6 });
  const borde = obj.el.querySelector('.tarj-borde');
  obj.iluminar = (activo) => {
    if (borde) borde.setAttribute('stroke', activo ? C.oro : C.tinta);
  };
  return obj;
}

function crearChispaOro(padre) {
  const html = `<svg width="28" height="28" viewBox="0 0 28 28" style="display:block">
    <path d="M14 2 L17 11 L26 14 L17 17 L14 26 L11 17 L2 14 L11 11 Z" fill="${C.oroRealce}" stroke="${C.tinta}" stroke-width="2.5" stroke-linejoin="round"/>
  </svg>`;
  return objeto(padre, html, 28, 28, { sombra: 2 });
}

export const beat22 = armarBeat(22, {
  fxImpacto: true,
  sacudidaFuerte: false,
  camara(t, { tBomba, duracion }) {
    return {
      closeup: {
        tIni: Math.max(0.4, tBomba - 0.1),
        tFin: Math.min(duracion - 0.18, tBomba + 1.35),
        orig: [360, 525],
        zoom: 1.11,
        vuelta: true,
      },
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 22, acento: C.azul });
    const aura = crearAuraOro(capas.medio);
    const balanza = crearBalanzaCasa(capas.heroe, {
      izqTexto: 'COMPRA',
      derTexto: 'RENTA+INV',
      colorIzq: C.azul,
      colorDer: C.verde,
    });
    const tarjCompra = crearTarjetaSintesis(capas.heroe, {
      titulo: 'COMPRA BIEN',
      subtitulo: 'SIN AHOGARTE',
      color: C.azul,
    });
    const tarjRenta = crearTarjetaSintesis(capas.heroe, {
      titulo: 'RENTA + INVIERTE',
      subtitulo: 'CON DISCIPLINA',
      color: C.verde,
    });
    const chispas = Array.from({ length: 4 }, () => crearChispaOro(capas.frente));
    const anillo = crearAnillo(capas.frente, { color: C.oro, grosor: 8 });
    return { fondo, aura, balanza, tarjCompra, tarjRenta, chispas, anillo };
  },
  render(o, t, { palabra, tBomba, duracion }) {
    o.fondo.actualizar(t);

    const tCompra = palabra('compra', 0, Math.min(duracion - 1.7, tBomba + 0.95));
    const tRenta = palabra('renta', 0, Math.min(duracion - 0.85, tCompra + 1.05));

    // Sub-momento 1 y 2: Balanza oscila y se nivela con calma en tBomba
    const qCalma = tramo(t, tBomba - 0.25, tBomba + 0.30, ease.out);
    const ampOsc = mezcla(11.5, 1.3, qCalma);
    const angBal = Math.sin(t * 2.9) * ampOsc;
    o.balanza.inclinar(angBal);
    o.balanza.poner({
      x: 360,
      y: 500 + Math.sin(t * 1.8) * 4,
      s: 0.96 * (1 + 0.02 * Math.sin(t * 2.4)),
      r: Math.sin(t * 1.4) * 0.7,
      op: 1,
    });

    o.aura.poner({
      x: 360,
      y: 494,
      s: 0.94 + 0.12 * qCalma + Math.sin(t * 2.2) * 0.04,
      r: t * 14,
      op: 0.45 + 0.45 * qCalma,
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 452, r0: 36, r1: 210, dur: 0.45, col: C.oro });

    // Sub-momento 3: Tarjeta COMPRA BIEN se ilumina en "compra"
    const qComp = tramo(t, tCompra - 0.06, tCompra + 0.34, ease.back);
    const pulsoComp = t > tCompra ? 1 + 0.03 * Math.sin((t - tCompra) * 4.2) : 1;
    o.tarjCompra.iluminar(t >= tCompra - 0.04);
    o.tarjCompra.poner({
      x: 205,
      y: mezcla(815, 718, qComp) + Math.sin(t * 2.3) * 4,
      s: mezcla(0.70, 0.97, qComp) * pulsoComp,
      r: -1.6 + Math.sin(t * 2.0) * 1.1,
      op: lim(qComp * 1.25),
    });

    // Sub-momento 4: Tarjeta RENTA + INVIERTE se ilumina en "renta"
    const qRent = tramo(t, tRenta - 0.06, tRenta + 0.34, ease.back);
    const pulsoRent = t > tRenta ? 1 + 0.03 * Math.sin((t - tRenta) * 4.2 + 1.2) : 1;
    o.tarjRenta.iluminar(t >= tRenta - 0.04);
    o.tarjRenta.poner({
      x: 515,
      y: mezcla(815, 718, qRent) + Math.cos(t * 2.3) * 4,
      s: mezcla(0.70, 0.97, qRent) * pulsoRent,
      r: 1.6 + Math.cos(t * 2.0) * 1.1,
      op: lim(qRent * 1.25),
    });

    // Chispas doradas vivas en capas.frente
    o.chispas.forEach((ch, idx) => {
      const ang = t * 1.3 + idx * 1.57 + hash01(220 + idx) * 2;
      const rx = 185 + (idx % 2) * 35;
      const ry = 65 + (idx % 2) * 18;
      ch.poner({
        x: 360 + Math.cos(ang) * rx,
        y: 495 + Math.sin(ang) * ry,
        s: (0.72 + 0.28 * Math.sin(t * 4.0 + idx)) * (0.35 + 0.65 * qCalma),
        r: t * 55 * (idx % 2 ? 1 : -1),
        op: lim(0.35 + 0.60 * qCalma),
      });
    });
  },
});
