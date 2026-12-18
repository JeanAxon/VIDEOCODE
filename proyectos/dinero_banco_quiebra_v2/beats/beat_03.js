// Beat 03 — «VIERNES 5 PM A LUNES 9 AM» · Acto 1 (Banco real asegurado: FDIC transfiere al lunes).
import {
  armarBeat, C, objeto, FUENTE, FUENTE_MONO, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim,
} from '../utileria/quiebraV2.js';
import {
  crearBancoUSA, crearEscudoFDIC, crearTarjetaDato, crearLluviaMonedas,
} from '../utileria/componentesUsa.js';

/** Calendario doble animado VIERNES 5 PM → LUNES 9 AM (470×96). */
function crearBarraFinSemana(padre) {
  const html = `<svg width="470" height="96" viewBox="0 0 470 96" style="display:block;overflow:visible;font-family:${FUENTE}">
    <!-- Viernes -->
    <rect x="6" y="10" width="186" height="76" rx="18" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="5.5"/>
    <text x="99" y="42" text-anchor="middle" font-weight="900" font-size="22" fill="${C.blanco}">VIERNES</text>
    <text x="99" y="70" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="21" fill="${C.oroRealce}">5:00 PM</text>
    <!-- Flecha -->
    <path d="M206 48 H254" stroke="${C.tinta}" stroke-width="12" stroke-linecap="round"/>
    <path d="M242 32 L264 48 L242 64" fill="none" stroke="${C.tinta}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M206 48 H254" stroke="${C.oroRealce}" stroke-width="6" stroke-linecap="round"/>
    <path d="M242 32 L264 48 L242 64" fill="none" stroke="${C.oroRealce}" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
    <!-- Lunes -->
    <g class="fs-lunes" opacity="0.28">
      <rect x="278" y="10" width="186" height="76" rx="18" fill="${C.verde}" stroke="${C.tinta}" stroke-width="5.5"/>
      <text x="371" y="42" text-anchor="middle" font-weight="900" font-size="22" fill="${C.blanco}">LUNES</text>
      <text x="371" y="70" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="21" fill="${C.blanco}">ACCESO OK</text>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 470, 96, { sombra: 7 });
  const lun = obj.el.querySelector('.fs-lunes');
  obj.iluminarLunes = (q) => { if (lun) lun.setAttribute('opacity', (0.28 + 0.72 * lim(q)).toFixed(3)); };
  return obj;
}

export const beat03 = armarBeat(3, {
  fxImpacto: true,
  camara(t, { palabra, tBomba, duracion }) {
    const tCubre = palabra('doscientos', 0, 3.64);
    const closeup = t < tBomba - 0.14
      ? { tIni: tCubre, tFin: tBomba - 0.16, orig: [360, 560], zoom: 1.14, vuelta: true }
      : { tIni: tBomba, tFin: duracion - 0.28, orig: [515, 575], zoom: 1.15, vuelta: true };
    return {
      closeup,
      punch: [
        { t: palabra('viernes', 0, 2.86), amp: 0.055 },
        { t: tCubre, amp: 0.06 },
        { t: tBomba, amp: 0.075 },
      ],
    };
  },
  construir(esc) {
    const { capas } = esc;
    const decor = poblarFondoPapel(capas, { semilla: 103, acento: C.azul });
    const lluvia = crearLluviaMonedas(capas.medio, { n: 6, semilla: 31 });
    const barra = crearBarraFinSemana(capas.heroe);
    const bancoA = crearBancoUSA(capas.heroe, { letrero: 'BANCO A', colorTecho: C.rojo });
    const bancoB = crearBancoUSA(capas.heroe, { letrero: 'BANCO NUEVO', colorTecho: C.verde });
    const escudo = crearEscudoFDIC(capas.heroe, { etiqueta: 'FDIC', monto: '$250,000', color: C.azul });
    const tarjeta = crearTarjetaDato(capas.frente, { titulo: 'TU SALDO', valor: 'INTACTO', color: C.verde, ancho: 244, alto: 126 });
    const anillo = crearAnillo(capas.frente, { color: C.verde, grosor: 8 });
    return { decor, lluvia, barra, bancoA, bancoB, escudo, tarjeta, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    const tViernes = palabra('viernes', 0, 2.86);
    const tCubre = palabra('doscientos', 0, 3.64);
    const tAcceso = palabra('acceso', 0, 6.68);

    o.decor.actualizar(t);
    o.lluvia.actualizar(t, { xMin: 120, xMax: 600, yMin: 370, alto: 380, vel: 110, op: 0.65 });

    const qEnt = tramo(t, 0.0, 0.42, ease.out);
    const qVie = tramo(t, tViernes - 0.12, tViernes + 0.34, ease.out);
    const qEsc = tramo(t, tCubre - 0.12, tCubre + 0.36, ease.back);
    const qLun = tramo(t, tBomba - 0.12, tBomba + 0.40, ease.inOut);
    const qAcc = tramo(t, tAcceso - 0.16, tAcceso + 0.30, ease.back);

    o.barra.iluminarLunes(qLun);
    o.barra.poner({
      x: 360,
      y: 404 + Math.sin(t * 2.0) * 3,
      s: 0.72 + 0.24 * qEnt,
      op: lim(qEnt * 1.3),
    });

    // Banco A quiebra el viernes y pasa a la izquierda
    o.bancoA.ponerGrieta(qVie);
    o.bancoA.ponerCartel('CERRADO', C.rojo, qVie);
    o.bancoA.poner({
      x: mezcla(360, 186, qLun),
      y: 590 + Math.sin(t * 2.1) * 4,
      s: mezcla(0.95, 0.72, qLun) * qEnt,
      r: mezcla(0, -4, qLun),
      op: 1,
    });

    // Escudo FDIC $250,000 cruza protegiendo hacia el Banco Nuevo
    o.escudo.poner({
      x: mezcla(360, 360, qLun),
      y: mezcla(586, 560, qLun) + Math.cos(t * 2.5) * 5,
      s: 0.40 + 0.38 * lim(qEsc) - 0.12 * qLun,
      r: Math.sin(t * 2.0) * 2.2,
      op: lim(qEsc * 1.4),
    });

    // Banco Nuevo aparece a la derecha el lunes
    o.bancoB.ponerCartel('ABIERTO', C.verde, qLun);
    o.bancoB.poner({
      x: mezcla(630, 534, qLun),
      y: 590 + Math.sin(t * 2.2 + 1) * 4,
      s: 0.50 + 0.34 * qLun,
      r: 2 * (1 - qLun),
      op: lim(qLun * 1.4),
    });

    o.tarjeta.poner({
      x: 520,
      y: 726 + Math.sin(t * 3.0) * 3,
      s: 0.45 + 0.45 * lim(qAcc),
      r: -2.5,
      op: lim(qAcc * 1.5),
    });

    o.anillo.poner(t, tBomba, { x: 534, y: 590, r0: 36, r1: 210, dur: 0.45 });
  },
});
