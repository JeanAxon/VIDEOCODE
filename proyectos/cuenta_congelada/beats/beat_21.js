// Beat 21 — «DEJA LA LISTA LISTO HOY» · Acto 6 cierre (fondo hielo).
// Idea: aterrizaje calmado: la libreta PARA MI FAMILIA se marca fila por fila,
// entra el aviso legal y el CTA de compartir con confeti.
import {
  obtenerPapel, crearPegatina, crearTitular, crearBomba, crearSubtitulos,
  camaraCapas, ease, tramo, mezcla, sfxEn, tiempoPalabra, crearAnillo,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { C, BOMBAS, FONDOS_ACTO, crearListaFamilia, transicionEntre } from '../utileria/hielada.js';

const A = ANCLAS.beat_21;
const SFX = sfxEn(ANCLAS, 'beat_21');
const tBomba = A.tBomba ?? Math.max(0.4, SFX.bomba_riser_hit?.[0] ?? 5.2);
const tTecla = SFX.tecla_maquina?.[0] ?? tBomba + 0.7;
const tSello = SFX.sello_goma?.[0] ?? A.duracion * 0.62;
const tConfeti = SFX.confeti_pop?.[0] ?? A.duracion * 0.78;
const tFeliz = SFX.cierre_feliz?.[0] ?? A.duracion * 0.82;
const tComparte = tiempoPalabra(ANCLAS, 'beat_21', 'comparte').t0;

function construir(esc) {
  const { medio, heroe, frente } = esc.capas;
  const lista = crearListaFamilia(medio);
  const regalo = crearPegatina(frente, { fs: 24, relleno: '5px 16px 6px', radio: 12, borde: 5 });
  const notario = crearPegatina(frente, { fs: 21, relleno: '5px 14px 6px', radio: 12, borde: 4 });
  const compartir = crearPegatina(frente, { fs: 48, relleno: '8px 28px 10px', radio: 18, borde: 6 });
  const anillo = crearAnillo(heroe, { color: C.verde, grosor: 8 });
  const titular = crearTitular(esc.ui.titular, {
    texto: 'DEJA TU LISTA HOY MISMO',
    palabraAcento: 'LISTA',
    colorAcento: C.verde,
  });
  const bomba = crearBomba(esc.ui.bomba, {
    texto: BOMBAS[21].texto, fondo: BOMBAS[21].fondo, color: BOMBAS[21].color,
    fs: 64, x: 360, y: 292, rotFinal: -3, extrusion: true,
  });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, A, { colorBomba: { bg: C.verde, fg: C.tinta } });
  return { lista, regalo, notario, compartir, anillo, titular, bomba, subtitulos };
}

function render(o, t) {
  // La libreta entra asentándose y se marca fila por fila (despejada de LISTA).
  const qFijo = tramo(t, 0.2, 0.8, ease.out);
  o.lista.poner({ x: 360, y: mezcla(1100, 558, qFijo), s: mezcla(0.55, 0.88, qFijo), r: mezcla(3, -1, qFijo), op: 1 });
  o.lista.marcar(0, tramo(t, tBomba + 0.4, tBomba + 0.8, ease.out));
  o.lista.marcar(1, tramo(t, tTecla + 0.3, tTecla + 0.7, ease.out));
  o.lista.marcar(2, tramo(t, tSello, tSello + 0.4, ease.out));
  o.anillo.poner(t, tConfeti, { x: 360, y: 558, r0: 90, r1: 300, dur: 11 / 30, col: C.verde });

  // Subtítulo emocional debajo de la libreta; cede su lugar al aviso legal.
  const opRegalo = tramo(t, 1.2, 1.6, ease.back) * (1 - tramo(t, tSello + 0.25, tSello + 0.55, ease.out));
  o.regalo.poner({
    texto: 'EL MEJOR REGALO: POR ESCRITO', fondo: '#FFFFFF', color: C.tinta,
    x: 360, y: 786, s: 1, r: -1.5, op: opRegalo,
  });

  // El aviso legal, discreto y 100% dentro de márgenes, antes del CTA.
  o.notario.poner({
    texto: 'INFORMATIVO · NO ES ASESORÍA LEGAL', fondo: C.tinta, color: '#FFFFFF',
    x: 360, y: 786, s: 1, r: -1, op: tramo(t, tSello + 0.6, tSello + 1.0, ease.out),
  });

  // El CTA de compartir cae con el confeti (última frase del guion).
  const qCTA = tramo(t, tComparte - 0.15, tComparte + 0.35, ease.back);
  o.compartir.poner({
    texto: 'COMPÁRTELO', fondo: C.verde, color: C.tinta,
    x: 360, y: mezcla(420, 616, qCTA), s: mezcla(1.6, 1.06, qCTA), r: mezcla(-10, -3, qCTA), op: qCTA,
  });

  o.titular.poner(t);
  o.bomba.poner(t, tBomba, { durBeat: A.duracion });
  o.subtitulos.poner(t);
}

export const beat21 = {
  id: 'beat_21',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(21, FONDOS_ACTO.cierre, construir, progreso);
    render(esc.api, tLocal);
    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.04],
      rot: [0.4, -0.3],
      punch: [{ t: tBomba, amp: 0.07 }],
      sacudidas: [[tFeliz, 0.1, 6]],
      foco: { tIni: tComparte - 0.2, blur: 3 },
    });
    // Cierre: sin transición de salida; el último plano se sostiene.
    transicionEntre(papel, progreso, A.duracion, 21);
  },
};
