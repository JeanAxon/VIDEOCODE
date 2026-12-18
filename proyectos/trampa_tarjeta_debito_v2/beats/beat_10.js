// Beat 10 — Regla 3: apaga pagos web/extranjero y activa alertas en tiempo real.
import {
  C, ease, tramo, mezcla, obtenerPapel, sfxEn, tiempoPalabra,
  crearTitular, crearSubtitulos, camaraCapas, transicionBeat,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { PALETA_V2, crearAppSeguridadV2 } from '../utileria/componentesV2.js';

const A = ANCLAS.beat_10;
const SFX = sfxEn(ANCLAS, 10);
const T_WEB = tiempoPalabra(ANCLAS, 10, 'web').t0;
const T_EXT = tiempoPalabra(ANCLAS, 10, 'internacionales').t0;
const T_ALERTA = (SFX.alerta_ping && SFX.alerta_ping[0]) || tiempoPalabra(ANCLAS, 10, 'notificaciones').t0;

function construir(esc) {
  const { heroe } = esc.capas;
  const app = crearAppSeguridadV2(heroe);
  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular || '3. APAGA + ALERTA',
    palabraAcento: 'APAGA',
    colorAcento: PALETA_V2.rojoAlerta,
    relleno: C.tinta,
    trazoColor: C.blanco,
    t0: 0.04,
    y: 126,
  });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, A);
  return { app, titular, subtitulos };
}

export const beat10 = {
  id: 'beat_10',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(10, PALETA_V2.acto3[2], construir, progreso);
    const { app, titular, subtitulos } = esc.api;

    const qEnt = tramo(tLocal, 0.0, 0.35, ease.out);
    const off1 = tLocal >= Math.max(0.5, T_WEB - 0.05);
    const off2 = tLocal >= Math.max(1.0, T_EXT - 0.05);
    const on3 = tLocal >= Math.max(1.8, T_ALERTA - 0.25);
    const qNotif = tramo(tLocal, Math.max(1.9, T_ALERTA - 0.05), Math.max(2.2, T_ALERTA + 0.22), ease.back);

    app.actualizar({
      off1,
      off2,
      on3,
      qNotif,
      x: 360,
      y: 565,
      s: mezcla(0.88, 1.0, qEnt),
      r: mezcla(1.2, -0.8, progreso),
      op: 1,
    });

    titular.poner(tLocal);
    subtitulos.poner(tLocal);

    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.06],
      roll: { tIni: 0.3, tFin: A.duracion, deg: 1.4, panY: -6 },
      punch: [{ t: Math.max(1.9, T_ALERTA - 0.03), amp: 0.06 }],
    });

    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X3', color: PALETA_V2.acto3[2] },
      sale: { tipo: 'X6', color: PALETA_V2.cierre, foco: [360, 560] },
    });
  },
};
