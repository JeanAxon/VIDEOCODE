// Diagnóstico de cabeza (styleframe): 9 expresiones en primer plano + 3 giros de cabeza en pose.
import { componerEscenaCine, crearPersonajeCine } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const EXPR = ['neutral', 'feliz', 'shock', 'celebrar', 'furioso', 'sorpresa', 'cansado', 'hablar', 'dolor'];

export const beat08 = componerEscenaCine({
  numero: 8,
  anclas: ANCLAS,
  subtitulos: false,
  planos: [
    {
      id: 'diagnostico_cabeza',
      tipo: 'PM',
      desde: 0,
      hasta: 3,
      atmosfera: { emocion: 'neutro', dof: 'ninguno', particulasLuz: 0, fondo: '#DCE7F2' },
      camara: false,
      construir({ capas }) {
        const ps = EXPR.map((e, i) =>
          crearPersonajeCine(capas.heroe, { id: `h${i}`, x: 130 + (i % 3) * 230, y: 330 + Math.floor(i / 3) * 290, escala: 1.0, mirar: 1, cabello: 'corto' })
        );
        const giros = [-18, 0, 18].map((r, i) =>
          crearPersonajeCine(capas.heroe, { id: `g${i}`, x: 130 + i * 230, y: 1200, escala: 1.0, mirar: 1, cabello: 'corto' })
        );
        return { ps, giros };
      },
      render(o, t) {
        o.ps.forEach((p, i) => {
          if (EXPR[i] === 'hablar') p.hablar(1.37, { intensidad: 1.4 });
          else p.reaccionar(2, { expresion: EXPR[i], tInicio: 0 });
        });
        o.giros.forEach((p, i) => {
          // Giros de cabeza reales del rig: pelear (defensor al impacto), pensar y frustrarse
          if (i === 0) p.pelear(0.62, { rol: 'defensor', tImpacto: 0.55 });
          else if (i === 1) p.pensar(2);
          else p.frustrarse(2);
        });
      },
    },
  ],
});
