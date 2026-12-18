// Beat 14 — «1. CERTIFICADO DE DEFUNCIÓN» · Acto 4 deshielo (fondo durazno).
// Idea: el acta a la izquierda recibe el sello REGISTRO CIVIL; la lista
// de deshielo marca el paso 1 con la bomba.
import {
  obtenerPapel, crearPegatina, crearTitular, crearBomba, crearSubtitulos,
  camaraCapas, ease, tramo, mezcla, sfxEn, crearAnillo,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { C, BOMBAS, FONDOS_ACTO, crearActaDefuncion, crearSelloOval, crearListaDeshielo, transicionEntre } from '../utileria/hielada.js';

const A = ANCLAS.beat_14;
const SFX = sfxEn(ANCLAS, 'beat_14');
const tBomba = A.tBomba ?? Math.max(0.4, SFX.bomba_riser_hit?.[0] ?? 2.4);
const tSello = SFX.sello_goma?.[0] ?? tBomba + 0.05;
const tImpacto = SFX.impacto_suave?.[0] ?? tSello + 0.1;

function construir(esc) {
  const { medio, heroe, frente } = esc.capas;
  const acta = crearActaDefuncion(heroe, { titulo: 'ACTA DE DEFUNCIÓN' });
  const sello = crearSelloOval(frente, { texto: 'REGISTRO CIVIL', color: C.azul });
  const lista = crearListaDeshielo(medio);
  const sin = crearPegatina(frente, { fs: 28, relleno: '5px 18px 6px', radio: 12, borde: 5 });
  const anillo = crearAnillo(heroe, { color: C.azul, grosor: 6 });
  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular || '1. CERTIFICADO DE DEFUNCIÓN',
    palabraAcento: 'DEFUNCIÓN',
    colorAcento: C.azul,
  });
  const bomba = crearBomba(esc.ui.bomba, {
    texto: BOMBAS[14].texto, fondo: BOMBAS[14].fondo, color: BOMBAS[14].color,
    fs: 64, x: 360, y: 292, rotFinal: -3, extrusion: true,
  });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, A, { colorBomba: { bg: C.verde, fg: C.tinta } });
  return { acta, sello, lista, sin, anillo, titular, bomba, subtitulos };
}

function render(o, t) {
  // El acta entra y descansa a la izquierda (despejada de bomba y lista).
  const qActa = tramo(t, 0.2, 0.75, ease.back);
  o.acta.poner({ x: 196, y: mezcla(1100, 562, qActa), s: mezcla(0.45, 0.74, qActa), r: mezcla(-10, -2, qActa), op: qActa > 0.01 ? 1 : 0 });

  // La lista de deshielo a la derecha, con el paso 1 esperando.
  const qLista = tramo(t, 0.5, 1.0, ease.out);
  o.lista.poner({ x: 504, y: 572, s: mezcla(0.5, 0.56, qLista), r: 1.5, op: qLista > 0.01 ? 1 : 0 });

  // El sello REGISTRO CIVIL cae sobre el acta (sello_goma → impacto).
  const qSello = tramo(t, tSello - 0.12, tImpacto + 0.22, ease.back);
  o.anillo.poner(t, tSello, { x: 196, y: 530, r0: 60, r1: 200, dur: 9 / 30, col: C.azul });
  o.sello.poner({ x: 200, y: mezcla(180, 530, qSello), s: mezcla(1.6, 0.48, qSello), r: mezcla(-30, -14, qSello), op: qSello > 0.01 ? 1 : 0 });

  // La lista marca el paso 1 exactamente con la bomba.
  o.lista.marcar(0, tramo(t, tBomba, tBomba + 0.35, ease.out));

  o.sin.poner({
    texto: 'SIN ESTE PAPEL NO SE ABRE', fondo: C.tinta, color: '#FFFFFF',
    x: 360, y: 780, s: 1, r: -1.5, op: tramo(t, tImpacto + 0.5, tImpacto + 0.85, ease.back),
  });

  o.titular.poner(t);
  o.bomba.poner(t, tBomba, { durBeat: A.duracion });
  o.subtitulos.poner(t);
}

export const beat14 = {
  id: 'beat_14',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(14, FONDOS_ACTO.deshielo, construir, progreso);
    render(esc.api, tLocal);
    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.05, 1.1],
      rot: [0.5, -0.5],
      punch: [{ t: tImpacto, amp: 0.08 }],
      sacudidas: [[tImpacto, 0.12, 9]],
      closeup: { tIni: tSello - 0.2, orig: [360, 560], zoom: 1.06, vuelta: true },
    });
    transicionEntre(papel, progreso, A.duracion, 14);
  },
};
