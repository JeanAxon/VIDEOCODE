// El reloj corre hacia atrás hasta los dinosaurios; en el fondo del mar, una almeja guarda una raya por cada día.
import { armarBeat } from '../utileria/montaje.js';
import { palabras, paso, mez, parp, rebote, V } from '../utileria/tiempo.js';
import { crearPlaneta, crearEstrellas, crearLuces } from '../utileria/planeta.js';
import { girarPolar } from '../utileria/prop_b06.js';
import { crearRelojDia } from '../utileria/prop_b08.js';
import { crearDinosaurio, crearValleAntiguo, crearFondoMar, crearRudista } from '../utileria/prop_b09.js';

const N_RAYAS = 19.9, w = palabras('beat_09'), DINO = w('dinosaurios') - 0.08, HORA = w('veintitrés'), MAR = w('Una') - 0.08, RAYA = w('raya') - 0.1, RAYA2 = w('raya', 2);
function atras({ polo, dia, l }, camara, t) {
  const k = t * t * 3.2; l.sol.position.set(-4, 5, 6); polo.actualizar({ mira: [0.1 * Math.sin(t * 12), 0.1 * Math.cos(t * 12)], ladeo: 0.35 * paso(t, 0, 0.9), gesto: { ojo: 1.2, ojoD: 0.8, ceja: 1, cejaD: 0.3, pena: 0.6, rubor: 0.4, boca: { curva: -0.2, abre: 0.6, ancho: 0.13 } } }); girarPolar(polo, 1 - k * 6.28);
  dia.poner({ hora: 0.05 - k }); camara(V(0, -0.35, mez(13.7, 12.9, paso(t, 0, 0.95))), V(0, -0.35, 0), 36, 0.35 * paso(t, 0.1, 0.95));
}
function valle({ dino, valle: v, luna, l }, camara, t) {
  const entra = rebote(t, DINO, 0.85, 0.7), sigue = t - DINO, mira = paso(t, HORA - 0.1, HORA + 0.4); l.sol.position.set(6, 3, 5); l.sol.color.set(0xffc088);
  dino.position.set(mez(-5.2, -0.75, entra) + 0.05 * sigue, 0, 0); dino.posar({ cuello: mez(0.75, 0, mira) + 0.06 * Math.sin(t * 2.2), paso: Math.sin(sigue * 7) * (1 - paso(t, DINO + 0.6, DINO + 1.1)), ojo: parp(t, 2.2, 3.9) });
  luna.grupo.position.set(mez(1.9, -1.75, paso(t, DINO, HORA + 0.5)), 6.3 + 0.25 * Math.sin(paso(t, DINO, HORA + 0.5) * Math.PI), -3); luna.actualizar({ mira: [0.15, 0.3], ladeo: 0.06, gesto: { ojo: 1 * parp(t, 3.1), ceja: 0.6, boca: { curva: 0.9, ancho: 0.16 }, rubor: 0.3 } });
  camara(V(mez(0.3, 0, entra), 2.2, mez(14.6, 13.8, paso(t, DINO, MAR))), V(0, 3.35, 0));
}
function mar({ rudista, fondo, l }, camara, t) {
  const baja = 1 - (1 - paso(t, MAR, w('lo'))) ** 1.5, abre = rebote(t, w('almeja') + 0.15, 0.45, 1.5); l.sol.position.set(-3, 7, 6); l.sol.color.set(0xfff0d0); fondo.mover(t);
  rudista.position.set(0, -0.12, 0); rudista.rotation.z = 0.07 + 0.015 * Math.sin(t * 2); const n = N_RAYAS * (0.32 * paso(t, RAYA, RAYA2 - 0.05) + 0.68 * paso(t, RAYA2 - 0.05, w('concha') + 0.2)); rudista.encender(n); rudista.abrir(abre, parp(t, 5.75, 7.2)); return { baja, n };
}
export const beat09 = armarBeat({
  id: 'beat_09',
  construir(grupo) { const l = crearLuces(grupo, { desde: [-4, 5, 6] }); return { l, polo: crearPlaneta('tierra', 1.6), dia: crearRelojDia(2.2), dino: crearDinosaurio(), valle: crearValleAntiguo(), luna: crearPlaneta('luna', 0.98), fondo: crearFondoMar(), rudista: crearRudista(), estrellas: crearEstrellas() }; },
  rotulos: [
    { texto: 'DÍA: 24 h', de: w('el') - 0.05, a: HORA - 0.02, y: 128, px: 58 },
    { texto: 'UNAS 23 h 30 min', de: HORA, a: MAR, y: 128, px: 62, color: '#ffd23f' },
    { texto: 'UNA RAYA, UN DÍA', de: RAYA + 0.1, a: 99, y: 150, px: 62, color: '#ffd23f' },
  ],
  planos: [
    { tipo: 'PM', en: 0, ver: ['polo', 'dia', 'estrellas'], montar: atras },
    { tipo: 'PG', en: DINO, cielo: 0.75, ver: ['dino', 'valle', 'luna', 'estrellas'], montar: valle },
    { tipo: 'PG', en: MAR, ver: ['rudista', 'fondo'], montar(e, camara, t) { const { baja } = mar(e, camara, t); camara(V(0, mez(6.2, 1.5, baja), 9.2), V(0, mez(6.6, 1.55, baja), 0)); } },
    { tipo: 'DETALLE', en: RAYA, ver: ['rudista', 'fondo'], montar(e, camara, t) { const { n } = mar(e, camara, t), k = paso(t, RAYA2, w.fin - 0.1), y = mez(Math.max(0.75, e.rudista.altura(n)), 2.05, k); camara(V(mez(0.9, 0.2, k), y + 0.35, mez(4.6, 9.2, k)), V(0, y, 0)); } },
  ],
});
