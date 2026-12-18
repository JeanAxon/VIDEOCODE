import { configurarBeat } from '../utileria/plantillaBeat.js';
export const beat02 = { id:'beat_02', duracion:3.4, actualizar(ctx,t,p){ configurarBeat(ctx,'beat_02',p,t); } };
