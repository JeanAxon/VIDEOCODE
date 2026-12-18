// Beat 09 — Dirección escénica en 4 fases (Trampa 3: Retenciones):
// 1) 0.0–1.9s: Ticket TRAMPA #3 + Tarjeta Débito con saldo $1.000 arriba
// 2) 1.9–5.2s: Caen en secuencia HOTEL ($300), AUTO ($500), GASOLINA ($150) — cada uno resta al saldo real en vivo ($1000 -> $700 -> $200 -> $50)
// 3) 5.2–7.0s: Calendario "7 DÍAS" entra mientras cae el Candado gigante sobre el saldo
// 4) 7.0–9.4s: Golpe CONGELADO + titular escarcha T8 + lluvia de cristales + TU SALDO REAL BLOQUEADO
import {
  C, ease, tramo, mezcla, obtenerPapel, sfxEn, tiempoPalabra,
  crearTitular, crearBomba, crearSubtitulos, camaraCapas, transicionBeat,
  crearCandado, crearParticulas, crearTicket, crearPegatina,
} from '@libreria/papel2d/index.js';
import { crearStickerRetencion, crearTarjetaDebito } from '../utileria/componentesDebito.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const A = ANCLAS.beat_09;
const SFX = sfxEn(ANCLAS, 9);

function construir(esc) {
  const { medio, heroe, frente } = esc.capas;
  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular,
    palabraAcento: 'RETENCIONES',
    colorAcento: C.violeta,
    efecto: 'T8',
  });
  const bomba = crearBomba(esc.ui.bomba, {
    texto: 'CONGELADO',
    fondo: C.violeta,
    color: '#FFFFFF',
    y: 288,
    rotFinal: -3,
  });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, A, { colorBomba: { bg: C.violeta, fg: '#FFFFFF' } });

  const ticket = crearTicket(medio, { num: '3', label: 'RETENCIONES', color: C.violeta, texto: '#FFFFFF', sub: 'TRAMPA' });
  const tarjeta = crearTarjetaDebito(medio, { etiqueta: 'TU SALDO', saldo: '$1.000', color: C.naranja });
  const stHotel = crearStickerRetencion(heroe, { tipo: 'hotel', monto: '$300' });
  const stAuto = crearStickerRetencion(heroe, { tipo: 'auto', monto: '$500' });
  const stGas = crearStickerRetencion(heroe, { tipo: 'gasolina', monto: '$150' });
  const candado = crearCandado(frente, { color: C.rojo });
  const pill = crearPegatina(frente, { fs: 28, relleno: '8px 20px', radio: 14 });
  const chispas = crearParticulas(frente, 14, 'triangulo', { colores: ['#9ED8FF', '#FFFFFF', C.violeta] });

  return { titular, bomba, subtitulos, ticket, tarjeta, stHotel, stAuto, stGas, candado, pill, chispas };
}

export const beat09 = {
  id: 'beat_09',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(9, C.lila, construir, progreso);
    const api = esc.api;

    const tHot = tiempoPalabra(ANCLAS, 9, 'hoteles').t0;
    const tAut = tiempoPalabra(ANCLAS, 9, 'autos').t0;
    const tGas = tiempoPalabra(ANCLAS, 9, 'gasolineras').t0;
    const tCong = tiempoPalabra(ANCLAS, 9, 'congelan').t0;
    const tBomba = (SFX.bomba_riser_hit && SFX.bomba_riser_hit[0]) ?? tCong;

    api.titular.poner(tLocal, { tCongelar: tBomba });
    api.bomba.poner(tLocal, tBomba, { durBeat: A.duracion });
    api.subtitulos.poner(tLocal);

    const qEnt = tramo(tLocal, 0.05, 0.4, ease.back);
    const qTickOut = tramo(tLocal, Math.max(1.4, tHot - 0.3), Math.max(1.8, tHot + 0.1), ease.in);

    const q1 = tramo(tLocal, Math.max(1.5, tHot - 0.1), Math.max(1.9, tHot + 0.25), ease.back);
    const q2 = tramo(tLocal, Math.max(2.3, tAut - 0.1), Math.max(2.7, tAut + 0.25), ease.back);
    const q3 = tramo(tLocal, Math.max(3.1, tGas - 0.1), Math.max(3.5, tGas + 0.25), ease.back);
    const qCand = tramo(tLocal, tBomba - 0.15, tBomba + 0.25, ease.back);

    // Fase 1: Ticket TRAMPA #3 entra y sale
    api.ticket.poner({ x: mezcla(-320, 360, qEnt) + qTickOut * 780, y: 405, s: 0.72, r: -2, op: qEnt * (1 - qTickOut) });

    // Saldo real baja en vivo con cada retención!
    const saldo = Math.round(1000 - 300 * q1 - 500 * q2 - 150 * q3);
    api.tarjeta.ponerSaldo(`$${saldo}`, saldo <= 200 ? C.rojo : C.tinta);
    api.tarjeta.poner({
      x: 360,
      y: mezcla(600, 710, q1),
      s: mezcla(0.88, 0.78, q1) * qEnt,
      r: -2,
      op: qEnt,
    });

    // Fase 2: 3 Stickers caen desde arriba con golpe en secuencia
    api.stHotel.poner({ x: 155, y: mezcla(200, 480, q1), s: 0.88 * q1, r: -7, op: q1 });
    api.stAuto.poner({ x: 360, y: mezcla(200, 465, q2), s: 0.92 * q2, r: 2, op: q2 });
    api.stGas.poner({ x: 565, y: mezcla(200, 480, q3), s: 0.88 * q3, r: 7, op: q3 });

    // Fase 3 & 4: Candado gigante cae directamente sobre la tarjeta congelando el saldo
    api.candado.poner({
      x: 360,
      y: mezcla(460, 695, qCand),
      s: mezcla(1.6, 0.84, qCand),
      r: -4,
      op: qCand,
    });

    api.pill.poner({
      texto: 'BLOQUEADO POR DÍAS',
      fondo: C.tinta,
      color: '#9ED8FF',
      x: 360,
      y: 820,
      s: mezcla(0.5, 0.94, qCand),
      r: 1.5,
      op: qCand,
    });

    api.chispas.poner(tLocal, tBomba, { origen: { x: 360, y: 690 }, vel: [220, 440], vida: 0.48, semilla: 99 });

    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.07],
      punch: [{ t: tHot, amp: 0.04 }, { t: tAut, amp: 0.04 }, { t: tGas, amp: 0.04 }, { t: tBomba, amp: 0.08 }],
      sacudidas: [[tBomba, 0.26, 11]],
    });
    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X1', color: C.naranja, dir: 'arriba' },
      sale: { tipo: 'X5' },
    });
  },
};
