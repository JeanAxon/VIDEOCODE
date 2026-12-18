// Beat 03 — «EJEMPLO: DON CARLOS» · Acto 1 (durazno · sobrio).
// Idea: retrato enmarcado de Don Carlos con moño negro, tarjeta Pichincha con odómetro T4 ($12.000) y sello EJEMPLO FICTICIO en i5.73.
import { C, obtenerPapel, crearTarjeta, crearPegatina } from '../utileria/papel2d.js';
import { crearRetratoCarlos, crearChipBanco } from '../utileria/papelExtra.js';
import { ease, tramo, mezcla, sfxEn, crearParticulas } from '../utileria/fx2d.js';
import { crearTitular, crearBomba, crearOdometro, crearSubtitulos } from '../utileria/texto2d.js';
import { camaraCapas } from '../utileria/camara2d.js';
import { transicionBeat } from '../utileria/transiciones2d.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const A = ANCLAS.beat_03;
const SFX = sfxEn(3);
const tA = SFX.anillo_tintineo?.[0] ?? 3.01;
const tI = SFX.impacto_suave?.[0] ?? 5.73;

function construir(esc) {
  const { medio, heroe, frente } = esc.capas;
  const retrato = crearRetratoCarlos(medio);
  const chip = crearChipBanco(frente, { banco: 'pichincha', nombre: 'PICHINCHA', ancho: 250 });
  const tarjeta = crearTarjeta(heroe, { saldo: '' }); // el saldo lo dibuja el odómetro T4 encima
  const odometro = crearOdometro(heroe, { valorFinal: 12000, prefijo: '$', fs: 72, color: C.pAzul });
  const monedas = crearParticulas(frente, 6, 'moneda');
  const sello = crearPegatina(frente, { fs: 34, relleno: '8px 24px 10px', radio: 16 });
  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular || 'EJEMPLO: DON CARLOS',
    palabraAcento: 'EJEMPLO',
    colorAcento: C.violeta,
    sobrio: true,
  });
  const bomba = crearBomba(esc.ui.bomba, {
    texto: '$12.000',
    fondo: C.verde,
    color: C.tinta,
    fs: 68,
    x: 360,
    y: 290,
    rotFinal: -2.5,
    sobrio: true,
    extrusion: true,
  });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, 'beat_03', { colorBomba: { bg: C.verde, fg: C.tinta } });
  return { retrato, chip, tarjeta, odometro, monedas, sello, titular, bomba, subtitulos };
}

function render(o, t) {
  const qIn = tramo(t, 0.08, 0.85, ease.out);
  o.retrato.poner({ x: 146, y: mezcla(860, 412, qIn), s: 0.76, r: -4, op: qIn });

  const qChip = tramo(t, 1.35, 1.8, ease.back);
  o.chip.poner({ x: 516, y: 416, s: qChip * 0.88, r: 3, op: qChip });

  // Tarjeta centrada con odómetro T4 aterrizando exactamente en a3.01
  const qTar = tramo(t, 0.15, 0.95, ease.back);
  o.tarjeta.poner({ x: 360, y: mezcla(920, 668, qTar), s: 0.82, r: -1.5, op: qTar });
  o.odometro.poner(t, { tIni: 2.31, tFin: tA, x: 332, y: 712, s: 0.88, r: -1.5, op: qTar });

  // Monedas caen en 3.20
  o.monedas.poner(t, 3.20, { origen: { x: 460, y: 560 }, vel: [120, 260], ang: [-2.4, -0.7], g: 680, vida: 0.85, semilla: 3 });

  // Sello EJEMPLO FICTICIO golpea exactamente en i5.73 (corrige H5)
  const qSel = tramo(t, tI - 0.04, tI + 0.24, ease.back);
  o.sello.poner({
    texto: 'EJEMPLO FICTICIO',
    fondo: C.blanco,
    color: C.tinta,
    x: 360,
    y: 806,
    s: mezcla(1.45, 1, qSel),
    r: -2,
    op: qSel,
  });

  o.titular.poner(t);
  o.bomba.poner(t, tA - 0.04, { durBeat: A.duracion });
  o.subtitulos.poner(t);
}

export const beat03 = {
  id: 'beat_03',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(3, C.durazno, construir, progreso);
    render(esc.api, tLocal);
    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.04],
      rot: [-0.4, 0.4],
      punch: [{ t: tI - 0.04, amp: 0.06 }],
      closeup: { tIni: 6.0, tFin: A.duracion, orig: [360, 790], zoom: 1.24, vuelta: false },
      sacudidas: [[tI - 0.04, 0.12, 8]],
    });
    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X6', foco: [360, 520] },
      sale: { tipo: 'X4', color: C.blanco },
    });
  },
};
