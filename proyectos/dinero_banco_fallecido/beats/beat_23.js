// Beat 23 — «BENEFICIARIOS: SIN JUICIO» · Acto 5 (rosa).
// Idea: beneficiario cobra directo en ventanilla, mazo tachado JUICIO (T9), sello SIN JUICIO, lupa CONDUSEF (K4) y billete.
import { C, obtenerPapel, crearBillete } from '../utileria/papel2d.js';
import { crearAgencia, crearSilueta, crearMazoLey, crearSelloCircular, crearLupa } from '../utileria/papelExtra.js';
import { ease, tramo, mezcla, sfxEn, tiempoPalabra } from '../utileria/fx2d.js';
import { crearTitular, crearBomba, crearTexto, crearSubtitulos } from '../utileria/texto2d.js';
import { camaraCapas } from '../utileria/camara2d.js';
import { transicionBeat } from '../utileria/transiciones2d.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const A = ANCLAS.beat_23;
const SFX = sfxEn(23);
const tW = SFX.whoosh_entrada?.[0] ?? 1.04;
const tC = SFX.click_ui?.[0] ?? 2.21;
const tS = SFX.sello_llenado?.[0] ?? 3.25;
const tI = SFX.impacto_suave?.[0] ?? 4.42;
const tA = SFX.anillo_tintineo?.[0] ?? 5.59;
const tJuicio = tiempoPalabra(23, 'juicio').t0;

function construir(esc) {
  const { medio, heroe, frente } = esc.capas;
  const agencia = crearAgencia(medio, { letrero: 'COBRO DIRECTO' });
  const ben = crearSilueta(heroe, { color: C.verde });
  const billete = crearBillete(frente);
  const mazo = crearMazoLey(heroe);
  const txtJuicio = crearTexto(frente, {
    texto: 'JUICIO',
    fs: 52,
    relleno: C.tinta,
    trazo: 7,
    trazoColor: '#FFFFFF',
    ancho: 300,
    maxLineas: 1,
  });
  const sello = crearSelloCircular(frente, { texto: 'SIN JUICIO', color: C.verde, ancho: 330 });
  const lupa = crearLupa(frente, { etiqueta: 'CONDUSEF' });
  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular || 'BENEFICIARIOS: SIN JUICIO',
    palabraAcento: 'SIN JUICIO',
    colorAcento: C.verde,
  });
  const bomba = crearBomba(esc.ui.bomba, {
    texto: 'SIN JUICIO',
    fondo: C.verde,
    color: C.tinta,
    fs: 64,
    x: 360,
    y: 292,
    rotFinal: -2.5,
  });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, 'beat_23', { colorBomba: { bg: C.verde, fg: C.tinta } });
  return { agencia, ben, billete, mazo, txtJuicio, sello, lupa, titular, bomba, subtitulos };
}

function render(o, t) {
  const qAg = tramo(t, 0.05, 0.55, ease.back);
  o.agencia.poner({ x: 360, y: 472, s: 0.92 * mezcla(0.85, 1, qAg), r: -1, op: 1 });

  // Beneficiario llega en w1.04 y cobra billete en c2.21
  const qBen = tramo(t, tW - 0.04, tW + 0.35, ease.back);
  o.ben.poner({ x: mezcla(-100, 150, qBen), y: 690, s: 0.66, r: -2, op: qBen });

  const qBil = tramo(t, tC - 0.04, tC + 0.3, ease.back);
  const qBil2 = tramo(t, tA - 0.04, tA + 0.25, ease.back);
  o.billete.poner({
    x: mezcla(360, 210, qBil),
    y: mezcla(520, 680, qBil) - qBil2 * 14,
    s: 0.84 * (1 + Math.sin(qBil2 * Math.PI) * 0.14),
    r: -8,
    op: qBil,
  });

  // Mazo + texto JUICIO tachado con T9
  const qMaz = tramo(t, tC + 0.2, tJuicio, ease.back);
  const qLupa = tramo(t, tI - 0.04, tI + 0.28, ease.back);
  o.mazo.poner({ x: 474, y: 686, s: 0.84 * qMaz, r: 8, op: qMaz * (1 - qLupa * 0.85) });
  o.txtJuicio.poner({
    x: 474,
    y: 774,
    op: qMaz * (1 - qLupa * 0.85),
    efecto: { tipo: 'T9', t: Math.max(0, t - tJuicio) },
  });

  // Sello SIN JUICIO en s3.25
  const qSel = tramo(t, tS - 0.04, tS + 0.22, ease.back);
  o.sello.poner({ x: 476, y: 686, s: mezcla(1.5, 0.88, qSel), r: -6, op: qSel * (1 - qLupa * 0.85) });

  // Lupa CONDUSEF entra en i4.42 (con K4 rack-focus)
  o.lupa.poner({ x: 472, y: mezcla(920, 680, qLupa), s: 1.12, r: -4, op: qLupa });

  o.titular.poner(t);
  o.bomba.poner(t, tS - 0.04, { durBeat: A.duracion });
  o.subtitulos.poner(t);
}

export const beat23 = {
  id: 'beat_23',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(23, C.rosa, construir, progreso);
    render(esc.api, tLocal);
    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.05],
      rot: [0.5, -0.5],
      foco: { tIni: tI - 0.04, tFin: A.duracion, blur: 4.5 },
      sacudidas: [[tS - 0.04, 0.12, 10], [tI - 0.04, 0.12, 10]],
    });
    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X1', color: C.verde, dir: 'arriba' },
      sale: { tipo: 'X2', color: C.blanco },
    });
  },
};
