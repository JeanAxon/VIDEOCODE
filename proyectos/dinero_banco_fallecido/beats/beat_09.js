// Beat 09 — «POSESIÓN EFECTIVA» · Acto 2 (lila).
// Idea: barra rebasa $1.500 en w1.42, aparece notario en c2.83, estampa POSESIÓN EFECTIVA en s4.09, impuesto en i5.51, monedas en a6.77.
import { C, obtenerPapel } from '../utileria/papel2d.js';
import { crearBarraLimite, crearNotarioSello, crearSelloCircular, crearDocumento } from '../utileria/papelExtra.js';
import { ease, tramo, mezcla, sfxEn, crearParticulas } from '../utileria/fx2d.js';
import { crearTitular, crearBomba, crearSubtitulos } from '../utileria/texto2d.js';
import { camaraCapas } from '../utileria/camara2d.js';
import { transicionBeat } from '../utileria/transiciones2d.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const A = ANCLAS.beat_09;
const SFX = sfxEn(9);
const tW = SFX.whoosh_entrada?.[0] ?? 1.42;
const tC = SFX.click_ui?.[0] ?? 2.83;
const tS = SFX.sello_llenado?.[0] ?? 4.09;
const tI = SFX.impacto_suave?.[0] ?? 5.51;
const tA = SFX.anillo_tintineo?.[0] ?? 6.77;

function construir(esc) {
  const { heroe, frente } = esc.capas;
  const barra = crearBarraLimite(heroe, { etiqueta: '>$1.500', color: C.violeta, ancho: 200, alto: 360 });
  const notario = crearNotarioSello(frente);
  const sello = crearSelloCircular(frente, { texto: 'POSESIÓN EFECTIVA', color: C.violeta, ancho: 410 });
  const docImp = crearDocumento(heroe, { titulo: 'IMPUESTO', sub: 'HERENCIA · SRI', acento: C.rojo });
  const monedas = crearParticulas(frente, 6, 'moneda');
  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular || 'POSESIÓN EFECTIVA',
    palabraAcento: 'POSESIÓN',
    colorAcento: C.violeta,
  });
  const bomba = crearBomba(esc.ui.bomba, {
    texto: 'POSESIÓN EFECTIVA',
    fondo: C.violeta,
    color: C.blanco,
    fs: 50,
    x: 360,
    y: 292,
    rotFinal: -2.5,
    extrusion: true,
  });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, 'beat_09', { colorBomba: { bg: C.violeta, fg: C.blanco } });
  return { barra, notario, sello, docImp, monedas, titular, bomba, subtitulos };
}

function render(o, t) {
  // Barra sube hasta $1.500 y lo rebasa en w1.42
  const niv = t < tW ? tramo(t, 0.1, tW, ease.out) * 0.56 : mezcla(0.56, 0.94, tramo(t, tW, tW + 0.5, ease.back));
  o.barra.nivel(niv, t >= tW ? C.violeta : C.verde);
  o.barra.poner({ x: 184, y: 582, s: 1.02, r: -2, op: 1 });

  // Notario entra en c2.83 y golpea exactamente en s4.09
  const qNot = tramo(t, tC - 0.04, tC + 0.35, ease.back);
  const qGolpe = tramo(t, tS - 0.14, tS, ease.in);
  const qSube = tramo(t, tS + 0.15, tS + 0.5, ease.out);
  o.notario.poner({
    x: 472,
    y: mezcla(380, 488, qGolpe) - qSube * 76,
    s: 0.92 * qNot,
    r: mezcla(-10, 4, qGolpe),
    op: qNot * (1 - tramo(t, tI, tI + 0.3, ease.lineal)),
  });

  // Sello POSESIÓN EFECTIVA estampa en s4.09
  const qSel = tramo(t, tS - 0.04, tS + 0.22, ease.back);
  o.sello.poner({ x: 454, y: 554, s: mezcla(1.45, 0.92, qSel), r: -5, op: qSel });

  // Comprobante IMPUESTO A LA HERENCIA cae en i5.51
  const qImp = tramo(t, tI - 0.04, tI + 0.28, ease.back);
  o.docImp.poner({ x: 468, y: mezcla(920, 696, qImp), s: 0.88, r: 4, op: qImp });

  // Monedas rebotan en a6.77
  o.monedas.poner(t, tA - 0.04, { origen: { x: 468, y: 620 }, vel: [120, 260], ang: [-2.4, -0.7], g: 720, vida: 0.85, semilla: 9 });

  o.titular.poner(t);
  o.bomba.poner(t, tS - 0.04, { durBeat: A.duracion });
  o.subtitulos.poner(t);
}

export const beat09 = {
  id: 'beat_09',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(9, C.lila, construir, progreso);
    render(esc.api, tLocal);
    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.05],
      roll: { tIni: tS, tFin: A.duracion, deg: 2.2, panY: -14 },
      punch: [{ t: tI - 0.04, amp: 0.07 }],
      sacudidas: [[tS - 0.04, 0.14, 12], [tI - 0.04, 0.12, 10]],
    });
    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X2', color: C.blanco },
      sale: { tipo: 'X1', color: C.verde, dir: 'arriba' },
    });
  },
};
