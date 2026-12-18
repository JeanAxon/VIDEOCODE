// Beat 17 — «UNA CUENTA QUE NUNCA SE CONGELA» · Acto 5 país (fondo menta cálida).
// Comparativa visual dividida (VS): izquierda SIN PREVENIR (congelada meses/años)
// vs derecha PROTEGIDA (escudo verde, cobro directo).
import {
  obtenerPapel, crearPegatina, crearTitular, crearBomba, crearSubtitulos,
  camaraCapas, ease, tramo, mezcla, sfxEn, crearAnillo,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { C, BOMBAS, FONDOS_ACTO, transicionEntre } from '../utileria/hielada.js';
import { crearComparativaHieloLibre } from '../utileria/ilustraciones.js';

const A = ANCLAS.beat_17;
const SFX = sfxEn(ANCLAS, 'beat_17');
const tBomba = A.tBomba ?? Math.max(0.4, SFX.bomba_riser_hit?.[0] ?? 2.9);
const tConfeti = SFX.confeti_pop?.[0] ?? tBomba + 0.08;
const tFeliz = SFX.cierre_feliz?.[0] ?? A.duracion - 0.9;

function construir(esc) {
  const { heroe, frente } = esc.capas;
  const comp = crearComparativaHieloLibre(heroe);
  const pais = crearPegatina(frente, { fs: 28, relleno: '5px 18px 6px', radio: 12, borde: 5 });
  const anillo = crearAnillo(heroe, { color: C.verde, grosor: 8 });
  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular || 'UNA CUENTA QUE NUNCA SE CONGELA',
    palabraAcento: 'NUNCA',
    colorAcento: C.verde,
  });
  const bomba = crearBomba(esc.ui.bomba, {
    texto: BOMBAS[17].texto, fondo: BOMBAS[17].fondo, color: BOMBAS[17].color,
    fs: 66, x: 360, y: 292, rotFinal: 3, extrusion: true,
  });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, A, { colorBomba: { bg: C.verde, fg: C.tinta } });
  return { comp, pais, anillo, titular, bomba, subtitulos };
}

function render(o, t) {
  const qIn = tramo(t, 0.1, 0.5, ease.out);
  o.comp.poner({ x: 360, y: 556, s: mezcla(0.92, 1.0, qIn), r: -0.5 });
  o.comp.revelarDerecha(tramo(t, tBomba - 0.15, tBomba + 0.35, ease.out));
  o.anillo.poner(t, tConfeti, { x: 500, y: 556, r0: 70, r1: 250, dur: 11 / 30, col: C.verde });

  o.pais.poner({
    texto: 'DEPENDE DEL PAÍS DONDE VIVES', fondo: C.tinta, color: '#FFFFFF',
    x: 360, y: 786, s: 1, r: -1.5, op: tramo(t, tFeliz - 0.45, tFeliz - 0.1, ease.back),
  });

  o.titular.poner(t);
  o.bomba.poner(t, tBomba, { durBeat: A.duracion });
  o.subtitulos.poner(t);
}

export const beat17 = {
  id: 'beat_17',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(17, FONDOS_ACTO.pais, construir, progreso);
    render(esc.api, tLocal);
    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.05, 1.0], rot: [0.4, -0.5], pullBack: true,
      punch: [{ t: tBomba, amp: 0.07 }],
      sacudidas: [[tConfeti, 0.1, 6]],
    });
    transicionEntre(papel, progreso, A.duracion, 17);
  },
};
