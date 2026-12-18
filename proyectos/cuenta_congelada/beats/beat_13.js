// Beat 13 — «CUATRO PAPELES» · Acto 4 deshielo (fondo durazno cálido).
// Sol cálido (+20°) arriba derritiendo el hielo mientras se revelan las 4 tarjetas
// prácticas de deshielo (Acta, Cuentas, Herederos, Solicitud).
import {
  obtenerPapel, crearPegatina, crearTitular, crearBomba, crearSubtitulos,
  camaraCapas, ease, tramo, mezcla, sfxEn, crearAnillo,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { C, BOMBAS, FONDOS_ACTO, transicionEntre } from '../utileria/hielada.js';
import { crearCuatroLlavesDeshielo } from '../utileria/ilustraciones.js';

const A = ANCLAS.beat_13;
const SFX = sfxEn(ANCLAS, 'beat_13');
const tBomba = A.tBomba ?? Math.max(0.4, SFX.bomba_riser_hit?.[0] ?? 2.8);

function construir(esc) {
  const { heroe, frente } = esc.capas;
  const llaves = crearCuatroLlavesDeshielo(heroe);
  const respuesta = crearPegatina(frente, { fs: 28, relleno: '5px 18px 6px', radio: 14, borde: 5 });
  const anillo = crearAnillo(heroe, { color: C.verde, grosor: 7 });
  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular || 'CUATRO PAPELES',
    palabraAcento: 'CUATRO',
    colorAcento: C.verde,
  });
  const bomba = crearBomba(esc.ui.bomba, {
    texto: BOMBAS[13].texto, fondo: BOMBAS[13].fondo, color: BOMBAS[13].color,
    fs: 66, x: 360, y: 292, rotFinal: 2.5, extrusion: true,
  });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, A, { colorBomba: { bg: C.verde, fg: C.tinta } });
  return { llaves, respuesta, anillo, titular, bomba, subtitulos };
}

function render(o, t) {
  const qIn = tramo(t, 0.1, 0.5, ease.out);
  o.llaves.poner({ x: 360, y: 554, s: mezcla(0.92, 1.0, qIn), r: -0.5 });
  for (let i = 0; i < 4; i += 1) {
    o.llaves.mostrarPaso(i, tramo(t, 0.75 + i * 0.52, 1.15 + i * 0.52, ease.out));
  }
  o.anillo.poner(t, tBomba, { x: 360, y: 554, r0: 70, r1: 270, dur: 10 / 30, col: C.verde });
  o.respuesta.poner({
    texto: 'IGUALES EN TODOS LOS PAÍSES', fondo: '#FFFFFF', color: C.tinta,
    x: 360, y: 786, s: 1, r: -1.5, op: tramo(t, tBomba + 0.85, tBomba + 1.2, ease.back),
  });
  o.titular.poner(t);
  o.bomba.poner(t, tBomba, { durBeat: A.duracion });
  o.subtitulos.poner(t);
}

export const beat13 = {
  id: 'beat_13',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(13, FONDOS_ACTO.deshielo, construir, progreso);
    render(esc.api, tLocal);
    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.05, 1.0], rot: [-0.4, 0.5],
      punch: [{ t: tBomba, amp: 0.07 }],
    });
    transicionEntre(papel, progreso, A.duracion, 13);
  },
};
