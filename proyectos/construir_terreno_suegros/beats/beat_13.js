// beat_13 — «SUPERFICIE» · Papel 2D Cinético (beatLadrillo + escena propia + ANCLAS)
// GUION: "Y el papel tres, el que casi nadie conoce: el derecho de superficie. El terreno sigue siendo de ellos, pero la construcción queda a tu nombre."
// Fase A: el candado #3 negro con «???» y la llave dorada que se acerca.
// Fase B (SUPERFICIO): la llave gira, el candado se abre y aparece la casa en dos capas (terreno suyo / construcción tuya).
// Fase C: las dos capas flotan en armonía con halo dorado hasta el final.
// Elementos nombrados: papel tres, derecho de superficie, terreno, construcción.
import { C, T_BOMBA, beatLadrillo, tiemposDe, tramo, ease, mezcla, clamp01, rect, circ, texto, poligono, svgObj, linea } from '../utileria/ladrillos_base.js';
import { construirEscena, animarEscena } from '../utileria/escenaBeat.js';
import { crearCandado, crearLlave, crearEtiqueta } from '../utileria/ladrillos_props.js';

export const beat13 = beatLadrillo(13, {
  semilla: 13,
  fondo: C.mentaSolucion,
  construir({ capas, sincro }) {
    const esc = construirEscena(capas, {
      numero: 13,
      prop: (p) => crearCandado(p, { color: C.tinta, etiqueta: '???', sombra: 7 }),
      etiqueta: 'SUPERFICIE',
      semilla: 13,
    });
    const llave = crearLlave(capas.heroe);
    const etiquetaSuelo = crearEtiqueta(capas.frente, 'TERRENO: SUYO', { fs: 18, fondo: C.azulLey, color: C.blanco });
    const etiquetaConstruccion = crearEtiqueta(capas.frente, 'CONSTRUCCIÓN: TUYA', { fs: 18, fondo: C.dorado, color: C.tinta });
    const svgBase = svgObj(capas.heroe, 240, 120, rect(4, 4, 232, 92, C.azulLey, { rx: 8 }), { sombra: 4 });
    const svgCasa = svgObj(
      capas.heroe,
      170,
      120,
      rect(4, 4, 162, 80, C.dorado, { rx: 6 }) + poligono([[4, 4], [85, -26], [166, 4]], C.techo) + rect(60, 42, 50, 42, C.vidrio, { rx: 4 }),
      { sombra: 5 }
    );
    return {
      ...esc,
      candado: esc.elemento,
      llave,
      svgBase,
      svgCasa,
      etiquetaSuelo,
      etiquetaConstruccion,
      tB: T_BOMBA[13],
      T: tiemposDe(sincro, {
        papel: ['papel', 0.39], tres: ['tres,', 0.57], derecho: ['derecho', 2.85], superficie: ['superficie.', 3.29],
        terreno: ['terreno', 4.39], construccion: ['construcción', 6.33], nombre: ['nombre.', 7.33],
      }),
    };
  },
  render(o, t, ctx) {
    const tBomba = Number.isFinite(ctx && ctx.tBomba) ? ctx.tBomba : T_BOMBA[13];
    const duracion = Number.isFinite(ctx && ctx.duracion) ? ctx.duracion : 8;
    o.fondo.actualizar(t);
    o.motas.poner(t);
    animarEscena(o, t, { tBomba, duracion, x: 360, y: 560 });

    // Llave dorada que gira hacia la cerradura.
    const qLlave = clamp01(tramo(t, tBomba, tBomba + 0.7, ease.lineal));
    o.llave.poner({ x: mezcla(220, 350, qLlave), y: 560, s: 0.7, r: mezcla(50, -25, qLlave) });

    // Fase B: el candado se abre (el arco salta hacia arriba) y aparece la casa en dos capas.
    const qAbre = clamp01(tramo(t, tBomba + 0.1, tBomba + 0.55, ease.lineal));
    o.candado.P.arco.poner({ x: 360, y: 523 - 22 * qAbre, s: mezcla(1, 0.05, qAbre), r: -40 * qAbre });
    const qCasa = tramo(t, tBomba + 0.45, duracion, ease.lineal);
    const sCasa = clamp01(qCasa * 2);
    // Base: terreno sigue siendo de ellos.
    o.svgBase.poner({ x: 260, y: 690, s: sCasa, r: Math.sin(t * 2) * 1, op: sCasa });
    o.etiquetaSuelo.poner({ x: 376, y: 720 + Math.sin(t * 2) * 2, s: sCasa * (1 + 0.1 * Math.sin(t * 3)), op: sCasa });
    // Casa flotante: la construcción queda a tu nombre.
    const casaY = 540 - Math.sin(t * 1.6) * 6;
    o.svgCasa.poner({ x: 360, y: casaY, s: sCasa * 0.9, r: -Math.sin(t * 1.4) * 2, op: sCasa });
    o.etiquetaConstruccion.poner({ x: 360, y: 455 + Math.sin(t * 1.6) * 2, s: sCasa * (1 + 0.1 * Math.sin(t * 3)), r: Math.sin(t * 1.1) * 1.5, op: sCasa });

    o.flash.poner(t, tBomba, { dur: 0.2, max: 0.45 });
    o.impacto.golpear(t, tBomba, { x: 360, y: 560, radio: 280 });
  },
});
