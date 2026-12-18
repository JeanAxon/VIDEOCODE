// Beat 21 — «PASO 5: PACIENCIA» · Acto 4 (cielo).
// Idea: flip 5/5, bomba PACIENCIA con ola lenta T6, reloj de arena (pocos días) vs calendario (meses con papeles faltantes).
import { C, obtenerPapel, crearPegatina } from '../utileria/papel2d.js';
import { crearRelojArena, crearCalendario, crearDocumento } from '../utileria/papelExtra.js';
import { ease, tramo, mezcla, sfxEn } from '../utileria/fx2d.js';
import { crearTitular, crearBomba, crearFlipSolari, crearSubtitulos } from '../utileria/texto2d.js';
import { camaraCapas } from '../utileria/camara2d.js';
import { transicionBeat } from '../utileria/transiciones2d.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const A = ANCLAS.beat_21;
const SFX = sfxEn(21);
const tC1 = SFX.click_ui?.[0] ?? 1.30;
const tW = SFX.whoosh_entrada?.[0] ?? 2.75;
const tR = SFX.rebote_agua?.[0] ?? 4.05;
const tI = SFX.impacto_suave?.[0] ?? 5.51;
const tC2 = SFX.click_ui?.[1] ?? 6.97;

function construir(esc) {
  const { heroe, frente } = esc.capas;
  const solari = crearFlipSolari(frente, { texto: '5/5', fs: 42 });
  const reloj = crearRelojArena(heroe, { etiqueta: 'POCOS DÍAS', colorArena: C.verde });
  const cal = crearCalendario(heroe, { mes: 'MESES', num: '6+', colorCab: C.rojo });
  const docFalta = crearDocumento(frente, { titulo: 'FALTAN', sub: 'PAPELES', acento: C.rojo });
  const vs = crearPegatina(frente, { fs: 34, relleno: '4px 16px 6px', radio: 16 });
  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular || 'PASO 5: PACIENCIA',
    palabraAcento: 'PASO 5:',
    colorAcento: C.verde,
  });
  const bomba = crearBomba(esc.ui.bomba, {
    texto: 'PACIENCIA',
    fondo: C.violeta,
    color: C.blanco,
    fs: 52,
    x: 270,
    y: 300,
    rotFinal: -2,
  });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, 'beat_21', { colorBomba: { bg: C.violeta, fg: C.blanco } });
  return { solari, reloj, cal, docFalta, vs, titular, bomba, subtitulos };
}

function render(o, t) {
  o.solari.poner(t, { t0: 0.14, x: 586, y: 300, s: 0.78, op: 1 });

  // Reloj de arena entra en w2.75 y cae rápido en r4.05 ("pocos días")
  const qRel = tramo(t, tW - 0.06, tW + 0.34, ease.back);
  o.reloj.arena(tramo(t, tR - 0.3, tR + 1.1, ease.out));
  o.reloj.poner({ x: 198, y: mezcla(920, 588, qRel), s: 1.04, r: -3, op: Math.max(0.25, qRel) });

  // Documento con papeles faltantes cae en i5.51
  const qDoc = tramo(t, tI - 0.04, tI + 0.28, ease.back);
  o.docFalta.poner({ x: 518, y: mezcla(260, 566, qDoc), s: 0.86, r: 6, op: qDoc * (1 - tramo(t, tC2, tC2 + 0.25, ease.lineal)) });

  // Calendario MESES entra en c6.97
  const qCal = tramo(t, tC2 - 0.04, tC2 + 0.28, ease.back);
  o.cal.poner({ x: 522, y: 590, s: 1.08 * qCal, r: 3, op: qCal });

  const qVs = tramo(t, tI - 0.04, tI + 0.2, ease.back);
  o.vs.poner({ texto: 'VS', fondo: C.tinta, color: C.blanco, x: 360, y: 588, s: qVs, r: -6, op: qVs });

  o.titular.poner(t);
  o.bomba.poner(t, tC1 - 0.04, {
    durBeat: A.duracion,
    efectoExtra: { tipo: 'T6', t: Math.max(0, t - tC1) },
  });
  o.subtitulos.poner(t);
}

export const beat21 = {
  id: 'beat_21',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(21, C.cielo, construir, progreso);
    render(esc.api, tLocal);
    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.04],
      rot: [-0.4, 0.4],
      sacudidas: [[tI - 0.04, 0.12, 10]],
    });
    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X6', foco: [454, 632] },
      sale: { tipo: 'X4', color: C.rosa },
    });
  },
};
