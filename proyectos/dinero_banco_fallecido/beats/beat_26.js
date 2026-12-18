// Beat 26 — «DEJA TU LISTA DE BANCOS» · Acto 6 (durazno · cierre cálido).
// Idea: familia naranja recibe lista con los 5 chips reales de bancos marcándose uno a uno + corazón discreto en i5.75.
import { C, obtenerPapel, crearPegatina } from '../utileria/papel2d.js';
import { crearSilueta, crearChipBanco } from '../utileria/papelExtra.js';
import { ease, tramo, mezcla, sfxEn } from '../utileria/fx2d.js';
import { crearTitular, crearBomba, crearSubtitulos } from '../utileria/texto2d.js';
import { camaraCapas } from '../utileria/camara2d.js';
import { transicionBeat } from '../utileria/transiciones2d.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const A = ANCLAS.beat_26;
const SFX = sfxEn(26);
const tC = SFX.click_ui?.[0] ?? 2.95;
const tI = SFX.impacto_suave?.[0] ?? 5.75;
const tBomba = Math.max(2.9, A.tBomba - 0.05);

function construir(esc) {
  const { medio, heroe, frente } = esc.capas;
  const fam1 = crearSilueta(medio, { color: C.naranja });
  const fam2 = crearSilueta(medio, { color: C.naranja });
  const chips = [
    crearChipBanco(heroe, { banco: 'pichincha', nombre: 'PICHINCHA', ancho: 310 }),
    crearChipBanco(heroe, { banco: 'guayaquil', nombre: 'GUAYAQUIL', ancho: 310 }),
    crearChipBanco(heroe, { banco: 'bbva', nombre: 'BBVA', ancho: 280 }),
    crearChipBanco(heroe, { banco: 'banorte', nombre: 'BANORTE', ancho: 280 }),
    crearChipBanco(heroe, { banco: 'banamex', nombre: 'BANAMEX', ancho: 280 }),
  ];
  const corazon = crearPegatina(frente, { fs: 42, relleno: '8px 24px 10px', radio: 24 });
  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular || 'DEJA TU LISTA DE BANCOS',
    palabraAcento: 'LISTA',
    colorAcento: C.naranja,
  });
  const bomba = crearBomba(esc.ui.bomba, {
    texto: 'UNA LISTA',
    fondo: C.naranja,
    color: C.tinta,
    fs: 64,
    x: 360,
    y: 292,
    rotFinal: -2.5,
  });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, 'beat_26', { colorBomba: { bg: C.naranja, fg: C.tinta } });
  return { fam1, fam2, chips, corazon, titular, bomba, subtitulos };
}

function render(o, t) {
  // Siluetas de familia cálidas a la izquierda
  const qFam = tramo(t, 0.15, 0.85, ease.back);
  o.fam1.poner({ x: 112, y: 646, s: 0.72 * qFam, r: -3, op: qFam });
  o.fam2.poner({ x: 204, y: 676, s: 0.62 * qFam, r: 3, op: qFam });

  // Lista vertical de 5 chips de bancos reales (x = 468, y = 412..780)
  const qEnt = tramo(t, tI - 0.04, tI + 0.35, ease.back);
  o.chips.forEach((ch, i) => {
    const q = tramo(t, 0.35 + i * 0.25, 0.7 + i * 0.25, ease.back);
    ch.marcar(t >= tC - 0.04 + i * 0.42);
    ch.poner({
      x: mezcla(472, 438, qEnt),
      y: 416 + i * 90,
      s: 0.88 * q,
      r: i % 2 ? 1.2 : -1.2,
      op: q,
    });
  });

  // Corazón discreto en la entrega (i5.75)
  const qCor = tramo(t, tI - 0.04, tI + 0.28, ease.back);
  o.corazon.poner({ texto: '❤ EL MEJOR REGALO', fondo: C.blanco, color: C.rojo, x: 248, y: 806, s: mezcla(1.35, 0.88, qCor), r: -3, op: qCor });

  o.titular.poner(t);
  o.bomba.poner(t, tBomba, { durBeat: A.duracion });
  o.subtitulos.poner(t);
}

export const beat26 = {
  id: 'beat_26',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(26, C.durazno, construir, progreso);
    render(esc.api, tLocal);
    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.04],
      rot: [-0.4, 0.4],
      pullBack: true,
      sacudidas: [[tI - 0.04, 0.12, 9]],
    });
    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X3', color: C.durazno },
      sale: { tipo: 'X6', foco: [360, 560] },
    });
  },
};
