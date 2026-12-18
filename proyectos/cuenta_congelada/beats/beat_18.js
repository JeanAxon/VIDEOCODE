// Beat 18 — «MÉXICO: BENEFICIARIOS» · Acto 5 país (fondo menta cálida).
// Diagrama práctico México: bandera + 3 beneficiarios con porcentajes (50/25/25)
// + juicio largo tachado → cobro directo en semanas.
import {
  obtenerPapel, crearTitular, crearBomba, crearSubtitulos,
  camaraCapas, ease, tramo, mezcla, sfxEn, crearAnillo,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { C, BOMBAS, FONDOS_ACTO, transicionEntre } from '../utileria/hielada.js';
import { crearFlujoMexico } from '../utileria/ilustraciones.js';

const A = ANCLAS.beat_18;
const SFX = sfxEn(ANCLAS, 'beat_18');
const tBomba = A.tBomba ?? Math.max(0.4, SFX.bomba_riser_hit?.[0] ?? 3.5);
const tMoneda = SFX.moneda_cae?.[0] ?? A.duracion - 2.2;
const tFeliz = SFX.cierre_feliz?.[0] ?? A.duracion - 1.0;

function construir(esc) {
  const { heroe } = esc.capas;
  const flujo = crearFlujoMexico(heroe);
  const anillo = crearAnillo(heroe, { color: C.verde, grosor: 7 });
  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular || 'MÉXICO: BENEFICIARIOS',
    palabraAcento: 'BENEFICIARIOS',
    colorAcento: C.verde,
  });
  const bomba = crearBomba(esc.ui.bomba, {
    texto: BOMBAS[18].texto, fondo: BOMBAS[18].fondo, color: BOMBAS[18].color,
    fs: 56, x: 360, y: 292, rotFinal: -2.5, extrusion: true,
  });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, A, { colorBomba: { bg: C.verde, fg: C.tinta } });
  return { flujo, anillo, titular, bomba, subtitulos };
}

function render(o, t) {
  const qIn = tramo(t, 0.15, 0.6, ease.out);
  o.flujo.poner({ x: 360, y: 582, s: mezcla(0.92, 1.0, qIn), r: 0.4 });
  o.flujo.mostrarCierre(tramo(t, tBomba + 0.15, tBomba + 0.65, ease.out));
  o.anillo.poner(t, tBomba + 0.05, { x: 360, y: 582, r0: 80, r1: 280, dur: 11 / 30, col: C.verde });
  o.titular.poner(t);
  o.bomba.poner(t, tBomba, { durBeat: A.duracion });
  o.subtitulos.poner(t);
}

export const beat18 = {
  id: 'beat_18',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(18, FONDOS_ACTO.pais, construir, progreso);
    render(esc.api, tLocal);
    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.03, 1.07], rot: [-0.4, 0.4],
      punch: [{ t: tBomba, amp: 0.07 }],
      sacudidas: [[tMoneda, 0.1, 6], [tFeliz, 0.08, 5]],
    });
    transicionEntre(papel, progreso, A.duracion, 18);
  },
};
