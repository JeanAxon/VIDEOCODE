import { mostrarSolo3D } from '../utileria/escenaDemo.js';

export const beat05 = {
  id: 'beat_05',
  duracion: 2.0,
  actualizar(ctx, tLocal, progreso) {
    mostrarSolo3D(ctx, {
      titulo: 'TERMINAL CRT 3D',
      colorTitular: 'blanco',
      tLocal,
      progreso,
    });
  },
};
