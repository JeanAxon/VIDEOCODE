// Beat 06 — «LOS PRIMEROS AÑOS» · Acto 2 Costos Ocultos (azul-verde v4).
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim,
} from '../utileria/casa.js';
import {
  crearCalendarioAnios, crearBarraApilada, crearSello, crearGlobo, crearLluviaMonedas,
} from '../utileria/componentesCasa.js';

export const beat06 = armarBeat(6, {
  fxImpacto: true,
  camara(t, { palabra, tBomba, duracion }) {
    const tPrimeros = palabra('early', 0, 0.75);
    const tCuota = palabra('payment', 0, 2.20);
    const tDeuda = palabra('balance', 0, 4.35);
    const tBaja = palabra('moves', 0, 5.10);
    const closeup = t < tDeuda - 0.14
      ? { tIni: tCuota - 0.14, tFin: tDeuda - 0.16, orig: [360, 635], zoom: 1.14, vuelta: true }
      : { tIni: tDeuda, tFin: duracion - 0.30, orig: [465, 645], zoom: 1.16, vuelta: true };
    return {
      closeup,
      punch: [
        { t: tPrimeros, amp: 0.04 },
        { t: tBomba, amp: 0.075 },
        { t: tBaja, amp: 0.05 },
      ],
    };
  },
  construir(esc) {
    const { capas } = esc;
    const decor = poblarFondoPapel(capas, { semilla: 66, acento: C.rojo });
    const calendario = crearCalendarioAnios(capas.medio, {
      numero: '1-10',
      unidad: 'YEARS',
      color: C.azul,
    });
    const barra = crearBarraApilada(capas.heroe, {
      titulo: 'MONTHLY PAYMENT',
      izqLabel: 'INTEREST 82%',
      derLabel: 'DEBT 18%',
      colorIzq: C.rojo,
      colorDer: C.verde,
    });
    const sello = crearSello(capas.heroe, {
      texto: 'BARELY MOVES',
      color: C.ambar,
      colorTexto: C.tinta,
    });
    const globo = crearGlobo(capas.frente, {
      texto: '82% INTEREST',
      fondo: C.rojo,
      color: C.blanco,
      ancho: 225,
    });
    const lluvia = crearLluviaMonedas(capas.frente, { n: 6, semilla: 606 });
    const anillo = crearAnillo(capas.frente, { color: C.rojo, grosor: 8 });
    return { decor, calendario, barra, sello, globo, lluvia, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    const tCuota = palabra('payment', 0, 2.20);
    const tDeuda = palabra('balance', 0, 4.35);
    const tBaja = palabra('moves', 0, 5.10);

    o.decor.actualizar(t);
    o.lluvia.actualizar(t, { xMin: 100, xMax: 620, yMin: 385, alto: 400, vel: 120, op: 0.72 });

    const qEnt = tramo(t, 0.0, 0.42, ease.back);
    const qBarra = tramo(t, tCuota - 0.16, tCuota + 0.34, ease.inOut);
    const qInteres = tramo(t, tBomba - 0.06, tBomba + 0.42, ease.back);
    const qDeuda = tramo(t, tDeuda - 0.10, tBaja + 0.25, ease.back);

    const dtB = Math.max(0, t - tBomba);
    const golpeB = t >= tBomba ? 1 + 0.06 * Math.sin(dtB * 14) * Math.exp(-dtB * 3.0) : 1;

    // 1) Calendario 1-10 AÑOS: entra heroico al centro y se repliega arriba-izq al entrar la barra
    const calX = mezcla(360, 208, qBarra);
    const calY = mezcla(555, 466, qBarra) + Math.sin(t * 2.2) * 4;
    const calS = mezcla(mezcla(0.60, 0.94, qEnt), 0.62, qBarra);
    o.calendario.poner({
      x: calX,
      y: calY,
      s: calS,
      r: mezcla(0, -4, qBarra) + Math.sin(t * 1.9) * 1.8,
      op: lim(qEnt * 1.4),
    });

    // 2) Barra apilada TU CUOTA MENSUAL: arranca 50/50 y en tBomba salta dramáticamente a 82% rojo / 18% verde
    const barY = mezcla(750, 646, qBarra) + Math.sin(t * 2.4) * 3.5;
    o.barra.poner({
      x: 360,
      y: barY,
      s: 0.96 * qBarra * golpeB,
      r: Math.sin(t * 1.7) * 1.0,
      op: qBarra,
    });
    const oscDeuda = qDeuda * (0.018 * Math.sin(t * 5.2));
    const fracInteres = mezcla(0.48, 0.82, lim(qInteres, 0, 1.08)) - oscDeuda;
    o.barra.proporcion(fracInteres);

    // 3) Globo "82% INTERÉS" arriba-derecha al dispararse la proporción en tBomba
    o.globo.poner({
      x: 492,
      y: mezcla(515, 468, qInteres) + Math.sin(t * 3.5) * 4.5,
      s: 0.90 * lim(qInteres) * (1 + 0.04 * Math.sin(t * 5.0)),
      r: 3 + Math.sin(t * 2.5) * 2.0,
      op: lim(qInteres),
    });

    // 4) Sello "APENAS BAJA" entra en "deuda"/"baja" abajo-derecha (dentro de y <= 795)
    o.sello.poner({
      x: 478,
      y: mezcla(792, 756, qDeuda) + Math.sin(t * 3.1) * 2.5,
      s: 0.86 * qDeuda,
      r: -4 + Math.sin(t * 2.6) * 1.4,
      op: qDeuda,
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 646, r0: 65, r1: 255, dur: 0.36, col: C.rojo });
  },
});
