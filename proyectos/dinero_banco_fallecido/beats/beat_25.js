// Beat 25 — «EN EL RESTO DE LATINOAMÉRICA» · Acto 5 (rosa).
// Idea: mapa de puntos de Latinoamérica + 4 pines + barra de búsqueda con máquina de escribir T5 («fallecimiento del titular»).
import { C, obtenerPapel, crearPegatina } from '../utileria/papel2d.js';
import { crearMapaRegion, crearPin, crearBarraBusqueda } from '../utileria/papelExtra.js';
import { ease, tramo, mezcla, sfxEn, tiempoPalabra } from '../utileria/fx2d.js';
import { crearTitular, crearBomba, crearSubtitulos } from '../utileria/texto2d.js';
import { camaraCapas } from '../utileria/camara2d.js';
import { transicionBeat } from '../utileria/transiciones2d.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const A = ANCLAS.beat_25;
const SFX = sfxEn(25);
const tW = SFX.whoosh_entrada?.[0] ?? 3.01;
const tI = SFX.impacto_suave?.[0] ?? 5.88;
const tBomba = Math.max(4.8, tiempoPalabra(25, 'banco', 1).t0 - 0.05);
const tFal = tiempoPalabra(25, 'fallecimiento').t0;

function construir(esc) {
  const { medio, heroe, frente } = esc.capas;
  const mapa = crearMapaRegion(medio, { region: 'latam', colorPuntos: C.violeta });
  const pines = [
    crearPin(heroe, { color: C.rojo }),
    crearPin(heroe, { color: C.verde }),
    crearPin(heroe, { color: C.naranja }),
    crearPin(heroe, { color: C.violeta }),
  ];
  const etiq = crearPegatina(frente, { fs: 30, relleno: '8px 22px 10px', radio: 16 });
  const barra = crearBarraBusqueda(frente, { texto: 'fallecimiento del titular' });
  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular || 'EN EL RESTO DE LATINOAMÉRICA',
    palabraAcento: 'LATINOAMÉRICA',
    colorAcento: C.violeta,
  });
  const bomba = crearBomba(esc.ui.bomba, {
    texto: 'TU BANCO',
    fondo: C.violeta,
    color: C.blanco,
    fs: 66,
    x: 360,
    y: 292,
    rotFinal: -2.5,
  });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, 'beat_25', { colorBomba: { bg: C.violeta, fg: C.blanco } });
  return { mapa, pines, etiq, barra, titular, bomba, subtitulos };
}

function render(o, t) {
  const qMap = tramo(t, 0.05, 0.55, ease.back);
  const qSube = tramo(t, tW - 0.04, tW + 0.45, ease.inOut);
  o.mapa.poner({
    x: 360,
    y: mezcla(540, 476, qSube),
    s: mezcla(1.06, 0.92, qSube) * mezcla(0.84, 1, qMap),
    r: -1,
    op: 1,
  });

  // 4 pines caen escalonados 0.3..1.9 s (sin nombrar países no mencionados en el guion)
  const posP = [[304, 434], [386, 480], [428, 558], [362, 622]];
  o.pines.forEach((p, i) => {
    const q = tramo(t, 0.3 + i * 0.38, 0.65 + i * 0.38, ease.back);
    p.poner({ x: posP[i][0], y: mezcla(220, posP[i][1] - qSube * 52, q), s: 0.86, r: 0, op: q });
  });

  const qEt = tramo(t, 2.2, 2.55, ease.back);
  o.etiq.poner({
    texto: 'CAMBIA POR PAÍS Y BANCO',
    fondo: C.blanco,
    color: C.tinta,
    x: 360,
    y: 742,
    s: qEt,
    r: -1.5,
    op: qEt * (1 - qSube),
  });

  // Barra de búsqueda entra en w3.01, golpea en i5.88 y escribe T5 "fallecimiento del titular"
  const qBar = tramo(t, tW - 0.04, tW + 0.4, ease.back);
  const qGolpe = tramo(t, tI - 0.04, tI + 0.18, ease.back);
  o.barra.escribir(t, tFal, Math.min(A.duracion - 0.25, tFal + 1.35));
  o.barra.poner({
    x: 360,
    y: mezcla(920, 742, qBar),
    s: 1.0 * (1 + Math.sin(qGolpe * Math.PI) * 0.08),
    r: -1,
    op: qBar,
  });

  o.titular.poner(t);
  o.bomba.poner(t, tBomba, { durBeat: A.duracion });
  o.subtitulos.poner(t);
}

export const beat25 = {
  id: 'beat_25',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(25, C.rosa, construir, progreso);
    render(esc.api, tLocal);
    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.05],
      roll: { tIni: tW, tFin: A.duracion, deg: 1.8, panY: -16 },
      sacudidas: [[tI - 0.04, 0.12, 10]],
    });
    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X6', foco: [360, 560] },
      sale: { tipo: 'X3', color: C.durazno },
    });
  },
};
