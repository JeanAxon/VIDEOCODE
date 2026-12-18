// Beat 07 — «TRAMPA 2: CERO COBERTURA» · Acto 2 (Acciones, cripto, fondos y cajas de seguridad = 0% FDIC).
import {
  armarBeat, C, objeto, FUENTE, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim,
} from '../utileria/quiebraV2.js';
import { crearBancoUSA, crearSelloImpacto, crearCristalesHielo } from '../utileria/componentesUsa.js';

/** Ficha de activo excluido con sello X SVG limpio (264×142). */
function crearFichaExcluida(padre, { titulo = 'ACCIONES', sub = 'MERCADO', icono = 'grafica' } = {}) {
  let svgIco = '';
  if (icono === 'grafica') {
    svgIco = `<path d="M24 88 L46 66 L64 78 L88 48" fill="none" stroke="${C.azul}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
  } else if (icono === 'cripto') {
    svgIco = `<circle cx="56" cy="70" r="24" fill="${C.oroRealce}" stroke="${C.tinta}" stroke-width="4.5"/><text x="56" y="79" text-anchor="middle" font-weight="900" font-size="24" fill="${C.tinta}">B</text>`;
  } else if (icono === 'fondos') {
    svgIco = `<rect x="30" y="52" width="52" height="38" rx="8" fill="${C.azulClaro}" stroke="${C.tinta}" stroke-width="4.5"/><line x1="40" y1="68" x2="72" y2="68" stroke="${C.azul}" stroke-width="5"/>`;
  } else {
    svgIco = `<rect x="28" y="48" width="56" height="44" rx="8" fill="${C.grisClaro}" stroke="${C.tinta}" stroke-width="4.5"/><circle cx="56" cy="70" r="10" fill="${C.oro}" stroke="${C.tinta}" stroke-width="3.5"/>`;
  }
  const html = `<svg width="268" height="138" viewBox="0 0 268 138" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="6" y="6" width="256" height="126" rx="20" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="6"/>
    ${svgIco}
    <text x="176" y="62" text-anchor="middle" font-weight="900" font-size="22" fill="${C.tinta}">${titulo}</text>
    <text x="176" y="92" text-anchor="middle" font-weight="800" font-size="18" fill="${C.gris}">${sub}</text>
    <!-- Sello X roja animable en esquina sup-der -->
    <g class="ex-x" transform="translate(234 26)" opacity="0">
      <circle cx="0" cy="0" r="20" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="4"/>
      <path d="M-8 -8 L8 8 M8 -8 L-8 8" stroke="${C.blanco}" stroke-width="5" stroke-linecap="round"/>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 268, 138, { sombra: 8 });
  const xEl = obj.el.querySelector('.ex-x');
  obj.ponerTachado = (q) => { if (xEl) xEl.setAttribute('opacity', lim(q).toFixed(3)); };
  return obj;
}

export const beat07 = armarBeat(7, {
  fxImpacto: true,
  sacudidaFuerte: true,
  camara(t, { palabra, tBomba, duracion }) {
    const tAcc = palabra('acciones', 0, 5.10);
    const closeup = t < tAcc - 0.20
      ? { tIni: tBomba, tFin: tAcc - 0.24, orig: [360, 520], zoom: 1.13, vuelta: true }
      : { tIni: tAcc, tFin: duracion - 0.28, orig: [360, 585], zoom: 1.12, vuelta: true };
    return {
      closeup,
      punch: [
        { t: tBomba, amp: 0.07 },
        { t: tAcc, amp: 0.05 },
        { t: palabra('cero', 0, 9.02), amp: 0.08 },
      ],
    };
  },
  construir(esc) {
    const { capas } = esc;
    const decor = poblarFondoPapel(capas, { semilla: 107, acento: C.rojo });
    const hielo = crearCristalesHielo(capas.medio, { n: 6, semilla: 71 });
    const banco = crearBancoUSA(capas.heroe, { letrero: 'TU BANCO', colorTecho: C.azul });
    const f1 = crearFichaExcluida(capas.heroe, { titulo: 'ACCIONES', sub: 'BOLSA', icono: 'grafica' });
    const f2 = crearFichaExcluida(capas.heroe, { titulo: 'CRIPTO', sub: 'DIGITAL', icono: 'cripto' });
    const f3 = crearFichaExcluida(capas.heroe, { titulo: 'FONDOS', sub: 'INVERSIÓN', icono: 'fondos' });
    const f4 = crearFichaExcluida(capas.heroe, { titulo: 'CAJA SEG.', sub: 'EFECTIVO', icono: 'caja' });
    const sello = crearSelloImpacto(capas.frente, { texto: '0 % SEGURO', color: C.rojo, textoColor: C.blanco });
    const anillo = crearAnillo(capas.frente, { color: C.rojo, grosor: 8 });
    return { decor, hielo, banco, f1, f2, f3, f4, sello, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    const tAcc = palabra('acciones', 0, 5.10);
    const tCrip = palabra('criptomonedas', 0, 5.82);
    const tFond = palabra('fondos', 0, 6.84);
    const tCaja = palabra('cajas', 0, 7.94);
    const tCero = palabra('cero', 0, 9.02);

    o.decor.actualizar(t);
    o.hielo.actualizar(t, { op: 0.45 });

    const qEnt = tramo(t, 0.0, 0.42, ease.out);
    const qGrid = tramo(t, tAcc - 0.28, tAcc + 0.24, ease.inOut);
    const q1 = tramo(t, tAcc - 0.12, tAcc + 0.30, ease.back);
    const q2 = tramo(t, tCrip - 0.12, tCrip + 0.30, ease.back);
    const q3 = tramo(t, tFond - 0.12, tFond + 0.30, ease.back);
    const q4 = tramo(t, tCaja - 0.12, tCaja + 0.30, ease.back);
    const qCero = tramo(t, tCero - 0.12, tCero + 0.30, ease.back);

    // Banco sube compacto como encabezado contextual al entrar las 4 exclusiones
    o.banco.ponerCartel('NO TODO CUBRE', C.rojo, tramo(t, tBomba, tBomba + 0.35, ease.out));
    o.banco.poner({
      x: 360,
      y: mezcla(556, 408, qGrid) + Math.sin(t * 2.0) * 3,
      s: mezcla(1.02, 0.56, qGrid) * qEnt,
      op: 1,
    });

    // Cuadrícula 2×2 despejada (y: 536 y 694)
    o.f1.ponerTachado(q1);
    o.f1.poner({ x: 204, y: 540 + Math.sin(t * 2.2) * 3, s: 0.4 + 0.56 * lim(q1), r: -2, op: lim(q1 * 1.4) });

    o.f2.ponerTachado(q2);
    o.f2.poner({ x: 516, y: 540 + Math.cos(t * 2.3) * 3, s: 0.4 + 0.56 * lim(q2), r: 2, op: lim(q2 * 1.4) });

    o.f3.ponerTachado(q3);
    o.f3.poner({ x: 204, y: 700 + Math.cos(t * 2.1) * 3, s: 0.4 + 0.56 * lim(q3), r: 1.5, op: lim(q3 * 1.4) });

    o.f4.ponerTachado(q4);
    o.f4.poner({ x: 516, y: 700 + Math.sin(t * 2.4) * 3, s: 0.4 + 0.56 * lim(q4), r: -1.5, op: lim(q4 * 1.4) });

    o.sello.poner({
      x: 360,
      y: 620,
      s: 0.45 + 0.62 * lim(qCero),
      r: -7 + Math.sin(t * 4) * 1.5,
      op: lim(qCero * 1.5),
    });

    o.anillo.poner(t, tCero, { x: 360, y: 620, r0: 36, r1: 225, dur: 0.45 });
  },
});
