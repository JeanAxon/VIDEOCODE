// Beat 01 — Dirección escénica en 4 actos internos:
// 1) 0.0–2.1s: Pagas TODO (Café, Súper, Online aparecen en fila y la tarjeta se desliza pagando cada uno)
// 2) 2.1–3.7s: "por miedo a endeudarte" -> entra cadena/sello DEUDA en rojo y la tarjeta retrocede
// 3) 3.7–5.1s: "podrías estar cometiendo" -> el saldo empieza a drenarse y billetes salen disparados
// 4) 5.1–6.9s: "el error más caro" -> grieta + $0.00 + sello ERROR + SIN PROTECCIÓN
import {
  C, ease, tramo, mezcla, obtenerPapel, sfxEn, tiempoPalabra,
  crearTitular, crearBomba, crearSubtitulos, camaraCapas, transicionBeat,
  crearParticulas, crearAnillo, crearPegatina, crearBillete, crearCandado, volarEnArco,
} from '@libreria/papel2d/index.js';
import { crearTarjetaDebito, crearChipGasto } from '../utileria/componentesDebito.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const A = ANCLAS.beat_01;
const SFX = sfxEn(ANCLAS, 1);

function construir(esc) {
  const { fondo, medio, heroe, frente } = esc.capas;
  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular,
    palabraAcento: 'ERROR',
    colorAcento: C.rojo,
  });
  const bomba = crearBomba(esc.ui.bomba, {
    texto: 'ERROR',
    fondo: C.rojo,
    color: '#FFFFFF',
    y: 288,
    rotFinal: -4,
    extrusion: true,
  });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, A, { colorBomba: { bg: C.rojo, fg: '#FFFFFF' } });

  const anilloFondo = crearAnillo(fondo, { color: C.rojo, grosor: 8 });
  const cCafe = crearChipGasto(medio, { icono: '☕', texto: 'CAFÉ', color: '#FFFFFF' });
  const cSuper = crearChipGasto(medio, { icono: '🛒', texto: 'SÚPER', color: C.amarillo });
  const cOnline = crearChipGasto(medio, { icono: '📦', texto: 'ONLINE', color: C.cielo });
  const deudaBox = crearCandado(medio, { color: C.rojo });
  const deudaTag = crearPegatina(medio, { fs: 30, relleno: '6px 18px', radio: 14 });
  const billetes = Array.from({ length: 6 }, (_, i) =>
    crearBillete(medio, { color: i % 2 ? C.verde : C.amarillo })
  );
  const tarjeta = crearTarjetaDebito(heroe, { etiqueta: 'DÉBITO', saldo: '$1.850', color: C.naranja });
  const alerta = crearPegatina(frente, { fs: 34, relleno: '8px 22px', radio: 16 });
  const chispas = crearParticulas(frente, 14, 'chispa', { colores: [C.rojo, C.amarillo, C.tinta] });

  return { titular, bomba, subtitulos, anilloFondo, cCafe, cSuper, cOnline, deudaBox, deudaTag, billetes, tarjeta, alerta, chispas };
}

export const beat01 = {
  id: 'beat_01',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(1, C.durazno, construir, progreso);
    const api = esc.api;

    const tMiedo = tiempoPalabra(ANCLAS, 1, 'miedo').t0;
    const tError = tiempoPalabra(ANCLAS, 1, 'error').t0;
    const tBomba = (SFX.bomba_riser_hit && SFX.bomba_riser_hit[0]) ?? tError;

    api.titular.poner(tLocal);
    api.bomba.poner(tLocal, tBomba, { durBeat: A.duracion });
    api.subtitulos.poner(tLocal);

    // Fase 1 (0..tMiedo): 3 chips de compras aparecen en cascada y luego salen barridos al llegar "miedo"
    const qSalFase1 = tramo(tLocal, tMiedo - 0.1, tMiedo + 0.3, ease.in);
    const qC1 = tramo(tLocal, 0.0, 0.3, ease.back);
    const qC2 = tramo(tLocal, 0.45, 0.78, ease.back);
    const qC3 = tramo(tLocal, 0.9, 1.25, ease.back);

    api.cCafe.poner({ x: mezcla(155, -180, qSalFase1), y: 425, s: 0.85 * qC1, r: -6, op: qC1 * (1 - qSalFase1) });
    api.cSuper.poner({ x: 360, y: mezcla(415, 220, qSalFase1), s: 0.88 * qC2, r: 2, op: qC2 * (1 - qSalFase1) });
    api.cOnline.poner({ x: mezcla(565, 900, qSalFase1), y: 425, s: 0.85 * qC3, r: 6, op: qC3 * (1 - qSalFase1) });

    // Fase 2 (tMiedo..tBomba): Candado gigante de DEUDA aparece a la derecha y empuja a la tarjeta
    const qDeudaIn = tramo(tLocal, tMiedo - 0.05, tMiedo + 0.35, ease.back);
    const qDeudaOut = tramo(tLocal, tBomba - 0.2, tBomba + 0.15, ease.in);
    const opDeuda = qDeudaIn * (1 - qDeudaOut);
    api.deudaBox.poner({ x: mezcla(840, 535, qDeudaIn) + qDeudaOut * 260, y: 575, s: 0.92, r: 8, op: opDeuda });
    api.deudaTag.poner({ texto: 'MIEDO A DEUDA', fondo: C.tinta, color: C.rojo, x: 525 + qDeudaOut * 260, y: 735, s: 0.85 * qDeudaIn, r: 4, op: opDeuda });

    // Tarjeta de débito: viaja de izq→der pagando chips, retrocede ante DEUDA, y luego se centra para el impacto ERROR
    const qBarrido = tramo(tLocal, 0.15, 1.55, ease.inOut);
    const qRetr = tramo(tLocal, tMiedo, tMiedo + 0.38, ease.out);
    const qCent = tramo(tLocal, tBomba - 0.25, tBomba + 0.12, ease.back);
    let tx = mezcla(235, 435, qBarrido);
    tx = mezcla(tx, 250, qRetr);
    tx = mezcla(tx, 360, qCent);
    let ty = mezcla(645, 625, qBarrido);
    ty = mezcla(ty, 585, qRetr);
    ty = mezcla(ty, 555, qCent);
    const rotCard = mezcla(-5, 4, qBarrido) * (1 - qRetr) + (-9 * qRetr * (1 - qCent)) + (-2.5 * qCent);

    const qGrieta = tramo(tLocal, tBomba, tBomba + 0.32, ease.out);
    const saldoVal = Math.round(mezcla(1850, 0, tramo(tLocal, tBomba - 0.35, tBomba + 0.22, ease.in)));
    api.tarjeta.ponerGrieta(qGrieta);
    api.tarjeta.ponerSaldo(`$${saldoVal}`, saldoVal < 300 ? C.rojo : C.tinta);
    api.tarjeta.poner({
      x: tx,
      y: ty,
      s: mezcla(0.86, 1.04, qCent),
      r: rotCard,
      op: 1,
    });

    // Fase 3 & 4: Billetes salen volando en arco desde la tarjeta al drenarse el saldo
    api.billetes.forEach((b, i) => {
      const qV = tramo(tLocal, tBomba - 0.3 + i * 0.16, tBomba + 0.65 + i * 0.16, ease.lineal);
      const destX = i % 2 === 0 ? -90 : 810;
      const destY = 380 + (i % 3) * 120;
      volarEnArco(b, qV, { x: 360, y: 550 }, { x: destX, y: destY }, { arco: 110, giro: 240 * (i % 2 ? 1 : -1), s0: 0.55, s1: 0.38, fase: i * 25 });
    });

    const qAlerta = tramo(tLocal, tBomba + 0.18, tBomba + 0.45, ease.back);
    api.alerta.poner({
      texto: 'SIN PROTECCIÓN',
      fondo: C.amarillo,
      color: C.tinta,
      x: 360,
      y: 748,
      s: mezcla(0.3, 1.0, qAlerta),
      r: 2.5,
      op: qAlerta,
    });

    api.anilloFondo.poner(tLocal, tBomba, { x: 360, y: 555, r0: 60, r1: 310, dur: 0.45 });
    api.chispas.poner(tLocal, tBomba, { origen: { x: 360, y: 555 }, vel: [220, 480], vida: 0.48, semilla: 11 });

    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.07],
      pullBack: true,
      punch: [{ t: tMiedo, amp: 0.05 }, { t: tBomba, amp: 0.09 }],
      sacudidas: [[tBomba, 0.25, 11]],
    });
    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X6_INICIAL', foco: [360, 560] },
      sale: { tipo: 'X1', color: C.rojo, dir: 'der' },
    });
  },
};
