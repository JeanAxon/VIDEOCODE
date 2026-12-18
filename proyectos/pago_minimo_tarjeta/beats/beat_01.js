// beat_01 — «EL PAGO MÍNIMO» ★ ESTRELLA (Portada Frame 0 · sin fundido inicial)
import { ease, tramo, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearSincronizadorAnclas } from '@libreria/ritmo.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C, FONDO_BEAT, BOMBAS, titularDe, bombaDe, transicionDe,
  poblarFondoCinta, crearCintaCorredora,
} from '../utileria/cinta.js';

const S = crearSincronizadorAnclas(ANCLAS, 1);

export const beat01 = componerBeatPapel2D({
  numero: 1,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[1],
  titular: { ...titularDe(1), t0: -0.6 },
  bomba: bombaDe(1),
  camara: { pullBack: true, zoom: [1.0, 1.08] },
  transicion: transicionDe(1),
  construir({ capas, ctx }) {
    const ambiente = poblarFondoCinta(capas, 'oscuro', 101);
    const cinta = crearCintaCorredora(capas.heroe);
    const fx = crearFXPantalla(null, { ctx });
    return { ambiente, cinta, fx };
  },
  render(o, t, { duracion }) {
    const tB = S.palabra(BOMBAS[1].palabra) ?? duracion * 0.68;
    const qGolpe = tramo(t, tB - 0.12, tB + 0.55, ease.out);
    const p = t / Math.max(0.1, duracion);

    // Fase A (0 -> tB): Portada ya visible al 100% en Frame 0, cinta corriendo
    // Fase B (tB): Acelera al doble + flash + lineas de impacto
    // Fase C (tB -> dur): Sigue acelerada con oscilacion viva hasta el final
    o.ambiente.actualizar(t, duracion, qGolpe);
    o.cinta.acelerar(qGolpe);
    o.cinta.rodar(t, 1.15);
    const sacX = qGolpe > 0.05 && t < tB + 0.65 ? Math.sin(t * 48) * 7 * (1 - tramo(t, tB, tB + 0.65)) : 0;
    const esc = 0.98 + qGolpe * 0.06 + Math.sin(t * 2.6) * 0.015;
    o.cinta.pos(360 + sacX, 588 + Math.sin(t * 2.1) * 8, esc, Math.sin(t * 1.6) * 1.4);

    if (o.fx) {
      o.fx.ocultarTodo();
      o.fx.flash(p, { inicio: tB / duracion, duracion: 0.07, color: C.rojo, opacidadMax: 0.35 });
      o.fx.lineasImpacto(p, { inicio: tB / duracion, duracion: 0.16, color: C.amarillo });
    }
  },
});
