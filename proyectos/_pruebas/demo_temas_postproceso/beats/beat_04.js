import { mostrarSolo3D } from '../utileria/escenaDemo.js';

export const beat04 = {
  id: 'beat_04',
  duracion: 2.0,
  actualizar(ctx, tLocal, progreso) {
    mostrarSolo3D(ctx, {
      titulo: 'RISOGRAFÍA 3D',
      colorTitular: 'negro',
      tLocal,
      progreso,
    });
  },
};
