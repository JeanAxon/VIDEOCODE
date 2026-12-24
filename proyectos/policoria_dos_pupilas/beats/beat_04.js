// El punto negro es un agujero: la cámara entra por la pupila y sale dentro del ojo.
import * as THREE from 'three';
import { armarBeat } from '../utileria/montaje.js';
import { palabras, actuar, sube, mezclar, viaje } from '../utileria/animar.js';
import { crearPersona } from '../utileria/persona.js';
import { interiorOjo, luces } from '../utileria/lugares.js';
import { crearHaz, crearRayo } from '../utileria/tela.js';
import { montarEspejo } from '../utileria/espejo.js';
import { enfocar } from '../utileria/poses.js';

const w = palabras('beat_04'); const PUNTO = w('punto'); const CASI = w('Casi'); const AGUJERO = w('agujero'); const ENTRA = w('entra'); const LUZ = w('luz');
const N = new THREE.Vector3(0.25, 0.35, 0.9).normalize();
const APOYADO = (x) => ({ en: [x, 1.06, 0.44], dedos: [-x * 0.48, -0.1, 1], palma: [0, -1, 0], pose: 'abierta', codo: [Math.sign(x), 0.3, -0.2] });
const enEspejo = (e, camara, t) => {
  e.dentro.visible = false; e.espejo.g.visible = true; e.espejo.encender(1);
  actuar(e.papa, t, [
    { pos: [0, 1.21, -0.46], inclina: 0.16, cabeza: [-0.10, 0.16, 0.0], cara: { boca: 0.2, ancho: 0.055, abre: 0.9, mira: [-0.1, 0], luz: 0.35 }, manoD: APOYADO(-0.42), manoI: APOYADO(0.42) },
    { t: 0.15, d: 0.8, pos: [0, 1.20, -0.35], inclina: 0.34, cabeza: [-0.32, 0.05, 0.05], cara: { ceja: 0.4, cejaI: 0.4, boca: 0.05, ladeo: 0.4, ancho: 0.05, abre: 1, mira: [0, 0], luz: 0.35 } },
    { t: PUNTO - 0.1, d: 0.6, cabeza: [-0.33, 0.0, 0.0], cara: { ceja: 0.7, cejaI: 0 } },
  ], { parpadea: [0.95], respira: 1 - sube(t, PUNTO, 0.5) });
  const o = e.papa.punto('ojoI'); const f = e.papa.direccion([0, 0, 1]); const lejos = (d) => [o.x + f.x * d, o.y + f.y * d, o.z + f.z * d];
  e.papa.brilloOjos({ luz: 1.8, ventana: [0.1, 1.2, 0.9], reflejo: 0.7 * (1 - sube(t, CASI, 0.6)) });
  enfocar(camara, viaje(t, [[0, [0, 2.12, 3.75], [0, 1.90, 0], 34], [PUNTO - 0.15, [0, 2.12, 3.6], [0, 1.92, 0], 34], [w('ojo'), lejos(0.60), o.toArray(), 34], [CASI, lejos(0.46), o.toArray(), 34], [AGUJERO - 0.1, lejos(0.035), o.toArray(), 34]]));
};
export const beat04 = armarBeat({
  id: 'beat_04',
  construir(ctx, { grupo }) {
    const espejo = montarEspejo(grupo); const papa = crearPersona('papa').tono(0.84); espejo.g.add(papa.grupo);
    // dentro del ojo; afuera se ve el mismo baño
    const dentro = new THREE.Group(); grupo.add(dentro); const cuarto = interiorOjo({ radio: 3, hueco: 0.62 }); dentro.add(cuarto); const fuera = montarEspejo(dentro, { marco: false, soloFondo: true }); fuera.g.position.set(0.2, -2.1, cuarto.zHueco + 2.4); fuera.g.rotation.y = Math.PI;
    const rayo = crearRayo(); const haz = crearHaz(); dentro.add(rayo, haz); const luz = new THREE.PointLight('#ffd9a0', 0, 9, 1.1); const borde = new THREE.PointLight('#ffe7c0', 0, 4, 1.2); borde.position.set(0, 0, cuarto.zHueco - 0.35); dentro.add(luz, borde); return { espejo, papa, dentro, fuera, cuarto, rayo, haz, luz, borde, marcas: { rostros: [papa] } };
  },
  planos: [
    { tipo: 'PM', en: 'Mírate', cuadros: [['04a', 'La cámara es el espejo', 1.2]], montar(e, camara, t) { enEspejo(e, camara, t); if (t < PUNTO - 0.1) e.espejo.enmarcar(camara(...viaje(t, [[0, [0, 2.12, 3.75], [0, 1.90, 0], 34], [PUNTO - 0.15, [0, 2.12, 3.6], [0, 1.92, 0], 34]]))); } },
    { tipo: 'PP', en: 'punto', cuadros: [['04b', 'El punto negro', 3.0]], montar(e, camara, t) { e.espejo.enmarcar(null); enEspejo(e, camara, t); } },
    { tipo: 'PG', en: 'agujero', cuadros: [['04c', 'Dentro del ojo', 6.4]], ambiente: 0.05,
      montar(e, camara, t) {
        e.dentro.visible = true; e.espejo.g.visible = false; const z = e.cuarto.zHueco; const R = e.cuarto.hueco; const abre = sube(t, AGUJERO - 0.06, 0.6); const llega = sube(t, ENTRA, 0.65); const mancha = sube(t, LUZ - 0.05, 0.45);
        const que = { foco: new THREE.Vector3(0.75, 2.3, z + 2.6), borde: (k) => new THREE.Vector3(Math.cos(k * 6.28319) * R, Math.sin(k * 6.28319) * R, z), plano: { n: N, d: -2.05 } };
        const c = e.rayo.poner({ ...que, fuerza: 0.55 * Math.min(1, llega * 3), largo: llega, t }); e.haz.poner({ ...que, fuerza: 0.011, mancha: 0.85 * mancha });
        e.luz.position.copy(c).addScaledVector(N, 0.5); e.luz.intensity = 7 * mancha; e.borde.intensity = 3.2 * abre; e.fuera.foco.intensity = 2 + 24 * abre;
        enfocar(camara, viaje(t, [[AGUJERO - 0.06, [0.10, 0.06, z - 1.15], [0.0, 0.0, z], 50], [ENTRA, [1.15, 0.62, -1.7], [-0.10, -0.22, z], 50], [w.fin, [1.45, 0.85, -2.25], [-0.10, -0.55, z - 0.4], 52]]));
      } },
  ],
});
void mezclar; void luces;
