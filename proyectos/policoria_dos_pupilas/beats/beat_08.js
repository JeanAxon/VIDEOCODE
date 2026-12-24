// Mito y corrección: no van por su cuenta; las dos se abren y se cierran juntas.
import * as THREE from 'three';
import { armarBeat } from '../utileria/montaje.js';
import { palabras, actuar, sube, pulso, mezclar, viaje } from '../utileria/animar.js';
import { crearPersona } from '../utileria/persona.js';
import { consultorio, luces } from '../utileria/lugares.js';
import { crearCelular, pintarMito } from '../utileria/objetos_policoria.js';
import { montarTaller } from '../utileria/taller_tela.js';
import { apoyoDe, mesaMarca } from '../utileria/marcas.js';
import { ninoCamilla, MANOS_MUSLOS, encuadreOjo, enfocar } from '../utileria/poses.js';

const w = palabras('beat_08'); const CADA = w('cada'); const CUENTA = w('cuenta'); const CASOS = w('casos'); const LAS = w('las'); const ABREN = w('abren'); const CIERRAN = w('cierran');
const DOS = [{ x: -0.165, y: 0.055, r: 0.135, cordon: true }, { x: 0.175, y: -0.03, r: 0.105, cordon: true }];
const DEDOS = { d: [[0.05, 0.1, 0.05, 0.05], [0.05, 0.1, 0.05, 0], [0.05, 0.1, 0.05, -0.05], [0.05, 0.1, 0.05, -0.1]], p: [[0.62, -0.72, 0.42], [-0.55, -0.32, 0.78]] };
const enCuarto = (e, t) => {
  e.cuarto.visible = true; e.mesa.visible = false; const { nino, papa, cel } = e; const baja = sube(t, w('Pero') - 0.35, 0.6);
  actuar(nino, t, [
    { ...ninoCamilla(0.34), ...MANOS_MUSLOS(), cabeza: [0, -0.24, 0.04], cara: { boca: 0.3, ancho: 0.05, ceja: 0.3, mira: [-0.22, 0.0], luz: 0.3 } },
    { t: CADA + 0.2, d: 0.4, cabeza: [0.02, -0.20, -0.10], cara: { cejaI: 0.7, boca: -0.15, ladeo: 0.6, enojo: 0.15 } },
    { t: CUENTA + 0.3, d: 0.45, cabeza: [-0.02, 0.0, 0.03], cara: { cejaI: 0, enojo: 0, boca: 0.75, ancho: 0.068, ladeo: 0, ceja: 0.4, mira: [0, 0] } },
  ], { parpadea: [0.8, 3.0, 4.35] }); nino.brilloOjos({ luz: 1.15, ventana: [-0.8, 1.05, 0.8] });
  const y = -0.12 - 0.95 * baja; cel.position.set(-0.200 - 0.10 * baja, 1.55 + y, 2.2); cel.rotation.set(-0.06 - 0.3 * baja, -0.05, 0.04 + 0.2 * baja); cel.visible = papa.grupo.visible = baja < 0.99;
  const a = 52 + 34 * pulso(t, CADA, 0.62) - 26 * pulso(t, CADA + 0.62, 0.62); const b = 40 - 20 * pulso(t, CADA, 0.62) + 26 * pulso(t, CADA + 0.62, 0.62); const q = sube(t, CUENTA + 0.02, 0.32); const r = [Math.round(a), Math.round(b), Number(q.toFixed(2))]; cel.pintar(r.join(), pintarMito(...r));
  papa.posar({ pos: [-0.05, 0.42 + y, 2.72], giro: Math.PI, cara: {}, manoI: { en: [-0.335, 1.175 + y, 2.125], dedos: [0.16, 1, 0.02], palma: [0.0, -0.02, 1], pose: DEDOS, codo: [-0.25, -1, 0.1] } }); papa.cabeza.visible = papa.torso.visible = false; const n = papa.brazos[0]; n.mano.visible = n.manga.visible = n.carne.visible = n.puño.visible = false; papa.piernas.forEach((p) => { p.muslo.visible = p.canilla.visible = p.pie.visible = p.sombra.visible = false; });
};
const camCuarto = (e, t) => viaje(t, [[0, [0.0, 1.50, 4.52], [0.0, 1.335, 2.2], 34], [CUENTA, [0.0, 1.50, 4.44], [0.0, 1.34, 2.2], 34], [CASOS + 0.35, ...encuadreOjo(e.nino, 0.95)], [LAS, ...encuadreOjo(e.nino, 0.88)]]);
export const beat08 = armarBeat({
  id: 'beat_08',
  construir(ctx, { grupo }) {
    const cuarto = new THREE.Group(); grupo.add(cuarto); cuarto.add(consultorio()); luces(cuarto, {}); const nino = crearPersona('nino'); const papa = crearPersona('papa'); const cel = crearCelular(pintarMito(52, 40, 0), 0.34, 0.64); cuarto.add(nino.grupo, papa.grupo, cel);
    const mesa = new THREE.Group(); grupo.add(mesa); const taller = montarTaller(mesa, { color: 'turquesa', agujeros: DOS, fondo: '#d9a15a', foco: [-0.06, 1.74, -0.95] });
    return { cuarto, mesa, nino, papa, cel, taller, marcas: { rostros: [nino], apoyos: [apoyoDe('bastidor', taller.tela.grupo, 0)], superficies: [mesaMarca('escritorio', 0, 0, 1.9, 8, 6, mesa)] } };
  },
  rotulos: [{ texto: 'MITO', px: 104, color: '#ff5a45', x: 176, a: CUENTA + 0.75 }],
  planos: [
    { tipo: 'PD', en: 'Por', cuadros: [['08a', 'El mito', 1.0], ['08b', 'Tachado', 3.0]], montar(e, camara, t) { enCuarto(e, t); enfocar(camara, camCuarto(e, t)); } },
    { tipo: 'PP', en: 'casos', cuadros: [['08c', 'Su ojo de verdad', 4.5]], montar(e, camara, t) { enCuarto(e, t); enfocar(camara, camCuarto(e, t)); } },
    { tipo: 'PM', en: 'las', cuadros: [['08d', 'Poca luz: las dos se abren', 5.85], ['08e', 'Mucha luz: las dos se cierran', 6.8]], ambiente: 0.18,
      montar(e, camara, t) {
        e.cuarto.visible = false; e.mesa.visible = true; const luz = mezclar(mezclar(0.75, 0.10, sube(t, ABREN - 0.25, 0.4)), 1, sube(t, CIERRAN + 0.02, 0.4)); const k = mezclar(mezclar(0.8, 0, sube(t, ABREN - 0.10, 0.45)), 1, sube(t, CIERRAN + 0.10, 0.5)); // un solo valor mueve los dos cordones
        e.taller.poner({ luz, aprieta: [k, k], sol: 0.9 + 0.2 * luz }); enfocar(camara, viaje(t, [[LAS, [0.45, 1.26, 3.2], [0.02, 0.63, 0.12], 34], [ABREN, [0.10, 1.30, 3.55], [0.03, 0.61, 0.12], 34], [w.fin, [0.0, 1.32, 3.75], [0.03, 0.62, 0.12], 34]]));
      } },
  ],
});
