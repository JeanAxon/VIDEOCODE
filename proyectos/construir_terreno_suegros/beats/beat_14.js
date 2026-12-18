// beat_14 — «REGULARIZAR» · Papel 2D Cinético (beatLadrillo + escena propia + ANCLAS)
// GUION: "¿Y si ya construiste sin papeles? Calma. Reúne tus comprobantes y pregunta a un notario qué figura existe en tu país para regularizar."
// Fase A: el personaje sube los 3 peldaños: habla, reúne comprobantes, llega a la notaría.
// Fase B (REGULARIZAR): cae el check verde sobre el peldaño 3.
// Fase C: el personaje asiente y el check late hasta el final.
// Elementos nombrados: comprobantes, notario, regularizar.
import { C, T_BOMBA, beatLadrillo, tiemposDe, tramo, ease, mezcla, clamp01, rect, texto, svgObj, circ } from '../utileria/ladrillos_base.js';
import { construirEscena, animarEscena } from '../utileria/escenaBeat.js';
import { crearPersonajeObra, crearEscalones3, crearEtiqueta, crearCheck } from '../utileria/ladrillos_props.js';

export const beat14 = beatLadrillo(14, {
  semilla: 14,
  fondo: C.cremaDorado,
  construir({ capas, sincro }) {
    const esc = construirEscena(capas, {
      numero: 14,
      prop: (p) => crearEscalones3(p),
      etiqueta: 'REGULARIZAR',
      semilla: 14,
    });
    const personaje = crearPersonajeObra(capas.heroe, { casco: false, camisa: C.azulLey });
    const habla = crearEtiqueta(capas.heroe, 'HABLA', { fs: 20, fondo: C.verde, color: C.blanco });
    const comprobantes = svgObj(capas.heroe, 110, 70, rect(4, 4, 102, 62, '#F3E7C2', { rx: 6 }) + texto(55, 39, 'COMPROBANTES', { fs: 14, color: C.tinta }), { sombra: 4 });
    const check = crearCheck(capas.frente, { d: 100, color: C.verde });
    return {
      ...esc,
      escalones: esc.elemento,
      personaje,
      habla,
      comprobantes,
      check,
      tB: T_BOMBA[14],
      T: tiemposDe(sincro, {
        calma: ['Calma', 2.09], reune: ['Reúne', 3.09], comprobantes: ['comprobantes', 3.51], notario: ['notario', 4.71], regularizar: ['regularizar.', 6.95],
      }),
    };
  },
  render(o, t, ctx) {
    const tBomba = Number.isFinite(ctx && ctx.tBomba) ? ctx.tBomba : T_BOMBA[14];
    const duracion = Number.isFinite(ctx && ctx.duracion) ? ctx.duracion : 7.9333;
    o.fondo.actualizar(t);
    o.motas.poner(t);
    animarEscena(o, t, { tBomba, duracion, x: 360, y: 660 });

    // El personaje sube los peldaños (entrada propia + ascenso continuo).
    const ent = clamp01(tramo(t, 0, 0.5, ease.lineal));
    const qSube = clamp01(tramo(t, 0.4, tBomba, ease.lineal));
    const ySube = mezcla(880, 300, qSube);
    o.personaje.gesto(qSube > 0.9 ? 'feliz' : 'calma');
    o.personaje.poner({ x: 360, y: ySube + (1 - ent) * 60, s: 0.6 * Math.max(0.01, ent), r: Math.sin(t * 2) * 1.5 });

    // Globo HABLA en el peldaño 1.
    const qHabla = clamp01(tramo(t, 0.7, 2.1, ease.lineal));
    o.habla.poner({ x: 360, y: 790 + (1 - ent) * 60 - 110, s: clamp01(qHabla * 3), op: clamp01(qHabla * 3) * (t < 2.2 ? 1 : 0) });

    // Carpeta de comprobantes en el peldaño 2.
    const qComp = clamp01(tramo(t, 1.9, 2.6, ease.lineal));
    o.comprobantes.poner({ x: 310, y: 610, s: clamp01(qComp * 3), r: -4 * qComp, op: clamp01(qComp * 3) });

    // Fase B: check verde REGULARIZAR sobre el peldaño 3.
    const qCheck = tramo(t, tBomba + 0.15, tBomba + 0.7, ease.lineal);
    o.check.poner({ x: 360, y: 480, s: clamp01(qCheck * 2.5), r: -6 * qCheck, op: clamp01(qCheck * 3) });
    o.check.trazar(clamp01(qCheck * 3));

    o.flash.poner(t, tBomba, { dur: 0.2, max: 0.4 });
    o.impacto.golpear(t, tBomba, { x: 360, y: 600, radio: 260 });
  },
});
