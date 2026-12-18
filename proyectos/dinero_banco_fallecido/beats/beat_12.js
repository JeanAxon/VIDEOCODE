// Beat 12 — «¿Y SI NADIE RECLAMA?» · Acto 3 (menta · sobrio).
// Idea: tarjeta cubierta de polvo, calendario con telaraña y banco nervioso con gota de sudor.
import { C, obtenerPapel, crearTarjeta, crearPegatina } from '../utileria/papel2d.js';
import { crearBancoFachada, crearCalendario } from '../utileria/papelExtra.js';
import { ease, tramo, mezcla, sfxEn } from '../utileria/fx2d.js';
import { crearTitular, crearBomba, crearSubtitulos } from '../utileria/texto2d.js';
import { camaraCapas } from '../utileria/camara2d.js';
import { transicionBeat } from '../utileria/transiciones2d.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const A = ANCLAS.beat_12;
const SFX = sfxEn(12);
const tW = SFX.whoosh_entrada?.[0] ?? 0.96;
const tC1 = SFX.click_ui?.[0] ?? 2.04;
const tT = SFX.apriete_tuerca?.[0] ?? 3.00;
const tI = SFX.impacto_suave?.[0] ?? 4.08;
const tC2 = SFX.click_ui?.[1] ?? 5.16;

function construir(esc) {
  const { medio, heroe, frente } = esc.capas;
  const banco = crearBancoFachada(medio, { conSudor: true });
  const tarjeta = crearTarjeta(heroe, { saldo: '$12.000' });
  const cal = crearCalendario(frente, { mes: 'SIN USO', num: '?', colorCab: C.violeta, telarana: true });
  const interr = crearPegatina(frente, { fs: 68, relleno: '2px 24px 6px', radio: 18 });
  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular || '¿Y SI NADIE RECLAMA?',
    palabraAcento: 'NADIE',
    colorAcento: C.violeta,
    sobrio: true,
  });
  const bomba = crearBomba(esc.ui.bomba, {
    texto: '¿SE LO QUEDA?',
    fondo: C.violeta,
    color: C.blanco,
    fs: 60,
    x: 360,
    y: 294,
    rotFinal: -2.5,
  });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, 'beat_12', { colorBomba: { bg: C.violeta, fg: C.blanco } });
  return { banco, tarjeta, cal, interr, titular, bomba, subtitulos };
}

function render(o, t) {
  const qBan = tramo(t, 0.05, 0.65, ease.back);
  o.banco.poner({ x: 360, y: mezcla(460, 520, qBan), s: 0.92, r: -1.5, op: 1 });

  // Gota de sudor crece en tT (3.00) y cae en tC2 (5.16)
  const qGota = tramo(t, tT - 0.05, tT + 0.35, ease.back);
  const qCae = tramo(t, tC2 - 0.04, tC2 + 0.45, ease.in);
  o.banco.ponerSudor(qGota * (1 - qCae * 0.6), qCae * 62, 0.7 + qGota * 0.35);

  // Tarjeta polvorienta abajo-izquierda (dentro de y <= 840)
  const qTar = tramo(t, 0.2, 0.85, ease.back);
  o.tarjeta.congelar(0.55);
  o.tarjeta.poner({ x: 258, y: mezcla(920, 712, qTar), s: 0.64, r: -4, op: qTar });

  // Calendario con telaraña entra en w0.96
  const qCal = tramo(t, tW - 0.04, tW + 0.34, ease.back);
  o.cal.poner({ x: 544, y: mezcla(220, 696, qCal), s: 0.82, r: 5, op: qCal });

  // "?" sobre el banco en c2.04
  const qInt = tramo(t, tC1 - 0.03, tC1 + 0.22, ease.back);
  o.interr.poner({ texto: '?', fondo: C.blanco, color: C.violeta, x: 560, y: 416, s: qInt, r: 7, op: qInt });

  o.titular.poner(t);
  o.bomba.poner(t, tI - 0.04, {
    durBeat: A.duracion,
    efectoExtra: { tipo: 'T7', suave: true, t: Math.max(0, t - tI) },
  });
  o.subtitulos.poner(t);
}

export const beat12 = {
  id: 'beat_12',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(12, C.menta, construir, progreso);
    render(esc.api, tLocal);
    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.05],
      rot: [0.6, -0.6],
      foco: { tIni: tI - 0.04, tFin: A.duracion, blur: 4.5 },
      sacudidas: [[tI - 0.04, 0.12, 9]],
    });
    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X5', color: C.violeta },
      sale: { tipo: 'X6', foco: [360, 520] },
    });
  },
};
