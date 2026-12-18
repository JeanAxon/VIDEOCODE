// Beat 08 — Dirección escénica en 4 fases (Trampa 2: Cobro doble):
// 1) 0.0–1.8s: Ticket TRAMPA #2 + Datáfono POS central con tarjeta de débito acercándose a pagar
// 2) 1.8–4.0s: La tarjeta toca el POS -> pantalla PROCESANDO -> sale 1er recibo -$180
// 3) 4.0–5.8s: ¡FALLA EL SISTEMA! Glitch rojo -> POS se duplica en 2 datáfonos lanzando 2do recibo -$180
// 4) 5.8–8.2s: Golpe COBRO x2 + doble fuga de billetes + badges -$180 / -$180 OTRA VEZ
import {
  C, ease, tramo, mezcla, obtenerPapel, sfxEn, tiempoPalabra,
  crearTitular, crearBomba, crearSubtitulos, camaraCapas, transicionBeat,
  crearParticulas, crearPegatina, crearTicket, crearBillete, volarEnArco,
} from '@libreria/papel2d/index.js';
import { crearDatafonoPOS, crearTarjetaDebito } from '../utileria/componentesDebito.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const A = ANCLAS.beat_08;
const SFX = sfxEn(ANCLAS, 8);

function construir(esc) {
  const { medio, heroe, frente } = esc.capas;
  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular,
    palabraAcento: 'DOBLE',
    colorAcento: C.naranja,
  });
  const bomba = crearBomba(esc.ui.bomba, {
    texto: 'COBRO x2',
    fondo: C.naranja,
    color: C.tinta,
    y: 288,
    rotFinal: 3.5,
  });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, A, { colorBomba: { bg: C.naranja, fg: C.tinta } });

  const ticket = crearTicket(medio, { num: '2', label: 'COBRO DOBLE', color: C.naranja, texto: C.tinta, sub: 'TRAMPA' });
  const tarjeta = crearTarjetaDebito(medio, { etiqueta: 'DÉBITO', saldo: '$900', color: C.naranja });
  const posIzq = crearDatafonoPOS(medio, { pantalla: 'LISTO', colorPantalla: C.verde });
  const posDer = crearDatafonoPOS(heroe, { pantalla: 'ERROR x2', colorPantalla: C.rojo });
  const billetes = Array.from({ length: 6 }, () => crearBillete(frente, { color: C.verde }));
  const badge1 = crearPegatina(frente, { fs: 32, relleno: '8px 18px', radio: 14 });
  const badge2 = crearPegatina(frente, { fs: 32, relleno: '8px 18px', radio: 14 });
  const chispas = crearParticulas(frente, 12, 'chispa', { colores: [C.rojo, C.naranja, C.tinta] });

  return { titular, bomba, subtitulos, ticket, tarjeta, posIzq, posDer, billetes, badge1, badge2, chispas };
}

export const beat08 = {
  id: 'beat_08',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(8, C.lila, construir, progreso);
    const api = esc.api;

    const tPagas = tiempoPalabra(ANCLAS, 8, 'pagas').t0;
    const tFalla = tiempoPalabra(ANCLAS, 8, 'falla').t0;
    const tDos = tiempoPalabra(ANCLAS, 8, 'dos').t0;
    const tBomba = (SFX.bomba_riser_hit && SFX.bomba_riser_hit[0]) ?? tDos;

    api.titular.poner(tLocal);
    api.bomba.poner(tLocal, tBomba, { durBeat: A.duracion });
    api.subtitulos.poner(tLocal);

    const qEnt = tramo(tLocal, 0.05, 0.4, ease.back);
    const qTickOut = tramo(tLocal, Math.max(1.5, tPagas - 0.1), Math.max(1.9, tPagas + 0.3), ease.in);
    const qTap = tramo(tLocal, Math.max(1.6, tPagas), Math.max(2.3, tPagas + 0.7), ease.inOut);
    const qCardOut = tramo(tLocal, Math.max(3.5, tFalla - 0.3), Math.max(3.9, tFalla + 0.1), ease.in);
    const qDup = tramo(tLocal, Math.max(4.0, tFalla), Math.max(4.55, tFalla + 0.55), ease.back);

    // Fase 1: Ticket TRAMPA #2 arriba y sale al pagar
    api.ticket.poner({ x: mezcla(1040, 360, qEnt) - qTickOut * 780, y: 405, s: 0.72, r: 2, op: qEnt * (1 - qTickOut) });

    // Fase 2: Tarjeta se acerca al POS para hacer tap contactless y luego sale
    api.tarjeta.poner({
      x: mezcla(-220, 215, qTap) - qCardOut * 420,
      y: 540,
      s: 0.68,
      r: mezcla(-18, -6, qTap),
      op: qTap * (1 - qCardOut),
    });

    // POS principal: LISTO -> -$180 -> se mueve a izquierda cuando aparece el duplicado
    if (tLocal < Math.max(2.1, tPagas + 0.5)) {
      api.posIzq.ponerPantalla('TAP...', C.verde, C.tinta);
    } else if (tLocal < Math.max(3.9, tFalla)) {
      api.posIzq.ponerPantalla('-$180', C.amarillo, C.tinta);
    } else {
      api.posIzq.ponerPantalla('-$180', C.rojo, '#FFFFFF');
    }
    api.posIzq.sacarTicket(tramo(tLocal, Math.max(2.1, tPagas + 0.4), Math.max(2.9, tPagas + 1.2), ease.out));
    api.posIzq.poner({
      x: mezcla(380, 210, qDup),
      y: mezcla(625, 585, qDup),
      s: 0.9 * qEnt,
      r: mezcla(0, -6, qDup),
      op: qEnt,
    });

    // Fase 3: Segundo POS duplicado sale con glitch
    api.posDer.ponerPantalla('ERROR x2', C.rojo, '#FFFFFF');
    api.posDer.sacarTicket(tramo(tLocal, Math.max(4.3, tFalla + 0.3), Math.max(5.0, tFalla + 1.0), ease.out));
    api.posDer.poner({
      x: mezcla(380, 510, qDup),
      y: 585,
      s: 0.9 * qDup,
      r: 6,
      op: qDup,
    });

    // Fase 4: Billetes salen volando de AMBOS POS
    api.billetes.forEach((b, i) => {
      const qV = tramo(tLocal, Math.max(4.5, tFalla + 0.5) + i * 0.25, Math.max(5.3, tFalla + 1.3) + i * 0.25, ease.lineal);
      const orig = i % 2 === 0 ? { x: 210, y: 520 } : { x: 510, y: 520 };
      const dest = i % 2 === 0 ? { x: -80, y: 400 } : { x: 800, y: 400 };
      volarEnArco(b, qV, orig, dest, { arco: 95, giro: 210 * (i % 2 ? 1 : -1), s0: 0.45, s1: 0.3, fase: i * 30 });
    });

    const qB1 = tramo(tLocal, Math.max(2.3, tPagas + 0.6), Math.max(2.7, tPagas + 1.0), ease.back);
    api.badge1.poner({ texto: '-$180', fondo: C.rojo, color: '#FFFFFF', x: mezcla(380, 210, qDup), y: 785, s: qB1, r: -4, op: qB1 });
    api.badge2.poner({ texto: '-$180 OTRA VEZ', fondo: C.tinta, color: C.amarillo, x: 485, y: 785, s: mezcla(0.4, 0.92, qDup), r: 3, op: qDup });

    api.chispas.poner(tLocal, Math.max(4.0, tFalla), { origen: { x: 505, y: 560 }, vel: [180, 400], vida: 0.45, semilla: 88 });

    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.07],
      punch: [{ t: Math.max(4.0, tFalla), amp: 0.07 }, { t: tBomba, amp: 0.06 }],
      sacudidas: [[Math.max(4.0, tFalla), 0.24, 10]],
    });
    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X3', color: C.verde },
      sale: { tipo: 'X1', color: C.naranja, dir: 'arriba' },
    });
  },
};
