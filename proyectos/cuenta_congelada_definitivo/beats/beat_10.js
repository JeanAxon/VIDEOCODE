// La gaveta de al lado: el mismo dinero, sin nombre. Papeles hasta los ojos y el dinero detrás de un cristal.
import * as THREE from 'three';
import { armarBeat, solo } from '../utileria/montaje.js';
import { palabras, sube, va, golpe, mezclar } from '../utileria/animar.js';
import { crearPersona } from '../utileria/persona.js';
import { crearFachada, crearVentanilla, crearTaza, planta, ALTO_MOSTRADOR as Y } from '../utileria/lugares.js';
import { crearLuces } from '../utileria/luces.js';
import { crearBilletes, crearTorre } from '../utileria/papeles.js';
import { caja, mate } from '../utileria/malla.js';
import { apoya, poner, PI } from '../utileria/gestos.js';
import { apoyoDe, mesaMarca } from '../utileria/marcas.js';

const w = palabras('beat_10'); const AZUL = '#3a6ea5'; const YC = 1.36;
function interiorGaveta() { const g = new THREE.Group(); const m = mate('#7d5836', { roughness: 0.85 }); g.add(caja(0.66, 0.03, 0.8, m, 0, YC - 0.150, -0.40, 0.004), caja(0.66, 0.03, 0.8, m, 0, YC + 0.255, -0.40, 0.004), caja(0.03, 0.5, 0.8, m, -0.315, YC, -0.40, 0.004), caja(0.03, 0.5, 0.8, m, 0.315, YC, -0.40, 0.004)); const v = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.46), new THREE.MeshPhysicalMaterial({ color: '#cfe9ea', transparent: true, opacity: 0.07, roughness: 0.05, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false })); v.position.set(0, YC, -0.004); g.add(v); const b = mate('#e0b25a', { roughness: 0.4, clearcoat: 0.6 }); g.add(caja(0.64, 0.022, 0.03, b, 0, YC - 0.134, 0, 0.004), caja(0.64, 0.022, 0.03, b, 0, YC + 0.242, 0, 0.004), caja(0.022, 0.48, 0.03, b, -0.30, YC, 0, 0.004), caja(0.022, 0.48, 0.03, b, 0.30, YC, 0, 0.004)); return g; }
export default armarBeat({
  id: 'beat_10',
  rotulos: [{ texto: 'QUEDÓ VACÍO', en: 'vacío', hasta: 'Sus' }, { texto: 'DEMOSTRAR|QUIÉN HEREDA', en: 'demostrar', hasta: 'antes' }, { texto: 'NI UN BILLETE', en: 'tocar' }],
  construir(ctx, { grupo }) {
    const fachada = crearFachada(); const vent = crearVentanilla({ especiales: { '4,5': 'a', '5,5': 'b' } }); const h1 = crearPersona('hijoB1'); const h2 = crearPersona('hijoB2'); const fB = crearBilletes(AZUL); const torre = crearTorre(15); const torre2 = crearTorre(15); const dentro = interiorGaveta(); const v = fachada.ventanas[1]; const taza = crearTaza(); taza.position.set(-0.17, v.alfeizar, 0.10); v.add(taza, planta(0.18, v.alfeizar, 0.10, 0.8)); vent.grupo.add(torre, torre2); grupo.add(fachada, vent.grupo, h1.grupo, h2.grupo, dentro); const luces = crearLuces(grupo); const { a, b } = vent.gavetas.especiales; a.etiqueta.estado({ nombre: 'MI HIJA' });
    return { grupo, fachada, vent, h1, h2, fB, torre, torre2, dentro, a, b, luces, partes: ['fachada', 'vent', 'h1', 'h2', 'dentro'], marcas: { rostros: [h1, h2], apoyos: [apoyoDe('torre', torre, Y)], superficies: [mesaMarca('mostrador', 0, Y, 0, 3.6, 0.62, vent.grupo)] } };
  },
  planos: [
    { tipo: 'PD', en: 'Mira', luz: { modo: 'banco', de: [0.9, 3.0, 1.4], a: [0, 1.3, -1.8] }, cuadros: [['a', 'La misma etiqueta, sin nombre', 1.6, 'vacío']], montar(e, camara, t) { solo(e, 'vent'); e.vent.mostrador.visible = e.vent.marco.visible = true; e.vent.desde('cliente'); e.torre.visible = e.torre2.visible = false; e.a.abrir(0); e.b.abrir(0.55); poner(e.b, e.fB, [0, e.b.piso, -0.13], [0, 0.05, 0], 1.45); const k = sube(t, 0.4, 0.9); const x = e.a.x + (e.b.x - e.a.x) * k - 0.02; camara([x + 0.05, e.b.y + 0.50, -1.92 + 2.0], [x, e.b.y + 0.02, -1.80], 30); } },
    { tipo: 'PM', en: 'como', luz: { modo: 'sol', de: [-1.6, 3.4, 3.4], a: [0.5, 1.4, 0] }, cuadros: [['b', 'En su ventana quedan la taza y la planta', 3.1, 'el otro vecino']], montar(e, camara, t) { solo(e, 'fachada'); const v = e.fachada.ventanas[1]; v.entornar(0.40 * sube(t, w('otro') - 0.3, 0.9)); camara([v.x - 0.1, 1.72, 3.5], [v.x, 1.52, 0], 30, { alto: 575 }); } },
    { tipo: 'PM', en: 'Sus', luz: { modo: 'banco', de: [-1.0, 2.15, -2.8], contra: [1.6, 2.4, 2.6] }, cuadros: [['c', 'Les piden demostrar quién hereda', 4.95, 'demostrar'], ['d', 'La torre les tapa la cara', 5.85, 'hereda']], montar(e, camara, t) {
      solo(e, 'vent', 'h1', 'h2'); e.vent.desde('banco'); e.vent.mostrador.visible = e.vent.marco.visible = true; e.vent.desde('banco'); e.vent.hora('manana'); const gr = [[w('Sus') + 0.18, 1], [w('tienen') - 0.05, 2], [w('demostrar') - 0.05, 4], [w('demostrar') + 0.22, 6], [w('quién') - 0.02, 8], [w('hereda') - 0.02, 10.6], [w('antes') - 0.05, 15]]; let n = 0; let gol = 0; for (const [a, hasta] of gr) { const previo = n; n = previo + (hasta - previo) * sube(t, a, 0.24); gol += golpe(t, a + 0.18, 0.2); }
      [e.torre, e.torre2].forEach((T, i) => { poner(e.vent.grupo, T, [i ? -0.235 : 0.235, Y, 0.10], [0, PI + (i ? 0.05 : -0.04), 0], 1); T.scale.set(1.16, 0.93, 1.0); T.crecer(n / 15, 1, 0.35); }); const tapa = sube(t, w('antes') - 0.05, 0.3); const q = t >= w('hereda'); const M = (x) => ({ der: apoya(x + 0.17, Y, 0.27, [-0.1, 0, -1]), izq: apoya(x - 0.17, Y, 0.27, [0.1, 0, -1]) });
      e.h1.poner({ pos: [0.245, 0, 0.70], giro: PI, cabeza: [-0.03 * gol, 0.12 + 0.30 * sube(t, w('hereda') - 0.05, 0.25) - 0.42 * tapa, 0], cara: { sonrisa: -0.6, ceja: 0.7, alza: 0.8, abre: 0.95, mira: q ? [0.35, 0] : [0.1, -0.2] }, der: M(0.245).der }); e.h2.poner({ pos: [-0.245, 0.0, 0.70], giro: PI, cabeza: [-0.03 * gol, -0.12 - 0.30 * sube(t, w('hereda') - 0.05, 0.25) + 0.42 * tapa, 0], cara: { sonrisa: -0.7, ceja: 0.9, alza: 0.8, abre: 0.95, mira: q ? [-0.35, 0] : [-0.1, -0.2] }, izq: M(-0.245).izq }); camara([0, 1.72, -2.45], [0, 1.50, 0.5], 36, { alto: 585 });
    } },
    { tipo: 'POV', en: 'tocar', antes: 0.02, luz: { modo: 'banco', de: [-1.5, 2.6, 2.4], contra: [1.8, 2.2, 2.4], extra: [0xffd9a0, 0.8, [0, YC + 0.12, -0.45]] }, cuadros: [['e', 'Desde dentro: el dinero cerca y sin poder tocarlo', 7.0, 'billete']], montar(e, camara, t) {
      const ch = sube(t, w('tocar') + 0.02, 0.24); const ba = golpe(t, w('tocar') + 0.24, 0.16); const re = sube(t, w('billete') + 0.1, 0.8);
      solo(e, 'dentro', 'h1', 'h2', 'vent'); e.vent.desde('banco'); e.vent.hora('manana'); e.vent.mostrador.visible = e.vent.marco.visible = false; e.torre.visible = e.torre2.visible = false; poner(e.grupo, e.fB, [0.08, YC - 0.135, -0.20], [0, 0.30, 0], 0.95); e.h1.poner({ pos: [0.12, -0.12, 0.62 + 0.06 * (1 - ch)], giro: PI, cabeza: [0.10, 0.05, -0.08], cara: { sonrisa: -0.5 - 0.3 * re, ceja: 0.9, alza: 0.6 - 0.3 * re, abre: 0.88 }, der: { en: [0.185, YC - 0.075 - 0.10 * (1 - ch) - 0.035 * re, 0.075 + 0.22 * (1 - ch)], dedos: [-0.08, 1, -0.14 - 0.5 * (1 - ch)], palma: [0, -0.14 - 0.5 * (1 - ch), -1], pose: 'abierta', codo: [1, -1, 0.3] } }); e.h2.poner({ pos: [-0.36, -0.14, 0.86], giro: PI - 0.25, cabeza: [0.05, 0, 0.1], cara: { sonrisa: -0.7, ceja: 0.8, abre: 0.85 } }); camara([-0.02 + 0.006 * ba, YC + 0.01 + 0.010 * ba, -0.98], [-0.02, YC + 0.02, 0], 47, { alto: 600 });
    } },
  ],
});
