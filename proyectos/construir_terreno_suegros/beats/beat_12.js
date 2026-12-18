// beat_12 — «DONACIÓN» · Papel 2D Cinético (beatLadrillo + escena propia + ANCLAS)
// GUION: "¿Cómo se protege Luis? Papel uno: dividir el lote o crear un condominio. Papel dos: una donación o compraventa ante notario."
// Fase A: a la izquierda el terreno dividido en dos lotes; a la derecha la escritura.
// Fase B (DONACIÓN): la llave pasa de mano sobre la escritura y dos sellos verdes con check se estampan.
// Fase C: los lotes y la escritura quedan estables, con confeti discreto.
// Elementos nombrados: papel uno, dividir lote, condominio, papel dos, donación, compraventa, notario.
import { C, T_BOMBA, beatLadrillo, tiemposDe, tramo, ease, mezcla, clamp01, crearParticulas } from '../utileria/ladrillos_base.js';
import { construirEscena, animarEscena } from '../utileria/escenaBeat.js';
import { crearTerrenoDividido, crearEscrituraNotarial, crearLlave, crearMano, crearCheck, crearEtiqueta } from '../utileria/ladrillos_props.js';

export const beat12 = beatLadrillo(12, {
  semilla: 12,
  fondo: C.mentaSolucion,
  construir({ capas, sincro }) {
    const esc = construirEscena(capas, {
      numero: 12,
      prop: (p) => crearTerrenoDividido(p),
      etiqueta: 'DONACIÓN',
      semilla: 12,
    });
    const escritura = crearEscrituraNotarial(capas.heroe);
    const llave = crearLlave(capas.heroe);
    const mano = crearMano(capas.heroe);
    const check1 = crearCheck(capas.heroe, { d: 96, color: C.verde });
    const check2 = crearCheck(capas.heroe, { d: 96, color: C.verde });
    const confeti = crearParticulas(capas.frente, 16, 'cuadro', { colores: [C.verde, C.amarillo, C.blanco] });
    return {
      ...esc,
      terreno: esc.elemento,
      escritura,
      llave,
      mano,
      check1,
      check2,
      confeti,
      tB: T_BOMBA[12],
      T: tiemposDe(sincro, {
        papel1: ['Papel', 1.79], uno: ['uno:', 1.95], dividir: ['dividir', 2.57], lote: ['lote', 3.11], condominio: ['condominio', 3.89],
        papel2: ['Papel', 4.73], dos: ['dos:', 5.13], donacion: ['donación', 5.77], compraventa: ['compraventa', 6.55], notario: ['notario.', 7.2],
      }),
    };
  },
  render(o, t, ctx) {
    const tBomba = Number.isFinite(ctx && ctx.tBomba) ? ctx.tBomba : T_BOMBA[12];
    const duracion = Number.isFinite(ctx && ctx.duracion) ? ctx.duracion : 8.2333;
    const T = o.T;
    o.fondo.actualizar(t);
    o.motas.poner(t);
    animarEscena(o, t, { tBomba, duracion, x: 300, y: 600 });

    // Papel dos: escritura notarial a la derecha.
    const sEscritura = 0.6 * clamp01(tramo(t, 0.4, 1.1, ease.lineal));
    o.escritura.poner({ x: 500, y: 540, s: sEscritura * (1 + 0.05 * Math.sin(t * 2)), r: Math.sin(t * 1.5) * 1.5 });

    // La llave pasa de mano sobre la escritura.
    const qLlave = clamp01(tramo(t, T.donacion, T.notario, ease.lineal));
    o.mano.poner({ x: 560 + qLlave * 40, y: 620 + Math.sin(t * 2) * 2, s: 0.5 * (0.4 + 0.6 * qLlave), r: -8 * qLlave, op: clamp01(qLlave * 2) });
    o.llave.poner({ x: 620 + qLlave * 30, y: 595 + Math.sin(t * 2) * 2, s: 0.45 * (0.4 + 0.6 * qLlave), r: 12 * qLlave, op: clamp01(qLlave * 2) });

    // Dos sellos verdes con check: uno sobre cada lote/escritura.
    const qC1 = tramo(t, tBomba, tBomba + 0.4, ease.lineal);
    const qC2 = tramo(t, tBomba + 0.35, tBomba + 0.75, ease.lineal);
    o.check1.poner({ x: 250, y: 440, s: clamp01(qC1 * 2.5), r: -5 * qC1, op: clamp01(qC1 * 3) });
    o.check1.trazar(clamp01(qC1 * 3));
    o.check2.poner({ x: 540, y: 410, s: clamp01(qC2 * 2.5), r: 5 * qC2, op: clamp01(qC2 * 3) });
    o.check2.trazar(clamp01(qC2 * 3));

    // Confeti discreto en la donación.
    if (t >= tBomba && t < tBomba + 0.6) {
      o.confeti.poner(t, tBomba, { origen: { x: 360, y: 470 }, vel: [200, 400], ang: [-Math.PI, 0], vida: 0.8, semilla: 22, escala: 1.2 });
    }
    o.flash.poner(t, tBomba, { dur: 0.2, max: 0.4 });
    o.impacto.golpear(t, tBomba, { x: 360, y: 500, radio: 260 });
  },
});
