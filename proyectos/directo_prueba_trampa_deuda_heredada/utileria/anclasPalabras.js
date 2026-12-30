const nada = { duracion: 9, palabras: [{ txt: 'x', t0: 0, t1: 1 }] };
export const ANCLAS = new Proxy({}, { get: () => nada });
