// La Luna avanza por una regla gigante hasta casi 4 y luego corre contra una uña que crece a su mismo ritmo.
import { armarBeat } from '../utileria/montaje.js';
import { palabras, paso, mez, parp, pulso, lim, V } from '../utileria/tiempo.js';
import { crearPlaneta, crearEstrellas, crearLuces } from '../utileria/planeta.js';
import { crearRegla, crearDedo } from '../utileria/medir.js';

const w = palabras('beat_02'), MISMO = w('mismo') - 0.12, UNAS = w('crecen'), MANO = w('mano'), R = 0.8, FIN = 3.8;
export const beat02 = armarBeat({
  id: 'beat_02',
  construir(grupo) { const l = crearLuces(grupo, { desde: [-4, 6, 7], ambiente: 1.3 }); return { l, luna: crearPlaneta('luna', R), regla: crearRegla(), dedo: crearDedo(), estrellas: crearEstrellas() }; },
  rotulos: [{ texto: 'CASI 4 CM|POR AÑO', de: w('casi') + 0.1, a: MISMO, y: 158, px: 72, color: '#ffd23f' }, { texto: 'IGUAL QUE TUS UÑAS', de: UNAS, a: 99, y: 150, px: 54 }],
  planos: [
    { tipo: 'PM', en: 'Cada', ver: ['l', 'luna', 'regla', 'estrellas'], montar({ luna }, camara, t) {
      const cae = lim((t - 0) / 0.32), x = mez(0, FIN, paso(t, 0.42, w('cuatro') + 0.2)), frena = pulso(t, w('cuatro') + 0.05, 0.5), ap = pulso(t, 0.3, 0.26);
      luna.grupo.position.set(x, mez(4.6, R, cae * cae) + 0.05, 0); luna.grupo.scale.set(1 + 0.1 * ap, 1 - 0.14 * ap, 1 + 0.1 * ap);
      const llega = paso(t, w('centímetros') + 0.1, w('centímetros') + 0.4);
      luna.actualizar({ mira: [mez(0.62, 0.05, llega), mez(0.02, 0.28, llega)], ladeo: mez(-0.16, 0, paso(t, 1.2, 1.6)) + 0.18 * frena, gesto: { ojo: mez(0.6, 0.8, llega) * parp(t, 0.9, 2.9), cae: 0.25, ceja: 0.4 + 0.6 * frena, cejaD: 0.8, pena: 0.4, boca: { curva: mez(-0.3, 0.45, llega), abre: 0.5 * ap, ancho: 0.14 } } });
      camara(V(mez(1.0, 2.95, paso(t, 0.4, 1.9)), 1.3, mez(11.4, 10.2, paso(t, 0, 2.4))), V(mez(0.95, 2.9, paso(t, 0.4, 1.9)), -0.25, 0));
    } },
    { tipo: 'PG', en: 'mismo', antes: 0.12, ver: ['l', 'luna', 'regla', 'dedo', 'estrellas'], montar({ luna, dedo }, camara, t) {
      const entra = paso(t, MISMO, MISMO + 0.42), k = paso(t, UNAS - 0.05, MANO + 0.12) * 0.985, reojo = paso(t, MANO - 0.05, MANO + 0.25);
      luna.grupo.scale.setScalar(1); luna.grupo.position.set(k * FIN, R + 0.05 + 0.05 * Math.abs(Math.sin(k * 16)), 0);
      dedo.position.set(mez(-6, 0, entra), -2.45, 0.1); dedo.crecer(k * FIN);
      luna.actualizar({ mira: [mez(0.5, -0.15, reojo), mez(0.05, 0.62, reojo)], ladeo: -0.12 * (1 - reojo), gesto: { ojo: mez(0.85, 0.62, reojo) * parp(t, 4.4), ceja: 0.6, cejaD: mez(0.6, 1.3, reojo), pena: mez(-0.3, -0.5, reojo), boca: { curva: -0.4, ancho: 0.12, x: 0.05 * reojo } } });
      const z = paso(t, MISMO, w.fin); camara(V(1.2, -0.3, mez(20.4, 19.4, z)), V(1.2, -0.95, 0));
    } },
  ],
});
