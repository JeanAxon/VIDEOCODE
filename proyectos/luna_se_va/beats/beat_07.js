// El bulto se estira en brazo, toma a la Luna y la lanza por su órbita, que se abre. La Tierra lo paga girando más lento.
import { armarBeat } from '../utileria/montaje.js';
import { palabras, paso, mez, parp, rebote, pulso, lim, V } from '../utileria/tiempo.js';
import { crearPlaneta, crearEstrellas, crearLuces } from '../utileria/planeta.js';
import { crearBrazoMar } from '../utileria/brazo_mar.js';
import { girarPolar, haloAtras, marea, rumbo, crearVuelta, crearOrbitaVieja } from '../utileria/prop_b06.js';

const w = palabras('beat_07'), TIRA = w('tira'), LANZA = w('y'), LEJOS = w('manda') - 0.2, PAGA = w('La') - 0.08, FUERZA = w('fuerza'), LENTO = w('lento');
const SOL = V(-0.5, 0.55, 0.7), A0 = 104, VUELTAS = 1.3;
/** Giro acumulado de la Tierra: de trompo a pesada. */
const VEL = (t) => mez(9, 0.7, paso(t, FUERZA - 0.1, LENTO + 0.1)), giros = []; for (let i = 0, a = 0; i <= 400; i += 1) { giros.push(a); a += VEL(i * 0.02) * 0.02; }
const giro = (t) => { const f = lim(t / 0.02, 0, 399), i = Math.floor(f); return giros[i] + (giros[i + 1] - giros[i]) * (f - i); };

function toma({ polo, luna, brazo, l }, camara, t) {
  const crece = rebote(t, 0.05, TIRA - 0.05, 0.8), lleva = paso(t, TIRA - 0.02, LANZA + 0.1), suelta = paso(t, LANZA - 0.02, LANZA + 0.2), a = 66 + 34 * lleva + 9 * suelta, M = rumbo(a, 3.9 + 0.06 * suelta), base = rumbo(97 + 27 * lleva), c = rumbo(a + 124).add(V(0, 0, 0.62)).normalize();
  l.sol.position.set(-4, 5, 6); luna.grupo.position.copy(M).add(V(0, 0.02 * Math.sin(t * 5), 0));
  polo.actualizar({ mira: [mez(0.02, 0.22, lleva), 0.24], ladeo: -0.06 * lleva, gesto: { ojo: 1.15 * parp(t, 0.3), ceja: 0.6, pena: 0.4, rubor: 0.4, sudor: 0.5, boca: { dientes: lleva > 0.1 ? 1 : 0, curva: -0.3, ancho: 0.19 } } }); girarPolar(polo, 1 + t * 4);
  const susto = paso(t, TIRA - 0.1, TIRA + 0.15); luna.actualizar({ mira: [mez(0.12, 0.45, susto), mez(0.1, -0.05, susto)], ladeo: 0.1 - 0.28 * susto + 0.05 * Math.sin(t * 18) * susto, gesto: { ojo: mez(0.8, 1.3, susto), ceja: 0.5 + susto, pena: 0.5, boca: { curva: -0.2, abre: 0.75 * susto, ancho: 0.13 } } });
  marea(brazo, { t, centro: polo.grupo.position, radio: polo.radio, base: base.add(V(0, 0, -0.42)).normalize(), ancho: 0.8, alto: 0.56 - 0.2 * crece, sol: SOL, brazo: { contacto: M.clone().addScaledVector(c, luna.radio), normal: c.clone().negate(), arriba: V(0.35, 0.9, 0.2), curva: luna.radio, estira: lim(crece * (1 - 0.35 * suelta), 0, 1), mano: 0.95, grosor: 0.9 } });
  camara(V(mez(0.4, 0.0, lleva), 0.2, 15.6), V(mez(0.4, 0.0, lleva), 0.2, 0), 36, -0.05 + 0.05 * lleva);
}
function lanza({ polo, luna, vieja, nueva, l }, camara, t) {
  const k = 1 - (1 - lim((t - LEJOS) / (PAGA - LEJOS + 0.35))) ** 1.8, M = nueva.curva.getPoint(k), a = A0 + 360 * VUELTAS * k; l.sol.position.set(-4, 5, 6);
  luna.grupo.position.copy(M); nueva.dibujar(k, 0); vieja.rotation.z = 0;
  luna.actualizar({ mira: [0.35 * Math.cos((a + 180) * Math.PI / 180), -0.35 * Math.sin((a + 180) * Math.PI / 180)], ladeo: 0.25 * Math.sin(t * 9) * (1 - k), gesto: { ojo: 1.3, ceja: 1.3, pena: 0.4, boca: { abre: 0.9, curva: 0.2, ancho: 0.15 } } });
  polo.actualizar({ mira: [0.45 * Math.cos(a * Math.PI / 180), -0.45 * Math.sin(a * Math.PI / 180)], gesto: { ojo: 1.25, ceja: 1, pena: 0.8, rubor: 0.4, boca: { abre: 0.5, curva: -0.2, ancho: 0.13 } } }); girarPolar(polo, 1 + t * 4);
  const d = mez(24, 30.5, paso(t, LEJOS, w('lejos') + 0.3)); camara(V(0, -0.9, d), V(0, -0.9, 0));
}
function paga({ tierra, aro, l }, camara, t) {
  const cansa = paso(t, FUERZA, LENTO + 0.1), esf = paso(t, w('pone') - 0.1, w('pone') + 0.2), v = VEL(t), uf = pulso(t, LENTO - 0.05, 0.7); l.sol.position.set(-4, 5, 6);
  tierra.grupo.position.set(0.02 * Math.sin(t * 55) * (1 - cansa), -0.14 * cansa + 0.05 * Math.sin(t * 3) * cansa, 0); const s = 1 + 0.035 * uf; tierra.grupo.scale.set(s, 1 / s, 1);
  tierra.actualizar({ mira: [0.12 * Math.sin(t * 2.3) * cansa, 0.12 * cansa], ladeo: 0.1 * cansa + 0.03 * Math.sin(t * 22) * (1 - cansa), gira: giro(t), gesto: { ojo: mez(mez(1.1, 0.7, esf), 0.5, cansa) * parp(t, 5.6), cae: mez(-0.55 * esf, 0.6, cansa), ceja: mez(0.2, 0.5, cansa), pena: mez(-0.8 * esf, 0.9, cansa), rubor: 0.5, sudor: mez(0.5 * esf, 1, cansa), boca: t < LENTO - 0.25 ? { dientes: esf, ancho: 0.21, curva: -0.2 } : { curva: -0.3, abre: 0.25 + 0.5 * uf, ancho: 0.12 } } });
  aro.rotation.set(-Math.PI / 2 + 0.3, 0, (giro(t) - giro(LENTO)) * 0.8 + 3.0, 'XYZ'); aro.position.set(0, -0.72 - 0.14 * cansa, 0); aro.dibujar(mez(1, 0.42, cansa)); aro.visible = v > 0;
  camara(V(0, mez(0.15, -0.1, cansa), mez(12.4, 11.9, paso(t, PAGA, w.fin))), V(0, -0.35, 0));
}
export const beat07 = armarBeat({
  id: 'beat_07',
  construir(grupo) {
    const l = crearLuces(grupo, { desde: [-4, 5, 6] });
    return { l, tierra: crearPlaneta('tierra', 1.6), polo: haloAtras(crearPlaneta('tierra', 1.6)), luna: crearPlaneta('luna', 0.8), brazo: crearBrazoMar(), vieja: crearOrbitaVieja(3.75), nueva: crearVuelta(3.9, 4.95, A0, A0 + 360 * VUELTAS, { color: 0xffd23f, grosor: 0.075, borde: 0.05, tramos: 260 }), aro: crearVuelta(1.92, 1.92, 0, 300, { punta: 0.2, grosor: 0.075 }), estrellas: crearEstrellas() };
  },
  globos: [{ texto: 'Uf…', de: LENTO - 0.2, a: 99, x: 560, y: 190, px: 58, a_quien: (e) => e.tierra.boca() }],
  planos: [
    { tipo: 'PM', en: 0, ver: ['polo', 'luna', 'brazo', 'estrellas'], montar: toma },
    { tipo: 'PG', en: LEJOS, ver: ['polo', 'luna', 'vieja', 'nueva', 'estrellas'], montar: lanza },
    { tipo: 'PP', en: PAGA, ver: ['tierra', 'aro', 'estrellas'], montar: paga },
  ],
});
