// Beat 16 — «EL DINERO VA AL ESTADO» · Acto 3 (menta · el gran giro).
// Idea: el saldo viaja en arco, la bóveda violeta lo succiona (T16) y cierra en k6.48; la familia mira en zona segura.
import {
  C, obtenerPapel, crearTarjeta, crearBoveda, crearPuertaBoveda, crearBillete, crearPegatina,
  puntoMundo, volarBillete, formatoMiles,
} from '../utileria/papel2d.js';
import { crearSilueta } from '../utileria/papelExtra.js';
import { ease, tramo, mezcla, sfxEn } from '../utileria/fx2d.js';
import { crearTitular, crearBomba, crearTexto, crearSubtitulos } from '../utileria/texto2d.js';
import { camaraCapas } from '../utileria/camara2d.js';
import { transicionBeat } from '../utileria/transiciones2d.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const A = ANCLAS.beat_16;
const SFX = sfxEn(16);
const tW = SFX.whoosh_entrada?.[0] ?? 1.21;
const tA = SFX.anillo_tintineo?.[0] ?? 2.56;
const tC = SFX.click_ui?.[0] ?? 3.77;
const tI = SFX.impacto_suave?.[0] ?? 5.12;
const tK = SFX.clank_metal?.[0] ?? 6.48;

const VB = { x: 468, y: 576, s: 0.84 };

function construir(esc) {
  const { medio, heroe, frente } = esc.capas;
  const boveda = crearBoveda(heroe);
  const puerta = crearPuertaBoveda(heroe);
  const tarjeta = crearTarjeta(medio, { saldo: '$12.000' });
  const billetes = Array.from({ length: 8 }, () => crearBillete(frente));
  const saldoVolador = crearTexto(frente, {
    texto: '$12.000',
    fs: 46,
    fuente: 'mono',
    peso: 800,
    relleno: C.verde,
    trazo: 7,
    trazoColor: C.tinta,
    ancho: 260,
    maxLineas: 1,
  });
  const rotuloTesoro = crearPegatina(frente, { fs: 24, relleno: '6px 18px 8px', radio: 14 });
  const familia = [crearSilueta(frente, { color: C.naranja }), crearSilueta(frente, { color: C.naranja })];
  const nota = crearPegatina(frente, { fs: 34, relleno: '6px 18px 8px', radio: 14 });
  const cruz = crearPegatina(frente, { fs: 62, relleno: '0px 16px 4px', radio: 16 });
  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular || 'EL DINERO VA AL ESTADO',
    palabraAcento: 'ESTADO',
    colorAcento: C.violeta,
  });
  const bomba = crearBomba(esc.ui.bomba, {
    texto: 'ESTADO',
    fondo: C.violeta,
    color: C.blanco,
    fs: 74,
    x: 360,
    y: 290,
    rotFinal: -3,
    extrusion: true,
  });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, 'beat_16', { colorBomba: { bg: C.violeta, fg: C.blanco } });
  return { boveda, puerta, tarjeta, billetes, saldoVolador, rotuloTesoro, familia, nota, cruz, titular, bomba, subtitulos };
}

function render(o, t) {
  // Bóveda entra desde la derecha; rueda gira continuamente
  const qV = tramo(t, 0.0, 0.55, ease.back);
  o.boveda.poner({ x: mezcla(920, VB.x, qV), y: VB.y, s: VB.s, r: mezcla(5, 0, qV), op: 1 });
  o.boveda.girarRueda(t * 28);

  // Tarjeta a la izquierda cuyo saldo baja durante la succión (1.21..5.10)
  const qT = tramo(t, 0.15, 0.7, ease.back);
  o.tarjeta.poner({ x: mezcla(-260, 172, qT), y: 492, s: 0.44, r: -4, op: qT });
  const saldo = 12000 * (1 - tramo(t, tW, tI, ease.inOut));
  o.tarjeta.ponerSaldo(`$${formatoMiles(saldo)}`);

  // Billetes en arco hacia la ranura desde w1.21
  const origen = { x: 172, y: 492 };
  const ranura = puntoMundo(VB.x, VB.y, VB.s, 460, 520, 50, 286);
  o.billetes.forEach((b, i) => {
    const ini = tW + i * 0.36;
    volarBillete(b, (t - ini) / 0.85, origen, ranura, { arco: 95 + (i % 3) * 20, giro: 210, s0: 0.42, s1: 0.2, fase: i * 27 });
  });

  // Rótulo Cuenta Única del Tesoro Nacional en a2.56 y se pega a la bóveda en c3.77
  const qRot = tramo(t, tA - 0.04, tA + 0.28, ease.back);
  const qPega = tramo(t, tC - 0.04, tC + 0.25, ease.out);
  o.rotuloTesoro.poner({
    texto: 'CUENTA ÚNICA DEL TESORO',
    fondo: C.blanco,
    color: C.tinta,
    x: mezcla(360, 458, qPega),
    y: mezcla(804, 792, qPega),
    s: qRot,
    r: -1.5,
    op: qRot * (1 - tramo(t, tK - 0.1, tK + 0.1, ease.lineal)),
  });

  // Dígitos succionados hacia la bóveda con T16 (4.00..5.10)
  const enSuccion = t >= 3.95 && t <= tI + 0.15;
  o.saldoVolador.poner({
    x: 172,
    y: 520,
    op: enSuccion ? 1 : 0,
    efecto: { tipo: 'T16', modo: 'succion', t: Math.max(0, t - 4.0), dur: 0.95, tx: ranura.x - 172, ty: ranura.y - 520 },
  });

  // Puerta de la bóveda cierra con golpe exacto en k6.48
  const qP = tramo(t, tK - 0.22, tK, ease.in);
  o.puerta.poner({ x: mezcla(ranura.x - 240, ranura.x, qP), y: ranura.y, s: VB.s * 0.98, op: qP > 0.01 ? 1 : 0 });

  // Familia dentro de zona segura (y <= 820, encima de los subtítulos en y 872..960)
  const qFam = tramo(t, tK - 0.15, tK + 0.25, ease.back);
  o.familia[0].poner({ x: 112, y: mezcla(900, 742, qFam), s: 0.42, r: -3, op: qFam });
  o.familia[1].poner({ x: 196, y: mezcla(900, 748, qFam), s: 0.38, r: 3, op: qFam });
  o.nota.poner({ texto: 'NO A TU FAMILIA', fondo: C.blanco, color: C.rojo, x: 404, y: 782, s: qFam, r: -2, op: qFam });
  o.cruz.poner({ texto: '✗', fondo: C.rojo, color: C.blanco, x: 604, y: 782, s: mezcla(1.7, 1, qFam), r: 6, op: qFam });

  o.titular.poner(t);
  o.bomba.poner(t, tI - 0.04, { durBeat: A.duracion });
  o.subtitulos.poner(t);
}

export const beat16 = {
  id: 'beat_16',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(16, C.menta, construir, progreso);
    render(esc.api, tLocal);
    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.05],
      roll: { tIni: 4.0, tFin: 6.5, deg: 2.6, panY: -18 },
      punch: [{ t: tI - 0.04, amp: 0.07 }],
      sacudidas: [
        [tI - 0.04, 0.12, 10],
        [tK - 0.04, 0.20, 18],
      ],
    });
    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X1', color: C.violeta, dir: 'izq' },
      sale: { tipo: 'X3', color: C.cielo },
    });
  },
};
