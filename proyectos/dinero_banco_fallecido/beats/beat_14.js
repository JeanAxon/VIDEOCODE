// Beat 14 — «PASAN LOS AÑOS» · Acto 3 (menta).
// Idea: calendario con hojas volando, bomba AÑOS con tic-tac T17 que se dispersa (T16), tarjeta se vuelve fantasma.
import { C, obtenerPapel, crearTarjeta, crearPegatina } from '../utileria/papel2d.js';
import { crearCalendario } from '../utileria/papelExtra.js';
import { ease, tramo, mezcla, sfxEn, crearParticulas } from '../utileria/fx2d.js';
import { crearTitular, crearBomba, crearSubtitulos } from '../utileria/texto2d.js';
import { camaraCapas } from '../utileria/camara2d.js';
import { transicionBeat } from '../utileria/transiciones2d.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const A = ANCLAS.beat_14;
const SFX = sfxEn(14);
const tW = SFX.whoosh_entrada?.[0] ?? 0.68;
const tC1 = SFX.click_ui?.[0] ?? 1.37;
const tR = SFX.rebote_agua?.[0] ?? 2.05;
const tI = SFX.impacto_suave?.[0] ?? 2.82;
const tC2 = SFX.click_ui?.[1] ?? 3.58;
const tBomba = Math.max(0.25, A.tBomba - 0.05);

function construir(esc) {
  const { medio, heroe, frente } = esc.capas;
  const tarjeta = crearTarjeta(medio, { saldo: '$12.000' });
  const cal = crearCalendario(heroe, { mes: 'AÑOS', num: '1', colorCab: C.violeta });
  const hojas = crearParticulas(frente, 14, 'papel', { colores: ['#FFFFFF', C.lila, C.durazno] });
  const aviso = crearPegatina(frente, { fs: 38, relleno: '6px 22px 8px', radio: 16 });
  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular || 'PASAN LOS AÑOS',
    palabraAcento: 'AÑOS',
    colorAcento: C.violeta,
  });
  const bomba = crearBomba(esc.ui.bomba, {
    texto: 'AÑOS',
    fondo: C.violeta,
    color: C.blanco,
    fs: 74,
    x: 360,
    y: 294,
    rotFinal: -3,
  });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, 'beat_14', { colorBomba: { bg: C.violeta, fg: C.blanco } });
  return { tarjeta, cal, hojas, aviso, titular, bomba, subtitulos };
}

function render(o, t) {
  // Calendario cambia de número conforme pasan los años
  const anio = t < tW ? '1' : t < tC1 ? '3' : t < tR ? '5' : t < tI ? '8' : '10';
  o.cal.ponerNumero(anio);
  const qCal = tramo(t, 0.0, 0.35, ease.back);
  const pulso = t >= tC1 && t < tC1 + 0.2 ? 1.12 : 1.0;
  o.cal.poner({ x: 245, y: 548, s: 1.04 * mezcla(0.82, 1, qCal) * pulso, r: -4, op: 1 });

  // Hojas volando desde w0.68 y c1.37
  o.hojas.poner(t, tW - 0.04, { origen: { x: 260, y: 490 }, vel: [160, 360], ang: [-2.4, -0.3], g: 380, vida: 1.2, semilla: 14 });

  // Tarjeta se vuelve fantasma en i2.82 y sale de cuadro en c3.58
  const qFan = tramo(t, tI - 0.05, tI + 0.45, ease.out);
  const qSale = tramo(t, tC2 - 0.04, A.duracion - 0.15, ease.in);
  o.tarjeta.congelar(qFan * 0.85);
  o.tarjeta.poner({
    x: mezcla(462, 880, qSale),
    y: 668,
    s: 0.66,
    r: mezcla(3, 12, qSale),
    op: mezcla(1, 0.42, qFan) * (1 - qSale * 0.85),
  });

  // Aviso «NADIE APARECE» en r2.05
  const qAv = tramo(t, tR - 0.04, tR + 0.22, ease.back);
  o.aviso.poner({ texto: 'NADIE APARECE', fondo: C.blanco, color: C.tinta, x: 468, y: 472, s: qAv, r: 3, op: qAv });

  o.titular.poner(t);
  // Bomba AÑOS: entra en tBomba, hace tic-tac T17, y se dispersa con T16 en i2.82
  const efectoBomba =
    t >= tI - 0.04
      ? { tipo: 'T16', modo: 'dispersion', t: t - (tI - 0.04), dur: 0.7 }
      : { tipo: 'T17', t: Math.max(0, t - tBomba) };
  const opBomba = t >= tI - 0.04 ? 1 - tramo(t, tI + 0.25, tI + 0.55, ease.out) : 1;
  o.bomba.poner(t, tBomba, { durBeat: A.duracion, efectoExtra: efectoBomba, opExtra: opBomba });
  o.subtitulos.poner(t);
}

export const beat14 = {
  id: 'beat_14',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(14, C.menta, construir, progreso);
    render(esc.api, tLocal);
    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.06],
      rot: [1.2, -1.2],
      sacudidas: [[tI - 0.04, 0.12, 10]],
    });
    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X1', color: C.menta, dir: 'abajo' },
      sale: { tipo: 'X2', color: C.blanco },
    });
  },
};
