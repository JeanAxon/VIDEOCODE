// Beat 05 — Dirección escénica en 4 fases (Trampa 1: Clonación):
// 1) 0.0–1.5s: Ticket TRAMPA #1 + Tarjeta limpia con $1.200
// 2) 1.5–3.4s: Entra Hacker/Skimmer escaneando con láser rojo -> desprende tarjeta CLONADA roja
// 3) 3.4–4.9s: Notificación bancaria 03:14 AM COMPRA APROBADA -$1.200 irrumpe arriba mientras saldo cae a $0
// 4) 4.9–6.9s: Golpe $0.00 + billetes succionados hacia la tarjeta clonada + COBRO NO RECONOCIDO
import {
  C, ease, tramo, mezcla, obtenerPapel, sfxEn, tiempoPalabra,
  crearTitular, crearBomba, crearSubtitulos, camaraCapas, transicionBeat,
  crearParticulas, crearPegatina, crearBillete, crearTicket, volarEnArco,
} from '@libreria/papel2d/index.js';
import { crearTarjetaDebito, crearHackerRadar, crearNotifAlerta } from '../utileria/componentesDebito.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const A = ANCLAS.beat_05;
const SFX = sfxEn(ANCLAS, 5);

function construir(esc) {
  const { medio, heroe, frente } = esc.capas;
  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular,
    palabraAcento: 'CLONACIÓN',
    colorAcento: C.rojo,
  });
  const bomba = crearBomba(esc.ui.bomba, {
    texto: '$0.00',
    fondo: C.rojo,
    color: '#FFFFFF',
    y: 288,
    rotFinal: -4,
    extrusion: true,
  });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, A, { colorBomba: { bg: C.rojo, fg: '#FFFFFF' } });

  const ticket = crearTicket(medio, { num: '1', label: 'CLONACIÓN', color: C.rojo, texto: '#FFFFFF', sub: 'TRAMPA' });
  const hacker = crearHackerRadar(medio, { etiqueta: 'CLONADOR' });
  const clon = crearTarjetaDebito(medio, { etiqueta: 'CLONADA', saldo: '-$1.200', color: C.rojo, numero: '4532 •••• •••• 8910' });
  const tarjeta = crearTarjetaDebito(heroe, { etiqueta: 'DÉBITO', saldo: '$1.200', color: C.naranja });
  const notif = crearNotifAlerta(frente, { hora: '03:14 AM', titulo: 'COMPRA ONLINE', monto: '-$1.200' });
  const billetes = Array.from({ length: 5 }, () => crearBillete(frente, { color: C.verde }));
  const badge = crearPegatina(frente, { fs: 28, relleno: '8px 20px', radio: 14 });
  const chispas = crearParticulas(frente, 12, 'chispa', { colores: [C.rojo, C.tinta, C.amarillo] });

  return { titular, bomba, subtitulos, ticket, hacker, clon, tarjeta, notif, billetes, badge, chispas };
}

export const beat05 = {
  id: 'beat_05',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(5, C.lila, construir, progreso);
    const api = esc.api;

    const tClon = tiempoPalabra(ANCLAS, 5, 'clonacion').t0;
    const tDesp = tiempoPalabra(ANCLAS, 5, 'despiertas').t0;
    const tCero = tiempoPalabra(ANCLAS, 5, 'cero').t0;
    const tBomba = (SFX.bomba_riser_hit && SFX.bomba_riser_hit[0]) ?? tCero;

    api.titular.poner(tLocal);
    api.bomba.poner(tLocal, tBomba, { durBeat: A.duracion });
    api.subtitulos.poner(tLocal);

    const qEnt = tramo(tLocal, 0.05, 0.38, ease.back);
    const qTickOut = tramo(tLocal, Math.max(1.2, tClon + 0.3), Math.max(1.6, tClon + 0.7), ease.in);
    const qHackIn = tramo(tLocal, Math.max(1.1, tClon + 0.1), Math.max(1.55, tClon + 0.55), ease.back);
    const qHackOut = tramo(tLocal, Math.max(3.0, tDesp), Math.max(3.4, tDesp + 0.4), ease.in);
    const qClon = tramo(tLocal, Math.max(1.8, tClon + 0.7), Math.max(2.3, tClon + 1.2), ease.back);
    const qNotif = tramo(tLocal, Math.max(3.1, tDesp + 0.1), Math.max(3.55, tDesp + 0.55), ease.back);
    const qCero = tramo(tLocal, tBomba - 0.15, tBomba + 0.25, ease.out);
    const saldo = Math.round(mezcla(1200, 0, qCero));

    // Fase 1: Ticket TRAMPA #1 entra y sale para dar espacio al clonador
    api.ticket.poner({ x: mezcla(-320, 360, qEnt) + qTickOut * 760, y: 410, s: 0.72, r: -2, op: qEnt * (1 - qTickOut) });

    // Fase 2: Hacker escanea la tarjeta desde la derecha
    api.hacker.ponerEscaneo(tLocal * 3.0);
    api.hacker.poner({ x: mezcla(860, 545, qHackIn) + qHackOut * 300, y: 490, s: 0.88, r: 4, op: qHackIn * (1 - qHackOut) });

    // Tarjeta clonada se desprende hacia abajo-derecha
    api.clon.poner({
      x: mezcla(320, 425, qClon),
      y: mezcla(550, 655, qClon),
      s: 0.82 * qClon,
      r: mezcla(-3, 7, qClon),
      op: qClon,
    });

    // Tarjeta original
    api.tarjeta.ponerSaldo(`$${saldo}`, saldo < 300 ? C.rojo : C.tinta);
    api.tarjeta.ponerGrieta(qCero);
    api.tarjeta.poner({
      x: mezcla(360, 295, qClon),
      y: mezcla(625, 515, qClon),
      s: 0.84 * qEnt,
      r: -5,
      op: qEnt,
    });

    // Fase 3: Notificación bancaria 03:14 AM cae en el centro-inferior
    api.notif.poner({
      x: 360,
      y: mezcla(920, 775, qNotif),
      s: 0.96,
      r: -1.2,
      op: qNotif,
    });

    // Fase 4: Billetes succionados de tu tarjeta a la clonada
    api.billetes.forEach((b, i) => {
      const qV = tramo(tLocal, tBomba - 0.25 + i * 0.2, tBomba + 0.55 + i * 0.2, ease.lineal);
      volarEnArco(b, qV, { x: 270, y: 500 }, { x: 460, y: 650 }, { arco: 80, giro: 210, s0: 0.45, s1: 0.26, fase: i * 35 });
    });

    api.badge.poner({
      texto: 'COBRO NO RECONOCIDO',
      fondo: C.tinta,
      color: C.amarillo,
      x: 360,
      y: 382,
      s: mezcla(0.4, 0.9, tramo(tLocal, tBomba + 0.25, tBomba + 0.55, ease.back)),
      r: 2,
      op: tramo(tLocal, tBomba + 0.25, tBomba + 0.5, ease.out),
    });

    api.chispas.poner(tLocal, tBomba, { origen: { x: 360, y: 550 }, vel: [220, 460], vida: 0.45, semilla: 55 });

    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.07],
      punch: [{ t: Math.max(1.8, tClon + 0.7), amp: 0.05 }, { t: tBomba, amp: 0.08 }],
      sacudidas: [[tBomba, 0.26, 11]],
    });
    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X5' },
      sale: { tipo: 'X1', color: C.rojo, dir: 'izq' },
    });
  },
};
