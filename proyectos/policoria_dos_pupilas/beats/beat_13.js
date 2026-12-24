// Lo que no hizo en la escena 3: cruza la sala, se arrodilla y le mira los ojos. Luego, al oculista.
import * as THREE from 'three';
import { armarBeat } from '../utileria/montaje.js';
import { palabras, actuar, caminar, sube, mezclar, viaje } from '../utileria/animar.js';
import { crearPersona } from '../utileria/persona.js';
import { sala, luces, pasilloOculista } from '../utileria/lugares.js';
import { crearAvion } from '../utileria/objetos_policoria.js';
import { apoyoDe, mesaMarca } from '../utileria/marcas.js';
import { enfocar } from '../utileria/poses.js';

const w = palabras('beat_13'); const BUENA = w('buena'); const LLEV = w('Llévalos'); const OCU = w('oculista'); const UNA = w('una'); const DIST = w('distinta'); const QUEJ = w('quejen');
const PASEO = { de: [-2.35, 0.02], a: [-0.62, 0.02], t0: -0.55, t1: 1.05, alto: 1.31, paso: 0.95 };
const P = [-0.50, 0.71, 0.10]; const G = 0.95; const AT = [-Math.sin(G), -Math.cos(G)];
const PIES_N = [[0.38, 0.075, -0.02, -0.7], [0.62, 0.075, 0.12, -0.3]];
const enSala = (e, t) => {
  const { nino, papa } = e; e.casa.visible = true; e.pasillo.visible = false; const c = caminar(Math.min(t, 1.05), { ...PASEO, F: papa.ficha });
  actuar(nino, t, [
    { pos: [0.50, 0.93, 0.05], giro: 0.10, inclina: 0.10, cabeza: [0.30, 0.05, 0.05], piso: 0.042, pies: PIES_N, cara: { boca: 0.4, ancho: 0.06, abre: 0.85, mira: [0, -0.2], luz: 0.3 } },
    { t: 0.35, d: 0.5, giro: -0.40, inclina: 0, cabeza: [-0.14, -0.25, 0.02], cara: { boca: 0.7, ceja: 0.6, abre: 1, mira: [-0.18, 0.12] } },
    { t: 1.15, d: 0.6, giro: -0.52, cabeza: [-0.02, 0.06, 0.05], cara: { boca: 0.9, ancho: 0.07, ceja: 0.4, abre: 0.95, mira: [-0.20, 0.02] } },
    { t: BUENA - 0.25, d: 0.45, giro: -0.10, cabeza: [-0.06, 0.02, 0.03], cara: { mira: [0, 0], luz: 0.3 } },
  ], { parpadea: [0.95] }); nino.expresar({ ...nino.expresion, luz: mezclar(0.25, 0.85, sube(t, w('luz') + 0.02, 0.5)) }); nino.brilloOjos({ luz: 1.25, ventana: [-0.8, 1.05, 0.8] });
  const rod = [[P[0] + AT[0] * 0.60 - 0.1, 0.11, P[2] + AT[1] * 0.60 + 0.12, G + Math.PI, 0.5], [P[0] + AT[0] * 0.60 + 0.1, 0.11, P[2] + AT[1] * 0.60 - 0.12, G + Math.PI, 0.5]]; const k = sube(t, 1.0, 0.75);
  if (t < 1.02) papa.posar({ ...c, cabeza: [0.10, 0.0, 0], cara: { boca: 0.4, ancho: 0.06, pena: 0.3, ceja: 0.3, abre: 0.95, mira: [0.05, -0.12] } });
  else actuar(papa, t, [
    { pos: c.pos, giro: c.giro, cabeza: [0.10, 0, 0], pies: c.pies.map((p) => [p[0], p[1], p[2], p[3], 0]), manoD: c.manoD, manoI: c.manoI, cara: { boca: 0.4, ancho: 0.06, pena: 0.3, ceja: 0.3, abre: 0.95, mira: [0.05, -0.12] } },
    { t: 1.0, d: 0.75, seco: true, pos: P, giro: G, inclina: 0.06, cabeza: [0.02, -0.08, 0.05], pies: rod, cara: { boca: 0.55, ancho: 0.062, pena: 0.45, ceja: 0.2, mira: [0.14, -0.03] },
      manoD: { en: [0.20, 1.37, 0.27], dedos: [0.90, 0.30, -0.05], palma: [0.25, -0.35, -0.9], pose: 'copa', codo: [-0.4, -1, 0.3] }, manoI: { en: [0.22, 1.37, -0.16], dedos: [0.9, 0.3, 0.15], palma: [0.1, -0.4, 0.9], pose: 'copa', codo: [-0.2, -1, -0.4] } },
  ], { luego: (r) => { r.rodillas = k > 0.35 ? [[0.3, -1, 0.3], [0.3, -1, 0.3]] : null; } });
  papa.brilloOjos({ luz: 1.8 });
};
const alOculista = (e, t) => {
  const { nino, papa } = e; e.casa.visible = false; e.pasillo.visible = true; const cam = { t0: LLEV - 0.6, t1: UNA + 0.6 }; const cp = caminar(t, { de: [-0.36, 2.3], a: [-0.36, -0.55], ...cam, alto: 1.31, paso: 0.95, F: papa.ficha }); const cn = caminar(t, { de: [0.40, 2.35], a: [0.40, -0.45], ...cam, alto: 0.915, tobillo: 0.075, paso: 0.62, separa: 0.12, F: nino.ficha });
  const M = [0.06, 0.985 + 0.012 * Math.sin(t * 9), (cp.pos[2] + cn.pos[2]) / 2 - 0.04]; const mira = sube(t, LLEV + 0.25, 0.4) * (1 - sube(t, OCU + 0.25, 0.35));
  papa.posar({ ...cp, cabeza: [0.10 * mira, -0.55 * mira, 0], cara: { boca: 0.6, ancho: 0.065, mira: [-0.1, -0.1] }, manoD: { en: [M[0] - 0.02, M[1] + 0.07, M[2]], dedos: [0.25, -0.95, -0.05], palma: [0.75, 0.2, -0.5], pose: 'agarre', codo: [-0.4, -0.3, 1] } });
  nino.posar({ ...cn, piso: 0.004, cabeza: [-0.18 * mira, 0.55 * mira, 0], cara: { boca: 0.9, ancho: 0.07, mira: [0.1, 0.1] }, manoI: { en: [M[0] + 0.05, M[1] - 0.02, M[2]], dedos: [-0.55, 0.75, -0.2], palma: [-0.6, -0.4, -0.5], pose: 'copa', codo: [0.4, -0.5, 1] } }); papa.brilloOjos({ luz: 1.8 });
};
export const beat13 = armarBeat({
  id: 'beat_13',
  construir(ctx, { grupo }) {
    const casa = new THREE.Group(); casa.add(sala({ hora: 'dia' })); luces(casa, { sol: 2.7, colorSol: '#fff1d2', desde: [-3.2, 4.2, 3.4], hacia: [0, 0.9, 0], relleno: 0.4, area: 3.4 }); const avion = crearAvion(); avion.position.set(0.30, 0.155, 1.00); avion.rotation.y = -0.9; casa.add(avion);
    const pasillo = new THREE.Group(); pasillo.add(pasilloOculista()); luces(pasillo, { desde: [-2.6, 4.6, 4.2], hacia: [0, 1.2, 0], sol: 2.4, relleno: 0.4, area: 4 });
    const nino = crearPersona('nino', { ropa: 'casa' }).tono(0.88); const papa = crearPersona('papa').tono(1.12); grupo.add(casa, pasillo, nino.grupo, papa.grupo);
    return { casa, pasillo, nino, papa, avion, marcas: { rostros: [nino, papa], apoyos: [apoyoDe('avion', avion, 0.038)], superficies: [mesaMarca('piso', 0, 0, 2.3, 11, 10)] } };
  },
  planos: [
    { tipo: 'PG', en: 'Mira', cuadros: [['13a', 'Ahora sí se acerca', 1.75]], montar(e, camara, t) { enSala(e, t); enfocar(camara, viaje(t, [[0, [-0.30, 2.05, 6.9], [-0.10, 1.44, 0], 34], [0.95, [-0.12, 1.98, 6.6], [-0.05, 1.44, 0], 34], [1.8, [0.02, 1.76, 5.6], [0.02, 1.24, 0], 34], [2.2, [0.04, 1.74, 5.4], [0.02, 1.25, 0], 34]])); } },
    { tipo: 'PP', en: 'buena', cuadros: [['13b', 'Con buena luz', 2.7]], montar(e, camara, t) { enSala(e, t); e.papa.grupo.visible = false; const c = e.nino.punto([0, 0, 0]); enfocar(camara, viaje(t, [[BUENA - 0.06, [c.x - 0.1, c.y + 0.02, 2.30], [c.x, c.y - 0.12, 0], 34], [LLEV, [c.x, c.y, 1.85], [c.x, c.y - 0.09, 0], 34]])); } },
    { tipo: 'PM', en: 'Llévalos', cuadros: [['13c', 'Al oculista', 3.8]], montar(e, camara, t) { e.papa.grupo.visible = true; alOculista(e, t); enfocar(camara, viaje(t, [[LLEV - 0.06, [0.10, 3.10, 7.4], [0.02, 1.90, -0.6], 36], [UNA, [0.04, 3.05, 6.4], [0.0, 1.98, -0.6], 36]])); } },
    { tipo: 'PP', en: 'una', cuadros: [['13d', 'Una pupila', 4.45], ['13e', 'Dos pupilas', 5.6]],
      montar(e, camara, t) {
        e.casa.visible = true; e.pasillo.visible = false; e.papa.grupo.visible = false; const { nino } = e;
        actuar(nino, t, [{ pos: [0.50, 0.93, 0.05], giro: 0, cabeza: [-0.03, 0, 0.02], piso: 0.042, pies: PIES_N, cara: { boca: 0.3, ancho: 0.06, ceja: 0.3, abre: 0.97, luz: 0.45 } }, { t: QUEJ - 0.25, d: 0.5, cabeza: [-0.04, 0, -0.07], cara: { boca: 0.95, ancho: 0.08, abajo: 0.25, ceja: 0.45 } }], { parpadea: [6.15], respira: 0.4 }); nino.brilloOjos({ luz: 1.25, ventana: [-0.8, 1.05, 0.8] });
        const d = nino.punto('ojoD'); const i = nino.punto('ojoI'); const v = (o, z, dy = 0.07) => [[o.x, o.y - 0.02, o.z + z], [o.x, o.y - dy, o.z], 34]; const m = d.clone().lerp(i, 0.5); enfocar(camara, viaje(t, [[UNA - 0.06, ...v(d, 0.86)], [DIST - 0.28, ...v(d, 0.82)], [DIST + 0.12, ...v(m, 2.0, 0.13)], /* en «distinta» caben los dos ojos */ [w.fin, ...v(m, 1.82, 0.13)]]));
      } },
  ],
});
