// Beat 19 — «PASO 3: TODOS FIRMAN» · Acto 4 (cielo).
// Idea: flip 3/5, 3 herederos acuerdan, carta de retiro con 3 firmas trazándose una a una, sellos TODOS y SIN EXCEPCIÓN + K7 en firmas.
import { C, obtenerPapel, crearPegatina } from '../utileria/papel2d.js';
import { crearSilueta, crearDocumento, crearSelloCircular } from '../utileria/papelExtra.js';
import { ease, tramo, mezcla, sfxEn } from '../utileria/fx2d.js';
import { crearTitular, crearBomba, crearFlipSolari, crearSubtitulos } from '../utileria/texto2d.js';
import { camaraCapas } from '../utileria/camara2d.js';
import { transicionBeat } from '../utileria/transiciones2d.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const A = ANCLAS.beat_19;
const SFX = sfxEn(19);
const tC = SFX.click_ui?.[0] ?? 1.26;
const tW = SFX.whoosh_entrada?.[0] ?? 2.68;
const tT = SFX.apriete_tuerca?.[0] ?? 3.93;
const tS = SFX.sello_llenado?.[0] ?? 5.35;
const tI = SFX.impacto_suave?.[0] ?? 6.77;

function construir(esc) {
  const { medio, heroe, frente } = esc.capas;
  const solari = crearFlipSolari(frente, { texto: '3/5', fs: 42 });
  const fam = [
    crearSilueta(medio, { color: C.naranja }),
    crearSilueta(medio, { color: C.naranja }),
    crearSilueta(medio, { color: C.naranja }),
  ];
  const acuerdo = crearPegatina(frente, { fs: 34, relleno: '6px 22px 8px', radio: 16 });
  const carta = crearDocumento(heroe, { titulo: 'CARTA', sub: 'FIRMAN TODOS', acento: C.naranja, conFirmas: 3 });
  const selloTodos = crearSelloCircular(frente, { texto: 'TODOS', color: C.verde, ancho: 280 });
  const sinExc = crearPegatina(frente, { fs: 34, relleno: '8px 22px 10px', radio: 16 });
  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular || 'PASO 3: TODOS FIRMAN',
    palabraAcento: 'PASO 3:',
    colorAcento: C.verde,
  });
  const bomba = crearBomba(esc.ui.bomba, {
    texto: '3',
    fondo: C.naranja,
    color: C.tinta,
    fs: 78,
    x: 150,
    y: 316,
    rotFinal: -3,
    extrusion: true,
    contornoRelleno: true,
  });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, 'beat_19', { colorBomba: { bg: C.naranja, fg: C.tinta } });
  return { solari, fam, acuerdo, carta, selloTodos, sinExc, titular, bomba, subtitulos };
}

function render(o, t) {
  o.solari.poner(t, { t0: 0.14, x: 540, y: 316, s: 0.96, op: 1 });

  // 3 siluetas aparecen en c1.26 y se juntan en w2.68
  const qFam = tramo(t, tC - 0.15, tC + 0.35, ease.back);
  const qJunta = tramo(t, tW - 0.04, tW + 0.45, ease.inOut);
  const qCarta = tramo(t, 4.0, 4.45, ease.back);
  const xsIni = [148, 360, 572];
  const xsFin = [242, 360, 478];
  o.fam.forEach((f, i) => {
    f.poner({
      x: mezcla(xsIni[i], xsFin[i], qJunta),
      y: mezcla(580, 434, qCarta),
      s: mezcla(0.84, 0.46, qCarta) * qFam,
      r: (i - 1) * 3,
      op: qFam,
    });
  });

  const qAc = tramo(t, tT - 0.04, tT + 0.22, ease.back);
  o.acuerdo.poner({ texto: 'ACUERDO ✓', fondo: C.verde, color: C.tinta, x: 360, y: 740, s: qAc, r: -2, op: qAc * (1 - qCarta) });

  // Carta con 3 firmas trazándose una a una (4.4..6.2 s)
  o.carta.ponerFirma(0, tramo(t, 4.45, 5.05, ease.out));
  o.carta.ponerFirma(1, tramo(t, 5.05, 5.65, ease.out));
  o.carta.ponerFirma(2, tramo(t, 5.65, 6.25, ease.out));
  o.carta.poner({ x: 360, y: mezcla(940, 622, qCarta), s: 1.18, r: -1.5, op: qCarta });

  const qTod = tramo(t, tS - 0.04, tS + 0.22, ease.back);
  o.selloTodos.poner({ x: 500, y: 526, s: mezcla(1.6, 0.88, qTod), r: 8, op: qTod });

  const qSin = tramo(t, tI - 0.04, tI + 0.22, ease.back);
  o.sinExc.poner({ texto: 'SIN EXCEPCIÓN', fondo: C.tinta, color: C.blanco, x: 360, y: 804, s: mezcla(1.35, 1, qSin), r: -2, op: qSin });

  o.titular.poner(t);
  o.bomba.poner(t, 0.36, { durBeat: A.duracion });
  o.subtitulos.poner(t);
}

export const beat19 = {
  id: 'beat_19',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(19, C.cielo, construir, progreso);
    render(esc.api, tLocal);
    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.04],
      rot: [-0.5, 0.5],
      closeup: { tIni: 5.3, tFin: A.duracion, orig: [360, 640], zoom: 1.13, vuelta: false },
      sacudidas: [[tS - 0.04, 0.12, 10], [tI - 0.04, 0.12, 10]],
    });
    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X1', color: C.cielo, dir: 'der' },
      sale: { tipo: 'X4', color: C.blanco },
    });
  },
};
