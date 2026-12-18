// Beat 02 — «EL SELLO EN TU APP» · Acto 1 (Sello FDIC brillante → cuenta congelada y botón bloqueado).
import {
  armarBeat, C, objeto, FUENTE, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim,
} from '../utileria/quiebraV2.js';
import {
  crearTelefonoApp, crearEscudoFDIC, crearCristalesHielo, crearInsigniaUSA,
} from '../utileria/componentesUsa.js';

/** Globo de alerta de notificación móvil (240×82). */
function crearNotifAlerta(padre) {
  const html = `<svg width="248" height="82" viewBox="0 0 248 82" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="6" y="6" width="236" height="70" rx="18" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="5.5"/>
    <circle cx="42" cy="41" r="18" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="4"/>
    <text x="42" y="49" text-anchor="middle" font-weight="900" font-size="26" fill="${C.rojo}">!</text>
    <text x="148" y="37" text-anchor="middle" font-weight="900" font-size="21" fill="${C.blanco}">RETIRO</text>
    <text x="148" y="62" text-anchor="middle" font-weight="900" font-size="21" fill="${C.oroRealce}">BLOQUEADO</text>
  </svg>`;
  return objeto(padre, html, 248, 82, { sombra: 8 });
}

export const beat02 = armarBeat(2, {
  fxImpacto: true,
  sacudidaFuerte: true,
  camara(t, { palabra, tBomba, duracion }) {
    const tSello = palabra('fdic', 0, 2.16);
    const tBloq = palabra('bloqueado', 0, 7.28);
    const closeup = t < tBomba - 0.15
      ? { tIni: tSello, tFin: tBomba - 0.18, orig: [360, 480], zoom: 1.14, vuelta: true }
      : { tIni: tBomba, tFin: duracion - 0.30, orig: [360, 610], zoom: 1.17, vuelta: true };
    return {
      closeup,
      punch: [
        { t: tSello, amp: 0.055 },
        { t: tBomba, amp: 0.085 },
        { t: tBloq, amp: 0.065 },
      ],
    };
  },
  construir(esc) {
    const { capas } = esc;
    const decor = poblarFondoPapel(capas, { semilla: 102, acento: C.hieloOsc });
    const hielo = crearCristalesHielo(capas.medio, { n: 8, semilla: 22 });
    const usa = crearInsigniaUSA(capas.medio, { etiqueta: 'EE. UU.' });
    const tel = crearTelefonoApp(capas.heroe, { titulo: 'APP FINTECH', saldo: '$18,500', badge: 'FDIC INSURED' });
    const escudo = crearEscudoFDIC(capas.heroe, { etiqueta: 'FDIC', monto: 'SELLO', color: C.azul });
    const notif = crearNotifAlerta(capas.frente);
    const anillo = crearAnillo(capas.frente, { color: C.hieloOsc, grosor: 8 });
    return { decor, hielo, usa, tel, escudo, notif, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    const tSello = palabra('sello', 0, 1.84);
    const tGigante = palabra('gigante', 0, 2.82);
    const tPero = palabra('pero', 0, 4.56);
    const tBoton = palabra('boton', 0, 6.54);

    o.decor.actualizar(t);

    const qEnt = tramo(t, 0.0, 0.45, ease.out);
    const qSello = tramo(t, tSello - 0.1, tSello + 0.35, ease.back);
    const qGig = tramo(t, tGigante - 0.1, tGigante + 0.35, ease.back);
    const qCong = tramo(t, tBomba - 0.12, tBomba + 0.38, ease.out);
    const qBloq = tramo(t, tBoton - 0.10, tBoton + 0.34, ease.back);

    // Cristales caen en cuanto llega "pero / congelada"
    o.hielo.actualizar(t, { op: lim(tramo(t, tPero, tPero + 0.5, ease.out) * 0.9) });

    o.usa.poner({
      x: 162,
      y: 416 + Math.sin(t * 2.1) * 4,
      s: 0.88 * qEnt,
      r: -4 + Math.sin(t * 1.6) * 1.4,
      op: qEnt,
    });

    // Teléfono protagonista en el centro
    const sacTel = t >= tBomba && t < tBomba + 0.45 ? Math.sin((t - tBomba) * 44) * Math.exp(-(t - tBomba) * 5) * 9 : 0;
    o.tel.ponerCongelado(qCong);
    o.tel.ponerBloqueo(qBloq);
    o.tel.ponerSaldo(qCong > 0.45 ? '$0 DISP.' : '$18,500');
    o.tel.poner({
      x: 360 + sacTel,
      y: 572 + Math.sin(t * 2.0) * 4,
      s: 0.86 + 0.12 * qEnt,
      r: Math.sin(t * 1.7) * 1.3,
      op: 1,
    });

    // Escudo FDIC brilla gigante a la derecha y se agrieta/aparta cuando congela
    o.escudo.ponerGrieta(qCong);
    o.escudo.poner({
      x: mezcla(556, 566, qCong),
      y: mezcla(522, 466, qCong) + Math.cos(t * 2.3) * 5,
      s: mezcla(0.55 + 0.24 * lim(qGig), 0.56, qCong),
      r: mezcla(5, 14, qCong) + Math.sin(t * 2.5) * 2,
      op: lim(qSello * (1 - qBloq * 0.2)),
    });

    // Notificación roja "RETIRO BLOQUEADO" irrumpe en el botón
    o.notif.poner({
      x: 522,
      y: 690 + Math.sin(t * 4.2) * 3,
      s: 0.35 + 0.58 * lim(qBloq),
      r: -4 + Math.sin(t * 3.1) * 1.5,
      op: lim(qBloq * 1.4),
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 570, r0: 36, r1: 220, dur: 0.45 });
  },
});
