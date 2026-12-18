// Beat 15 — «CINCO AÑOS O DIEZ AÑOS» · Acto 3 (menta).
// Idea: dos relojes de arena (5 años saldo chico ¼ sueldo básico; 10 años saldo mayor) + flip Solari 5 / 10.
import { C, obtenerPapel, crearPegatina } from '../utileria/papel2d.js';
import { crearRelojArena } from '../utileria/papelExtra.js';
import { ease, tramo, mezcla, sfxEn, crearParticulas } from '../utileria/fx2d.js';
import { crearTitular, crearBomba, crearFlipSolari, crearSubtitulos } from '../utileria/texto2d.js';
import { camaraCapas } from '../utileria/camara2d.js';
import { transicionBeat } from '../utileria/transiciones2d.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const A = ANCLAS.beat_15;
const SFX = sfxEn(15);
const tC1 = SFX.click_ui?.[0] ?? 0.94;
const tA = SFX.anillo_tintineo?.[0] ?? 2.00;
const tW = SFX.whoosh_entrada?.[0] ?? 2.93;
const tI = SFX.impacto_suave?.[0] ?? 3.99;
const tC2 = SFX.click_ui?.[1] ?? 5.05;

function construir(esc) {
  const { heroe, frente } = esc.capas;
  const reloj5 = crearRelojArena(heroe, { etiqueta: '5 AÑOS', colorArena: C.naranja });
  const reloj10 = crearRelojArena(heroe, { etiqueta: '10 AÑOS', colorArena: C.violeta });
  const solari = crearFlipSolari(frente, { texto: '5/10', fs: 44 });
  const monedas = crearParticulas(frente, 5, 'moneda');
  const etiq5 = crearPegatina(frente, { fs: 26, relleno: '6px 16px 8px', radio: 14 });
  const etiq10 = crearPegatina(frente, { fs: 28, relleno: '6px 18px 8px', radio: 14 });
  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular || 'CINCO AÑOS O DIEZ AÑOS',
    palabraAcento: 'DIEZ',
    colorAcento: C.violeta,
  });
  const bomba = crearBomba(esc.ui.bomba, {
    texto: '5 / 10',
    fondo: C.violeta,
    color: C.blanco,
    fs: 68,
    x: 360,
    y: 292,
    rotFinal: -2.5,
  });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, 'beat_15', { colorBomba: { bg: C.violeta, fg: C.blanco } });
  return { reloj5, reloj10, solari, monedas, etiq5, etiq10, titular, bomba, subtitulos };
}

function render(o, t) {
  // Flip Solari arriba del héroe en 0.12 s (se oculta al entrar la bomba)
  o.solari.poner(t, { t0: 0.12, x: 360, y: 298, s: 1, op: t < tI - 0.08 ? 1 : 0 });

  // Reloj 5 años entra en c0.94
  const qR5 = tramo(t, tC1 - 0.06, tC1 + 0.28, ease.back);
  o.reloj5.arena(tramo(t, tC1, A.duracion, ease.lineal));
  o.reloj5.poner({ x: 196, y: mezcla(920, 560, qR5), s: 1.02, r: -3, op: Math.max(0.2, qR5) });

  // Monedas caen en a2.00 sobre el reloj de 5 años
  o.monedas.poner(t, tA - 0.04, { origen: { x: 196, y: 400 }, vel: [90, 210], ang: [-2.2, -0.9], g: 760, vida: 0.75, semilla: 15 });

  // Reloj 10 años entra tras whip w2.93 y golpea en i3.99
  const qR10 = tramo(t, tW - 0.04, tW + 0.32, ease.back);
  const qGolpe10 = tramo(t, tI - 0.04, tI + 0.22, ease.back);
  o.reloj10.arena(tramo(t, tW, A.duracion, ease.lineal));
  o.reloj10.poner({
    x: 520,
    y: mezcla(920, 550, qR10),
    s: 1.12 * (1 + Math.sin(qGolpe10 * Math.PI) * 0.12),
    r: 3,
    op: qR10,
  });

  // Etiquetas sin valor en dólares del salario básico (rigor H8)
  const qE5 = tramo(t, tC2 - 0.04, tC2 + 0.22, ease.back);
  o.etiq5.poner({ texto: '¼ SUELDO BÁSICO', fondo: C.blanco, color: C.tinta, x: 196, y: 774, s: qE5, r: -2, op: qE5 });
  const qE10 = tramo(t, tI + 0.08, tI + 0.34, ease.back);
  o.etiq10.poner({ texto: 'SALDO MAYOR', fondo: C.verde, color: C.tinta, x: 520, y: 774, s: qE10, r: 2, op: qE10 });

  o.titular.poner(t);
  o.bomba.poner(t, tI - 0.04, { durBeat: A.duracion });
  o.subtitulos.poner(t);
}

export const beat15 = {
  id: 'beat_15',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(15, C.menta, construir, progreso);
    render(esc.api, tLocal);
    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.05],
      rot: [-0.6, 0.6],
      whip: { t: tW - 0.04, dir: 1, amp: 200, dur: 0.20 },
      punch: [{ t: tI - 0.04, amp: 0.07 }],
      sacudidas: [[tI - 0.04, 0.12, 11]],
    });
    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X2', color: C.blanco },
      sale: { tipo: 'X1', color: C.violeta, dir: 'izq' },
    });
  },
};
