import { configurarBeat } from '../utileria/plantillaBeat.js';
export const beat10 = { id:'beat_10', duracion:3, actualizar(ctx,t,p){ configurarBeat(ctx,'beat_10',p,t); } };
