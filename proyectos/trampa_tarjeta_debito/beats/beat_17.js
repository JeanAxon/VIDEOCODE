// Beat 17 — Dirección escénica en 4 fases (Regla 3: Apaga y Alerta):
// 1) 0.0–1.5s: Flip 3/3 + App Móvil entra grande con los 3 switches
// 2) 1.5–3.2s: Switch 1 (COMPRAS ONLINE) se APAGA en rojo + aparece chip candado ONLINE OFF a la izquierda
// 3) 3.2–5.0s: Switch 2 (EXTRANJERO) se APAGA en rojo + aparece chip EXTRANJERO OFF a la derecha
// 4) 5.0–7.8s: Switch 3 (ALERTAS) se ENCIENDE en verde + banner de notificación amarilla + golpe ALERTAS ON
import {
  C, ease, tramo, mezcla, obtenerPapel, sfxEn, tiempoPalabra,
  crearTitular, crearBomba, crearSubtitulos, camaraCapas, transicionBeat,
  crearFlipSolari, crearParticulas,
} from '@libreria/papel2d/index.js';
import { crearAppMovil, crearChipGasto } from '../utileria/componentesDebito.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const A = ANCLAS.beat_17;
const SFX = sfxEn(ANCLAS, 17);

function construir(esc) {
  const { medio, heroe, frente } = esc.capas;
  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular,
    palabraAcento: 'ALERTA',
    colorAcento: C.violeta,
  });
  const bomba = crearBomba(esc.ui.bomba, {
    texto: 'ALERTAS ON',
    fondo: C.violeta,
    color: '#FFFFFF',
    y: 288,
    rotFinal: 2.5,
  });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, A, { colorBomba: { bg: C.violeta, fg: '#FFFFFF' } });

  const flip = crearFlipSolari(frente, { texto: '3/3', fs: 42, fondo: C.tinta, color: C.amarillo });
  const cOff1 = crearChipGasto(medio, { icono: '🔒', texto: 'ONLINE OFF', color: C.rojo, colorTexto: '#FFFFFF' });
  const cOff2 = crearChipGasto(medio, { icono: '✈️', texto: 'VIAJE OFF', color: C.rojo, colorTexto: '#FFFFFF' });
  const cOn3 = crearChipGasto(frente, { icono: '🔔', texto: 'AVISO YA', color: C.verde, colorTexto: C.tinta });
  const app = crearAppMovil(heroe, { titulo: 'CONTROL TARJETA' });
  const chispas = crearParticulas(frente, 12, 'chispa', { colores: [C.amarillo, C.verde, C.violeta] });

  return { titular, bomba, subtitulos, flip, cOff1, cOff2, cOn3, app, chispas };
}

export const beat17 = {
  id: 'beat_17',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(17, C.cielo, construir, progreso);
    const api = esc.api;

    const tOnline = tiempoPalabra(ANCLAS, 17, 'online').t0;
    const tExt = tiempoPalabra(ANCLAS, 17, 'extranjero').t0;
    const tAlerta = tiempoPalabra(ANCLAS, 17, 'alertas').t0;
    const tBomba = (SFX.bomba_riser_hit && SFX.bomba_riser_hit[0]) ?? tAlerta;

    api.titular.poner(tLocal);
    api.bomba.poner(tLocal, tBomba, { durBeat: A.duracion });
    api.subtitulos.poner(tLocal);

    const qEnt = tramo(tLocal, 0.05, 0.42, ease.back);
    const q1 = tramo(tLocal, Math.max(0.9, tOnline - 0.1), Math.max(1.25, tOnline + 0.25), ease.back);
    const q2 = tramo(tLocal, Math.max(2.2, tExt - 0.1), Math.max(2.55, tExt + 0.25), ease.back);
    const q3 = tramo(tLocal, Math.max(4.4, tAlerta - 0.1), Math.max(4.75, tAlerta + 0.25), ease.back);

    api.app.ponerToggle(0, 1 - q1);
    api.app.ponerToggle(1, 1 - q2);
    api.app.ponerToggle(2, q3);
    api.app.ponerNotif(tramo(tLocal, tBomba - 0.05, tBomba + 0.25, ease.back));

    api.app.poner({
      x: 360,
      y: 605,
      s: 0.94 * qEnt,
      r: mezcla(-2, 1.5, q3),
      op: qEnt,
    });

    api.flip.poner(tLocal, { t0: 0.14, x: 118, y: 405, s: 0.84, op: qEnt });

    // Badges laterales reaccionando exactamente con cada interruptor
    api.cOff1.poner({ x: mezcla(-140, 128, q1), y: 555, s: 0.8, r: -8, op: q1 });
    api.cOff2.poner({ x: mezcla(860, 590, q2), y: 575, s: 0.8, r: 8, op: q2 });
    api.cOn3.poner({ x: mezcla(860, 585, q3), y: 745, s: 0.84, r: -6, op: q3 });

    api.chispas.poner(tLocal, tBomba, { origen: { x: 360, y: 735 }, vel: [180, 380], vida: 0.45, semilla: 177 });

    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.07],
      punch: [{ t: tOnline, amp: 0.04 }, { t: tExt, amp: 0.04 }, { t: tBomba, amp: 0.07 }],
    });
    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X1', color: C.verde, dir: 'izq' },
      sale: { tipo: 'X2', color: C.rosa },
    });
  },
};
