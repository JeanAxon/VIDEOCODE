// Beat 11 — «PRIMERO, LAS DEUDAS» · Acto 2 (lila).
// Idea: ventanilla de agencia (EN PERSONA en k1.92), ticket 1 DEUDAS se enciende en c2.88, barra SIN CIFRAS se recorta en a3.96, bomba PRIMERO en i5.04.
import { C, obtenerPapel, crearTicket, crearPegatina } from '../utileria/papel2d.js';
import { crearAgencia, crearSilueta, crearBarraLimite } from '../utileria/papelExtra.js';
import { ease, tramo, mezcla, sfxEn, crearParticulas } from '../utileria/fx2d.js';
import { crearTitular, crearBomba, crearSubtitulos } from '../utileria/texto2d.js';
import { camaraCapas } from '../utileria/camara2d.js';
import { transicionBeat } from '../utileria/transiciones2d.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const A = ANCLAS.beat_11;
const SFX = sfxEn(11);
const tW = SFX.whoosh_entrada?.[0] ?? 0.96;
const tK = SFX.clank_metal?.[0] ?? 1.92;
const tC = SFX.click_ui?.[0] ?? 2.88;
const tA = SFX.anillo_tintineo?.[0] ?? 3.96;
const tI = SFX.impacto_suave?.[0] ?? 5.04;

function construir(esc) {
  const { medio, heroe, frente } = esc.capas;
  const agencia = crearAgencia(medio, { letrero: 'AGENCIA · EN PERSONA' });
  const heredero = crearSilueta(frente, { color: C.naranja });
  const barraSaldo = crearBarraLimite(heroe, { etiqueta: 'SALDO', color: C.verde, ancho: 170, alto: 270 });
  const ticket1 = crearTicket(heroe, { num: '1', label: 'DEUDAS', color: C.rojo });
  const monedas = crearParticulas(frente, 6, 'moneda');
  const check = crearPegatina(frente, { fs: 54, relleno: '4px 20px 6px', radio: 18 });
  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular || 'PRIMERO, LAS DEUDAS',
    palabraAcento: 'DEUDAS',
    colorAcento: C.rojo,
  });
  const bomba = crearBomba(esc.ui.bomba, {
    texto: 'PRIMERO',
    fondo: C.rojo,
    color: C.blanco,
    fs: 68,
    x: 360,
    y: 292,
    rotFinal: -3,
  });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, 'beat_11', { colorBomba: { bg: C.rojo, fg: C.blanco } });
  return { agencia, heredero, barraSaldo, ticket1, monedas, check, titular, bomba, subtitulos };
}

function render(o, t) {
  const qAg = tramo(t, 0.05, 0.6, ease.back);
  const qGolpe = tramo(t, tK - 0.04, tK + 0.18, ease.back);
  o.agencia.poner({ x: 360, y: 472, s: 0.92 * mezcla(0.86, 1, qAg) * (1 + Math.sin(qGolpe * Math.PI) * 0.05), r: -1, op: 1 });

  // Silueta del heredero llega a la ventanilla en w0.96
  const qHer = tramo(t, tW - 0.04, tW + 0.4, ease.back);
  o.heredero.poner({ x: mezcla(-120, 146, qHer), y: 626, s: 0.64, r: -2, op: qHer });

  // Barra de saldo SIN CIFRAS (rigor H8) se recorta hacia ticket 1 en a3.96
  const qBar = tramo(t, 1.5, 2.1, ease.back);
  const qMordisco = tramo(t, tA - 0.04, tA + 0.5, ease.inOut);
  o.barraSaldo.nivel(mezcla(0.86, 0.42, qMordisco), qMordisco > 0.2 ? C.naranja : C.verde);
  o.barraSaldo.poner({ x: 562, y: 632, s: 0.88 * qBar, r: 2, op: qBar });

  // Ticket 1 DEUDAS entra y se enciende en c2.88
  const qT1 = tramo(t, tC - 0.04, tC + 0.28, ease.back);
  o.ticket1.poner({ x: 316, y: 766, s: 0.82 * qT1, r: -2, op: qT1 });

  // Monedas vuelan de la barra hacia el ticket 1 en a3.96
  o.monedas.poner(t, tA - 0.04, { origen: { x: 510, y: 610 }, vel: [160, 300], ang: [2.2, 3.0], g: 520, vida: 0.75, semilla: 11 });

  // Sello ✓ sobre ticket 1 en i5.04
  const qChk = tramo(t, tI - 0.04, tI + 0.22, ease.back);
  o.check.poner({ texto: '✓', fondo: C.verde, color: C.tinta, x: 536, y: 760, s: mezcla(1.6, 1, qChk), r: 8, op: qChk });

  o.titular.poner(t);
  o.bomba.poner(t, tI - 0.04, { durBeat: A.duracion });
  o.subtitulos.poner(t);
}

export const beat11 = {
  id: 'beat_11',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(11, C.lila, construir, progreso);
    render(esc.api, tLocal);
    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.05],
      rot: [-0.6, 0.6],
      punch: [{ t: tI - 0.04, amp: 0.07 }],
      sacudidas: [[tK - 0.04, 0.14, 14], [tI - 0.04, 0.12, 10]],
    });
    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X4', color: C.blanco },
      sale: { tipo: 'X5', color: C.violeta },
    });
  },
};
