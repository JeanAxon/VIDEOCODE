// Diagnóstico sentado (styleframe): personaje en la silla a la mesa con socketAsiento + socketSuperficie.
import { componerEscenaCine, crearEscenarioSalaCasa, crearPersonajeCine } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

export const beat07 = componerEscenaCine({
  numero: 7,
  anclas: ANCLAS,
  subtitulos: false,
  planos: [
    {
      id: 'diagnostico_sentado',
      tipo: 'PM',
      desde: 0,
      hasta: 3,
      atmosfera: { emocion: 'cotidiano_calido', dof: 'ninguno', particulasLuz: 0 },
      camara: false,
      construir({ capas }) {
        const sala = crearEscenarioSalaCasa(capas, { conMesa: true });
        const p = crearPersonajeCine(capas.heroe, { id: 's1', x: 330, y: sala.sueloY, escala: 1.3, mirar: 1, cabello: 'raya' });
        return { sala, p };
      },
      render(o, t) {
        o.sala.actualizar(t);
        o.p.sentado(t, { socketAsiento: { x: 330, y: o.sala.socketAsiento?.y ?? 747 }, sueloY: o.sala.sueloY, socketSuperficie: o.sala.socketSuperficie, expresion: 'pensativo', semilla: 3 });
      },
    },
  ],
});
