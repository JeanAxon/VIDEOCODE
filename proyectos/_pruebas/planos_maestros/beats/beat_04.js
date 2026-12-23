// Candidato «dos_personas»: dos personajes en plano medio corto enfrentados, llenando el ancho;
// la calle detrás aporta detalle en el tercio superior.
import { componerEscenaCine, crearEscenarioCalleCiudad, crearPersonajeCine } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

export const beat04 = componerEscenaCine({
  numero: 4,
  anclas: ANCLAS,
  planos: [
    {
      id: 'dos_personas',
      tipo: 'PM',
      desde: 0,
      hasta: 3,
      atmosfera: { emocion: 'cotidiano_calido', dof: 'ninguno', particulasLuz: 0 },
      camara: { modo: 'dolly', zoom: [1.02, 1.06], orig: [360, 700] },
      construir({ capas }) {
        const calle = crearEscenarioCalleCiudad(capas, { conMesa: false });
        const a = crearPersonajeCine(capas.heroe, { id: 'b4a', x: 190, y: 1480, escala: 3.8, mirar: 1, camisa: '#2D6CDF', expresionInicial: 'feliz' });
        const b = crearPersonajeCine(capas.heroe, { id: 'b4b', x: 545, y: 1500, escala: 3.9, mirar: -1, camisa: '#D9534F', expresionInicial: 'molesto' });
        return { calle, a, b };
      },
      render(o, t) {
        o.calle.actualizar?.(t);
        o.a.senalar(t, { expresion: 'feliz' });
        o.b.frustrarse(t);
      },
    },
  ],
});
