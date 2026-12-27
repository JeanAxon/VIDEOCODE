// Tiempos y mezclas de las partes. Todo sale del segundo t: nada guarda estado.
export const lim = (k) => Math.min(1, Math.max(0, k));
/** Avance suave 0..1 entre los segundos a y b (arranca y frena). */
export const va = (t, a, b) => { const k = lim((t - a) / (b - a)); return k * k * (3 - 2 * k); };
/** Entra rápido y frena. */ export const llega = (t, a, b) => 1 - (1 - lim((t - a) / (b - a))) ** 3;
/** Arranca lento y acelera (caídas, tirones). */ export const cae = (t, a, b) => lim((t - a) / (b - a)) ** 2;
export const mez = (a, b, k) => (Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * k) : a + (b - a) * k);
/** Recorrido por paradas [[segundo, valor], ...], suave entre cada dos. Valor: número o lista. */
export const paradas = (t, lista) => { let v = lista[0][1]; for (let i = 1; i < lista.length; i += 1) v = mez(v, lista[i][1], va(t, lista[i - 1][0], lista[i][0])); return v; };
/** Cámara por paradas [[segundo, pos, mira, fov], ...]. */
export const camino = (m, t, lista) => m.mirar(paradas(t, lista.map((q) => [q[0], q[1]])), paradas(t, lista.map((q) => [q[0], q[2]])), paradas(t, lista.map((q) => [q[0], q[3]])));
/** Lista de tomas de la parte, en orden: [{ tipo: 'PG'|'PM'|'PD'|'PP', hasta: segundo del corte }, ..., { tipo }]. Devuelve el número de la que está en cuadro.
 *  Toma = tramo entre dos cortes secos; un viaje de cámara sin corte no cuenta como otra. */
export const toma = (t, lista) => { const i = lista.findIndex((q) => t < (q.hasta ?? Infinity)); return i < 0 ? lista.length - 1 : i; };
/** Golpe que se apaga: 1 en el segundo a, 0 al pasar d. */ export const golpe = (t, a, d = 0.3) => (t < a ? 0 : (1 - lim((t - a) / d)) ** 2);
