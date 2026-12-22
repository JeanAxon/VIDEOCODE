import { mostrarSolo3D } from '../utileria/escenaDemo.js';

export const beat06 = {
  id: 'beat_06',
  duracion: 2.0,
  actualizar(ctx, tLocal, progreso) {
    mostrarSolo3D(ctx, {
      titulo: 'NOIR DITHER 3D',
      colorTitular: 'blanco',
      tLocal,
      progreso,
    });
  },
};
