// Galería de rasgos (styleframe): 8 personajes con combinaciones distintas de cara, nariz, peinado y barba.
import { componerEscenaCine, crearEscenarioOficinaEscritorio, crearPersonajeCine } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const FILAS = [
  [
    { cara: 'ovalada', nariz: 'gancho', cabello: 'corto', camisa: '#2D6CDF', expresionInicial: 'feliz' },
    { cara: 'redonda', nariz: 'boton', cabello: 'rizado', camisa: '#2B8A6E', piel: '#B97A56', expresionInicial: 'sorpresa' },
    { cara: 'cuadrada', nariz: 'recta', cabello: 'calvo', barba: 'completa', camisa: '#1F3047', pelo: '#4A3428', expresionInicial: 'pensativo' },
    { cara: 'alargada', nariz: 'ancha', cabello: 'largo', camisa: '#D97736', pelo: '#5A3420', expresionInicial: 'feliz' },
  ],
  [
    { cara: 'redonda', nariz: 'recta', cabello: 'cola', camisa: '#8E44AD', pelo: '#7A4A22', expresionInicial: 'molesto' },
    { cara: 'cuadrada', nariz: 'gancho', cabello: 'raya', barba: 'bigote', camisa: '#C0392B', piel: '#8D5A3B', expresionInicial: 'neutral' },
    { cara: 'ovalada', nariz: 'boton', cabello: 'mono', camisa: '#16A085', pelo: '#1F1B1A', expresionInicial: 'alivio' },
    { cara: 'alargada', nariz: 'recta', cabello: 'canoso', barba: 'corta', camisa: '#9E6E52', pelo: '#C9D0D8', lentes: true, expresionInicial: 'cansado' },
  ],
];

export const beat05 = componerEscenaCine({
  numero: 5,
  anclas: ANCLAS,
  subtitulos: false,
  planos: [
    {
      id: 'galeria_rasgos',
      tipo: 'PM',
      desde: 0,
      hasta: 3,
      atmosfera: { emocion: 'cotidiano_calido', dof: 'ninguno', particulasLuz: 0 },
      camara: false,
      construir({ capas }) {
        const ofi = crearEscenarioOficinaEscritorio(capas, { conMesa: false });
        const pers = [];
        FILAS.forEach((fila, f) =>
          fila.forEach((cfg, i) =>
            pers.push(crearPersonajeCine(capas.heroe, { id: `g${f}${i}`, x: 120 + i * 168, y: 700 + f * 560, escala: 2.1, mirar: 1, ...cfg }))
          )
        );
        return { ofi, pers };
      },
      render(o, t) {
        o.ofi.actualizar?.(t);
      },
    },
  ],
});
