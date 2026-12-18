// Beat 13 — «EL BANCO NO PUEDE» · Acto 3 (menta).
// Idea: sello rojo PROHIBIDO sobre bolsa UTILIDADES; mazo de la ley la aparta y la caja queda segura.
import { C, obtenerPapel, crearTarjeta, crearPegatina } from '../utileria/papel2d.js';
import { crearBancoFachada, crearBolsaDinero, crearSelloCircular, crearMazoLey } from '../utileria/papelExtra.js';
import { ease, tramo, mezcla, sfxEn, tiempoPalabra } from '../utileria/fx2d.js';
import { crearTitular, crearBomba, crearTexto, crearSubtitulos } from '../utileria/texto2d.js';
import { camaraCapas } from '../utileria/camara2d.js';
import { transicionBeat } from '../utileria/transiciones2d.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const A = ANCLAS.beat_13;
const SFX = sfxEn(13);
const tI = SFX.impacto_suave?.[0] ?? 1.22;
const tK = SFX.clank_metal?.[0] ?? 2.60;
const tC = SFX.click_ui?.[0] ?? 3.82;
const tW = SFX.whoosh_entrada?.[0] ?? 5.19;
const tT = SFX.apriete_tuerca?.[0] ?? 6.57;
const tUtil = tiempoPalabra(13, 'utilidades').t0;

function construir(esc) {
  const { fondo, medio, heroe, frente } = esc.capas;
  const banco = crearBancoFachada(medio);
  const bolsa = crearBolsaDinero(heroe, { etiqueta: 'UTILIDADES' });
  const tarjeta = crearTarjeta(heroe, { saldo: '$12.000' });
  const sello = crearSelloCircular(frente, { texto: 'PROHIBIDO', color: C.rojo, ancho: 360 });
  const mazo = crearMazoLey(frente);
  const txtUtil = crearTexto(frente, {
    texto: 'UTILIDADES',
    fs: 46,
    relleno: C.tinta,
    trazo: 6,
    trazoColor: '#FFFFFF',
    ancho: 420,
    maxLineas: 1,
  });
  const check = crearPegatina(frente, { fs: 52, relleno: '6px 24px 8px', radio: 18 });
  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular || 'EL BANCO NO PUEDE',
    palabraAcento: 'NO',
    colorAcento: C.rojo,
  });
  const bomba = crearBomba(esc.ui.bomba, {
    texto: 'NO PUEDE',
    fondo: C.rojo,
    color: C.blanco,
    fs: 68,
    x: 360,
    y: 292,
    rotFinal: -3,
    extrusion: true,
  });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, 'beat_13', { colorBomba: { bg: C.rojo, fg: C.blanco } });
  return { banco, bolsa, tarjeta, sello, mazo, txtUtil, check, titular, bomba, subtitulos };
}

function render(o, t) {
  const qBan = tramo(t, 0.05, 0.55, ease.back);
  o.banco.poner({ x: 245, y: 556, s: 0.78 * mezcla(0.85, 1, qBan), r: -2, op: 1 });

  // Bolsa entra y luego el mazo la empuja fuera en k2.60
  const qBol = tramo(t, 0.15, 0.7, ease.back);
  const qEmpuja = tramo(t, tK - 0.04, tK + 0.45, ease.inOut);
  o.bolsa.poner({
    x: mezcla(515, 920, qEmpuja),
    y: mezcla(580, 610, qEmpuja),
    s: 0.96 * qBol,
    r: mezcla(4, 34, qEmpuja),
    op: qBol * (1 - qEmpuja * 0.8),
  });

  // Sello PROHIBIDO golpea en i1.22
  const qSel = tramo(t, tI - 0.04, tI + 0.22, ease.back);
  const qSelSal = tramo(t, tW - 0.1, tW + 0.25, ease.in);
  o.sello.poner({
    x: 420,
    y: 575,
    s: mezcla(1.75, 0.96, qSel),
    r: -8,
    op: qSel * (1 - qSelSal),
  });

  // Mazo de la ley golpea en k2.60
  const qMazIn = tramo(t, tK - 0.35, tK - 0.04, ease.out);
  const qMazGolpe = tramo(t, tK - 0.04, tK + 0.14, ease.back);
  const qMazOut = tramo(t, tK + 0.65, tK + 1.0, ease.in);
  o.mazo.poner({
    x: mezcla(620, 480, qMazGolpe),
    y: mezcla(380, 500, qMazGolpe),
    s: 0.95,
    r: mezcla(36, -24, qMazGolpe),
    op: qMazIn * (1 - qMazOut),
  });

  // Tachado T9 de "UTILIDADES" en tUtil (~3.7s)
  const qTxt = tramo(t, tUtil - 0.15, tUtil, ease.out);
  const qTxtOut = tramo(t, tW, tW + 0.25, ease.in);
  o.txtUtil.poner({
    x: 360,
    y: 760,
    op: qTxt * (1 - qTxtOut),
    efecto: { tipo: 'T9', t: Math.max(0, t - tUtil) },
  });

  // Tarjeta intacta entra en w5.19 y se asegura con ✓ en t6.57
  const qTar = tramo(t, tW - 0.04, tW + 0.36, ease.back);
  o.tarjeta.poner({ x: mezcla(980, 390, qTar), y: 610, s: 0.76, r: 2, op: qTar });

  const qChk = tramo(t, tC - 0.04, tC + 0.25, ease.back);
  const qSeg = tramo(t, tT - 0.04, tT + 0.22, ease.back);
  o.check.poner({
    texto: t >= tT - 0.04 ? 'GUARDADO ✓' : 'NO ES SUYO ✓',
    fondo: C.verde,
    color: C.tinta,
    x: 410,
    y: 785,
    s: t >= tT - 0.04 ? mezcla(1.25, 1, qSeg) : qChk,
    r: -2,
    op: qChk,
  });

  o.titular.poner(t);
  o.bomba.poner(t, tI - 0.04, { durBeat: A.duracion });
  o.subtitulos.poner(t);
}

export const beat13 = {
  id: 'beat_13',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(13, C.menta, construir, progreso);
    render(esc.api, tLocal);
    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.05],
      rot: [-0.8, 0.8],
      punch: [{ t: tI - 0.04, amp: 0.07 }],
      sacudidas: [
        [tI - 0.04, 0.12, 10],
        [tK - 0.04, 0.14, 14],
      ],
    });
    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X6', foco: [360, 520] },
      sale: { tipo: 'X1', color: C.menta, dir: 'abajo' },
    });
  },
};
