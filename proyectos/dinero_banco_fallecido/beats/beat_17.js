// Beat 17 — «PASO 1: PARTIDA DE DEFUNCIÓN» · Acto 4 (cielo).
// Idea: flip Solari 1/5, partida de defunción entra en w1.09, bomba "1" (T14+T15), sello + Registro Civil + ✓.
import { C, obtenerPapel, crearPegatina } from '../utileria/papel2d.js';
import { crearDocumento, crearSelloCircular } from '../utileria/papelExtra.js';
import { ease, tramo, mezcla, sfxEn } from '../utileria/fx2d.js';
import { crearTitular, crearBomba, crearFlipSolari, crearSubtitulos } from '../utileria/texto2d.js';
import { camaraCapas } from '../utileria/camara2d.js';
import { transicionBeat } from '../utileria/transiciones2d.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const A = ANCLAS.beat_17;
const SFX = sfxEn(17);
const tW = SFX.whoosh_entrada?.[0] ?? 1.09;
const tC1 = SFX.click_ui?.[0] ?? 2.32;
const tS = SFX.sello_llenado?.[0] ?? 3.42;
const tI = SFX.impacto_suave?.[0] ?? 4.65;
const tC2 = SFX.click_ui?.[1] ?? 5.88;

function construir(esc) {
  const { heroe, frente } = esc.capas;
  const solari = crearFlipSolari(frente, { texto: '1/5', fs: 42 });
  const doc = crearDocumento(heroe, { titulo: 'PARTIDA', sub: 'DEFUNCIÓN', acento: C.cielo });
  const sello = crearSelloCircular(frente, { texto: 'DEFUNCIÓN', color: C.violeta, ancho: 340 });
  const reg = crearPegatina(frente, { fs: 34, relleno: '8px 24px 10px', radio: 16 });
  const ok = crearPegatina(frente, { fs: 52, relleno: '4px 20px 6px', radio: 22 });
  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular || 'PASO 1: PARTIDA DE DEFUNCIÓN',
    palabraAcento: 'PASO 1:',
    colorAcento: C.verde,
  });
  const bomba = crearBomba(esc.ui.bomba, {
    texto: '1',
    fondo: C.verde,
    color: C.tinta,
    fs: 78,
    x: 150,
    y: 316,
    rotFinal: -4,
    extrusion: true,
    contornoRelleno: true,
  });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, 'beat_17', { colorBomba: { bg: C.verde, fg: C.tinta } });
  return { solari, doc, sello, reg, ok, titular, bomba, subtitulos };
}

function render(o, t) {
  o.solari.poner(t, { t0: 0.14, x: 540, y: 316, s: 0.96, op: 1 });

  const qDoc = tramo(t, tW - 0.06, tW + 0.34, ease.back);
  o.doc.poner({ x: 360, y: mezcla(920, 566, qDoc), s: 1.24, r: -2, op: Math.max(0.25, qDoc) });

  const qSel = tramo(t, tS - 0.04, tS + 0.22, ease.back);
  o.sello.poner({ x: 382, y: 584, s: mezcla(1.6, 0.94, qSel), r: -7, op: qSel });

  const qReg = tramo(t, tI - 0.04, tI + 0.22, ease.back);
  o.reg.poner({ texto: 'REGISTRO CIVIL', fondo: C.tinta, color: C.blanco, x: 320, y: 784, s: mezcla(1.3, 1, qReg), r: -1.5, op: qReg });

  const qOk = tramo(t, tC2 - 0.04, tC2 + 0.2, ease.back);
  o.ok.poner({ texto: '✓', fondo: C.verde, color: C.tinta, x: 556, y: 784, s: mezcla(1.6, 1, qOk), r: 6, op: qOk });

  o.titular.poner(t);
  o.bomba.poner(t, tC1 - 0.04, { durBeat: A.duracion });
  o.subtitulos.poner(t);
}

export const beat17 = {
  id: 'beat_17',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(17, C.cielo, construir, progreso);
    render(esc.api, tLocal);
    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.05],
      rot: [-0.5, 0.5],
      pullBack: true,
      sacudidas: [[tS - 0.04, 0.12, 10], [tI - 0.04, 0.12, 10]],
    });
    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X3', color: C.cielo },
      sale: { tipo: 'X2', color: C.blanco },
    });
  },
};
