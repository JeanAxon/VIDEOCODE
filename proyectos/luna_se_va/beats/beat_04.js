// La cuenta de tu edad: 30 años × 4 sube por el marco de una puerta hasta casi 120 cm, donde se asoma la Luna.
import { armarBeat } from '../utileria/montaje.js';
import { palabras, paso, mez, parp, rebote, V, mzv } from '../utileria/tiempo.js';
import { crearPlaneta, crearEstrellas, crearLuces } from '../utileria/planeta.js';
import { crearMarcoPuerta, crearCinta } from '../utileria/medir.js';
import { en } from '../utileria/malla.js';

const w = palabras('beat_04'), EDAD = w('edad'), CUATRO = w('cuatro'), ESOS = w('Esos') - 0.1, CM = w('centímetros'), NACISTE = w('naciste');
function actua({ cinta, luna }, t) {
  cinta.subir(mez(2, 119, paso(t, ESOS + 0.1, CM + 0.5))); const k = rebote(t, NACISTE - 0.45, 0.55, 1.0), mira = paso(t, NACISTE - 0.1, NACISTE + 0.2);
  luna.grupo.position.set(mez(-2.1, -0.6, k), 2.95, -1.05); luna.grupo.visible = t > NACISTE - 0.5;
  luna.actualizar({ mira: [mez(0.5, 0.0, mira), mez(0, -0.02, mira)], ladeo: -0.16, gesto: { ojo: 0.95 * parp(t, NACISTE + 0.35), ceja: 0.7, cejaD: 1.0, pena: 0.4, rubor: 0.4, boca: { curva: 0.7, ancho: 0.15 } } });
}
export const beat04 = armarBeat({
  id: 'beat_04',
  construir(grupo) { const l = crearLuces(grupo, { desde: [-3, 7, 9], sol: 2.2, ambiente: 1.7, contra: 0.8 }); l.ambiente.color.set(0xfff0dc); l.ambiente.groundColor.set(0x9a6a5a); return { l, marco: crearMarcoPuerta(), cinta: en(crearCinta(), -1.42, 0.02, 0.27), luna: crearPlaneta('luna', 0.72), estrellas: crearEstrellas() }; },
  rotulos: [
    { texto: 'EJEMPLO', de: EDAD - 0.1, a: 99, y: 96, px: 34, fondo: '#ffd23f', color: '#0d0a16' },
    { texto: '30 años', de: EDAD - 0.1, a: CUATRO - 0.02, y: 185, px: 88 }, { texto: '30 años × 4', de: CUATRO - 0.02, a: CM - 0.02, y: 185, px: 88 },
    { texto: 'casi 120 cm', de: CM - 0.02, a: 99, y: 185, px: 88, color: '#ffd23f' },
  ],
  planos: [
    { tipo: 'PM', en: 'Haz', montar(e, camara, t) { actua(e, t); const k = paso(t, 0, ESOS); camara(mzv(V(1.5, 2.6, 13.2), V(0.4, 2.7, 10.2), k), mzv(V(-0.2, 2.45, 0), V(-0.4, 2.6, 0), k)); } },
    { tipo: 'PG', en: 'Esos', antes: 0.1, montar(e, camara, t) { actua(e, t); const k = paso(t, ESOS, CM + 0.5), c = paso(t, NACISTE - 0.5, w.fin); camara(mzv(mzv(V(-0.9, 1.0, 7.2), V(0.4, 2.7, 12.2), k), V(-0.1, 3.0, 8.4), c), mzv(mzv(V(-0.95, 1.0, 0), V(-0.15, 2.35, 0), k), V(-0.55, 2.75, 0), c)); } },
  ],
});
