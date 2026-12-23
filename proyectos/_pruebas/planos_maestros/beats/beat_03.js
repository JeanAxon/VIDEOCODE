// Candidato «objeto_heroe»: el objeto ocupa más de la mitad del cuadro, sostenido en primera persona,
// con el decorado detrás llenando los bordes.
import { componerEscenaCine, crearEscenarioOficinaEscritorio, crearManosPOV, crearPropEstudio, mezcla, ease, tramo } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

export const beat03 = componerEscenaCine({
  numero: 3,
  anclas: ANCLAS,
  planos: [
    {
      id: 'objeto_heroe',
      tipo: 'PD',
      desde: 0,
      hasta: 3,
      atmosfera: { emocion: 'tecnico_preciso', dof: 'ninguno', particulasLuz: 0 },
      camara: { modo: 'pushIn', zoom: [1.0, 1.05], orig: [360, 640] },
      construir({ capas }) {
        const ofi = crearEscenarioOficinaEscritorio(capas, { conMesa: false });
        const manos = crearManosPOV(capas.frente);
        const cel = crearPropEstudio(capas.heroe, 'celular_pro', { titulo: 'SALDO', subtitulo: '$0.00', id: 'b3cel' });
        return { ofi, manos, cel };
      },
      render(o, t, p) {
        o.ofi.actualizar?.(t);
        const s = mezcla(2.6, 3.0, ease.out(tramo(p, 0, 0.5)));
        o.cel.poner({ x: 360 + Math.sin(t * 1.3) * 6, y: mezcla(760, 640, ease.out(tramo(p, 0, 0.4))) + Math.sin(t * 2.1) * 5, s, r: -4 + Math.sin(t * 1.1) * 1.5, op: 1 });
        o.manos.actualizar?.(t, p);
      },
    },
  ],
});
