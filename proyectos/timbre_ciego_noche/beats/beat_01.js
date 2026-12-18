import { configurarBeat } from '../utileria/plantillaBeat.js';
export const beat01 = { id:'beat_01', duracion:4.2, actualizar(ctx,t,p){ configurarBeat(ctx,'beat_01',p,t); } };
