// beat_07 — «HERENCIA» · Papel 2D Cinético (beatLadrillo + escena propia + ANCLAS)
// GUION: "Cuando el dueño muere, el terreno entra a la herencia, con el segundo piso adentro. Y se reparte entre todos los hermanos."
// Fase A: casa completa con el 2º piso brillando. Fase B (HERENCIA): una sierra parte la casa en 4 rebanadas.
// Fase C: las 4 rebanadas flotan separándose hacia 4 manos (herederos) hasta el final.
// Elementos nombrados: dueño, herencia, segundo piso, hermanos.
import { C, T_BOMBA, beatLadrillo, tiemposDe, tramo, ease, mezcla, clamp01 } from '../utileria/ladrillos_base.js';
import { construirEscena, animarEscena } from '../utileria/escenaBeat.js';
import { crearCasaLadrillos, crearSierra, crearMano, crearEtiqueta } from '../utileria/ladrillos_props.js';

const REBANADA_X = [236, 323, 397, 484];
const REBANADA_Y = 643;

export const beat07 = beatLadrillo(7, {
  semilla: 7,
  fondo: C.salmonAlerta,
  construir({ capas, sincro }) {
    const esc = construirEscena(capas, {
      numero: 7,
      prop: (p) => crearCasaLadrillos(p, { etiqueta: 'SUEGROS' }),
      etiqueta: '',
      semilla: 7,
    });
    const sierra = crearSierra(capas.heroe);
    const manos = [0, 1, 2, 3].map((k) => crearMano(capas.heroe));
    const herencia = crearEtiqueta(capas.frente, 'HERENCIA', { fs: 24, fondo: C.rojo, color: C.blanco });
    return {
      ...esc,
      casa: esc.elemento,
      sierra,
      manos,
      herencia,
      tB: T_BOMBA[7],
      T: tiemposDe(sincro, {
        dueno: ['dueño', 0.33], muere: ['muere,', 0.55], herencia: ['herencia,', 2.01],
        segundo: ['segundo', 2.85], piso: ['piso', 3.13], reparte: ['reparte', 4.55], hermanos: ['hermanos.', 5.87],
      }),
    };
  },
  render(o, t, ctx) {
    const tBomba = Number.isFinite(ctx && ctx.tBomba) ? ctx.tBomba : T_BOMBA[7];
    const duracion = Number.isFinite(ctx && ctx.duracion) ? ctx.duracion : 4;
    o.fondo.actualizar(t);
    o.motas.poner(t);
    animarEscena(o, t, { tBomba, duracion, x: 360, y: 660 });

    o.casa.apilarLadrillos(1);
    const qLuz = 0.5 + 0.5 * Math.sin(t * 14);
    o.casa.luz('piso2', clamp01(qLuz));

    // Fase B: la sierra cae y parte la casa en 4 rebanadas.
    const qSierra = tramo(t, tBomba, tBomba + 0.5, ease.lineal);
    o.sierra.poner({ x: 360, y: mezcla(-120, 330, qSierra), r: Math.sin(t * 8) * 2 });
    const qCorte = tramo(t, tBomba + 0.1, tBomba + 0.75, ease.lineal);
    o.casa.partirEnCuatro(qCorte, { separacion: 70 });

    // Las 4 manos (herederos) reciben cada una su rebanada.
    const agarra = clamp01(qCorte);
    o.manos.forEach((mano, k) => {
      const xDest = REBANADA_X[k];
      const xOrigen = k < 2 ? 120 : 600;
      const yOrigen = k % 2 === 0 ? 480 : 810;
      const x = mezcla(xOrigen, xDest, agarra);
      const y = mezcla(yOrigen, REBANADA_Y, agarra);
      const r = agarra > 0.5 ? (k % 2 === 0 ? -25 : 25) : (k < 2 ? -15 : 15);
      mano.poner({ x, y, s: 0.5 * (0.4 + 0.6 * agarra), r: r + Math.sin(t * 2 + k) * 2, op: clamp01(agarra * 2) });
    });

    // Fase C: las rebanadas siguen separándose suavemente hasta el final.
    if (qCorte > 0.001) {
      [0, 1, 2, 3].forEach((k) => {
        const reb = o.casa.P[`reb${k}`];
        const baseX = REBANADA_X[k];
        reb.poner({
          x: baseX + Math.sin(t * 1.6 + k) * 3,
          y: REBANADA_Y + Math.cos(t * 1.3 + k) * 2,
          r: (k - 1.5) * 4 * qCorte + Math.sin(t * 1.1) * 1.5,
        });
      });
    }

    o.herencia.poner({ x: 360, y: 800, s: clamp01(tramo(t, 0, 0.6, ease.lineal)) * (1 + 0.1 * Math.sin(t * 3)), r: Math.sin(t * 2) * 1.5 });
    o.flash.poner(t, tBomba, { dur: 0.2, max: 0.45 });
    o.impacto.golpear(t, tBomba, { x: 360, y: 560, radio: 280 });
  },
});
