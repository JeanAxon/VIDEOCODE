// Es un caso real: el papá abraza al niño y enseña la foto de los nueve años; luego, la de bebé.
import * as THREE from 'three';
import { armarBeat } from '../utileria/montaje.js';
import { palabras, actuar, sube, gesto, mezclar, viaje } from '../utileria/animar.js';
import { crearPersona } from '../utileria/persona.js';
import { consultorio, luces } from '../utileria/lugares.js';
import { crearBilletera, pintarCumple, pintarBebe } from '../utileria/objetos_policoria.js';
import { V3 } from '../utileria/malla.js';
import { ninoCamilla, papaCamilla, MANOS_MUSLOS, enfocar } from '../utileria/poses.js';

const w = palabras('beat_02'); const NINO = w('niño'); const PAPA = w('papá'); const OJO = w('ojo'); const NACIO = w('nació');
const F = new THREE.Vector3(-0.12, 1.16, 0.74);
const actua = ({ nino, papa, foto, bebe }, t) => {
  nino.grupo.visible = true;
  const k = gesto(t, 0.75, 0.6, 0.6); for (const f of [foto, bebe]) { f.position.set(F.x - 1.05 * (1 - k), F.y - 0.30 * (1 - k), F.z - 0.25 * (1 - k)); /* sale del bolsillo, fuera de cuadro */ f.rotation.set(-0.16 - 0.9 * (1 - k), 0.05, 0.05); } bebe.visible = t >= OJO - 0.06; foto.visible = !bebe.visible;
  actuar(nino, t, [
    { ...ninoCamilla(0.56), ...MANOS_MUSLOS(), giro: -0.12, lado: 0.0, cabeza: [0.02, -0.30, 0.02], cara: { boca: 0.3, ancho: 0.056, ceja: 0.2, abre: 0.92, mira: [-0.25, 0.08], luz: 0.3 } },
    { t: 0.8, d: 0.5, lado: 0.05, cabeza: [0.16, -0.42, 0.06], cara: { boca: 0.85, ancho: 0.068, ceja: 0.35, abre: 0.86, mira: [-0.16, -0.24] } },
  ], { parpadea: [0.7], fase: 0.4 });
  const dedo = V3(0.036, -0.040, 0.02).applyEuler(bebe.rotation).add(bebe.position); const dd = V3(-0.80, 0.45, -0.25).normalize(); const en = dedo.clone().addScaledVector(dd, -0.262);
  actuar(papa, t, [
    { ...papaCamilla(-0.56), giro: 0.10, lado: 0.02, inclina: 0.0, cabeza: [0.05, 0.42, -0.02], cara: { boca: 0.5, ancho: 0.068, pena: 0.2, abre: 0.88, mira: [0.2, -0.1], luz: 0.3 }, manoD: { loc: true, en: [-0.20, 0.30, 0.42], dedos: [0.5, 0.5, 0.6], palma: [0.4, 0, 0.9], pose: 'placa' }, manoI: { en: [0.45, 1.20, -0.30], estira: 1.12, dedos: [0.5, -0.4, 0.75], palma: [-0.4, -0.8, 0.3], pose: 'abierta', codo: [0.2, -0.1, -1] } },
    { t: 0.12, d: 0.6, manoI: { en: [0.72, 1.10, -0.13], estira: 1.14, dedos: [0.12, -0.62, 0.75], palma: [-0.95, -0.2, 0.1], pose: 'copa', codo: [0.2, -0.1, -1] } },
    { t: 0.75, d: 0.6, inclina: 0.03, cabeza: [0.17, 0.12, -0.04], cara: { boca: 0.8, ancho: 0.075, pena: 0.35, abre: 0.80, mira: [0.10, -0.26] }, manoD: { en: [-0.415, 0.93, 0.60], dedos: [0.50, 0.80, 0.24], palma: [0.42, -0.1, 0.9], pose: 'placa', codo: [-0.8, -0.7, -0.2] } },
    { t: w('ya'), d: 0.5, cabeza: [0.10, 0.34, -0.05], cara: { boca: 0.25, ancho: 0.06, pena: 0.75, ceja: 0.25, abre: 0.92, mira: [0.34, 0.0] } },
    { t: OJO - 0.3, d: 0.35, cabeza: [0.19, 0.12, -0.02], cara: { boca: 0.35, pena: 0.6, abre: 0.78, mira: [0.10, -0.28] } },
    { t: OJO + 0.35, d: 0.7, manoI: { en: en.toArray(), dedos: dd.toArray(), palma: [-0.3, -0.75, -0.55], pose: 'uno', estira: 1.32, codo: [0.7, -0.8, 0.1] } },
  ], { parpadea: [3.45, 5.2], fase: 0.1 });
  papa.brilloOjos({ luz: 1.6 }); nino.brilloOjos({ luz: 1.15 });
};
const aFoto = (f, x, y, d, l = 0) => { f.updateMatrixWorld(true); return [f.localToWorld(V3(x + l, y - 0.02, d)).toArray(), f.localToWorld(V3(x, y, 0)).toArray(), 34]; };
export const beat02 = armarBeat({
  id: 'beat_02',
  construir(ctx, { grupo }) {
    const lugar = consultorio(); grupo.add(lugar); luces(grupo, {}); const nino = crearPersona('nino').tono(0.99); const papa = crearPersona('papa').tono(1.28); const foto = crearBilletera(pintarCumple); const bebe = crearBilletera(pintarBebe); grupo.add(nino.grupo, papa.grupo, foto, bebe); return { nino, papa, foto, bebe, lugar, marcas: { rostros: [nino, papa] } };
  },
  rotulos: [{ texto: 'CASO MÉDICO PUBLICADO|RECREACIÓN', px: 34, de: 0.12, a: PAPA - 0.05, y: 122, fondo: '#17333b' }],
  planos: [
    { tipo: 'PM', en: 'Eso', cuadros: [['02a', 'Pasó de verdad', 1.4]], montar(e, camara, t) { actua(e, t); enfocar(camara, viaje(t, [[0, [-0.45, 1.74, 6.1], [0.0, 1.36, 0], 34], [NINO + 0.2, [0.10, 1.70, 5.7], [0.0, 1.36, 0], 34]])); } },
    { tipo: 'PD', en: 'niño', cuadros: [['02b', 'Nueve velas', 2.7]], montar(e, camara, t) { actua(e, t); e.nino.grupo.visible = false; enfocar(camara, viaje(t, [[NINO - 0.1, ...aFoto(e.foto, 0.0, 0.0, 1.15, -0.25)], [w('años'), ...aFoto(e.foto, 0, -0.02, 0.84)], [PAPA, ...aFoto(e.foto, 0, -0.045, 0.70)]])); } },
    { tipo: 'PR', en: 'papá', cuadros: [['02c', 'Lo mira de reojo', 4.35]], montar(e, camara, t) { actua(e, t); const o = [-0.53, 1.93, 0.1]; enfocar(camara, viaje(t, [[PAPA - 0.1, [0.10, 1.92, 2.7], [o[0] + 0.06, o[1] - 0.05, o[2]], 34], [OJO, [0.05, 1.93, 2.15], [o[0] + 0.05, o[1] - 0.04, o[2]], 34]])); } },
    { tipo: 'PD', en: 'ojo', cuadros: [['02d', 'Desde que nació', 6.4]], montar(e, camara, t) { actua(e, t); e.nino.grupo.visible = false; enfocar(camara, viaje(t, [[OJO - 0.1, ...aFoto(e.bebe, 0, 0.0, 0.92, 0.15)], [NACIO + 0.1, ...aFoto(e.bebe, 0.022, -0.012, 0.46)], [6.8, ...aFoto(e.bebe, 0.026, -0.012, 0.40)]])); } },
  ],
});
void sube; void mezclar;
