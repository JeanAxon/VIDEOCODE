// Beat 16 — «3. HEREDEROS + 4. SOLICITUD» · Acto 4 deshielo (fondo durazno).
// Árbol familiar probando herederos + solicitud con 3 firmas animadas + sello NOTARIO.
import {
  obtenerPapel, crearPegatina, crearTitular, crearBomba, crearSubtitulos,
  camaraCapas, ease, tramo, mezcla, sfxEn, crearSelloCircular, crearAnillo,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { C, BOMBAS, FONDOS_ACTO, transicionEntre } from '../utileria/hielada.js';
import { crearArbolHerederos } from '../utileria/ilustraciones.js';

const A = ANCLAS.beat_16;
const SFX = sfxEn(ANCLAS, 'beat_16');
const tSelloL = SFX.sello_llenado?.[0] ?? 2.1;
const tBomba = A.tBomba ?? Math.max(0.4, SFX.bomba_riser_hit?.[0] ?? 3.1);
const tTecla = SFX.tecla_maquina?.[0] ?? tBomba + 0.3;
const tImpacto = SFX.impacto_suave?.[0] ?? A.duracion - 1.5;
const tSelloF = SFX.sello_goma?.[0] ?? tImpacto;

function construir(esc) {
  const { heroe, frente } = esc.capas;
  const arbol = crearArbolHerederos(heroe);
  const sello = crearSelloCircular(frente, { texto: 'NOTARIO', color: C.verde, ancho: 310 });
  const acelera = crearPegatina(frente, { fs: 28, relleno: '5px 18px 6px', radio: 12, borde: 5 });
  const anillo = crearAnillo(heroe, { color: C.verde, grosor: 6 });
  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular || '3. HEREDEROS + 4. SOLICITUD',
    palabraAcento: 'HEREDEROS',
    colorAcento: C.verde,
  });
  const bomba = crearBomba(esc.ui.bomba, {
    texto: BOMBAS[16].texto, fondo: BOMBAS[16].fondo, color: BOMBAS[16].color,
    fs: 64, x: 360, y: 292, rotFinal: -2.5, extrusion: true,
  });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, A, { colorBomba: { bg: C.verde, fg: C.tinta } });
  return { arbol, sello, acelera, anillo, titular, bomba, subtitulos };
}

function render(o, t) {
  const qIn = tramo(t, 0.15, 0.6, ease.out);
  o.arbol.poner({ x: 360, y: 556, s: mezcla(0.92, 1.0, qIn), r: -0.5 });
  o.arbol.ponerFirma(0, tramo(t, tSelloL - 0.2, tSelloL + 0.3, ease.out));
  o.arbol.ponerFirma(1, tramo(t, tSelloL + 0.25, tSelloL + 0.75, ease.out));
  o.arbol.ponerFirma(2, tramo(t, tTecla, tTecla + 0.45, ease.out));

  const qSello = tramo(t, tBomba - 0.12, tBomba + 0.3, ease.back);
  o.anillo.poner(t, tBomba, { x: 480, y: 560, r0: 60, r1: 210, dur: 9 / 30, col: C.verde });
  o.sello.poner({ x: 488, y: mezcla(180, 560, qSello), s: mezcla(1.6, 0.66, qSello), r: mezcla(-26, 12, qSello), op: qSello > 0.01 ? 1 : 0 });

  o.acelera.poner({
    texto: 'UN NOTARIO ACELERA CADA PASO', fondo: '#FFFFFF', color: C.tinta,
    x: 360, y: 782, s: 1, r: -1.5, op: tramo(t, tImpacto + 0.2, tImpacto + 0.55, ease.back),
  });

  o.titular.poner(t);
  o.bomba.poner(t, tBomba, { durBeat: A.duracion });
  o.subtitulos.poner(t);
}

export const beat16 = {
  id: 'beat_16',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(16, FONDOS_ACTO.deshielo, construir, progreso);
    render(esc.api, tLocal);
    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.06, 1.01], rot: [-0.4, 0.4], pullBack: true,
      punch: [{ t: tBomba - 0.05, amp: 0.07 }],
      sacudidas: [[tSelloF, 0.11, 8]],
    });
    transicionEntre(papel, progreso, A.duracion, 16);
  },
};
