// beat_06 — «FALTEN» · Papel 2D Cinético (beatLadrillo + escena propia + ANCLAS)
// GUION: "Pero ni siquiera hace falta pelear. Basta con que sus suegros falten."
// Fase A: foto familiar con corazones (todo bien). Fase B (FALTEN): nube oscura cubre la foto y cae el sobre lacrado HERENCIA.
// Fase C: el lacre se rompe y aparecen documentos; el reloj marca el tiempo que pasa.
// Elementos nombrados: suegros, falten (herencia).
import { C, T_BOMBA, beatLadrillo, tiemposDe, tramo, ease, mezcla, clamp01, circ, linea, svgObj, rect } from '../utileria/ladrillos_base.js';
import { construirEscena, animarEscena } from '../utileria/escenaBeat.js';
import { crearFotoYTestamento, crearNube, crearEtiqueta } from '../utileria/ladrillos_props.js';

export const beat06 = beatLadrillo(6, {
  semilla: 6,
  fondo: C.arenaTrampa,
  construir({ capas, sincro }) {
    const esc = construirEscena(capas, {
      numero: 6,
      prop: (p) => crearFotoYTestamento(p),
      etiqueta: 'FALTEN',
      semilla: 6,
    });
    const nube = crearNube(capas.frente, { color: '#3A404A', w: 320 });
    const reloj = svgObj(
      capas.frente,
      120,
      120,
      circ(60, 60, 44, '#F3E7C2', { trazo: 5 }) + circ(60, 60, 36, 'none', { trazo: 3 }) +
      linea(60, 60, 60, 28, C.tinta, { ancho: 4 }) + circ(60, 60, 5, C.tinta, { trazo: 0 }),
      { sombra: 4 }
    );
    const sobre = crearEtiqueta(capas.frente, 'HERENCIA', { fs: 24, fondo: C.rojo, color: C.blanco });
    return {
      ...esc,
      nube,
      reloj,
      sobre,
      tB: T_BOMBA[6],
      T: tiemposDe(sincro, {
        pelear: ['pelear.', 1.45], basta: ['Basta', 2.17], falten: ['falten.', 3.33],
      }),
    };
  },
  render(o, t, ctx) {
    const tBomba = Number.isFinite(ctx && ctx.tBomba) ? ctx.tBomba : T_BOMBA[6];
    const duracion = Number.isFinite(ctx && ctx.duracion) ? ctx.duracion : 4;
    o.fondo.actualizar(t);
    o.motas.poner(t);
    animarEscena(o, t, { tBomba, duracion, x: 360, y: 580 });

    // Foto familiar: corazones flotan mientras no pasa nada.
    o.elemento.flotarCorazones(t, t < tBomba + 0.5 ? 1 : 0.15);

    // Fase B: la nube oscura cubre la foto y cae el sobre HERENCIA.
    const qNube = tramo(t, tBomba, tBomba + 0.9, ease.lineal);
    o.elemento.nublar(t, clamp01(qNube * 1.4));
    o.nube.poner({
      x: mezcla(-180, 540, qNube),
      y: 430 + Math.sin(t * 1.4) * 4,
      s: 0.8 + 0.1 * Math.sin(t * 3),
      op: clamp01(qNube * 2),
    });
    const qSobre = tramo(t, tBomba + 0.15, tBomba + 0.7, ease.lineal);
    o.sobre.poner({ x: 360, y: 720 + Math.sin(t * 2) * 3, s: clamp01(qSobre * 2.5), r: -4 * qSobre, op: clamp01(qSobre * 2) });

    // Fase C: el lacre se rompe y los documentos asoman (vida continua hasta el final).
    const qAbre = tramo(t, tBomba + 0.45, duracion, ease.lineal);
    if (qAbre > 0.001) o.elemento.abrirSobre(clamp01(qAbre));

    // Reloj: manecilla gira continuo (tictac_reloj).
    o.reloj.poner({ x: 600, y: 410, s: 0.55, r: t * 75 });
    o.flash.poner(t, tBomba, { dur: 0.2, max: 0.35 });
    o.impacto.golpear(t, tBomba, { x: 360, y: 580, radio: 240 });
  },
});
