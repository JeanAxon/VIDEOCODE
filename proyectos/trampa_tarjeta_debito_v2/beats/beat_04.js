// Beat 04 — Retenciones (hotel, auto, gasolinera) y saldo congelado, sin titular.
import {
  C, ease, tramo, mezcla, obtenerPapel, sfxEn, tiempoPalabra,
  crearBomba, crearSubtitulos, camaraCapas, transicionBeat,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { PALETA_V2, crearBarraSaldoBloqueado, crearStickerComercio } from '../utileria/componentesV2.js';

const A = ANCLAS.beat_04;
const SFX = sfxEn(ANCLAS, 4);
const T_HOTEL = tiempoPalabra(ANCLAS, 4, 'hotel').t0;
const T_AUTO = tiempoPalabra(ANCLAS, 4, 'auto').t0;
const T_GAS = tiempoPalabra(ANCLAS, 4, 'combustible').t0;
const T_HIELO = (SFX.hielo_crujir && SFX.hielo_crujir[0]) || tiempoPalabra(ANCLAS, 4, 'congelan').t0;

function construir(esc) {
  const { heroe, frente } = esc.capas;
  const barra = crearBarraSaldoBloqueado(heroe);
  const stHotel = crearStickerComercio(frente, { icono: '🏨', titulo: 'HOTEL', subtitulo: 'DEPÓSITO', fondo: '#FFDD00' });
  const stAuto = crearStickerComercio(frente, { icono: '🚗', titulo: 'AUTO', subtitulo: 'GARANTÍA', fondo: '#FF9F1C' });
  const stGas = crearStickerComercio(frente, { icono: '⛽', titulo: 'GASOLINA', subtitulo: 'BLOQUEO', fondo: '#38BDF8' });
  const bomba = crearBomba(esc.ui.bomba, {
    texto: '❄ SALDO CONGELADO',
    fondo: PALETA_V2.hielo,
    color: C.tinta,
    fs: 48,
    y: 196,
    rotFinal: -2,
  });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, A);
  return { barra, stHotel, stAuto, stGas, bomba, subtitulos };
}

export const beat04 = {
  id: 'beat_04',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(4, PALETA_V2.acto1[3], construir, progreso);
    const { barra, stHotel, stAuto, stGas, bomba, subtitulos } = esc.api;

    const q1 = tramo(tLocal, Math.max(0.3, T_HOTEL - 0.1), Math.max(0.6, T_HOTEL + 0.2), ease.back);
    const q2 = tramo(tLocal, Math.max(0.8, T_AUTO - 0.1), Math.max(1.1, T_AUTO + 0.2), ease.back);
    const q3 = tramo(tLocal, Math.max(1.3, T_GAS - 0.1), Math.max(1.6, T_GAS + 0.2), ease.back);
    const qHielo = tramo(tLocal, Math.max(2.0, T_HIELO - 0.08), Math.max(2.3, T_HIELO + 0.28), ease.out);

    const bloqueados = (q1 > 0.35 ? 1 : 0) + (q2 > 0.35 ? 1 : 0) + (q3 > 0.35 ? 1 : 0);

    stHotel.poner({ x: 148, y: mezcla(260, 415, q1), s: mezcla(0.5, 0.98, q1), r: -4, op: q1 });
    stAuto.poner({ x: 360, y: mezcla(260, 405, q2), s: mezcla(0.5, 0.98, q2), r: 2, op: q2 });
    stGas.poner({ x: 572, y: mezcla(260, 415, q3), s: mezcla(0.5, 0.98, q3), r: 4, op: q3 });

    barra.actualizar({
      bloqueados,
      congelado: qHielo,
      x: 360,
      y: 660,
      s: 1.0,
      r: 0,
      op: 1,
    });

    bomba.poner(tLocal, Math.max(2.0, T_HIELO - 0.05), { durBeat: A.duracion });
    subtitulos.poner(tLocal);

    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.05],
      roll: { tIni: 0.4, tFin: A.duracion, deg: -1.5, panY: -8 },
      sacudidas: [[Math.max(2.0, T_HIELO - 0.03), 0.25, 9]],
    });

    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X2', color: '#0F172A' },
      sale: { tipo: 'X3', color: '#1E293B' },
    });
  },
};
