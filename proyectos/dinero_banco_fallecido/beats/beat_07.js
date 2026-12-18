// Beat 07 — «SER HIJO NO BASTA» · Acto 1 (durazno).
// Idea: 3 fichas (HIJO, CÓNYUGE, HERMANO) con ? -> ✗ NO BASTA; whip-pan K3 en w3.96 hacia documento oficial + subrayado PRUEBE + sello HEREDERO.
import { C, obtenerPapel, crearPegatina } from '../utileria/papel2d.js';
import { crearFichaFamiliar, crearDocumento, crearSelloCircular } from '../utileria/papelExtra.js';
import { ease, tramo, mezcla, sfxEn, tiempoPalabra } from '../utileria/fx2d.js';
import { crearTitular, crearBomba, crearTexto, crearSubtitulos } from '../utileria/texto2d.js';
import { camaraCapas } from '../utileria/camara2d.js';
import { transicionBeat } from '../utileria/transiciones2d.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const A = ANCLAS.beat_07;
const SFX = sfxEn(7);
const tC = SFX.click_ui?.[0] ?? 2.02;
const tW = SFX.whoosh_entrada?.[0] ?? 3.96;
const tT = SFX.apriete_tuerca?.[0] ?? 5.76;
const tPruebe = tiempoPalabra(7, 'pruebe').t0;
const tBomba = Math.max(5.8, A.tBomba - 0.05);

function construir(esc) {
  const { heroe, frente } = esc.capas;
  const fHijo = crearFichaFamiliar(heroe, { rol: 'HIJO', color: C.naranja });
  const fCony = crearFichaFamiliar(heroe, { rol: 'CÓNYUGE', color: C.naranja });
  const fHerm = crearFichaFamiliar(heroe, { rol: 'HERMANO', color: C.naranja });
  const noBasta = crearPegatina(frente, { fs: 54, relleno: '8px 26px 10px', radio: 18 });
  const doc = crearDocumento(heroe, { titulo: 'PRUEBA', sub: 'HEREDERO LEGAL', acento: C.verde });
  const txtPruebe = crearTexto(frente, {
    texto: 'PRUEBE QUE ES HEREDERO',
    fs: 36,
    relleno: C.tinta,
    trazo: 6,
    trazoColor: '#FFFFFF',
    ancho: 560,
    maxLineas: 1,
  });
  const sello = crearSelloCircular(frente, { texto: 'HEREDERO', color: C.verde, ancho: 340 });
  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular || 'SER HIJO NO BASTA',
    palabraAcento: 'HIJO',
    colorAcento: C.naranja,
  });
  const bomba = crearBomba(esc.ui.bomba, {
    texto: 'HEREDERO',
    fondo: C.verde,
    color: C.tinta,
    fs: 64,
    x: 360,
    y: 292,
    rotFinal: -3,
  });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, 'beat_07', { colorBomba: { bg: C.verde, fg: C.tinta } });
  return { fHijo, fCony, fHerm, noBasta, doc, txtPruebe, sello, titular, bomba, subtitulos };
}

function render(o, t) {
  const qWhip = tramo(t, tW - 0.04, tW + 0.24, ease.inOut);
  const dxSal = -qWhip * 780;

  // 3 fichas entran con cada palabra y se tachan con ✗ en 2.6 s
  const q1 = tramo(t, 0.2, 0.6, ease.back);
  const q2 = tramo(t, 0.9, 1.3, ease.back);
  const q3 = tramo(t, tC - 0.15, tC + 0.15, ease.back);
  const rechazado = t >= 2.55;
  [o.fHijo, o.fCony, o.fHerm].forEach((f) => {
    f.ponerInsignia(rechazado ? '✗' : '?', rechazado ? C.rojo : C.violeta);
  });
  o.fHijo.poner({ x: 144 + dxSal, y: mezcla(900, 536, q1), s: 0.96, r: -4, op: q1 * (1 - qWhip) });
  o.fCony.poner({ x: 360 + dxSal, y: mezcla(900, 520, q2), s: 0.98, r: 0, op: q2 * (1 - qWhip) });
  o.fHerm.poner({ x: 576 + dxSal, y: mezcla(900, 536, q3), s: 0.96, r: 4, op: q3 * (1 - qWhip) });

  const qNb = tramo(t, 2.55, 2.85, ease.back);
  o.noBasta.poner({ texto: 'NO BASTA ✗', fondo: C.rojo, color: C.blanco, x: 360 + dxSal, y: 742, s: qNb, r: -3, op: qNb * (1 - qWhip) });

  // Fase 2 (tras whip w3.96): documento oficial + subrayado marcador T11 en PRUEBE + sello HEREDERO en t5.76
  const qDoc = tramo(t, tW + 0.02, tW + 0.4, ease.back);
  o.doc.poner({ x: mezcla(960, 360, qDoc), y: 548, s: 1.24, r: -2, op: qDoc });

  const qPr = tramo(t, tPruebe - 0.12, tPruebe, ease.out);
  o.txtPruebe.poner({
    x: 360,
    y: 792,
    op: qPr,
    efecto: { tipo: 'T11', color: C.verde, t: Math.max(0, t - tPruebe) },
  });

  const qSel = tramo(t, tT - 0.04, tT + 0.22, ease.back);
  o.sello.poner({ x: 386, y: 590, s: mezcla(1.65, 0.96, qSel), r: -7, op: qSel });

  o.titular.poner(t);
  o.bomba.poner(t, tBomba, { durBeat: A.duracion });
  o.subtitulos.poner(t);
}

export const beat07 = {
  id: 'beat_07',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(7, C.durazno, construir, progreso);
    render(esc.api, tLocal);
    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.05],
      rot: [-0.8, 0.8],
      whip: { t: tW - 0.04, dir: 1, amp: 240, dur: 0.20 },
      sacudidas: [[tT - 0.04, 0.12, 11]],
    });
    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X6', foco: [360, 560] },
      sale: { tipo: 'X3', color: C.lila },
    });
  },
};
