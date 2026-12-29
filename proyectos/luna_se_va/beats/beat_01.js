// Las dos muy juntas; la Luna pide espacio, retrocede con los puntos amarillos y la vemos irse desde el suelo.
import { armarBeat } from '../utileria/montaje.js';
import { palabras, paso, mez, parp, V, mzv } from '../utileria/tiempo.js';
import { crearPlaneta, crearEstrellas, crearLuces, crearMarcas } from '../utileria/planeta.js';
import { crearBarrio } from '../utileria/casa.js';

const w = palabras('beat_01'), ESP = w('espacio'), YA = w('ya'), TU = w('Tú') - 0.06, NO = w('no');
function juntas(e, camara, t) {
  const va = paso(t, YA - 0.45, TU + 0.1), susto = paso(t, ESP, ESP + 0.35), { tierra, luna, marcas } = e;
  tierra.grupo.position.set(-0.45, -0.75 + 0.04 * Math.sin(t * 2), -1.2);
  const pl = mzv(V(0.72, 1.4, 1.5), V(2.5, 5.4, -13), va); pl.y += 0.05 * Math.sin(t * 2 + 2); luna.grupo.position.copy(pl);
  tierra.actualizar({ mira: [mez(0.42, 0.5, va), mez(-0.22, -0.42, va)], gira: t * 0.1, gesto: { ojo: mez(1, 1.2, susto) * parp(t, 0.45, 3.1), ceja: mez(0.5, 0.8, susto), pena: mez(0.2, 1, susto), rubor: 0.5 * (1 - susto), llora: 0.4 * va, boca: { curva: mez(1, -0.7, susto), abre: mez(0.4, 0.75, susto), ancho: mez(0.24, 0.17, susto) } } });
  luna.actualizar({ mira: [mez(0.1, -0.35, va), 0.06], ladeo: -0.08, gesto: { ojo: 0.52 * parp(t, 1.0), cae: 0.35, ceja: 0.3, cejaD: 0.8, pena: 0.6, boca: { curva: -0.5, abre: t < 1.5 ? 0.45 * Math.abs(Math.sin(t * 9)) : 0, ancho: 0.13 } } });
  const c = camara(mzv(V(0.2, 0.1, 11), V(-0.2, -0.1, 11.8), va), mzv(V(0.05, 0.0, 0), V(0.25, 0.3, 0), va));
  marcas.unir(c, tierra.grupo.position, 1.75, pl, 0.85, paso(t, YA - 0.1, TU), 0.62);
}
function suelo(e, camara, t) {
  const q = (t - TU) / (w.fin - TU), ve = paso(t, NO - 0.05, NO + 0.25), { luna } = e, anda = 1 - ve;
  // De puntillas: saltitos cortos, y se congela al sentirse mirada.
  const s = Math.min(t, NO), x = mez(-1.25, 1.0, (s - TU) / (NO - TU));
  luna.grupo.position.set(x, 4.35 + 0.22 * anda * Math.abs(Math.sin((t - TU) * 7.5)), -2.6);
  luna.actualizar({ mira: [mez(0.75, -0.02, ve), mez(0.05, 0.22, ve)], ladeo: -0.1 * anda * Math.sin((t - TU) * 7.5), gesto: { ojo: mez(0.7, 1.12, ve) * parp(t, 4.6, 5.95), ceja: 0.8, cejaD: mez(0.8, 0.2, ve), pena: 0.6, sudor: ve, boca: { dientes: ve, curva: mez(-0.3, 0.5, ve), ancho: mez(0.1, 0.22, ve) } } });
  const k = paso(t, NO - 0.05, NO + 0.4); camara(mzv(V(-0.25, 1.5, mez(12.4, 12.0, q)), V(0.45, 2.7, 8.4), k), mzv(V(-0.25, 1.35, 0), V(0.62, 3.3, 0), k), 38);
}
export const beat01 = armarBeat({
  id: 'beat_01',
  construir(grupo) { const l = crearLuces(grupo); return { l, tierra: crearPlaneta('tierra', 1.6), luna: crearPlaneta('luna', 0.8), marcas: crearMarcas(), barrio: crearBarrio(), estrellas: crearEstrellas() }; },
  rotulos: [{ texto: '¿LO NOTASTE?', de: NO + 0.05, a: 99, y: 150 }],
  globos: [{ texto: 'Necesito|espacio.', de: 0, a: YA - 0.25, x: 200, y: 245, px: 52, a_quien: (e) => e.luna.boca() }],
  planos: [
    { tipo: 'PM', en: 'La', ver: ['tierra', 'luna', 'marcas', 'estrellas'], montar(e, camara, t) { e.l.sol.intensity = 2.9; juntas(e, camara, t); } },
    { tipo: 'PG', en: 'Tú', cielo: 0.24, ver: ['luna', 'barrio', 'estrellas'], montar(e, camara, t) { e.l.sol.intensity = 1.7; suelo(e, camara, t); } },
  ],
});
