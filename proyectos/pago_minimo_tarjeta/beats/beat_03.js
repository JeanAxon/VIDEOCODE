// beat_03 — «TRES CIFRAS CLAVE» (Bucle abierto: 3ª cifra tapada con candado ???)
import { ease, tramo, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearSincronizadorAnclas, aplicarEntrada2D } from '@libreria/ritmo.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C, FONDO_BEAT, BOMBAS, titularDe, bombaDe, transicionDe,
  poblarFondoCinta, crearReciboGigante,
} from '../utileria/cinta.js';

const S = crearSincronizadorAnclas(ANCLAS, 3);

export const beat03 = componerBeatPapel2D({
  numero: 3,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[3],
  titular: titularDe(3),
  bomba: bombaDe(3),
  camara: { zoom: [1.0, 1.07] },
  transicion: transicionDe(3),
  construir({ capas, ctx }) {
    const ambiente = poblarFondoCinta(capas, 'cuadricula', 303);
    const recibo = crearReciboGigante(capas.heroe);
    const fx = crearFXPantalla(null, { ctx });
    return { ambiente, recibo, fx };
  },
  render(o, t, { duracion }) {
    const tB = S.palabra(BOMBAS[3].palabra) ?? duracion * 0.50;
    const qEnt = tramo(t, 0.04, 0.72, ease.out);
    const qBomba = tramo(t, tB - 0.1, tB + 0.55, ease.out);
    const p = t / Math.max(0.1, duracion);

    o.ambiente.actualizar(t, duracion, qBomba);
    o.recibo.desenrollar(qEnt);
    o.recibo.vibrarCifra3(t, 0.35 + qBomba * 0.95);

    aplicarEntrada2D(o.recibo.obj, qEnt, {
      tipo: 'deslizar',
      direccion: 'arriba',
      distancia: 75,
      x: 360 + Math.sin(t * 1.9) * 8,
      y: 590 + Math.cos(t * 2.2) * 8,
      s: 0.97 + qBomba * 0.06,
      r: Math.sin(t * 1.5) * 1.8,
    });

    if (o.fx) {
      o.fx.ocultarTodo();
      o.fx.lineasImpacto(p, { inicio: tB / duracion, duracion: 0.18, color: C.amarillo });
    }
  },
});
