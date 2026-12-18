// Beat 10 — Dirección escénica en 4 fases (Protección oculta):
// 1) 0.0–2.4s: Duelo cara a cara Débito (izq, con sello SIN SEGURO) vs Crédito (der, brillando)
// 2) 2.4–4.2s: Débito sale barrida hacia la izquierda; Crédito sube al centro desplegando beneficios
// 3) 4.2–7.0s: 3 Tickets de protección entran alternando izq/der sincronizados con "seguros", "garantías", "respaldo"
// 4) 7.0–9.0s: Golpe RESPALDO + lluvia de chispas
import {
  C, ease, tramo, mezcla, obtenerPapel, sfxEn, tiempoPalabra,
  crearTitular, crearBomba, crearSubtitulos, camaraCapas, transicionBeat,
  crearTicket, crearSelloCircular, crearParticulas,
} from '@libreria/papel2d/index.js';
import { crearTarjetaCredito, crearTarjetaDebito } from '../utileria/componentesDebito.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const A = ANCLAS.beat_10;
const SFX = sfxEn(ANCLAS, 10);

function construir(esc) {
  const { medio, heroe, frente } = esc.capas;
  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular,
    palabraAcento: 'PROTECCIÓN',
    colorAcento: C.verde,
  });
  const bomba = crearBomba(esc.ui.bomba, {
    texto: 'RESPALDO',
    fondo: C.verde,
    color: C.tinta,
    y: 288,
    rotFinal: 2.5,
  });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, A, { colorBomba: { bg: C.verde, fg: C.tinta } });

  const debito = crearTarjetaDebito(medio, { etiqueta: 'DÉBITO', saldo: 'SIN SEGURO', color: C.naranja });
  const selloNo = crearSelloCircular(medio, { texto: 'NO TIENE', color: C.rojo, ancho: 280 });
  const credito = crearTarjetaCredito(heroe, { etiqueta: 'CRÉDITO', estado: '3 BENEFICIOS', color: C.violeta });
  const tk1 = crearTicket(heroe, { num: '✓', label: 'SEGURO', color: '#FFFFFF', texto: C.tinta, sub: 'COMPRA' });
  const tk2 = crearTicket(heroe, { num: '✓', label: 'GARANTÍA', color: C.amarillo, texto: C.tinta, sub: '+1 AÑO' });
  const tk3 = crearTicket(heroe, { num: '✓', label: 'DISPUTAS', color: C.verde, texto: C.tinta, sub: 'EXTRA' });
  const chispas = crearParticulas(frente, 12, 'chispa', { colores: [C.verde, C.amarillo, C.violeta] });

  return { titular, bomba, subtitulos, debito, selloNo, credito, tk1, tk2, tk3, chispas };
}

export const beat10 = {
  id: 'beat_10',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(10, C.menta, construir, progreso);
    const api = esc.api;

    const tDeb = tiempoPalabra(ANCLAS, 10, 'debito').t0;
    const tSeg = tiempoPalabra(ANCLAS, 10, 'seguros').t0;
    const tGar = tiempoPalabra(ANCLAS, 10, 'garantias').t0;
    const tRes = tiempoPalabra(ANCLAS, 10, 'respaldo').t0;
    const tBomba = (SFX.bomba_riser_hit && SFX.bomba_riser_hit[0]) ?? tRes;

    api.titular.poner(tLocal);
    api.bomba.poner(tLocal, tBomba, { durBeat: A.duracion });
    api.subtitulos.poner(tLocal);

    const qEnt = tramo(tLocal, 0.05, 0.42, ease.back);
    const qSello = tramo(tLocal, Math.max(1.8, tDeb), Math.max(2.15, tDeb + 0.35), ease.back);
    const qBarr = tramo(tLocal, Math.max(3.2, tSeg - 0.55), Math.max(3.65, tSeg - 0.1), ease.inOut);

    // Fase 1: Duelo Débito (abajo) vs Crédito (arriba) -> Débito recibe NO TIENE y sale barrida
    api.debito.poner({ x: 360 - qBarr * 840, y: 695, s: 0.78 * qEnt, r: -4, op: qEnt * (1 - qBarr) });
    api.selloNo.poner({ x: 360 - qBarr * 840, y: 695, s: mezcla(1.7, 0.85, qSello), r: 10, op: qSello * (1 - qBarr) });

    // Fase 2: Crédito se acomoda arriba para desplegar los 3 tickets
    api.credito.poner({
      x: 360,
      y: mezcla(465, 445, qBarr),
      s: mezcla(0.84, 0.78, qBarr) * qEnt,
      r: -2,
      op: qEnt,
    });

    // Fase 3: 3 Tickets entrando alternados en sincronía con la voz
    const q1 = tramo(tLocal, tSeg - 0.08, tSeg + 0.24, ease.back);
    const q2 = tramo(tLocal, tGar - 0.08, tGar + 0.24, ease.back);
    const q3 = tramo(tLocal, tRes - 0.08, tRes + 0.24, ease.back);

    api.tk1.poner({ x: mezcla(-320, 355, q1), y: 600, s: 0.68, r: -1.6, op: q1 > 0.01 ? 1 : 0 });
    api.tk2.poner({ x: mezcla(1040, 365, q2), y: 700, s: 0.68, r: 1.4, op: q2 > 0.01 ? 1 : 0 });
    api.tk3.poner({ x: mezcla(-320, 358, q3), y: 800, s: 0.68, r: -1.2, op: q3 > 0.01 ? 1 : 0 });

    api.chispas.poner(tLocal, tBomba, { origen: { x: 360, y: 785 }, vel: [200, 420], vida: 0.45, semilla: 101 });

    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.07],
      pan: [[0, 6], [0, -8]],
      punch: [{ t: tSeg, amp: 0.04 }, { t: tGar, amp: 0.04 }, { t: tBomba, amp: 0.07 }],
    });
    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X5' },
      sale: { tipo: 'X4', color: C.menta },
    });
  },
};
