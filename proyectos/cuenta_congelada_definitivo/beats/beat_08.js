// El dilema: dos retratos del mismo tamaño, a la misma distancia y con la misma luz. Nadie escribe la respuesta.
import { armarBeat, solo } from '../utileria/montaje.js';
import { palabras, sube, golpe } from '../utileria/animar.js';
import { crearPersona } from '../utileria/persona.js';
import { crearCasa, ALTO_MESA as Y, SENTADO } from '../utileria/lugares.js';
import { crearLuces } from '../utileria/luces.js';
import { FOTOS } from '../utileria/fotos.js';
import { crearHoja, crearRetrato, crearAnillo, crearPluma } from '../utileria/papeles.js';
import { apoya, poner, escribir } from '../utileria/gestos.js';
import { apoyoDe, mesaMarca } from '../utileria/marcas.js';

const w = palabras('beat_08'); const PI2 = Math.PI; const NOCHE = { modo: 'noche', de: [0, 3, 3], contra: [0, 2.4, -2.4], lamp: 4.6 }; const X = 0.285; const ZR = -0.02;
const duda = (e, t, final) => {
  solo(e, 'papa', 'hoja', 'pluma', 'retP', 'retH', 'a1', 'a2', 'a3'); e.casa.hora('noche'); poner(e.casa.grupo, e.hoja, [0, Y, -0.03], [0, PI2, 0], 0.80); e.hoja.estado({}); poner(e.casa.grupo, e.retP, [-X, Y, ZR], [0, 0.20, 0], 0.86); poner(e.casa.grupo, e.retH, [X, Y, ZR], [0, -0.20, 0], 0.86); e.retP.cambiar(final ? 1 : 0); e.retH.cambiar(final ? 1 : 0);
  e.a1.visible = e.a2.visible = e.a3.visible = final; const rued = sube(t, w('se') - 0.25, 0.62); const mi = final ? 0.42 * (golpe(t, w('se') + 0.02, 0.36) * -1 + golpe(t, w('se') + 0.34, 0.36)) : 0; e.a1.visible = e.a2.visible = false; poner(e.casa.grupo, e.a3, [0.62 * (1 - rued), Y + 0.052, 0.07], [0, 0.45 - 0.45 * (1 - rued), -0.62 * (1 - rued) * 20], 1.4); e.a3.visible = final; const pl = escribir(e.papa, 'der', e.pluma, e.casa.grupo, [-0.030, Y + (final ? 0.075 - 0.012 * Math.sin(t * 2.2) : 0.165 - 0.05 * sube(t, 0.35, 0.5) + 0.008 * Math.sin(t * 5)), -0.10], { dedos: [0.45, -0.25, 0.85], palma: [0.80, -0.60, 0.10] });
  e.papa.poner({ pos: [0, SENTADO, -0.60], piernas: false, cabeza: [final ? 0.02 + 0.10 * Math.abs(mi) : 0.10, mi * 0.8, 0], cara: { sonrisa: -0.05, ceja: 0.45, alza: 0.7, abre: 0.86, mira: [mi * 0.9, final ? -0.25 * Math.abs(mi) : -0.15] }, der: pl, izq: apoya(0.15, Y, -0.24, [-0.4, 0, 1]) });
};
const frontal = (camara) => camara([0, 1.72, 2.62], [0, 1.20, -0.3], 38, { alto: 545 });
const retrato = (e, camara, s, cual, otra) => { solo(e, cual, ...(s < 0 ? ['a1', 'a2'] : otra ? ['a3'] : [])); const x = s * X; poner(e.casa.grupo, e[cual], [x, Y, ZR], [0, 0, 0]); camara([x, 1.40, 1.42], [x, 0.945, ZR + 0.03], 34, { alto: 560 }); };
export default armarBeat({
  id: 'beat_08',
  rotulos: [{ texto: '¿PAREJA O HIJOS?', en: 'Unos', hasta: 'pareja' }, { texto: 'PAREJA', en: 'pareja', hasta: 'Otros' }, { texto: 'HIJOS', en: 'Otros', hasta: 'se' }, { texto: '¿PAREJA O HIJOS?', en: 'se' }],
  construir(ctx, { grupo }) {
    const casa = crearCasa(); casa.hora('noche'); const papa = crearPersona('papa'); const hoja = crearHoja({}); const pluma = crearPluma(); const retP = crearRetrato(FOTOS.parejaJoven(), FOTOS.parejaHoy()); const retH = crearRetrato(FOTOS.hijosNinos(), FOTOS.hijosHoy()); const [a1, a2, a3] = [crearAnillo(), crearAnillo(), crearAnillo()]; casa.grupo.add(hoja, pluma, retP, retH, a1, a2, a3); grupo.add(casa.grupo, papa.grupo); const luces = crearLuces(grupo, { lampara: [0, 1.98, 0.42] });
    return { grupo, casa, papa, hoja, pluma, retP, retH, a1, a2, a3, luces, partes: ['papa', 'hoja', 'pluma', 'retP', 'retH', 'a1', 'a2', 'a3'], marcas: { rostros: [papa], apoyos: [apoyoDe('retrato_pareja', retP, Y), apoyoDe('retrato_hijos', retH, Y), apoyoDe('anillo', a3, Y)], superficies: [mesaMarca('mesa', 0, Y, 0, 1.9, 0.86)] } };
  },
  planos: [
    { tipo: 'PM', en: 'Unos', luz: NOCHE, cuadros: [['a', 'De golpe es de noche: la pluma en alto', 0.6, 'Unos escriben']], montar(e, camara, t) { duda(e, t, false); frontal(camara); } },
    { tipo: 'PD', en: 'pareja', luz: { ...NOCHE, lamp: 4.2 }, cuadros: [['b', 'Con tu pareja, toda la vida', 2.8, 'toda la vida']], montar(e, camara, t) { retrato(e, camara, -1, 'retP'); e.retP.cambiar(sube(t, w('toda') - 0.1, 0.4)); const an = sube(t, w('estuvo') - 0.05, 0.5); poner(e.casa.grupo, e.a1, [-X - 0.030 - 0.35 * (1 - an), Y + 0.0085, 0.12], [PI2 / 2, 0, 0], 1.25); poner(e.casa.grupo, e.a2, [-X + 0.022 + 0.35 * (1 - an), Y + 0.0150, 0.125], [PI2 / 2 - 0.16, 0.10, 0], 1.25); } },
    { tipo: 'PD', en: 'Otros', luz: { ...NOCHE, lamp: 4.2 }, cuadros: [['c', 'Con tus hijos, de niños y ya adultos', 4.3, 'Otros escriben'], ['d', 'Un tercer anillo entra rodando', 5.88, 'la pareja']], montar(e, camara, t) { const a = t > w('pareja', 2) - 0.05; retrato(e, camara, 1, 'retH', a); e.retH.cambiar(sube(t, w('hijos') - 0.1, 0.4)); if (a) { const k = sube(t, w('pareja', 2) - 0.05, 0.5); const x = X + 0.24 - 0.24 * k; poner(e.casa.grupo, e.a3, [x, Y + 0.046, 0.14], [0, 0.35, -x * 27], 1.25); } } },
    { tipo: 'PM', en: 'se', luz: NOCHE, cuadros: [['e', 'Nos miras y no escribes nada', 6.8, 'casar']], montar(e, camara, t) { duda(e, t, true); frontal(camara); } },
  ],
});
