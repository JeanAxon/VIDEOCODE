// En casa, tiempo atrás: el papá mira desde lejos y se va. La cámara llega adonde él no llegó.
import { armarBeat } from '../utileria/montaje.js';
import { palabras, actuar, caminar, sube, pulso, onda, viaje } from '../utileria/animar.js';
import { crearPersona } from '../utileria/persona.js';
import { sala, luces } from '../utileria/lugares.js';
import { crearAvion } from '../utileria/objetos_policoria.js';
import { mesaMarca } from '../utileria/marcas.js';
import { encuadreOjo, enfocar } from '../utileria/poses.js';
import { V3 } from '../utileria/malla.js';

const w = palabras('beat_03'); const COLOR = w('color'); const NINO = w('niño'); const NUNCA = w('nunca'); const OCU = w('oculista');
const FELIZ = { boca: 1, ancho: 0.078, abreBoca: 0.055, arriba: 0.1, dientes: 1, ceja: 0.5, luz: 0.1 };
/** El niño hace volar el avión: la mano dibuja una curva y él lo sigue con la mirada. */
const juega = ({ nino, avion }, t, x, z) => {
  const a = t * 1.9; const dx = 0.09 * Math.sin(a); const dy = 0.09 * Math.sin(2 * a + 0.6); const quieto = sube(t, OCU - 0.5, 0.5); const k = 1 - 0.75 * quieto; const M = V3(x - 0.54 + dx * k, 1.70 + dy * k, z + 0.16);
  actuar(nino, 0, [{ pos: [x, 0.93 + 0.012 * Math.abs(Math.sin(a)), z], giro: 0.10 + 0.06 * Math.sin(a), inclina: -0.03, cabeza: [-0.12 * (1 - quieto), (0.04 - 0.22) * (1 - quieto) + 0.10 * Math.sin(a) * (1 - quieto), 0.06], piso: 0.042, cara: { ...FELIZ, mira: [-0.12 * (1 - quieto), 0.10 * (1 - quieto)], boca: 1 - 0.55 * quieto, ancho: 0.078 - 0.023 * quieto, abreBoca: 0.055 * (1 - quieto) }, pies: [[x - 0.15, 0.075, z - 0.05, -0.1], [x + 0.16, 0.075, z + 0.14, 0.3]],
    manoD: { en: M.toArray(), dedos: [-0.05, 1, 0.1], palma: [0.3, 0, 1], pose: 'agarre', estira: 1.22, codo: [-1, -0.4, 0] }, manoI: { loc: true, en: [0.42, 0.37 + 0.05 * Math.sin(a + 1), 0.10], dedos: [0.55, -0.6, 0.4], palma: [0, -0.7, 0.3], pose: 'abierta' } }]);
  nino.expresar({ ...nino.expresion, abre: 1 - pulso(t, 4.7, 0.2) }); avion.position.copy(M).add(V3(-0.05, 0.195, 0.07)); avion.rotation.set(-0.20 + 0.18 * Math.cos(2 * a + 0.6), -0.75 + 0.2 * Math.cos(a), 0.18 - 0.3 * Math.cos(a)); avion.helice.rotation.z = t * 21; nino.brilloOjos({ luz: 1.15, ventana: [-0.8, 1.05, 0.8] });
};
const LEJOS = [-0.36, -0.62]; const PASEO = { de: [0.60, -1.02], a: [3.6, -1.02], t0: w('entonces') - 0.1, t1: 8.2, alto: 1.31, paso: 1.15 };
const cerca = (e, t) => { juega(e, t, 0.02, 0.12); const c = caminar(t, { ...PASEO, F: e.papa.ficha }); const g = sube(t, PASEO.t0 - 0.35, 0.5); e.papa.posar({ ...c, giro: c.giro * g - 0.30 * (1 - g), pies: c.pies.map((p, i) => { const s = i ? 0.15 : -0.15; const q = [PASEO.de[0] + s * Math.cos(-0.3), 0.09, PASEO.de[1] - s * Math.sin(-0.3)]; const alza = 0.05 * Math.sin(Math.PI * g); return [q[0] + (p[0] - q[0]) * g, q[1] + (p[1] - q[1]) * g + alza, q[2] + (p[2] - q[2]) * g, c.giro * g - 0.30 * (1 - g), p[4]]; }), cabeza: [0.02, -0.55 * g * (1 - sube(t, PASEO.t0 + 0.4, 0.5)), 0], cara: { boca: 0.5, ancho: 0.065, abre: 0.9 } }); e.papa.brilloOjos({ luz: 1.5 }); };
/** Corre el encuadre un poco a la derecha: la boca sale del cuadro antes de llegar al subtítulo. */
const alLado = ([p, q, f], k) => [[p[0] + k, p[1], p[2]], [q[0] + k, q[1], q[2]], f];
const camCerca =(e, t) => viaje(t, [[NINO - 0.1, [-0.20, 1.64, 4.7], [0.06, 1.48, 0], 34], [NUNCA, [-0.06, 1.62, 4.1], [0.05, 1.50, 0], 34], [OCU + 0.25, ...alLado(encuadreOjo(e.nino, 0.92), 0.055)], [7.6, ...alLado(encuadreOjo(e.nino, 0.80), 0.028)]]);
export const beat03 = armarBeat({
  id: 'beat_03',
  construir(ctx, { grupo }) {
    grupo.add(sala({ hora: 'tarde' })); luces(grupo, { sol: 2.4, colorSol: '#ffcf96', desde: [-3.4, 3.8, 3.6], hacia: [0, 0.8, 0], contra: 0.9, colorContra: '#ffb27a', relleno: 0.35, area: 4 }); const nino = crearPersona('nino', { ropa: 'casa' }); const papa = crearPersona('papa').tono(1.12); const avion = crearAvion(); grupo.add(nino.grupo, papa.grupo, avion);
    const pie = (p, i, id) => ({ id, obj: p.grupo, y: p === nino ? 0.034 : 0, tol: 0.2, punto: () => { const m = p.piernas[i].sombra; m.updateWorldMatrix(true, false); const v = V3().setFromMatrixPosition(m.matrixWorld); return v; } });
    return { nino, papa, avion, marcas: { rostros: [nino, papa], apoyos: [pie(nino, 0, 'nino_pie_d'), pie(nino, 1, 'nino_pie_i'), pie(papa, 0, 'papa_pie_d'), pie(papa, 1, 'papa_pie_i')], superficies: [mesaMarca('piso', 0, 0, 2.3, 11, 10)] } };
  },
  planos: [
    { tipo: 'PG', en: 'Él', cuadros: [['03a', 'Lejos no se nota', 1.2]],
      montar(e, camara, t) {
        juega(e, t, ...LEJOS); actuar(e.papa, t, [{ pos: [0.66, 1.33, 1.75], giro: 3.50, cabeza: [0.06, 0.16, 0.02], cara: {}, manoD: { loc: true, en: [-0.34, 0.03, 0.02], dedos: [0.5, -0.8, 0.2], palma: [1, 0.3, 0], pose: 'relajada', codo: [-1, 0, -0.5] } }, { t: 0.7, d: 0.6, cabeza: [0.08, 0.20, 0.16] }]);
        enfocar(camara, viaje(t, [[0, [-0.35, 2.35, 6.3], [0.02, 1.40, -0.3], 34], [COLOR + 0.2, [-0.38, 2.10, 5.1], [-0.12, 1.42, -0.4], 34]]));
      } },
    { tipo: 'PR', en: 'color', cuadros: [['03b', 'Se encoge de hombros', 2.95]],
      montar(e, camara, t) {
        juega(e, t, ...LEJOS); const y = 0.045 * pulso(t, w('nada') - 0.1, 1.0); actuar(e.papa, t, [{ pos: [0.0, 1.33, 0.9], giro: 0.12, cabeza: [0.02, -0.16, 0.02], cara: { boca: 0.15, ancho: 0.06, ceja: 0.35, cejaI: 0.4, abre: 0.95, mira: [-0.22, -0.06], luz: 0.3 } }, { t: w('nada') - 0.12, d: 0.4, cabeza: [0.0, -0.06, 0.17], cara: { boca: -0.35, ladeo: 0.5, ancho: 0.052, ceja: 0.9, abre: 0.82, mira: [-0.05, 0] }, manoI: { loc: true, en: [0.44, 0.44, 0.32], dedos: [0.75, 0.35, 0.5], palma: [0, 0.95, 0.2], pose: 'abierta', codo: [0.5, -1, -0.3] }, manoD: { loc: true, en: [-0.44, 0.44, 0.32], dedos: [-0.75, 0.35, 0.5], palma: [0, 0.95, 0.2], pose: 'abierta', codo: [-0.5, -1, -0.3] } }, { t: w('más') + 0.35, d: 0.5, cabeza: [0.02, 0.05, 0.02], cara: { boca: 0.55, ceja: 0.2 } }], { luego: (r) => { r.pos = [r.pos[0], r.pos[1] + y, r.pos[2]]; }, parpadea: [2.35, 3.55] }); e.papa.brilloOjos({ luz: 1.7 }); e.nino.grupo.visible = e.avion.visible = false;
        enfocar(camara, viaje(t, [[COLOR - 0.1, [0.25, 2.20, 5.1], [0, 1.94, 0.9], 34], [NINO, [-0.12, 2.18, 4.6], [0, 1.96, 0.9], 34]]));
      } },
    { tipo: 'PM', en: 'niño', antes: 0.2, cuadros: [['03c', 'El papá se va', 5.75]], montar(e, camara, t) { e.nino.grupo.visible = e.avion.visible = true; cerca(e, t); enfocar(camara, camCerca(e, t)); } },
    { tipo: 'PP', en: 'oculista', cuadros: [['03d', 'No era otro color', 7.2]], montar(e, camara, t) { e.nino.grupo.visible = e.avion.visible = true; cerca(e, t); enfocar(camara, camCerca(e, t)); } },
  ],
});
