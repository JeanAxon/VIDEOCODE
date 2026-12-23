// Base de comparación: composición actual (mesa, personaje pequeño, look con grano y desenfoque).
import { componerEscenaCine, crearEscenarioSalaCasa, crearPersonajeCine, aplicarLookEstudio2D } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

export const beat01 = componerEscenaCine({
  numero: 1,
  anclas: ANCLAS,
  planos: [
    {
      id: 'base_actual',
      tipo: 'PG',
      desde: 0,
      hasta: 3,
      atmosfera: { emocion: 'cotidiano_calido', dof: 'heroe', particulasLuz: 7 },
      camara: { modo: 'dolly', zoom: [0.96, 1.04], orig: [360, 480] },
      construir({ capas }) {
        const sala = crearEscenarioSalaCasa(capas, { conMesa: true });
        const p = crearPersonajeCine(capas.heroe, { id: 'b1p', x: 480, y: sala.sueloY, escala: 1.24, mirar: -1, expresionInicial: 'pensativo' });
        aplicarLookEstudio2D(capas, 'kurzgesagt_vivo', { intensidad: 0.54, id: 'b1-lk' });
        return { sala, p };
      },
      render(o, t) {
        o.sala.actualizar(t);
        o.p.pensar(t);
      },
    },
  ],
});
