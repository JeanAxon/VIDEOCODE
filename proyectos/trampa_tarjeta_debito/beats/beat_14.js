// Beat 14 — Dirección escénica en 4 fases (3 reglas para blindarte):
// 1) 0.0–2.0s: Tarjeta de Crédito se desliza fuera de cuadro ("si no tienes o prefieres no usarla")
// 2) 2.0–3.8s: Queda la Tarjeta de Débito al centro y caen 3 escudos/bloques numerados (1, 2, 3) alrededor
// 3) 3.8–5.2s: Golpe 3 REGLAS + flip 0/3 + Escudo dorado gigante protege la tarjeta
// 4) 5.2–6.6s: Banner APLÍCALAS DESDE HOY + ráfaga de chispas
import {
  C, ease, tramo, mezcla, obtenerPapel, sfxEn, tiempoPalabra,
  crearTitular, crearBomba, crearSubtitulos, camaraCapas, transicionBeat,
  crearFlipSolari, crearPegatina, crearParticulas,
} from '@libreria/papel2d/index.js';
import { crearTarjetaDebito, crearTarjetaCredito, crearEscudo, crearChipGasto } from '../utileria/componentesDebito.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const A = ANCLAS.beat_14;
const SFX = sfxEn(ANCLAS, 14);

function construir(esc) {
  const { medio, heroe, frente } = esc.capas;
  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular,
    palabraAcento: 'BLINDARTE',
    colorAcento: C.violeta,
  });
  const bomba = crearBomba(esc.ui.bomba, {
    texto: '3 REGLAS',
    fondo: C.violeta,
    color: '#FFFFFF',
    y: 288,
    rotFinal: -3,
  });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, A, { colorBomba: { bg: C.violeta, fg: '#FFFFFF' } });

  const credito = crearTarjetaCredito(medio, { etiqueta: 'CRÉDITO', estado: 'SIN USAR', color: C.violeta });
  const tarjeta = crearTarjetaDebito(medio, { etiqueta: 'DÉBITO', saldo: 'BLINDADA', color: C.naranja });
  const r1 = crearChipGasto(heroe, { icono: '1️⃣', texto: 'SEPARA', color: '#FFFFFF' });
  const r2 = crearChipGasto(heroe, { icono: '2️⃣', texto: 'VIRTUAL', color: C.amarillo });
  const r3 = crearChipGasto(heroe, { icono: '3️⃣', texto: 'ALERTAS', color: C.verde });
  const escudo = crearEscudo(heroe, { texto: '3 PASOS', color: C.amarillo });
  const flip = crearFlipSolari(frente, { texto: '0/3', fs: 46, fondo: C.tinta, color: C.amarillo });
  const pill = crearPegatina(frente, { fs: 28, relleno: '8px 20px', radio: 14 });
  const chispas = crearParticulas(frente, 12, 'chispa', { colores: [C.violeta, C.amarillo, C.verde] });

  return { titular, bomba, subtitulos, credito, tarjeta, r1, r2, r3, escudo, flip, pill, chispas };
}

export const beat14 = {
  id: 'beat_14',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(14, C.cielo, construir, progreso);
    const api = esc.api;

    const tReglas = tiempoPalabra(ANCLAS, 14, 'reglas').t0;
    const tBomba = (SFX.bomba_riser_hit && SFX.bomba_riser_hit[0]) ?? tReglas;

    api.titular.poner(tLocal);
    api.bomba.poner(tLocal, tBomba, { durBeat: A.duracion });
    api.subtitulos.poner(tLocal);

    const qEnt = tramo(tLocal, 0.05, 0.4, ease.back);
    const qCredOut = tramo(tLocal, 1.35, 1.9, ease.in);
    const qDebIn = tramo(tLocal, 1.6, 2.15, ease.back);
    const qEsc = tramo(tLocal, tBomba - 0.1, tBomba + 0.28, ease.back);

    // Fase 1: Tarjeta de crédito entra y sale barrida ("no tienes o prefieres no usarla")
    api.credito.poner({
      x: 360 - qCredOut * 820,
      y: 555,
      s: 0.92 * qEnt,
      r: -3 - qCredOut * 14,
      op: qEnt * (1 - qCredOut),
    });

    // Fase 2: Tarjeta de débito entra al centro-arriba + 3 chips caen en cascada abajo
    api.tarjeta.poner({
      x: mezcla(860, 295, qDebIn),
      y: 495,
      s: 0.84,
      r: -4,
      op: qDebIn,
    });

    const q1 = tramo(tLocal, 2.2, 2.55, ease.back);
    const q2 = tramo(tLocal, 2.55, 2.9, ease.back);
    const q3 = tramo(tLocal, 2.9, 3.25, ease.back);
    api.r1.poner({ x: 155, y: 715, s: 0.84 * q1, r: -4, op: q1 * (1 - qEsc * 0.8) });
    api.r2.poner({ x: 360, y: 715, s: 0.84 * q2, r: 2, op: q2 * (1 - qEsc * 0.8) });
    api.r3.poner({ x: 565, y: 715, s: 0.84 * q3, r: 4, op: q3 * (1 - qEsc * 0.8) });

    // Fase 3 & 4: Escudo + Flip 0/3 + banner
    api.escudo.ponerCheck(tramo(tLocal, tBomba, tBomba + 0.35, ease.out));
    api.escudo.poner({ x: 505, y: 580, s: 0.92 * qEsc, r: 6, op: qEsc });
    api.flip.poner(tLocal, { t0: tBomba, x: 205, y: 735, s: 0.92, op: qEsc });
    api.pill.poner({
      texto: 'APLÍCALAS DESDE HOY',
      fondo: C.verde,
      color: C.tinta,
      x: 465,
      y: 765,
      s: mezcla(0.5, 0.92, qEsc),
      r: -2,
      op: qEsc,
    });

    api.chispas.poner(tLocal, tBomba, { origen: { x: 505, y: 570 }, vel: [180, 380], vida: 0.45, semilla: 140 });

    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.07],
      punch: [{ t: 1.85, amp: 0.05 }, { t: tBomba, amp: 0.07 }],
    });
    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X6', foco: [360, 560] },
      sale: { tipo: 'X1', color: C.violeta, dir: 'der' },
    });
  },
};
