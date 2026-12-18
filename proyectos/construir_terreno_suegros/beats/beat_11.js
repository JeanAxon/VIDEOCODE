// beat_11 — «REGLA» · Papel 2D Cinético (beatLadrillo + escena propia + ANCLAS)
// GUION: "Y no pasa solo en México. En Estados Unidos, Colombia, Perú o Ecuador la regla es la misma: solo es tuyo lo que está inscrito a tu nombre."
// Fase A: mapa con 4 pines que caen (EE. UU., México, Colombia, Perú/Ecuador).
// Fase B (REGLA): trazo azul une los pines y aparece una casita sobre cada uno.
// Fase C: ondas concéntricas pulsan alrededor de los pines hasta el final.
// Elementos nombrados: México, Estados Unidos, Colombia, Perú, Ecuador, regla, inscrito.
import { C, T_BOMBA, beatLadrillo, tiemposDe, tramo, ease, mezcla, clamp01, crearAnillo } from '../utileria/ladrillos_base.js';
import { construirEscena, animarEscena } from '../utileria/escenaBeat.js';
import { crearMapaPaises, crearEtiqueta } from '../utileria/ladrillos_props.js';

export const beat11 = beatLadrillo(11, {
  semilla: 11,
  fondo: C.celesteMapa,
  construir({ capas, sincro }) {
    const esc = construirEscena(capas, {
      numero: 11,
      prop: (p) => crearMapaPaises(p),
      etiqueta: 'REGLA',
      semilla: 11,
    });
    const inscrito = crearEtiqueta(capas.frente, 'INSCRITO A TU NOMBRE', { fs: 20, fondo: C.verde, color: C.blanco });
    const ondas = crearAnillo(capas.frente, { color: C.azulLey, grosor: 5 });
    return {
      ...esc,
      mapa: esc.elemento,
      inscrito,
      ondas,
      tB: T_BOMBA[11],
      T: tiemposDe(sincro, {
        mexico: ['México', 0.95], estados: ['Estados', 1.93], unidos: ['Unidos,', 2.15], colombia: ['Colombia', 2.75],
        peru: ['Perú', 3.29], ecuador: ['Ecuador', 3.81], inscrito: ['inscrito', 6.79],
      }),
    };
  },
  render(o, t, ctx) {
    const tBomba = Number.isFinite(ctx && ctx.tBomba) ? ctx.tBomba : T_BOMBA[11];
    const duracion = Number.isFinite(ctx && ctx.duracion) ? ctx.duracion : 8;
    o.fondo.actualizar(t);
    o.motas.poner(t);
    animarEscena(o, t, { tBomba, duracion, x: 360, y: 520 });

    // Pines caen uno a uno: EE. UU., México, Colombia, Perú/Ecuador.
    const pins = ['pin0', 'pin1', 'pin2', 'pin3'];
    const tPins = [0.5, 1.1, 1.7, 2.3];
    pins.forEach((name, i) => {
      const q = clamp01(tramo(t, tPins[i], tPins[i] + 0.35, ease.lineal));
      o.mapa.P[name].poner({ x: o.mapa.P[name].cx, y: o.mapa.P[name].cy, s: 0.7 + 0.5 * ease.back(q), r: Math.sin(t * 4 + i) * 3, op: clamp01(q * 4) });
    });

    // Trazo azul que une los pines: la regla es la misma en todos.
    const trazo = o.mapa.svg.querySelector('[data-p="trazo"]');
    const qTrazo = tramo(t, tBomba, tBomba + 0.9, ease.lineal);
    if (trazo) trazo.setAttribute('stroke-dashoffset', (600 * (1 - qTrazo)).toFixed(1));

    // Casita sobre cada pin.
    [0, 1, 2, 3].forEach((i) => {
      const qc = tramo(t, tBomba + 0.5 + i * 0.1, tBomba + 0.9 + i * 0.1, ease.lineal);
      const nodo = o.mapa.svg.querySelector(`[data-p="casa${i}"]`);
      if (nodo) nodo.setAttribute('opacity', clamp01(qc * 5).toFixed(3));
    });

    // Fase C: ondas concéntricas pulsantes alrededor de los pines (vida continua).
    o.ondas.poner(t, t - (t % 1.2), { x: 360, y: 620, r0: 30, r1: 260, dur: 1.2, col: C.azulLey });

    o.inscrito.poner({ x: 360, y: 720, s: clamp01(tramo(t, tBomba + 0.3, tBomba + 0.7, ease.lineal)) * (1 + 0.1 * Math.sin(t * 3)), r: Math.sin(t * 2) * 1.5 });
    o.flash.poner(t, tBomba, { dur: 0.2, max: 0.35 });
    o.impacto.golpear(t, tBomba, { x: 360, y: 520, radio: 240 });
  },
});
