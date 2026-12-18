// Beat 11 — Dirección escénica en 4 fases (Eres invisible):
// 1) 0.0–2.2s: Silueta sólida con tarjeta de débito frente a la Bóveda/Banco
// 2) 2.2–4.4s: Silueta se desvanece a fantasma translúcido + sello NO ENCONTRADO ("eres invisible")
// 3) 4.4–6.5s: Entra Medidor de Score grande; aguja sube un poco y cae muerta a 0 SCORE
// 4) 6.5–8.5s: Chips de CASA y AUTO aparecen cerrados con candado rojo ("sin historial crediticio")
import {
  C, ease, tramo, mezcla, obtenerPapel, sfxEn, tiempoPalabra,
  crearTitular, crearBomba, crearSubtitulos, camaraCapas, transicionBeat,
  crearSilueta, crearPegatina, crearSelloCircular, crearCandado,
} from '@libreria/papel2d/index.js';
import { crearMedidorScore, crearBovedaBanco, crearChipGasto } from '../utileria/componentesDebito.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const A = ANCLAS.beat_11;
const SFX = sfxEn(ANCLAS, 11);

function construir(esc) {
  const { medio, heroe, frente } = esc.capas;
  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular,
    palabraAcento: 'INVISIBLE',
    colorAcento: C.violeta,
  });
  const bomba = crearBomba(esc.ui.bomba, {
    texto: 'INVISIBLE',
    fondo: C.violeta,
    color: '#FFFFFF',
    y: 288,
    rotFinal: -3,
  });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, A, { colorBomba: { bg: C.violeta, fg: '#FFFFFF' } });

  const silueta = crearSilueta(medio, { color: C.naranja });
  const boveda = crearBovedaBanco(medio, { etiqueta: 'SISTEMA', color: C.azulMarca });
  const sello = crearSelloCircular(frente, { texto: 'NO EXISTE', color: C.rojo, ancho: 300 });
  const medidor = crearMedidorScore(heroe);
  const cCasa = crearChipGasto(heroe, { icono: '🏠', texto: 'HIPOTECA', color: '#FFFFFF' });
  const cAuto = crearChipGasto(heroe, { icono: '🚗', texto: 'PRÉSTAMO', color: C.amarillo });
  const candado = crearCandado(frente, { color: C.rojo });
  const badge = crearPegatina(frente, { fs: 28, relleno: '8px 20px', radio: 14 });

  return { titular, bomba, subtitulos, silueta, boveda, sello, medidor, cCasa, cAuto, candado, badge };
}

export const beat11 = {
  id: 'beat_11',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(11, C.menta, construir, progreso);
    const api = esc.api;

    const tInv = tiempoPalabra(ANCLAS, 11, 'invisible').t0;
    const tHist = tiempoPalabra(ANCLAS, 11, 'historial').t0;
    const tBomba = (SFX.bomba_riser_hit && SFX.bomba_riser_hit[0]) ?? tInv;

    api.titular.poner(tLocal);
    api.bomba.poner(tLocal, tBomba, { durBeat: A.duracion });
    api.subtitulos.poner(tLocal);

    const qEnt = tramo(tLocal, 0.05, 0.42, ease.back);
    const qFade = tramo(tLocal, Math.max(2.2, tInv - 0.3), Math.max(2.8, tInv + 0.3), ease.out);
    const qCambio = tramo(tLocal, Math.max(4.1, tInv + 1.0), Math.max(4.6, tInv + 1.5), ease.inOut);
    const qHist = tramo(tLocal, Math.max(5.5, tHist - 0.35), Math.max(6.0, tHist + 0.15), ease.back);

    // Fase 1 & 2: Silueta frente a Bóveda -> se desvanece a fantasma y sale al cambiar al Score
    api.silueta.poner({
      x: mezcla(210, 145, qCambio),
      y: 575,
      s: 1.05 * qEnt,
      r: -4,
      op: mezcla(1, 0.24, qFade) * qEnt * (1 - qCambio * 0.35),
    });

    api.boveda.girarRueda(tLocal * 30);
    api.boveda.poner({
      x: 500 + qCambio * 380,
      y: 575,
      s: 0.9 * qEnt,
      r: 3,
      op: qEnt * (1 - qCambio),
    });

    api.sello.poner({
      x: 360 + qCambio * 420,
      y: 560,
      s: mezcla(1.8, 0.92, qFade),
      r: -9,
      op: qFade * (1 - qCambio),
    });

    // Fase 3: Medidor de Score entra grande desde la derecha y la aguja cae a 0
    const qAguja = tramo(tLocal, Math.max(4.5, tInv + 1.4), Math.max(5.5, tHist), ease.in);
    api.medidor.ponerAguja(mezcla(0.45, 0.02, qAguja), qAguja > 0.4 ? '0 SCORE' : 'SIN DATOS');
    api.medidor.poner({
      x: mezcla(920, 420, qCambio),
      y: mezcla(545, 495, qHist),
      s: mezcla(0.95, 0.82, qHist),
      r: 2,
      op: qCambio,
    });

    // Fase 4: Hipoteca / Préstamo bloqueados abajo
    api.cCasa.poner({ x: 225, y: mezcla(920, 725, qHist), s: 0.86, r: -5, op: qHist });
    api.cAuto.poner({ x: 495, y: mezcla(920, 725, qHist), s: 0.86, r: 5, op: qHist });
    api.candado.poner({ x: 360, y: 725, s: 0.56 * qHist, r: 0, op: qHist });

    api.badge.poner({
      texto: 'SIN HISTORIAL CREDITICIO',
      fondo: C.tinta,
      color: C.amarillo,
      x: 360,
      y: 815,
      s: mezcla(0.5, 0.94, qHist),
      r: -1.5,
      op: qHist,
    });

    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.07],
      rot: [0.5, -0.7],
      punch: [{ t: tBomba, amp: 0.07 }, { t: tHist, amp: 0.06 }],
    });
    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X4', color: C.menta },
      sale: { tipo: 'X2', color: C.violeta },
    });
  },
};
