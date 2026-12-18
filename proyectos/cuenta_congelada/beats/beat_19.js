// Beat 19 — «EE. UU.: POD» · Acto 5 país (fondo menta cálida).
// Formulario bancario EE. UU. marcando [✓] POD (Payable on Death) + fórmula
// práctica visual: ACTA + ID OFICIAL = $$$ COBRA YA.
import {
  obtenerPapel, crearTitular, crearBomba, crearSubtitulos,
  camaraCapas, ease, tramo, mezcla, sfxEn, crearAnillo,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { C, BOMBAS, FONDOS_ACTO, transicionEntre } from '../utileria/hielada.js';
import { crearFormularioPOD } from '../utileria/ilustraciones.js';

const A = ANCLAS.beat_19;
const SFX = sfxEn(ANCLAS, 'beat_19');
const tBomba = A.tBomba ?? Math.max(0.4, SFX.bomba_riser_hit?.[0] ?? 3.5);
const tFeliz = SFX.cierre_feliz?.[0] ?? A.duracion - 0.9;

function construir(esc) {
  const { heroe } = esc.capas;
  const form = crearFormularioPOD(heroe);
  const anillo = crearAnillo(heroe, { color: C.ambar, grosor: 7 });
  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular || 'EE. UU.: POD',
    palabraAcento: 'POD',
    colorAcento: '#B4530A',
  });
  const bomba = crearBomba(esc.ui.bomba, {
    texto: BOMBAS[19].texto, fondo: BOMBAS[19].fondo, color: BOMBAS[19].color,
    fs: 68, x: 360, y: 292, rotFinal: -3, extrusion: true,
  });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, A, { colorBomba: { bg: C.verde, fg: C.tinta } });
  return { form, anillo, titular, bomba, subtitulos };
}

function render(o, t) {
  const qIn = tramo(t, 0.15, 0.6, ease.out);
  o.form.poner({ x: 360, y: 582, s: mezcla(0.92, 1.0, qIn), r: -0.4 });
  const qChk = tramo(t, tBomba - 0.15, tBomba + 0.3, ease.out);
  const qEc = tramo(t, tBomba + 0.35, tBomba + 0.85, ease.out);
  o.form.animar(qChk, qEc);
  o.anillo.poner(t, tBomba + 0.05, { x: 140, y: 510, r0: 50, r1: 210, dur: 10 / 30, col: C.ambar });
  o.titular.poner(t);
  o.bomba.poner(t, tBomba, { durBeat: A.duracion });
  o.subtitulos.poner(t);
}

export const beat19 = {
  id: 'beat_19',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(19, FONDOS_ACTO.pais, construir, progreso);
    render(esc.api, tLocal);
    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.06], rot: [0.4, -0.4],
      punch: [{ t: tBomba - 0.05, amp: 0.08 }],
      sacudidas: [[tBomba - 0.05, 0.11, 8], [tFeliz, 0.08, 5]],
    });
    transicionEntre(papel, progreso, A.duracion, 19);
  },
};
