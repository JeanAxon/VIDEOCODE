// Beat 20 — «PASO 4: CON UN NOTARIO» · Acto 4 (cielo).
// Idea: flip 4/5, barra rebasa $1.500 en w1.37, notario estampa POSESIÓN EFECTIVA en s4.28, sello NOTARIO en i5.83 y aviso YA en a7.37.
import { C, obtenerPapel, crearPegatina } from '../utileria/papel2d.js';
import { crearBarraLimite, crearNotarioSello, crearSelloCircular } from '../utileria/papelExtra.js';
import { ease, tramo, mezcla, sfxEn } from '../utileria/fx2d.js';
import { crearTitular, crearBomba, crearFlipSolari, crearSubtitulos } from '../utileria/texto2d.js';
import { camaraCapas } from '../utileria/camara2d.js';
import { transicionBeat } from '../utileria/transiciones2d.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const A = ANCLAS.beat_20;
const SFX = sfxEn(20);
const tW = SFX.whoosh_entrada?.[0] ?? 1.37;
const tC = SFX.click_ui?.[0] ?? 2.91;
const tS = SFX.sello_llenado?.[0] ?? 4.28;
const tI = SFX.impacto_suave?.[0] ?? 5.83;
const tA = SFX.anillo_tintineo?.[0] ?? 7.37;

function construir(esc) {
  const { heroe, frente } = esc.capas;
  const solari = crearFlipSolari(frente, { texto: '4/5', fs: 42 });
  const barra = crearBarraLimite(heroe, { etiqueta: '>$1.500', color: C.violeta, ancho: 210, alto: 360 });
  const notario = crearNotarioSello(frente);
  const selloPos = crearSelloCircular(frente, { texto: 'POSESIÓN EFECTIVA', color: C.violeta, ancho: 400 });
  const etNot = crearPegatina(frente, { fs: 38, relleno: '8px 24px 10px', radio: 16 });
  const badgeYa = crearPegatina(frente, { fs: 36, relleno: '8px 24px 10px', radio: 22 });
  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular || 'PASO 4: CON UN NOTARIO',
    palabraAcento: 'NOTARIO',
    colorAcento: C.violeta,
  });
  const bomba = crearBomba(esc.ui.bomba, {
    texto: '4',
    fondo: C.violeta,
    color: C.blanco,
    fs: 78,
    x: 150,
    y: 316,
    rotFinal: -3,
    extrusion: true,
    contornoRelleno: true,
  });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, 'beat_20', { colorBomba: { bg: C.violeta, fg: C.blanco } });
  return { solari, barra, notario, selloPos, etNot, badgeYa, titular, bomba, subtitulos };
}

function render(o, t) {
  o.solari.poner(t, { t0: 0.14, x: 540, y: 316, s: 0.96, op: 1 });

  // Barra sube y rebasa $1.500 en w1.37
  const qBar = tramo(t, 0.25, 0.85, ease.back);
  const niv = tramo(t, 0.7, tC, ease.out);
  o.barra.nivel(niv * 0.92, niv > 0.56 ? C.violeta : C.verde);
  o.barra.poner({ x: 204, y: 582, s: 1.02 * qBar, r: -2, op: Math.max(0.25, qBar) });

  // Sello de notario baja y estampa exactamente en s4.28
  const qNotIn = tramo(t, tC, tS - 0.15, ease.out);
  const qGolpe = tramo(t, tS - 0.14, tS, ease.in);
  const qSube = tramo(t, tS + 0.15, tS + 0.55, ease.out);
  o.notario.poner({
    x: 492,
    y: mezcla(380, 504, qGolpe) - qSube * 72,
    s: 0.95,
    r: mezcla(-10, 4, qGolpe),
    op: qNotIn,
  });

  const qPos = tramo(t, tS - 0.04, tS + 0.22, ease.back);
  o.selloPos.poner({ x: 454, y: 632, s: mezcla(1.45, 0.92, qPos), r: -5, op: qPos });

  const qEt = tramo(t, tI - 0.04, tI + 0.22, ease.back);
  o.etNot.poner({ texto: 'ANTE NOTARIO', fondo: C.tinta, color: C.blanco, x: 456, y: 726, s: qEt, r: 2, op: qEt });

  const qYa = tramo(t, tA - 0.04, tA + 0.22, ease.back);
  o.badgeYa.poner({ texto: '⚡ ANTES, MEJOR', fondo: C.verde, color: C.tinta, x: 360, y: 804, s: mezcla(1.35, 0.96, qYa), r: -2, op: qYa });

  o.titular.poner(t);
  o.bomba.poner(t, 0.36, { durBeat: A.duracion });
  o.subtitulos.poner(t);
}

export const beat20 = {
  id: 'beat_20',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(20, C.cielo, construir, progreso);
    render(esc.api, tLocal);
    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.05],
      rot: [0.5, -0.5],
      punch: [{ t: tS - 0.04, amp: 0.07 }, { t: tI - 0.04, amp: 0.06 }],
      sacudidas: [[tS - 0.04, 0.14, 12], [tI - 0.04, 0.12, 10]],
    });
    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X4', color: C.blanco },
      sale: { tipo: 'X6', foco: [454, 632] },
    });
  },
};
