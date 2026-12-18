// Beat 15 — Dirección escénica en 4 fases (Regla 1: Separa cuentas):
// 1) 0.0–2.2s: Flip 1/3 + Bóveda AHORROS conectada por CABLE ROJO PELIGROSO a la Tarjeta diaria (alerta)
// 2) 2.2–4.2s: ¡CORTE! El cable rojo se parte en dos con chispas -> Bóveda y Tarjeta se separan a extremos opuestos
// 3) 4.2–6.0s: Candado verde sella la Bóveda de AHORROS a la izquierda; a la derecha aparece mini-billetera GASTOS $100
// 4) 6.0–7.8s: Golpe SEPARADAS + SOLO LO DEL DÍA EN LA TARJETA
import {
  C, ease, tramo, mezcla, obtenerPapel, sfxEn, tiempoPalabra,
  crearTitular, crearBomba, crearSubtitulos, camaraCapas, transicionBeat,
  crearFlipSolari, crearCandado, crearPegatina, crearParticulas,
} from '@libreria/papel2d/index.js';
import { crearBovedaBanco, crearTarjetaDebito, crearCableCortado, crearBilletera } from '../utileria/componentesDebito.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const A = ANCLAS.beat_15;
const SFX = sfxEn(ANCLAS, 15);

function construir(esc) {
  const { medio, heroe, frente } = esc.capas;
  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular,
    palabraAcento: 'SEPARA',
    colorAcento: C.naranja,
  });
  const bomba = crearBomba(esc.ui.bomba, {
    texto: 'SEPARADAS',
    fondo: C.naranja,
    color: C.tinta,
    y: 288,
    rotFinal: 2.5,
  });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, A, { colorBomba: { bg: C.naranja, fg: C.tinta } });

  const flip = crearFlipSolari(frente, { texto: '1/3', fs: 42, fondo: C.tinta, color: C.amarillo });
  const cable = crearCableCortado(medio);
  const boveda = crearBovedaBanco(medio, { etiqueta: 'AHORROS', color: C.azulMarca });
  const candado = crearCandado(heroe, { color: C.verde });
  const tarjeta = crearTarjetaDebito(heroe, { etiqueta: 'GASTOS', saldo: '$100', color: C.naranja });
  const billetera = crearBilletera(medio, { etiqueta: 'CUENTA DÍA' });
  const pill = crearPegatina(frente, { fs: 28, relleno: '8px 20px', radio: 14 });
  const chispas = crearParticulas(frente, 12, 'chispa', { colores: [C.amarillo, C.rojo, C.verde] });

  return { titular, bomba, subtitulos, flip, cable, boveda, candado, tarjeta, billetera, pill, chispas };
}

export const beat15 = {
  id: 'beat_15',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(15, C.cielo, construir, progreso);
    const api = esc.api;

    const tCon = tiempoPalabra(ANCLAS, 15, 'conectes').t0;
    const tSep = tiempoPalabra(ANCLAS, 15, 'separa').t0;
    const tBomba = (SFX.bomba_riser_hit && SFX.bomba_riser_hit[0]) ?? tSep;

    api.titular.poner(tLocal);
    api.bomba.poner(tLocal, tBomba, { durBeat: A.duracion });
    api.subtitulos.poner(tLocal);

    const qEnt = tramo(tLocal, 0.05, 0.42, ease.back);
    const qCorte = tramo(tLocal, Math.max(2.6, tSep - 1.0), Math.max(3.1, tSep - 0.5), ease.out);
    const qSep = tramo(tLocal, Math.max(3.5, tSep - 0.15), Math.max(4.1, tSep + 0.45), ease.back);

    api.flip.poner(tLocal, { t0: 0.14, x: 118, y: 405, s: 0.84, op: qEnt });

    // Cable rojo une ambas cuentas y se CORTA en dos
    api.cable.ponerCorte(qCorte);
    api.cable.poner({ x: 355, y: 585, s: 1.05, r: 0, op: qEnt * (1 - qSep * 0.75) });

    // Bóveda AHORROS se aleja a la izquierda y se sella con candado verde
    api.boveda.girarRueda(tLocal * 35);
    api.boveda.poner({
      x: mezcla(225, 175, qSep),
      y: 575,
      s: 0.8 * qEnt,
      r: -4,
      op: qEnt,
    });
    api.candado.poner({
      x: 175,
      y: 715,
      s: 0.52 * qSep,
      r: 0,
      op: qSep,
    });

    // Tarjeta de gastos se separa a la derecha + mini billetera abajo
    api.tarjeta.poner({
      x: mezcla(495, 515, qSep),
      y: mezcla(580, 540, qSep),
      s: 0.68 * qEnt,
      r: 4,
      op: qEnt,
    });
    api.billetera.poner({
      x: 515,
      y: mezcla(860, 710, qSep),
      s: 0.62,
      r: 4,
      op: qSep,
    });

    api.pill.poner({
      texto: 'SOLO LO DEL DÍA EN LA TARJETA',
      fondo: C.tinta,
      color: '#FFFFFF',
      x: 360,
      y: 808,
      s: mezcla(0.5, 0.94, qSep),
      r: -1,
      op: qSep,
    });

    api.chispas.poner(tLocal, Math.max(2.6, tSep - 1.0), { origen: { x: 355, y: 585 }, vel: [200, 420], vida: 0.45, semilla: 155 });

    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.06],
      pan: [[-8, 0], [10, 0]],
      punch: [{ t: Math.max(2.6, tSep - 1.0), amp: 0.06 }, { t: tBomba, amp: 0.06 }],
      sacudidas: [[Math.max(2.6, tSep - 1.0), 0.18, 8]],
    });
    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X1', color: C.violeta, dir: 'der' },
      sale: { tipo: 'X4', color: C.cielo },
    });
  },
};
