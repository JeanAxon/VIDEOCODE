// Candidato «situacion_cercana»: personaje en plano medio que llena el cuadro, decorado a sangre,
// objeto en primer plano cortado por el borde inferior. Sin mesa, sin look, sin desenfoque.
import { componerEscenaCine, crearEscenarioSalaCasa, crearPersonajeCine, crearPropEstudio, mezcla, ease, tramo } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

export const beat02 = componerEscenaCine({
  numero: 2,
  anclas: ANCLAS,
  planos: [
    {
      id: 'situacion_cercana',
      tipo: 'PM',
      desde: 0,
      hasta: 3,
      atmosfera: { emocion: 'cotidiano_calido', dof: 'ninguno', particulasLuz: 0 },
      camara: { modo: 'pushIn', zoom: [1.0, 1.06], orig: [360, 640] },
      construir({ capas }) {
        const sala = crearEscenarioSalaCasa(capas, { conMesa: false });
        const p = crearPersonajeCine(capas.heroe, { id: 'b2p', x: 300, y: 1620, escala: 5.0, mirar: 1, expresionInicial: 'shock' });
        const cel = crearPropEstudio(capas.frente, 'celular_pro', { titulo: 'CUENTA', subtitulo: 'CONGELADA', id: 'b2cel' });
        return { sala, p, cel };
      },
      render(o, t, p) {
        o.sala.actualizar(t);
        o.p.reaccionar(t, { expresion: 'shock' });
        o.cel.poner({ x: mezcla(820, 520, ease.back(tramo(p, 0.1, 0.4))), y: 1010 + Math.sin(t * 2.2) * 8, s: 1.8, r: -12 + Math.sin(t * 1.7) * 2, op: 1 });
      },
    },
  ],
});
