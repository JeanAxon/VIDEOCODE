// La flecha del giro se cierra en un reloj que se alarga; detalle de la rendija de milésimas; el lunes que se estira como chicle.
import { armarBeat } from '../utileria/montaje.js';
import { palabras, paso, mez, parp, rebote, V } from '../utileria/tiempo.js';
import { crearPlaneta, crearEstrellas, crearLuces } from '../utileria/planeta.js';
import { girarPolar } from '../utileria/prop_b06.js';
import { crearRelojDia, crearRendija, crearLunes } from '../utileria/prop_b08.js';

const w = palabras('beat_08'), ALARGA = w('alargan'), CASI = w('casi') - 0.04, MIL = w('milésimas'), SIGLO = w('siglo'), LUNES = w('Tu') - 0.08, ETERNO = w('eterno');
function reloj({ polo, dia, l }, camara, t) {
  const cierra = paso(t, -0.2, 0.55), sobra = rebote(t, ALARGA - 0.1, 0.4, 1.6), hora = mez(0.35, 1, paso(t, 0, ALARGA)) + 0.045 * sobra; l.sol.position.set(-4, 5, 6);
  polo.grupo.position.set(0, 0, 0); polo.actualizar({ mira: [mez(0.1, 0.02, sobra), mez(0.05, -0.3, sobra)], ladeo: 0.04, gesto: { ojo: mez(0.7, 1.25, sobra), cae: 0.4 * (1 - sobra), ceja: 0.4 + 0.8 * sobra, pena: 0.6, rubor: 0.4, sudor: 0.8, boca: { curva: -0.3, abre: 0.5 * sobra, ancho: 0.13 } } }); girarPolar(polo, hora * 6.2832);
  dia.position.set(0, 0, 0); dia.poner({ hora, cierra, sobra: 16 * sobra }); const k = paso(t, ALARGA - 0.2, CASI + 0.2); camara(V(0, mez(-0.35, 0.3, k), mez(14.8, 13.7, k)), V(0, mez(-0.35, 0.3, k), 0));
}
function detalle({ rendija, l }, camara, t) {
  l.sol.position.set(-3, 5, 9); rendija.position.set(0, 0, 0); const k = paso(t, w('dos') - 0.05, MIL + 0.35), g = 0.085 * rebote(t, MIL - 0.05, 0.6, 1.8) + 0.012 * Math.sin(t * 5) * paso(t, SIGLO, SIGLO + 0.3); rendija.abrir(g);
  const x = mez(2, 4.02, k), d = mez(14.5, 7, k) - 0.35 * paso(t, SIGLO - 0.3, LUNES); camara(V(x + mez(-1.2, 0.35, k), mez(1.2, 0.3, k), d), V(x, 0.08, 0), 36, 0.02);
}
function lunes({ tierra, hoja, l }, camara, t) {
  const k = 0.08 * paso(t, LUNES, w('lunes')) + 0.92 * rebote(t, w('lunes') + 0.12, ETERNO + 0.35 - w('lunes'), 0.7) + 0.03 * Math.sin(t * 4) * paso(t, 5, 5.4), habla = t > ETERNO + 0.2 && t < 6.1 ? Math.abs(Math.sin(t * 9)) : 0; l.sol.position.set(-4, 5, 6);
  hoja.position.set(0.98, 3.8, 1.3); hoja.rotation.z = 0.025 * Math.sin(t * 2.4); hoja.estirar(k);
  tierra.grupo.position.set(-0.15, -0.55 - 0.12 * k + 0.03 * Math.sin(t * 2), 0); tierra.actualizar({ mira: [mez(0.25, -0.08, k), mez(-0.3, 0.08, k)], ladeo: 0.13 * k, gira: 1.6 + t * 0.12, gesto: { ojo: mez(0.85, 0.5, k) * parp(t, 4.6, 5.7), cae: 0.65, ceja: 0.3, pena: 1, rubor: 0.35, llora: 0.3 * k, boca: { curva: -0.6, abre: 0.5 * habla, ancho: 0.14 } } });
  camara(V(0, 0.15, mez(14.2, 13.6, paso(t, LUNES, w.fin))), V(0, 0.15, 0));
}
export const beat08 = armarBeat({
  id: 'beat_08',
  construir(grupo) { const l = crearLuces(grupo, { desde: [-4, 5, 6] }); return { l, polo: crearPlaneta('tierra', 1.6), tierra: crearPlaneta('tierra', 1.55), dia: crearRelojDia(2.2), rendija: crearRendija(), hoja: crearLunes(), estrellas: crearEstrellas() }; },
  rotulos: [{ texto: 'CASI 2 MILÉSIMAS', de: w('dos') - 0.05, a: LUNES, y: 130, px: 62, color: '#ffd23f' }, { texto: 'POR SIGLO', de: w('cada') + 0.1, a: LUNES, y: 212, px: 58 }],
  globos: [{ texto: 'Sin ti,|los días son|eternos.', de: ETERNO + 0.2, a: 99, x: 192, y: 292, px: 42, a_quien: (e) => e.tierra.boca() }],
  planos: [
    { tipo: 'PM', en: 0, ver: ['polo', 'dia', 'estrellas'], montar: reloj },
    { tipo: 'DETALLE', en: CASI, ver: ['rendija', 'estrellas'], montar: detalle },
    { tipo: 'PM', en: LUNES, ver: ['tierra', 'hoja', 'estrellas'], montar: lunes },
  ],
});
