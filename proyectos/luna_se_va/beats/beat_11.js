// La Luna le sostiene el eje a la Tierra con un hilo de luz; ella imagina, en una nube, qué pasaría si se aflojara.
import { armarBeat } from '../utileria/montaje.js';
import { palabras, paso, mez, parp, pulso, rebote, V } from '../utileria/tiempo.js';
import { crearPlaneta, crearEstrellas, crearLuces } from '../utileria/planeta.js';
import { resplandor } from '../utileria/malla.js';
import { crearEje, crearHilo, crearNube, encuadreNube, NUBE, PIENSA } from '../utileria/prop_b11.js';

const w = palabras('beat_11'), SOS = w('sostiene'), EJE = w('eje'), DEN = w('Dentro'), MIL = w('miles'), ESE = w('ese'), TAM = w('tambalearse'), MUY = w('muchísimo');
function sostiene({ tierra, luna, eje, hilo, corona }, camara, t) {
  const clava = rebote(t, EJE - 0.12, 0.34, 1.4), firme = paso(t, EJE + 0.1, EJE + 0.55), susto = pulso(t, EJE - 0.1, 0.7);
  tierra.grupo.position.set(-0.55, -0.62 + 0.16 * pulso(t, EJE - 0.12, 0.35), 0);
  const tambaleo = (1 - firme) * 0.24 * Math.sin(t * 6.2);
  tierra.actualizar({ mira: [0.22 + 0.1 * (1 - firme) * Math.sin(t * 5), mez(-0.24, -0.28, firme)], ladeo: -0.41 + tambaleo, gira: 0.3 + t * 0.35 + 1.1 * Math.max(0, t - EJE),
    gesto: { ojo: (mez(0.95, 1.05, firme) + 0.3 * susto) * parp(t, 0.6, 2.35), ojoD: (mez(0.7, 1.05, firme) + 0.3 * susto) * parp(t, 0.6, 2.35), ceja: 0.5 + susto, pena: mez(1, 0.2, firme), rubor: 0.55 * firme, boca: { curva: mez(-0.7, 0.9, firme), abre: Math.max(0.55 * susto, 0.25 * (1 - firme)), ancho: mez(0.16, 0.22, firme) } } });
  eje.entra(clava);
  const tira = paso(t, SOS - 0.1, SOS + 0.2); luna.grupo.position.set(1.52 + 0.05 * tira * Math.sin(t * 9) * (1 - firme * 0.7), 2.72 + 0.03 * Math.sin(t * 2), 0);
  luna.actualizar({ mira: [-0.42, 0.34], ladeo: 0.12 * tira, gesto: { ojo: mez(0.6, 0.72, firme) * parp(t, 0.8, 2.5), cae: 0.35 * (1 - tira), ceja: 0.3, pena: mez(0.5, -0.7, tira) + 0.6 * firme, sudor: tira * 0.9, boca: { dientes: tira * (1 - firme), curva: mez(-0.4, 0.5, firme), ancho: 0.16 } } });
  tierra.grupo.updateMatrixWorld(true); // la punta se lee ya colocada
  // La corona del eclipse se encoge hasta volverse el cabo del hilo.
  const encoge = paso(t, 0, SOS + 0.1); corona.position.copy(luna.grupo.position).setZ(-0.6); corona.scale.setScalar(mez(4.2, 1.9, encoge)); corona.material.opacity = 0.95 * (1 - encoge);
  const a = luna.grupo.position.clone().add(V(-0.5, -0.5, 0.05)), punta = eje.punta(), meta = clava > 0.05 ? punta : V(0.31, 1.56, 0);
  hilo.poner(a, meta, 0.3 * (1 - firme) * (1 - 0.6 * tira), paso(t, SOS - 0.08, EJE + 0.02), firme > 0.2 ? (t * 1.1) % 1 : -1);
  const k = paso(t, 0, DEN); camara(V(0, 0.3, mez(14.2, 13.6, k)), V(0, 0.3, 0));
}
function imagina({ tierra, nube }, camara, t) {
  const nace = paso(t, DEN - 0.2, MIL + 0.45) * 1.05, floja = paso(t, ESE, ESE + 0.6), tumba = paso(t, TAM - 0.05, TAM + 0.55), muy = paso(t, MUY, MUY + 0.4);
  tierra.grupo.position.copy(PIENSA).add(V(0, 0.03 * Math.sin(t * 2), 0));
  tierra.actualizar({ mira: [0.42, mez(-0.3, -0.48, paso(t, DEN, MIL))], ladeo: -0.12 + 0.03 * tumba * Math.sin(t * 5), gira: 2.6 + t * 0.12, gesto: { ojo: mez(0.95, 1.25, tumba) * parp(t, 3.3, 4.9), ceja: mez(0.5, 1.1, tumba), cejaD: mez(1.1, 1.1, tumba), pena: mez(0.3, 1, floja), sudor: muy, boca: { curva: mez(-0.1, -0.8, floja), abre: 0.7 * tumba, ancho: mez(0.12, 0.18, tumba) } } });
  nube.grupo.position.copy(NUBE).add(V(0, 0.05 * Math.sin(t * 1.4), 0)); nube.grupo.updateMatrixWorld(true);
  nube.actualizar(t, { nace, floja, tumba: tumba * (1 + 0.25 * muy) }); encuadreNube(camara, t);
}
export const beat11 = armarBeat({
  id: 'beat_11',
  construir(grupo) {
    const l = crearLuces(grupo), tierra = crearPlaneta('tierra', 1.6), eje = crearEje(1.6); tierra.cabeza.add(eje.grupo); tierra.grupo.children.at(-1).position.z = -1; // el halo, detrás de la varilla
    return { l, tierra, eje, luna: crearPlaneta('luna', 0.72), hilo: crearHilo(0.04, 0.035), corona: resplandor(0xffb52e, 5, 0.7), nube: crearNube(), estrellas: crearEstrellas() };
  },
  rotulos: [
    { texto: 'LE SOSTIENE|EL EJE', de: EJE, a: DEN - 0.05, x: 222, y: 165, px: 52 },
    { texto: '¿Y SI…?', de: MIL + 0.35, a: 99, x: 360, y: 118, px: 70, color: '#ffd23f' },
  ],
  planos: [
    { tipo: 'PM', en: 'La', ver: ['tierra', 'eje', 'luna', 'hilo', 'corona', 'estrellas'], montar: sostiene },
    { tipo: 'PG', en: 'Dentro', ver: ['tierra', 'nube', 'estrellas'], montar: imagina },
  ],
});
