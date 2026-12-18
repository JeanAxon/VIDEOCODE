// beat_12 — «LA TRAMPA DEL ALIVIO» ★ ESTRELLA (Espejo de 3 siluetas para COMPARTIDOS)
import { ease, tramo, mezcla, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearSincronizadorAnclas, aplicarEntrada2D } from '@libreria/ritmo.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C, FONDO_BEAT, BOMBAS, titularDe, bombaDe, transicionDe,
  poblarFondoCinta, crearPersonajeCelular,
} from '../utileria/cinta.js';

const S = crearSincronizadorAnclas(ANCLAS, 12);

export const beat12 = componerBeatPapel2D({
  numero: 12,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[12],
  titular: titularDe(12),
  bomba: bombaDe(12),
  camara: { zoom: [1.0, 1.07] },
  transicion: transicionDe(12),
  construir({ capas, ctx }) {
    const ambiente = poblarFondoCinta(capas, 'espejo', 1212);
    const p1 = crearPersonajeCelular(capas.heroe, { etiqueta: 'PAREJA', acento: C.azulBanco });
    const p2 = crearPersonajeCelular(capas.heroe, { etiqueta: 'FAMILIAR', acento: C.rojo });
    const p3 = crearPersonajeCelular(capas.heroe, { etiqueta: 'AMIGO', acento: C.verde });
    const fx = crearFXPantalla(null, { ctx });
    return { ambiente, p1, p2, p3, fx };
  },
  render(o, t, { duracion }) {
    const tB = S.palabra(BOMBAS[12].palabra) ?? duracion * 0.72;
    const qEnt = tramo(t, 0.06, 0.62, ease.out);
    const qFoco = tramo(t, duracion * 0.50, duracion * 0.76, ease.out);
    const p = t / Math.max(0.1, duracion);

    o.ambiente.actualizar(t, duracion, qFoco);
    o.p1.respirar(t, 0.2);
    o.p2.respirar(t, 1.4);
    o.p3.respirar(t, 2.6);

    o.p1.gesto(qFoco > 0.5 ? 'estres' : 'alivio');
    o.p2.gesto(qFoco > 0.5 ? 'estres' : 'alivio');
    o.p3.gesto(qFoco > 0.5 ? 'estres' : 'alivio');

    o.p1.iluminarFoco(0);
    o.p2.iluminarFoco(qFoco);
    o.p3.iluminarFoco(0);

    const opLat = mezcla(0.92, 0.42, qFoco);
    aplicarEntrada2D(o.p1.obj, qEnt, { tipo: 'deslizar', direccion: 'izquierda', distancia: 65, x: 148, y: 610, s: 0.88, opacidadMax: opLat });
    aplicarEntrada2D(o.p3.obj, qEnt, { tipo: 'deslizar', direccion: 'derecha', distancia: 65, x: 572, y: 610, s: 0.88, opacidadMax: opLat });
    aplicarEntrada2D(o.p2.obj, qEnt, { tipo: 'pop', x: 360, y: 595, s: 0.96 + qFoco * 0.14 + Math.sin(t * 3.5) * 0.02, r: Math.sin(t * 2) * 1.4 });

    if (o.fx) {
      o.fx.ocultarTodo();
      o.fx.vigneta(0.45 * qFoco);
      o.fx.lineasImpacto(p, { inicio: Math.min(0.82, tB / duracion), duracion: 0.16, color: C.amarillo });
    }
  },
});
