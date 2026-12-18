// Beat 02 — «EL BANCO NO SE LO QUEDA» · Acto 1 (durazno).
// Idea: fachada del banco levanta las manos con cartel NO; detrás asoma la sombra de la bóveda violeta con "?".
import { C, obtenerPapel, crearPegatina } from '../utileria/papel2d.js';
import { crearBancoFachada, crearSombraBoveda } from '../utileria/papelExtra.js';
import { ease, tramo, mezcla, sfxEn } from '../utileria/fx2d.js';
import { crearTitular, crearBomba, crearSubtitulos } from '../utileria/texto2d.js';
import { camaraCapas } from '../utileria/camara2d.js';
import { transicionBeat } from '../utileria/transiciones2d.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const A = ANCLAS.beat_02;
const SFX = sfxEn(2);
const tC = SFX.click_ui?.[0] ?? 2.45;
const tW = SFX.whoosh_entrada?.[0] ?? 4.75;
const tBomba = Math.max(0.5, A.tBomba - 0.05);

function construir(esc) {
  const { medio, heroe, frente } = esc.capas;
  const sombra = crearSombraBoveda(medio);
  const banco = crearBancoFachada(heroe, { conManos: true });
  const cartelNo = crearPegatina(frente, { fs: 62, relleno: '6px 28px 8px', radio: 18 });
  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular || 'EL BANCO NO SE LO QUEDA',
    palabraAcento: 'NO',
    colorAcento: C.rojo,
  });
  const bomba = crearBomba(esc.ui.bomba, {
    texto: 'ALGUIEN MÁS',
    fondo: C.violeta,
    color: C.blanco,
    fs: 60,
    x: 360,
    y: 292,
    rotFinal: -2.5,
  });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, 'beat_02', { colorBomba: { bg: C.violeta, fg: C.blanco } });
  return { sombra, banco, cartelNo, titular, bomba, subtitulos };
}

function render(o, t) {
  const qBan = tramo(t, 0.0, 0.7, ease.back);
  const qAparta = tramo(t, tW - 0.04, tW + 0.45, ease.inOut);
  o.banco.manosArriba(tramo(t, 1.5, 2.35, ease.back));
  o.banco.poner({
    x: mezcla(360, 210, qAparta),
    y: mezcla(860, 580, qBan),
    s: mezcla(0.95, 0.76, qAparta),
    r: mezcla(-2, -6, qAparta),
    op: 1,
  });

  // Cartel "NO" fijo en c2.45
  const qNo = tramo(t, tC - 0.04, tC + 0.22, ease.back);
  o.cartelNo.poner({
    texto: 'NO',
    fondo: C.rojo,
    color: C.blanco,
    x: mezcla(360, 210, qAparta),
    y: 740,
    s: qNo * mezcla(1, 0.85, qAparta),
    r: -5,
    op: qNo,
  });

  // Sombra de bóveda violeta con "?" asoma en bomba y entra grande en w4.75 (sin decir "Estado" aún)
  const qAsoma = tramo(t, tBomba - 0.1, tBomba + 0.5, ease.back);
  const qEntra = tramo(t, tW - 0.04, tW + 0.45, ease.back);
  const pulso = t > tW + 0.5 ? 1 + Math.sin((t - tW) * 3.5) * 0.03 : 1;
  o.sombra.poner({
    x: mezcla(580, 454, qEntra),
    y: mezcla(620, 588, qEntra),
    s: mezcla(0.55, 0.94, qEntra) * pulso,
    r: mezcla(8, 3, qEntra),
    op: Math.max(qAsoma * 0.75, qEntra),
  });

  o.titular.poner(t);
  o.bomba.poner(t, tBomba, { durBeat: A.duracion });
  o.subtitulos.poner(t);
}

export const beat02 = {
  id: 'beat_02',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(2, C.durazno, construir, progreso);
    render(esc.api, tLocal);
    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.05],
      rot: [0.6, -0.6],
      foco: { tIni: tBomba, tFin: tW, blur: 4.5 },
      sacudidas: [[tBomba, 0.10, 9]],
    });
    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X1', color: C.violeta, dir: 'der' },
      sale: { tipo: 'X6', foco: [360, 520] },
    });
  },
};
