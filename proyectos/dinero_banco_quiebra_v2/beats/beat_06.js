// Beat 06 — «ATRAPADO EN PLEITO LEGAL» · Acto 2 (Saldo en jaula legal → Logo vs Contrato).
import {
  armarBeat, C, objeto, FUENTE, FUENTE_MONO, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim,
} from '../utileria/quiebraV2.js';
import { crearBancoUSA, crearTarjetaDato, crearCristalesHielo } from '../utileria/componentesUsa.js';

/** Carpeta judicial con barrotes atrapando tu saldo (276×224). */
function crearJaulaLegal(padre) {
  const html = `<svg width="276" height="224" viewBox="0 0 276 224" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="10" y="12" width="256" height="200" rx="22" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6.5"/>
    <rect x="10" y="12" width="256" height="54" rx="20" fill="${C.ambar}" stroke="${C.tinta}" stroke-width="6"/>
    <rect x="10" y="46" width="256" height="20" fill="${C.ambar}"/>
    <line x1="10" y1="66" x2="266" y2="66" stroke="${C.tinta}" stroke-width="4.5"/>
    <text x="138" y="48" text-anchor="middle" font-weight="900" font-size="22" fill="${C.blanco}">PLEITO LEGAL</text>
    <!-- Billete dentro -->
    <rect x="44" y="88" width="188" height="72" rx="14" fill="${C.verde}" stroke="${C.tinta}" stroke-width="5"/>
    <text x="138" y="135" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="30" fill="${C.blanco}">TU SALDO</text>
    <!-- Barrotes sobre el saldo -->
    <g class="jl-barrotes" opacity="0">
      <line x1="68" y1="68" x2="68" y2="176" stroke="${C.tinta}" stroke-width="9" stroke-linecap="round"/>
      <line x1="115" y1="68" x2="115" y2="176" stroke="${C.tinta}" stroke-width="9" stroke-linecap="round"/>
      <line x1="162" y1="68" x2="162" y2="176" stroke="${C.tinta}" stroke-width="9" stroke-linecap="round"/>
      <line x1="209" y1="68" x2="209" y2="176" stroke="${C.tinta}" stroke-width="9" stroke-linecap="round"/>
    </g>
    <text x="138" y="200" text-anchor="middle" font-weight="900" font-size="20" fill="${C.rojo}">SIN FECHA DE SALIDA</text>
  </svg>`;
  const obj = objeto(padre, html, 276, 224, { sombra: 9 });
  const bar = obj.el.querySelector('.jl-barrotes');
  obj.ponerBarrotes = (q) => { if (bar) bar.setAttribute('opacity', lim(q).toFixed(3)); };
  return obj;
}

/** Contrato con letra pequeña ampliada por lupa (290×240). */
function crearContratoLupa(padre) {
  const html = `<svg width="290" height="240" viewBox="0 0 290 240" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="14" y="10" width="246" height="218" rx="20" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="6.5"/>
    <text x="137" y="48" text-anchor="middle" font-weight="900" font-size="22" fill="${C.tinta}">CONTRATO</text>
    <line x1="36" y1="68" x2="236" y2="68" stroke="${C.grisClaro}" stroke-width="8" stroke-linecap="round"/>
    <line x1="36" y1="90" x2="210" y2="90" stroke="${C.grisClaro}" stroke-width="8" stroke-linecap="round"/>
    <!-- Frase resaltada en rojo -->
    <rect x="24" y="110" width="226" height="58" rx="14" fill="${C.rojoClaro}" stroke="${C.rojo}" stroke-width="5"/>
    <text x="137" y="135" text-anchor="middle" font-weight="900" font-size="18" fill="${C.rojo}">NO SOMOS</text>
    <text x="137" y="159" text-anchor="middle" font-weight="900" font-size="18" fill="${C.rojo}">UN BANCO FDIC</text>
    <line x1="36" y1="190" x2="180" y2="190" stroke="${C.grisClaro}" stroke-width="8" stroke-linecap="round"/>
    <!-- Lupa superpuesta en esquina inf-der despejada -->
    <g transform="translate(246 184)">
      <line x1="16" y1="16" x2="36" y2="36" stroke="${C.tinta}" stroke-width="11" stroke-linecap="round"/>
      <circle cx="0" cy="0" r="24" fill="${C.hielo}" fill-opacity="0.45" stroke="${C.tinta}" stroke-width="5.5"/>
    </g>
  </svg>`;
  return objeto(padre, html, 290, 240, { sombra: 9 });
}

export const beat06 = armarBeat(6, {
  fxImpacto: true,
  camara(t, { palabra, tBomba, duracion }) {
    const tContrato = palabra('contrato', 0, 6.02);
    const closeup = t < tContrato - 0.25
      ? { tIni: tBomba, tFin: tContrato - 0.28, orig: [390, 580], zoom: 1.14, vuelta: true }
      : { tIni: tContrato - 0.10, tFin: duracion - 0.25, orig: [485, 585], zoom: 1.17, vuelta: true };
    return {
      closeup,
      punch: [
        { t: tBomba, amp: 0.075 },
        { t: tContrato, amp: 0.07 },
      ],
    };
  },
  construir(esc) {
    const { capas } = esc;
    const decor = poblarFondoPapel(capas, { semilla: 106, acento: C.ambar });
    const hielo = crearCristalesHielo(capas.medio, { n: 6, semilla: 61 });
    const bancoSocio = crearBancoUSA(capas.heroe, { letrero: 'BANCO SOCIO', colorTecho: C.verde });
    const jaula = crearJaulaLegal(capas.heroe);
    const logoCard = crearTarjetaDato(capas.heroe, { titulo: 'EN PANTALLA', valor: 'LOGO FDIC', sub: 'DABA CALMA', color: C.azul, ancho: 250, alto: 152 });
    const contrato = crearContratoLupa(capas.heroe);
    const anillo = crearAnillo(capas.frente, { color: C.ambar, grosor: 8 });
    return { decor, hielo, bancoSocio, jaula, logoCard, contrato, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    const tLogo = palabra('logo', 0, 4.66);
    const tContrato = palabra('contrato', 0, 6.02);

    o.decor.actualizar(t);
    o.hielo.actualizar(t, { op: 0.45 });

    const qEnt = tramo(t, 0.0, 0.42, ease.out);
    const qAtrap = tramo(t, tBomba - 0.14, tBomba + 0.34, ease.back);
    const qFase2 = tramo(t, tLogo - 0.20, tLogo + 0.36, ease.inOut);
    const qCont = tramo(t, tContrato - 0.22, tContrato + 0.32, ease.back);

    // Fase 1: Banco Socio intacto arriba-izq + Jaula Pleito Legal abajo-der
    o.bancoSocio.ponerCartel('NO QUEBRÓ', C.verde, qEnt);
    o.bancoSocio.poner({
      x: 204,
      y: mezcla(510, 392, qFase2) + Math.sin(t * 2.0) * 4,
      s: mezcla(0.76, 0.46, qFase2) * qEnt,
      op: lim(1 - qFase2 * 0.85),
    });

    o.jaula.ponerBarrotes(qAtrap);
    o.jaula.poner({
      x: 452,
      y: mezcla(596, 400, qFase2) + Math.cos(t * 2.3) * 4,
      s: (0.45 + 0.50 * lim(qAtrap)) * (1 - qFase2 * 0.85),
      r: -2 + Math.sin(t * 2.8) * 1.4,
      op: lim(qAtrap * 1.4 * (1 - qFase2 * 1.2)),
    });

    // Fase 2: Logo FDIC (izq) vs Contrato (der)
    o.logoCard.poner({
      x: mezcla(110, 186, qFase2),
      y: 576 + Math.sin(t * 2.2) * 4,
      s: 0.45 + 0.46 * qFase2,
      r: -3,
      op: lim(qFase2 * 1.4),
    });

    o.contrato.poner({
      x: mezcla(630, 492, qCont),
      y: 582 + Math.cos(t * 2.4) * 4,
      s: 0.45 + 0.53 * lim(qCont),
      r: 2 + Math.sin(t * 2.1) * 1.2,
      op: lim(qCont * 1.4),
    });

    o.anillo.poner(t, tBomba, { x: 452, y: 596, r0: 36, r1: 215, dur: 0.45 });
  },
});
