// Diagnóstico de cuerpo (styleframe): 6 poses a escala grande para revisar uniones y perspectiva.
import { componerEscenaCine, crearEscenarioOficinaEscritorio, crearPersonajeCine } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const POSES = ['quieto', 'caminar', 'senalar', 'celebrar', 'pelear', 'frustrarse'];

export const beat06 = componerEscenaCine({
  numero: 6,
  anclas: ANCLAS,
  subtitulos: false,
  planos: [
    {
      id: 'diagnostico_cuerpo',
      tipo: 'PG',
      desde: 0,
      hasta: 3,
      atmosfera: { emocion: 'cotidiano_calido', dof: 'ninguno', particulasLuz: 0 },
      camara: false,
      construir({ capas }) {
        const ofi = crearEscenarioOficinaEscritorio(capas, { conMesa: false });
        const pers = POSES.map((pose, i) =>
          crearPersonajeCine(capas.heroe, { id: `d${i}`, x: 125 + (i % 3) * 235, y: 610 + Math.floor(i / 3) * 620, escala: 2.0, mirar: 1, cara: 'ovalada', nariz: 'gancho', cabello: 'corto' })
        );
        return { ofi, pers };
      },
      render(o, t) {
        o.ofi.actualizar?.(t);
        const [q, c, s, ce, pe, f] = o.pers;
        c.caminar(t);
        s.senalar(t);
        ce.celebrar(t);
        pe.pelear(t, { rol: 'atacante' });
        f.frustrarse(t);
      },
    },
  ],
});
