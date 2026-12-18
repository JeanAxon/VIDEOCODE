// Beat 10 — «CADA BANCO, SU LÍMITE» · Acto 2 (lila).
// Idea: pantalla dividida Pichincha ($1.500) vs Guayaquil ($500) con whip-pan K3 en w2.68 y sello POSESIÓN EFECTIVA en a5.35.
import { C, obtenerPapel, crearPegatina } from '../utileria/papel2d.js';
import { crearChipBanco, crearBarraLimite, crearSelloCircular } from '../utileria/papelExtra.js';
import { ease, tramo, mezcla, sfxEn } from '../utileria/fx2d.js';
import { crearTitular, crearBomba, crearSubtitulos } from '../utileria/texto2d.js';
import { camaraCapas } from '../utileria/camara2d.js';
import { transicionBeat } from '../utileria/transiciones2d.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const A = ANCLAS.beat_10;
const SFX = sfxEn(10);
const tC1 = SFX.click_ui?.[0] ?? 1.42;
const tW = SFX.whoosh_entrada?.[0] ?? 2.68;
const tI = SFX.impacto_suave?.[0] ?? 3.93;
const tA = SFX.anillo_tintineo?.[0] ?? 5.35;
const tC2 = SFX.click_ui?.[1] ?? 6.77;
const tBomba = Math.max(2.0, A.tBomba - 0.05);

function construir(esc) {
  const { heroe, frente } = esc.capas;
  const chipP = crearChipBanco(heroe, { banco: 'pichincha', nombre: 'PICHINCHA', ancho: 270 });
  const barP = crearBarraLimite(heroe, { etiqueta: '$1.500', color: C.verde, ancho: 190, alto: 320 });
  const chipG = crearChipBanco(heroe, { banco: 'guayaquil', nombre: 'GUAYAQUIL', ancho: 270 });
  const barG = crearBarraLimite(heroe, { etiqueta: '$500', color: C.rojo, ancho: 190, alto: 320 });
  const sello = crearSelloCircular(frente, { texto: 'POSESIÓN EFECTIVA', color: C.violeta, ancho: 360 });
  const pop500 = crearPegatina(frente, { fs: 40, relleno: '6px 18px 8px', radio: 16 });
  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular || 'CADA BANCO, SU LÍMITE',
    palabraAcento: 'LÍMITE',
    colorAcento: C.rojo,
  });
  const bomba = crearBomba(esc.ui.bomba, {
    texto: 'SU LÍMITE',
    fondo: C.rojo,
    color: C.blanco,
    fs: 66,
    x: 360,
    y: 292,
    rotFinal: -2.5,
  });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, 'beat_10', { colorBomba: { bg: C.rojo, fg: C.blanco } });
  return { chipP, barP, chipG, barG, sello, pop500, titular, bomba, subtitulos };
}

function render(o, t) {
  // Izquierda: Pichincha $1.500 aterriza en c1.42
  const qP = tramo(t, 0.12, tC1, ease.back);
  o.chipP.poner({ x: 186, y: 414, s: 0.94 * qP, r: -2, op: Math.max(0.25, qP) });
  o.barP.nivel(tramo(t, 0.4, tC1 + 0.3, ease.out) * 0.84, C.verde);
  o.barP.poner({ x: 186, y: 636, s: 0.96 * qP, r: -1.5, op: Math.max(0.25, qP) });

  // Derecha: Guayaquil $500 entra tras whip w2.68 y golpea en i3.93
  const qG = tramo(t, tW - 0.04, tW + 0.35, ease.back);
  o.chipG.poner({ x: 534, y: 414, s: 0.94 * qG, r: 2, op: qG });
  o.barG.nivel(tramo(t, tW + 0.2, tI, ease.back) * 0.36, C.rojo);
  o.barG.poner({ x: 534, y: 636, s: 0.96 * qG, r: 1.5, op: qG });

  // Sello POSESIÓN EFECTIVA sobre barra Guayaquil en a5.35
  const qSel = tramo(t, tA - 0.04, tA + 0.22, ease.back);
  o.sello.poner({ x: 500, y: 586, s: mezcla(1.45, 0.86, qSel), r: -6, op: qSel });

  // Pop cifra $500 en c6.77
  const qPop = tramo(t, tC2 - 0.04, tC2 + 0.22, ease.back);
  o.pop500.poner({ texto: 'DESDE $500', fondo: C.rojo, color: C.blanco, x: 486, y: 780, s: mezcla(1.4, 1, qPop), r: 2, op: qPop });

  o.titular.poner(t);
  o.bomba.poner(t, tBomba, { durBeat: A.duracion });
  o.subtitulos.poner(t);
}

export const beat10 = {
  id: 'beat_10',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(10, C.lila, construir, progreso);
    render(esc.api, tLocal);
    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.05],
      rot: [0.5, -0.5],
      whip: { t: tW - 0.04, dir: 1, amp: 220, dur: 0.20 },
      sacudidas: [[tI - 0.04, 0.12, 10]],
    });
    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X1', color: C.verde, dir: 'arriba' },
      sale: { tipo: 'X4', color: C.blanco },
    });
  },
};
