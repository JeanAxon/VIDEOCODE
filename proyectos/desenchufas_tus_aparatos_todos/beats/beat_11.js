// PENDIENTE: marcador de la parte 11 (solo la casa). Se sustituye al animar.
import { parte } from '../utileria/montaje.js';

export default parte('beat_11', (m) => () => {
  m.mirar([-0.35, 2.9, 19.5], [-0.35, 2.75, 1]);
  m.luz.enfocar([0, 2.8, 1.5], 4.2);
});
