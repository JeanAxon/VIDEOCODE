// El músculo es un cordón: con mucha luz aprieta y el agujero se hace chiquito. Primero en la tela, luego en el ojo.
// @modo infografico
import * as THREE from 'three';
import { armarBeat } from '../utileria/montaje.js';
import { palabras, actuar, sube, viaje } from '../utileria/animar.js';
import { crearPersona } from '../utileria/persona.js';
import { montarTaller } from '../utileria/taller_tela.js';
import { montarEspejo } from '../utileria/espejo.js';
import { mesaMarca, apoyoDe } from '../utileria/marcas.js';
import { enfocar } from '../utileria/poses.js';

const w = palabras('beat_05'); const MUS = w('músculo'); const CON = w('Con'); const LUZ = w('luz'); const APR = w('aprieta'); const OJO = w('agujero', 2);
const CAM = [[0.62, 1.32, 3.75], [0.03, 0.62, 0.12], 34];
const enTela = (e, t) => { e.mesa.visible = true; e.bano.g.visible = false; const luz = 0.12 + 0.88 * sube(t, LUZ - 0.05, 0.5); e.taller.poner({ luz, aprieta: [sube(t, APR - 0.12, 0.8)], cordon: sube(t, MUS - 0.1, 0.35), vuelta: Math.max(0.02, sube(t, MUS - 0.05, 1.35)), sol: 0.9 + 0.2 * luz }); };
export const beat05 = armarBeat({
  id: 'beat_05',
  construir(ctx, { grupo }) {
    const mesa = new THREE.Group(); grupo.add(mesa); const taller = montarTaller(mesa, { color: 'cafe', agujeros: [{ x: 0, y: 0.02, r: 0.2, cordon: true }], giro: 0.10 });
    const bano = montarEspejo(grupo); const papa = crearPersona('papa').tono(0.84); bano.g.add(papa.grupo); return { mesa, taller, bano, papa, marcas: { rostros: [papa], apoyos: [apoyoDe('bastidor', taller.tela.grupo, 0)], superficies: [mesaMarca('escritorio', 0, 0, 1.9, 8, 6, mesa)] } };
  },
  planos: [
    { tipo: 'PM', en: 'Alrededor', ambiente: 0.16, montar(e, camara, t) { enTela(e, t); const c = e.taller.tela.centro(0); enfocar(camara, viaje(t, [[0, [c.x + 0.16, c.y + 0.10, c.z + 1.15], [c.x - 0.02, c.y - 0.10, c.z], 34], [1.25, ...CAM], [MUS, [0.45, 1.15, 3.3], [0.02, 0.62, 0.1], 34]])); } },
    { tipo: 'PD', en: 'músculo', cuadros: [['05a', 'Un cordón alrededor', 2.6], ['05b', 'Es un anillo', 3.6]], ambiente: 0.2, montar(e, camara, t) { enTela(e, t); const c = e.taller.tela.centro(0); const a = -0.75 + 1.25 * sube(t, MUS - 0.1, 1.75); enfocar(camara, [[c.x + 1.25 * Math.sin(a), c.y + 0.22, c.z + 1.25 * Math.cos(a)], [c.x, c.y - 0.07, c.z], 34]); } },
    { tipo: 'PM', en: 'Con', cuadros: [['05c', 'Poca luz', 4.25], ['05d', 'Mucha luz', 5.65]], ambiente: (t) => 0.16 + 0.04 * sube(t, LUZ, 0.5), montar(e, camara, t) { enTela(e, t); enfocar(camara, viaje(t, [[CON - 0.1, [0.50, 1.30, 3.95], [0.03, 0.60, 0.12], 34], [OJO, ...CAM]])); } },
    { tipo: 'PP', en: ['agujero', 2], cuadros: [['05e', 'En el ojo de verdad', 7.2]],
      montar(e, camara, t) {
        e.mesa.visible = false; e.bano.g.visible = true; e.bano.enmarcar(null); const k = sube(t, w('se', 2) - 0.05, 0.75); e.bano.encender(0.35 + 0.65 * sube(t, OJO, 0.45));
        actuar(e.papa, t, [{ pos: [0, 1.20, -0.35], inclina: 0.34, cabeza: [-0.33, 0, 0], cara: { ceja: 0.5, abre: 1, luz: 0 } }], { respira: 0.3 }); e.papa.expresar({ ...e.papa.expresion, luz: 1.05 * k });
        e.papa.brilloOjos({ luz: 1.25 + 0.7 * sube(t, OJO, 0.45), ventana: [-0.75, 1.25, 0.75], reflejo: 0.7 }); e.papa.ojoI.globo.u.uCoral.value = sube(t, OJO, 0.4);
        const o = e.papa.punto('ojoI'); const f = e.papa.direccion([0, 0, 1]); const d = viaje(t, [[OJO - 0.06, [0.74, 0, 0], [0, 0, 0]], [w.fin, [0.50, 0, 0], [0, 0, 0]]])[0][0]; enfocar(camara, [[o.x + f.x * d, o.y + f.y * d - 0.01, o.z + f.z * d], [o.x, o.y - 0.02, o.z], 34]);
      } },
  ],
});
