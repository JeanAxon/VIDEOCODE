// Todo es igual en los dos vecinos salvo una cosa: uno escribió un nombre.
import { armarBeat, solo } from '../utileria/montaje.js';
import { palabras, sube, va, golpe, mezclar } from '../utileria/animar.js';
import { crearPersona } from '../utileria/persona.js';
import { crearFachada, crearVentanilla, planta, ALTO_MOSTRADOR as Y } from '../utileria/lugares.js';
import { crearLuces } from '../utileria/luces.js';
import { crearBilletes, crearActa, crearIdentificacion } from '../utileria/papeles.js';
import { apoya, poner, cuadrar, PI } from '../utileria/gestos.js';
import { apoyoDe, mesaMarca } from '../utileria/marcas.js';

const w = palabras('beat_09'); export const MOSTAZA = '#f0b030'; export const AZUL = '#3a6ea5';
export default armarBeat({
  id: 'beat_09',
  rotulos: [{ texto: 'DOS VECINOS', en: 'Dos', hasta: 'lo' }, { texto: 'LO MISMO|AHORRADO', en: 'lo', hasta: 'mismo2' }, { texto: 'EL MISMO BANCO', en: ['mismo', 2], hasta: 'hija' }, { texto: 'ACTA +|IDENTIFICACIÓN', en: 'identificación', hasta: 'cobró' }, { texto: 'COBRÓ', en: 'cobró' }].map((r) => (r.hasta === 'mismo2' ? { ...r, hasta: ['mismo', 2] } : r)),
  construir(ctx, { grupo }) {
    const fachada = crearFachada(); const vent = crearVentanilla({ especiales: { '4,5': 'a', '5,5': 'b' } }); const vecA = crearPersona('vecinoA'); const vecB = crearPersona('vecinoB'); const hija = crearPersona('hijaA'); const empleada = crearPersona('empleada'); const fA = crearBilletes(MOSTAZA); const fB = crearBilletes(AZUL); const acta = crearActa(); const id = crearIdentificacion(); const plantas = fachada.ventanas.map((v) => { const p = planta(0.27, v.alfeizar, 0.10, 0.62); v.add(p); return p; }); vent.grupo.add(acta, id); grupo.add(fachada, vent.grupo, vecA.grupo, vecB.grupo, hija.grupo, empleada.grupo); const luces = crearLuces(grupo); const { a, b } = vent.gavetas.especiales; a.etiqueta.estado({ nombre: 'MI HIJA' });
    return { grupo, fachada, vent, vecA, vecB, hija, empleada, fA, fB, acta, id, a, b, plantas, luces, partes: ['fachada', 'vent', 'vecA', 'vecB', 'hija', 'empleada'], marcas: { rostros: [vecA, vecB, hija, empleada], apoyos: [apoyoDe('acta', acta, Y), apoyoDe('identificacion', id, Y)], superficies: [mesaMarca('mostrador', 0, Y, 0, 3.6, 0.62, vent.grupo)] } };
  },
  planos: [
    { tipo: 'PG', en: 'Dos', luz: { modo: 'sol', de: [-1.6, 3.4, 3.4], a: [0, 1.4, 0] }, cuadros: [['a', 'De golpe, pleno sol: dos vecinos iguales', 0.7, 'Dos vecinos'], ['b', 'El mismo fajo cada uno', 2.0, 'lo mismo ahorrado']], montar(e, camara, t) {
      solo(e, 'fachada', 'vecA', 'vecB'); const k = sube(t, w('mismo') - 0.15, 0.4); [[e.vecA, e.fA, 0], [e.vecB, e.fB, 1]].forEach(([p, f, i]) => { const x = e.fachada.ventanas[i].x; const y = e.fachada.ventanas[i].alfeizar; const h = y + 0.02 + 0.13 * k + 0.012 * Math.sin(t * 5 + i * 0) * k; p.poner({ pos: [x - 0.03, 0.02, -0.32], cabeza: [0.04, (i ? -1 : 1) * 0.42 * sube(t, 0.15, 0.35) * (1 - k), 0.05 * Math.sin(t * 3 + i)], cara: { sonrisa: 1, alza: 0.3 + 0.4 * k, abre: 0.78 }, der: { en: [x - 0.19, h + 0.055, 0.0], dedos: [0.85, 0.02, 0.5], palma: [0.05, 1, 0.05], pose: 'copa', codo: [-1, -0.8, -0.2] }, izq: apoya(x + 0.13, y, -0.02, [-0.6, 0, 0.8]) }); p.piernas.visible = false; poner(e.grupo, f, [x - 0.075, h + 0.078, 0.065], [0.12, -0.1, 0], 1.05); }); camara([0, 1.62, 8.5], [0, 1.52, 0], 24, { alto: 570 });
    } },
    { tipo: 'PD', en: ['mismo', 2], luz: { modo: 'banco', de: [0.9, 3.4, 1.4], a: [0, 1.3, -1.8] }, cuadros: [['c', 'Dos gavetas vecinas en el mismo banco', 3.2, 'el mismo banco']], montar(e, camara, t) {
      solo(e, 'vent'); e.vent.desde('cliente'); e.acta.visible = e.id.visible = false; e.a.etiqueta.estado({ titulo: 'VECINO 1' }); e.b.etiqueta.estado({ titulo: 'VECINO 2' }); const c = 1 - sube(t, w('banco') + 0.35, 0.5); const cae = sube(t, w('mismo', 2) - 0.02, 0.42); for (const [g, f] of [[e.a, e.fA], [e.b, e.fB]]) { g.abrir(c); poner(g, f, [0, g.piso + 0.40 * (1 - cae), -0.13 - 0.01 * (1 - cae)], [0.3 * (1 - cae), 0.05, 0], 1.45); } const x = (e.a.x + e.b.x) / 2; e.vent.marco.visible = e.vent.mostrador.visible = false; camara([x, e.a.y + 0.95, -1.92 + 3.5], [x, e.a.y + 0.02, -1.80], 30);
    } },
    { tipo: 'PM', en: 'hija', luz: { modo: 'banco', de: [1.4, 3.0, 2.2] }, cuadros: [['d', 'La hija de uno lleva el acta y su identificación', 6.35, 'su identificación']], montar(e, camara, t) {
      solo(e, 'vent', 'hija'); e.vent.marco.visible = e.vent.mostrador.visible = true; e.vent.desde('cliente'); const en = sube(t, w('La') - 0.05, 0.75); const ac = sube(t, w('acta') - 0.25, 0.4); e.a.abrir(0.5 * sube(t, w('y', 2) - 0.12, 0.35)); e.b.abrir(0); e.a.etiqueta.estado({ nombre: 'MI HIJA' }); e.b.etiqueta.estado({}); e.fB.visible = e.fA.visible = false; const k = sube(t, w('identificación') - 0.2, 0.35); poner(e.vent.grupo, e.acta, [-0.02 - 0.05 * (1 - ac), Y + 0.13 * (1 - ac), 0.05 + 0.20 * (1 - ac)], [0.5 * (1 - ac), 0.20, 0]); e.acta.visible = ac > 0.02; poner(e.vent.grupo, e.id, [0.24, Y + 0.12 * (1 - k), 0.10 + 0.16 * (1 - k)], [0.4 * (1 - k), 0.05, 0]); e.id.visible = k > 0.02;
      e.hija.poner({ pos: [-0.14 - 1.1 * (1 - en), -0.03 + 0.03 * (1 - en) * Math.abs(Math.sin(t * 9)), 0.64 + 0.15 * (1 - en)], giro: PI - 0.95, mirar: mezclar([0.95 - 1.1 * (1 - en), 1.50, 0.75], [0.5, 1.25, 0.2], golpe(t, w('acta') - 0.2, 1.3)), cara: { sonrisa: 0.7, alza: 0.5, abre: 0.84 }, der: va(null, va({ en: [0.18, Y + 0.10, 0.44], dedos: [0.1, 0.1, -1], palma: [0, -1, 0], pose: 'pinza' }, apoya(0.22, Y + 0.008 + 0.12 * (1 - k), 0.29 + 0.16 * (1 - k), [0.02, 0, -1]), sube(t, w('y') - 0.1, 0.3)), sube(t, w('y') - 0.3, 0.45)), izq: va(null, apoya(-0.12, Y + 0.004 + 0.13 * (1 - ac), 0.24 + 0.20 * (1 - ac), [0.2, 0, -1]), sube(t, w('uno') - 0.1, 0.4)) }); camara([0.98, 1.86, 2.75], [0.03, 1.42, 0.10], 39);
    } },
    { tipo: 'PP', en: 'cobró', luz: { modo: 'banco', de: [-1.0, 2.15, -2.8], contra: [1.6, 2.4, 2.6] }, cuadros: [['e', 'Recibe el dinero y respira', 7.55, 'cobró']], montar(e, camara, t) {
      const s = sube(t, w('y', 2) + 0.18, 0.5); const YF = 1.10 + 0.115 * s; const ali = golpe(t, w('cobró') + 0.25, 0.65);
      solo(e, 'vent', 'hija'); e.vent.marco.visible = e.vent.mostrador.visible = true; e.vent.desde('banco'); e.vent.hora('manana'); e.acta.visible = e.id.visible = false; e.fB.visible = false; e.hija.poner({ pos: [0, 0, 0.66], giro: PI, alza: 0.5 * ali, cabeza: [0.16 * (1 - s) + 0.02 - 0.08 * ali, 0.04, 0.10], cara: { sonrisa: 0.4 + 0.6 * s, ceja: 0.35, alza: 0.7, abre: 0.74 - 0.5 * ali, mira: [0, -0.2 * (1 - s)] }, der: { en: [0.115, YF, 0.33], dedos: [-0.75, 0.10, -0.60], palma: [-0.45, 0.25, 0.75], pose: 'copa', codo: [1, -0.8, 0.2] }, izq: { en: [-0.115, YF, 0.33], dedos: [0.75, 0.10, -0.60], palma: [0.45, 0.25, 0.75], pose: 'copa', codo: [-1, -0.8, 0.2] } }); poner(e.vent.grupo, e.fA, [0, YF, 0.325], [-0.25, 0, 0], 1.25); cuadrar(camara, [0, 0.6], PI, 1.92, 1.12, { pxC: 262 });
    } },
  ],
});
