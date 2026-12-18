// Beat 19 — «FILTRO 3: EL COSTO REAL» · Acto 5 (estándar v4 Papel 2D Cinético).
// Tarjeta CUOTA ANUNCIO + cascada de 3 gastos (IMPUESTOS, SEGURO, REPARAR) + sello COSTO REAL > ANUNCIO.
import {
  armarBeat, C, objeto, FUENTE, FUENTE_MONO, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim, hash01,
} from '../utileria/casa.js';
import { crearGastoTarjeta, crearBocadilloNota } from '../utileria/componentesCasa.js';

function crearTarjetaCuota(padre) {
  const html = `<svg width="450" height="120" viewBox="0 0 450 120" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="8" y="8" width="434" height="104" rx="22" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6"/>
    <rect x="8" y="8" width="434" height="42" rx="18" fill="${C.azul}" stroke="${C.tinta}" stroke-width="6"/>
    <rect x="8" y="34" width="434" height="16" fill="${C.azul}"/>
    <line x1="8" y1="50" x2="442" y2="50" stroke="${C.tinta}" stroke-width="4.5"/>
    <text x="225" y="37" text-anchor="middle" font-weight="900" font-size="22" fill="${C.blanco}">CUOTA ANUNCIO</text>
    <rect x="28" y="64" width="236" height="32" rx="10" fill="${C.azulClaro}" stroke="${C.tinta}" stroke-width="4"/>
    <rect class="cuota-bar" x="28" y="64" width="140" height="32" rx="10" fill="${C.azul}" stroke="${C.tinta}" stroke-width="4"/>
    <text x="352" y="88" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="21" fill="${C.tinta}">SOLO BASE</text>
  </svg>`;
  const obj = objeto(padre, html, 450, 120, { sombra: 7 });
  const bar = obj.el.querySelector('.cuota-bar');
  obj.fijarBarra = (frac) => {
    if (bar) bar.setAttribute('width', String(Math.round(236 * lim(frac, 0.15, 1))));
  };
  return obj;
}

function crearSignoMas(padre, color = C.oro) {
  const html = `<svg width="52" height="52" viewBox="0 0 52 52" style="display:block;overflow:visible">
    <circle cx="26" cy="26" r="22" fill="${color}" stroke="${C.tinta}" stroke-width="5"/>
    <path d="M26 15 V37 M15 26 H37" fill="none" stroke="${C.tinta}" stroke-width="6" stroke-linecap="round"/>
  </svg>`;
  return objeto(padre, html, 52, 52, { sombra: 4 });
}

function crearInsigniaCintaAncho(padre, texto, color = C.rojo) {
  const html = `<svg width="480" height="92" viewBox="0 0 480 92" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="8" y="8" width="464" height="76" rx="18" fill="${color}" stroke="${C.tinta}" stroke-width="6.5"/>
    <rect x="16" y="16" width="448" height="60" rx="12" fill="none" stroke="${C.blanco}" stroke-width="3" stroke-dasharray="10 6" opacity="0.9"/>
    <text x="240" y="56" text-anchor="middle" font-weight="900" font-size="27" fill="${C.blanco}">${texto}</text>
  </svg>`;
  return objeto(padre, html, 480, 92, { sombra: 7 });
}

export const beat19 = armarBeat(19, {
  fxImpacto: true,
  sacudidaFuerte: false,
  camara(t, { tBomba, duracion }) {
    return {
      closeup: {
        tIni: Math.max(0.4, tBomba - 0.12),
        tFin: Math.min(duracion - 0.18, tBomba + 1.45),
        orig: [360, 585],
        zoom: 1.13,
        vuelta: true,
      },
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 19, acento: C.rojo });
    const cuota = crearTarjetaCuota(capas.medio);
    const signos = [
      crearSignoMas(capas.medio, C.oro),
      crearSignoMas(capas.medio, C.oro),
    ];
    const gastos = [
      crearGastoTarjeta(capas.heroe, { titulo: 'IMPUESTOS', tipo: 'impuesto', color: C.rojo }),
      crearGastoTarjeta(capas.heroe, { titulo: 'SEGURO', tipo: 'seguro', color: C.ambar }),
      crearGastoTarjeta(capas.heroe, { titulo: 'REPARAR', tipo: 'techo', color: C.violeta }),
    ];
    const sello = crearInsigniaCintaAncho(capas.frente, 'COSTO REAL > ANUNCIO', C.rojo);
    const globo = crearBocadilloNota(capas.frente, { texto: 'SIEMPRE MÁS', fondo: C.oro, color: C.tinta, ancho: 224 });
    const anillo = crearAnillo(capas.frente, { color: C.rojo, grosor: 9 });
    return { fondo, cuota, signos, gastos, sello, globo, anillo };
  },
  render(o, t, { palabra, tBomba, duracion }) {
    o.fondo.actualizar(t);

    const tImp = palabra('impuestos', 0, duracion * 0.18);
    const tSeg = palabra('seguro', 0, duracion * 0.26);
    const tRep = palabra('reparaciones', 0, duracion * 0.35);
    const tSiempre = palabra('siempre', 0, Math.min(duracion - 0.9, tBomba + 0.95));

    // Sub-momento 1: Tarjeta CUOTA ANUNCIO visible desde el arranque
    const qIni = tramo(t, 0.0, 0.38, ease.out);
    const qBomba = tramo(t, tBomba - 0.04, tBomba + 0.28, ease.back);
    const pulsoBarra = 0.52 + 0.14 * Math.sin(t * 2.2) + 0.28 * qBomba;
    o.cuota.fijarBarra(pulsoBarra);
    o.cuota.poner({
      x: 360 + Math.sin(t * 1.4) * 4,
      y: mezcla(462, 434, qIni) + Math.cos(t * 1.8) * 3,
      s: mezcla(0.98, 0.92, qBomba),
      r: -1.2 + Math.sin(t * 1.6) * 0.9 - qBomba * 1.8,
      op: 1,
    });

    // Sub-momento 2: Cascada de 3 gastos extra (IMPUESTOS, SEGURO, REPARAR)
    const tiempos = [tImp, tSeg, tRep];
    const xs = [162, 360, 558];
    o.gastos.forEach((g, idx) => {
      const q = tramo(t, tiempos[idx] - 0.06, tiempos[idx] + 0.34, ease.back);
      const fase = hash01(190 + idx * 17) * 6.28;
      const flot = Math.sin(t * 2.4 + fase) * 6;
      const rotBase = (idx - 1) * 3.2;
      g.poner({
        x: xs[idx],
        y: mezcla(760, 592, q) + flot,
        s: mezcla(0.42, 0.87, q) * (1 + 0.025 * Math.sin(t * 3.1 + idx)),
        r: rotBase + Math.sin(t * 2.1 + idx) * 2.2,
        op: lim(q * 1.2),
      });
    });

    // Signos '+' entre tarjetas
    const qMas0 = tramo(t, tSeg - 0.04, tSeg + 0.24, ease.back);
    const qMas1 = tramo(t, tRep - 0.04, tRep + 0.24, ease.back);
    o.signos[0].poner({ x: 261, y: 590 + Math.sin(t * 3.0) * 4, s: 0.92 * qMas0, r: Math.sin(t * 2.6) * 8, op: qMas0 });
    o.signos[1].poner({ x: 459, y: 590 + Math.cos(t * 3.0) * 4, s: 0.92 * qMas1, r: -Math.sin(t * 2.6) * 8, op: qMas1 });

    // Sub-momento 3: Sello rojo COSTO REAL > ANUNCIO + anillo en tBomba
    const pulsoSello = t > tBomba ? 1 + 0.03 * Math.sin((t - tBomba) * 4.2) : 1;
    o.sello.poner({
      x: 360,
      y: mezcla(810, 742, qBomba) + Math.sin(t * 2.2) * 3,
      s: mezcla(1.42, 0.98, qBomba) * pulsoSello,
      r: mezcla(-10, -2.2, qBomba) + Math.sin(t * 2.0) * 1.1,
      op: lim(qBomba * 1.3),
    });
    o.anillo.poner(t, tBomba, { x: 360, y: 735, r0: 45, r1: 235, dur: 0.46, col: C.rojo });

    // Sub-momento 4: Globo SIEMPRE MÁS para cerrar vivo en Fase C
    const qGlobo = tramo(t, tSiempre - 0.05, tSiempre + 0.30, ease.back);
    o.globo.poner({
      x: 535 + Math.sin(t * 2.5) * 5,
      y: 418 + Math.cos(t * 2.8) * 5,
      s: 0.84 * qGlobo,
      r: 4.5 + Math.sin(t * 3.2) * 2.5,
      op: lim(qGlobo * 1.2),
    });
  },
});
