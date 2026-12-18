// Beat 12 — Dirección escénica en 4 fases (Escudo, no dinero extra):
// 1) 0.0–1.9s: Tarjeta de crédito rodeada de chips de compras impulsivas y signo "¿MIEDO?"
// 2) 1.9–4.0s: Entra etiqueta roja DINERO EXTRA + cae sello gigante NO EXTRA que aplasta y barre los gastos impulsivos
// 3) 4.0–5.6s: Tarjeta de crédito gira al centro y se fusiona con el Escudo Verde Gigante
// 4) 5.6–7.0s: 3 flechas rojas (FRAUDE / x2 / HOLD) rebotan contra el escudo + golpe ESCUDO
import {
  C, ease, tramo, mezcla, obtenerPapel, sfxEn, tiempoPalabra,
  crearTitular, crearBomba, crearSubtitulos, camaraCapas, transicionBeat,
  crearSelloCircular, crearParticulas, crearPegatina,
} from '@libreria/papel2d/index.js';
import { crearTarjetaCredito, crearEscudo, crearChipGasto, crearFlechaFlujo } from '../utileria/componentesDebito.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const A = ANCLAS.beat_12;
const SFX = sfxEn(ANCLAS, 12);

function construir(esc) {
  const { medio, heroe, frente } = esc.capas;
  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular,
    palabraAcento: 'ESCUDO',
    colorAcento: C.verde,
  });
  const bomba = crearBomba(esc.ui.bomba, {
    texto: 'ESCUDO',
    fondo: C.verde,
    color: C.tinta,
    y: 288,
    rotFinal: 2.5,
    extrusion: true,
  });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, A, { colorBomba: { bg: C.verde, fg: C.tinta } });

  const c1 = crearChipGasto(medio, { icono: '🛍️', texto: 'LUJOS', color: C.amarillo });
  const c2 = crearChipGasto(medio, { icono: '💸', texto: 'DEUDA', color: C.rojo, colorTexto: '#FFFFFF' });
  const pillMal = crearPegatina(medio, { fs: 34, relleno: '10px 24px', radio: 16 });
  const selloNo = crearSelloCircular(frente, { texto: 'NO EXTRA', color: C.rojo, ancho: 310 });
  const credito = crearTarjetaCredito(medio, { etiqueta: 'CRÉDITO', estado: 'MODO ESCUDO', color: C.violeta });
  const escudo = crearEscudo(heroe, { texto: 'TU ESCUDO', color: C.verde });
  const flechaMal = crearFlechaFlujo(frente, { color: C.rojo, texto: 'FRAUDE', ancho: 210 });
  const chispas = crearParticulas(frente, 14, 'chispa', { colores: [C.verde, C.amarillo, '#FFFFFF'] });

  return { titular, bomba, subtitulos, c1, c2, pillMal, selloNo, credito, escudo, flechaMal, chispas };
}

export const beat12 = {
  id: 'beat_12',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(12, C.menta, construir, progreso);
    const api = esc.api;

    const tExtra = tiempoPalabra(ANCLAS, 12, 'extra').t0;
    const tEscudo = tiempoPalabra(ANCLAS, 12, 'escudo').t0;
    const tBomba = (SFX.bomba_riser_hit && SFX.bomba_riser_hit[0]) ?? tEscudo;

    api.titular.poner(tLocal);
    api.bomba.poner(tLocal, tBomba, { durBeat: A.duracion });
    api.subtitulos.poner(tLocal);

    const qEnt = tramo(tLocal, 0.05, 0.42, ease.back);
    const qNo = tramo(tLocal, Math.max(2.2, tExtra - 0.1), Math.max(2.55, tExtra + 0.25), ease.back);
    const qBarr = tramo(tLocal, Math.max(3.6, tBomba - 0.65), Math.max(4.05, tBomba - 0.2), ease.in);
    const qEsc = tramo(tLocal, tBomba - 0.15, tBomba + 0.25, ease.back);
    const qReb = tramo(tLocal, tBomba + 0.15, tBomba + 0.85, ease.out);

    // Fase 1 & 2: Chips de deuda/lujos + DINERO EXTRA -> tachados con NO EXTRA -> barridos
    api.c1.poner({ x: 185 - qBarr * 420, y: 465, s: 0.86 * qEnt, r: -8, op: qEnt * (1 - qBarr) });
    api.c2.poner({ x: 535 + qBarr * 420, y: 465, s: 0.86 * qEnt, r: 8, op: qEnt * (1 - qBarr) });
    api.pillMal.poner({
      texto: '💸 DINERO EXTRA',
      fondo: C.rojo,
      color: '#FFFFFF',
      x: 360,
      y: 465 - qBarr * 260,
      s: mezcla(0.5, 0.96, qEnt),
      r: -3,
      op: qEnt * (1 - qBarr),
    });
    api.selloNo.poner({
      x: 360,
      y: 465 - qBarr * 260,
      s: mezcla(1.8, 0.9, qNo),
      r: 8,
      op: qNo * (1 - qBarr),
    });

    // Fase 3: Tarjeta de crédito sube al centro-izquierda y aparece el Escudo Verde Gigante
    api.credito.poner({
      x: mezcla(360, 270, qEsc),
      y: mezcla(665, 595, qEsc),
      s: mezcla(0.88, 0.84, qEsc) * qEnt,
      r: -4,
      op: qEnt,
    });

    api.escudo.ponerCheck(tramo(tLocal, tBomba, tBomba + 0.35, ease.out));
    api.escudo.poner({
      x: mezcla(860, 495, qEsc),
      y: 605,
      s: 1.02 * qEsc,
      r: 4,
      op: qEsc,
    });

    // Fase 4: Flecha roja FRAUDE impacta el escudo y rebota hacia la derecha!
    const xFlecha = qReb < 0.45 ? mezcla(820, 585, qReb / 0.45) : mezcla(585, 840, (qReb - 0.45) / 0.55);
    api.flechaMal.poner({
      x: xFlecha,
      y: 590 + (qReb > 0.45 ? (qReb - 0.45) * 140 : 0),
      s: 0.82,
      r: 180 + (qReb > 0.45 ? (qReb - 0.45) * 65 : 0),
      op: qReb > 0.02 && qReb < 0.98 ? 1 : 0,
    });

    api.chispas.poner(tLocal, tBomba, { origen: { x: 495, y: 595 }, vel: [220, 440], vida: 0.48, semilla: 120 });

    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.07],
      punch: [{ t: Math.max(2.2, tExtra - 0.1), amp: 0.06 }, { t: tBomba, amp: 0.08 }],
      sacudidas: [[tBomba, 0.22, 10]],
    });
    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X2', color: C.violeta },
      sale: { tipo: 'X3', color: C.verde },
    });
  },
};
