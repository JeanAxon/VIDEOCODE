// Beat 20 — «BUSCA: FALLECIMIENTO DEL TITULAR» · Acto 5 país (fondo menta).
// Mapa de Latinoamérica con pines + barra de búsqueda escribiendo la frase exacta
// + tarjeta de resultado oficial "Trámite por fallecimiento del titular".
import {
  obtenerPapel, crearTitular, crearBomba, crearSubtitulos,
  camaraCapas, ease, tramo, mezcla, sfxEn, crearBarraBusqueda, crearAnillo, crearPin,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { C, BOMBAS, FONDOS_ACTO, crearMapaPuntos, transicionEntre } from '../utileria/hielada.js';
import { crearResultadoBuscador } from '../utileria/ilustraciones.js';

const A = ANCLAS.beat_20;
const SFX = sfxEn(ANCLAS, 'beat_20');
const tTecla = SFX.tecla_maquina?.[0] ?? 2.4;
const tBomba = A.tBomba ?? Math.max(0.4, SFX.bomba_riser_hit?.[0] ?? 3.9);
const tClick = SFX.click_ui?.[0] ?? tBomba + 0.1;
const tAnillo = SFX.anillo_tintineo?.[0] ?? A.duracion - 1.6;

function construir(esc) {
  const { medio, heroe, frente } = esc.capas;
  const mapa = crearMapaPuntos(medio);
  const pines = [crearPin(heroe, { color: C.rojo }), crearPin(heroe, { color: C.ambar }), crearPin(heroe, { color: C.azul })];
  const busqueda = crearBarraBusqueda(frente, { texto: 'fallecimiento del titular' });
  const resultado = crearResultadoBuscador(frente);
  const anillo = crearAnillo(heroe, { color: C.ambar, grosor: 6 });
  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular || 'BUSCA: FALLECIMIENTO DEL TITULAR',
    palabraAcento: 'BUSCA',
    colorAcento: '#B4530A',
  });
  const bomba = crearBomba(esc.ui.bomba, {
    texto: BOMBAS[20].texto, fondo: BOMBAS[20].fondo, color: BOMBAS[20].color,
    fs: 62, x: 360, y: 292, rotFinal: 2.5, extrusion: true,
  });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, A, { colorBomba: { bg: C.ambar, fg: C.tinta } });
  return { mapa, pines, busqueda, resultado, anillo, titular, bomba, subtitulos };
}

function render(o, t) {
  const qMapa = tramo(t, 0.2, 0.7, ease.out);
  o.mapa.poner({ x: 360, y: mezcla(560, 476, qMapa), s: mezcla(0.6, 0.92, qMapa), r: mezcla(3, -1, qMapa), op: qMapa > 0.01 ? 1 : 0 });

  const PIN_POS = [{ x: 266, y: 458 }, { x: 414, y: 520 }, { x: 334, y: 422 }];
  o.pines.forEach((p, i) => {
    const q = tramo(t, tTecla + i * 0.25, tTecla + 0.45 + i * 0.25, ease.back);
    const { x, y } = PIN_POS[i];
    p.poner({ x, y: mezcla(-70, y, q), s: 0.95, r: (i - 1) * 6, op: q > 0.01 ? 1 : 0 });
  });
  o.anillo.poner(t, tAnillo, { x: 360, y: 476, r0: 70, r1: 250, dur: 11 / 30, col: C.ambar });

  // Barra de búsqueda + resultado oficial práctico justo debajo
  o.busqueda.poner({ x: 360, y: 636, s: 0.92, r: -0.8, op: tramo(t, tBomba + 0.15, tBomba + 0.35, ease.out) });
  o.busqueda.escribir(t, tClick + 0.1, tClick + 1.6);

  const qRes = tramo(t, tAnillo - 0.15, tAnillo + 0.25, ease.back);
  o.resultado.poner({ x: 360, y: mezcla(830, 756, qRes), s: mezcla(0.85, 0.96, qRes), r: 0.6, op: qRes > 0.01 ? 1 : 0 });

  o.titular.poner(t);
  o.bomba.poner(t, tBomba, { durBeat: A.duracion });
  o.subtitulos.poner(t);
}

export const beat20 = {
  id: 'beat_20',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(20, FONDOS_ACTO.pais, construir, progreso);
    render(esc.api, tLocal);
    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.05, 1.0], rot: [-0.4, 0.5], pullBack: true,
      punch: [{ t: tBomba, amp: 0.06 }],
      sacudidas: [[tTecla, 0.09, 6]],
    });
    transicionEntre(papel, progreso, A.duracion, 20);
  },
};
