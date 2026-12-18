// Beat 07 — Dirección escénica en 4 fases (Cargo en disputa):
// 1) 0.0–1.5s: Cargo fraudulento rojo (-$1.200) vuela hacia la Tarjeta de Crédito
// 2) 1.5–3.2s: Escudo verde irrumpe y BLOQUEA el cargo en seco; cae sello DISPUTA
// 3) 3.2–5.0s: Entra documento/resumen del mes mostrando "$0 PAGADO" con check verde
// 4) 5.0–6.9s: Bóveda del banco investiga a la derecha mientras tu billetera brilla INTACTA
import {
  C, ease, tramo, mezcla, obtenerPapel, sfxEn, tiempoPalabra,
  crearTitular, crearBomba, crearSubtitulos, camaraCapas, transicionBeat,
  crearParticulas, crearSelloCircular, crearPegatina, crearDocumento,
} from '@libreria/papel2d/index.js';
import { crearTarjetaCredito, crearEscudo, crearNotifAlerta, crearBovedaBanco } from '../utileria/componentesDebito.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const A = ANCLAS.beat_07;
const SFX = sfxEn(ANCLAS, 7);

function construir(esc) {
  const { medio, heroe, frente } = esc.capas;
  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular,
    palabraAcento: 'DISPUTA',
    colorAcento: C.verde,
  });
  const bomba = crearBomba(esc.ui.bomba, {
    texto: 'EN DISPUTA',
    fondo: C.verde,
    color: C.tinta,
    y: 288,
    rotFinal: -2.5,
  });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, A, { colorBomba: { bg: C.verde, fg: C.tinta } });

  const credito = crearTarjetaCredito(medio, { etiqueta: 'CRÉDITO', estado: 'CARGO PAUSADO', color: C.violeta });
  const cargoMal = crearNotifAlerta(medio, { hora: 'FRAUDE', titulo: 'COBRO SOSPECHOSO', monto: '-$1.200' });
  const escudo = crearEscudo(heroe, { texto: '$0 PAGADO', color: C.verde });
  const doc = crearDocumento(medio, { titulo: 'RESUMEN', sub: 'A PAGAR: $0', acento: C.verde });
  const boveda = crearBovedaBanco(medio, { etiqueta: 'INVESTIGA', color: C.azulMarca });
  const sello = crearSelloCircular(frente, { texto: 'DISPUTA', color: C.verde, ancho: 310 });
  const pill = crearPegatina(frente, { fs: 28, relleno: '8px 20px', radio: 14 });
  const chispas = crearParticulas(frente, 12, 'chispa', { colores: [C.verde, C.amarillo, '#FFFFFF'] });

  return { titular, bomba, subtitulos, credito, cargoMal, escudo, doc, boveda, sello, pill, chispas };
}

export const beat07 = {
  id: 'beat_07',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(7, C.lila, construir, progreso);
    const api = esc.api;

    const tDisputa = tiempoPalabra(ANCLAS, 7, 'disputa').t0;
    const tCentavo = tiempoPalabra(ANCLAS, 7, 'centavo').t0;
    const tInv = tiempoPalabra(ANCLAS, 7, 'investiga').t0;
    const tBomba = (SFX.bomba_riser_hit && SFX.bomba_riser_hit[0]) ?? tDisputa;

    api.titular.poner(tLocal);
    api.bomba.poner(tLocal, tBomba, { durBeat: A.duracion });
    api.subtitulos.poner(tLocal);

    const qEnt = tramo(tLocal, 0.05, 0.4, ease.back);
    const qCargoIn = tramo(tLocal, 0.35, 0.9, ease.out);
    const qEsc = tramo(tLocal, Math.max(1.4, tDisputa - 0.15), Math.max(1.8, tDisputa + 0.25), ease.back);
    const qDoc = tramo(tLocal, Math.max(3.0, tCentavo - 0.2), Math.max(3.45, tCentavo + 0.25), ease.back);
    const qBov = tramo(tLocal, Math.max(4.5, tInv - 0.5), Math.max(5.0, tInv), ease.back);

    // Fase 1: Tarjeta arriba + cargo rojo entrando hacia ella
    api.credito.poner({
      x: mezcla(360, 290, qDoc),
      y: mezcla(505, 470, qDoc),
      s: mezcla(0.92, 0.8, qDoc) * qEnt,
      r: -3,
      op: qEnt,
    });

    // Cargo rojo frena y rebota hacia arriba-derecha al golpear el escudo
    api.cargoMal.poner({
      x: mezcla(860, 360, qCargoIn) + qEsc * 380,
      y: 670 - qEsc * 80,
      s: 0.88,
      r: mezcla(4, 18, qEsc),
      op: qCargoIn * (1 - qEsc * 0.88),
    });

    // Fase 2: Escudo verde + sello DISPUTA
    api.escudo.ponerCheck(tramo(tLocal, Math.max(1.5, tDisputa), Math.max(2.0, tDisputa + 0.45), ease.out));
    api.escudo.poner({
      x: mezcla(360, 495, qDoc),
      y: mezcla(645, 595, qDoc),
      s: mezcla(1.0, 0.84, qDoc) * qEsc,
      r: 4,
      op: qEsc,
    });

    api.sello.poner({
      x: mezcla(360, 225, qDoc),
      y: mezcla(545, 650, qDoc),
      s: mezcla(1.8, 0.82, qEsc),
      r: -10,
      op: qEsc * (1 - qBov * 0.2),
    });

    // Fase 3: Resumen $0 entra a la izquierda
    api.doc.poner({
      x: mezcla(-200, 170, qDoc),
      y: 660,
      s: 0.72,
      r: -6,
      op: qDoc * (1 - qBov * 0.75),
    });

    // Fase 4: Bóveda del banco investigando
    api.boveda.girarRueda(tLocal * 75);
    api.boveda.poner({
      x: mezcla(-200, 185, qBov),
      y: 660,
      s: 0.76,
      r: -3,
      op: qBov,
    });

    api.pill.poner({
      texto: 'TU SALDO SIGUE INTACTO',
      fondo: C.tinta,
      color: C.verde,
      x: 360,
      y: 805,
      s: mezcla(0.4, 0.96, qDoc),
      r: 1.5,
      op: qDoc,
    });

    api.chispas.poner(tLocal, Math.max(1.4, tDisputa - 0.1), { origen: { x: 360, y: 610 }, vel: [200, 420], vida: 0.48, semilla: 77 });

    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.07],
      pan: [[-8, 4], [10, -4]],
      punch: [{ t: Math.max(1.4, tDisputa - 0.1), amp: 0.07 }, { t: Math.max(3.0, tCentavo - 0.1), amp: 0.05 }],
    });
    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X4', color: C.lila },
      sale: { tipo: 'X3', color: C.verde },
    });
  },
};
