// Siguen frente a frente hasta criar telarañas; el Sol, viejo e hinchado, sube por detrás e interrumpe.
import { armarBeat } from '../utileria/montaje.js';
import { palabras, paso, mez, parp, rebote, V } from '../utileria/tiempo.js';
import { crearPlaneta, crearEstrellas, crearLuces } from '../utileria/planeta.js';
import { crearSolRojo, crearTelas, SITIO_TIERRA, SITIO_LUNA } from '../utileria/prop_b13.js';

const w = palabras('beat_13'), CIN = w('cincuenta'), MIL = w('millones'), SOL = w('Sol'), MUE = w('muere'), ARR = w('arruina');
let cifra = '0';
function escena(e, camara, t) {
  const { l, tierra, luna, telas, sol } = e, corre = paso(t, 0.25, CIN + 0.28), n = Math.round(corre ** 2 * 50000);
  cifra = String(n).replace(/\B(?=(\d{3})+$)/g, '.');
  const sube = rebote(t, SOL - 0.25, 1.15, 0.5), abre = paso(t, SOL - 0.35, MUE + 0.3), rojo = paso(t, SOL - 0.3, MUE + 0.2), gira = paso(t, ARR - 0.12, ARR + 0.3), polvo = paso(t, CIN, MIL);
  tierra.grupo.position.copy(SITIO_TIERRA); luna.grupo.position.copy(SITIO_LUNA);
  const abur = polvo * (1 - abre), susto = gira;
  tierra.actualizar({ mira: [mez(mez(0.62, 0.45, abre), 0.62, gira), mez(0, -0.62, gira)], ladeo: mez(-0.04, 0.05, gira), gira: 2.0, gesto: { ojo: mez(mez(1.05, 0.55, abur), 1.3, susto) * parp(t, 1.35, 2.35, 4.1), ceja: mez(0.7, 1.2, susto), pena: mez(0.6, 0.9, susto), rubor: 0.5 * (1 - rojo * 0.5), boca: { dientes: 0.9 * (1 - polvo), curva: mez(0.45, -0.3, Math.max(abur, susto)), abre: 0.7 * susto, ancho: mez(0.19, 0.13, Math.max(abur, susto)) } } });
  luna.actualizar({ mira: [mez(-0.62, -0.7, gira), mez(0.02, -0.6, gira)], ladeo: mez(0.05, -0.05, gira), gesto: { ojo: mez(mez(0.72, 0.42, abur), 1.1, susto) * parp(t, 0.5, 2.0, 3.9), cae: 0.25 * (1 - susto), ceja: 0.5 + susto, cejaD: 0.9, pena: 0.5, rubor: 0.3, boca: { curva: mez(0.3, -0.5, Math.max(abur, susto)), abre: 0.55 * susto, ancho: 0.13 } } });
  telas.poner(paso(t, CIN - 0.05, CIN + 0.35), paso(t, MIL - 0.1, MIL + 0.45), paso(t, ARR, ARR + 0.55));
  const habla = t > ARR - 0.1 && t < ARR + 0.75 ? Math.abs(Math.sin(t * 10)) : 0;
  sol.grupo.position.set(0.1, mez(-6.5, 4.55, sube), -8); sol.grupo.scale.setScalar(0.94 + 0.06 * sube + 0.012 * Math.sin(t * 3)); sol.llamas(t);
  sol.actualizar({ mira: [0.04 * Math.sin(t * 1.5), 0.1], ladeo: 0.05 * Math.sin(t * 2), gesto: { ojo: 0.78 * parp(t, 4.45, 6.0), cae: 0.3, ceja: 0.7, cejaD: 1.0, pena: 0.6, boca: { curva: 0.9, abre: 0.5 * habla, ancho: 0.24 } } });
  l.sol.intensity = mez(2.9, 1.7, rojo); l.contra.color.set(0x6f7bff).lerp(l.rojo, rojo); l.contra.intensity = mez(2.4, 7, rojo); l.contra.position.set(mez(6, 0.5, rojo), mez(1, 6, rojo), mez(-4, -3.2, rojo)); l.ambiente.color.set(0x8fa4ff).lerp(l.rojo, 0.6 * rojo);
  tierra.grupo.children.at(-1).material.opacity = mez(0.35, 0.06, rojo); luna.grupo.children.at(-1).material.opacity = mez(0.5, 0.1, rojo); // los halos azules lavaban al Sol
  camara(V(0, mez(0, 1.95, abre), mez(16.1, 21.5, abre)), V(0, mez(0, 1.95, abre), 0));
}
export const beat13 = armarBeat({
  id: 'beat_13',
  construir(grupo) {
    const l = crearLuces(grupo), tierra = crearPlaneta('tierra', 1.6), telas = crearTelas(1.6); tierra.cabeza.add(telas.gorro); l.rojo = l.sol.color.clone().set(0xff4a22);
    return { l, tierra, luna: crearPlaneta('luna', 0.8), telas, sol: crearSolRojo(4.4), estrellas: crearEstrellas() };
  },
  rotulos: [{ get texto() { return `UNOS ${cifra}|MILLONES DE AÑOS`; }, de: w('faltan') - 0.05, a: SOL - 0.12, y: 160, px: 60, color: '#ffd23f' }],
  globos: [
    { texto: '…Hola.', de: 0, a: 0.36, x: 215, y: 215, px: 56, a_quien: (e) => e.tierra.punto(0, -0.5) },
    { texto: '¿Interrumpo?', de: ARR - 0.12, a: 99, x: 360, y: 130, px: 56, a_quien: (e) => e.sol.punto(0, -0.35) },
  ],
  planos: [
    { tipo: 'PM', en: 'Para', ver: ['tierra', 'luna', 'telas', 'estrellas'], montar: escena },
    { tipo: 'PG', en: 'El', antes: 0.12, ver: ['tierra', 'luna', 'telas', 'sol', 'estrellas'], montar: escena },
  ],
});
