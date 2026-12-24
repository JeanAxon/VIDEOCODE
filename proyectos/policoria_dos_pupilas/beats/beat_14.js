// Cierre: en el brillo de su ojo se ve al papá, que ahora sí lo mira. Empalma con el primer fotograma.
import * as THREE from 'three';
import { armarBeat, renderizador } from '../utileria/montaje.js';
import { retratoPapa } from '../utileria/reflejo_papa.js';
import { palabras, actuar, sube, gesto, mezclar, onda, viaje } from '../utileria/animar.js';
import { crearPersona } from '../utileria/persona.js';
import { sala, luces } from '../utileria/lugares.js';
import { crearCelular, crearAvion, pintarChat } from '../utileria/objetos_policoria.js';
import { V3 } from '../utileria/malla.js';
import { apoyoDe, mesaMarca } from '../utileria/marcas.js';
import { conIndice } from '../utileria/agarres.js';
import { encuadreOjo, enfocar } from '../utileria/poses.js';

const w = palabras('beat_14'); const ESTO = w('esto'); const NINO = w('niño'); const VECES = w('A'); const OJO = w('ojo'); const NADIE = w('nadie'); const REVISA = w('revisa');
const PX = 0.66; const PZ = -1.66; const NX = 1.46; const TEL = V3(0.62, 1.12, -0.98);
const DEDOS = { d: [[0.62, 0.42, 0.25, 0.08], [0.6, 0.45, 0.25, 0.02], [0.62, 0.48, 0.28, -0.05], [0.7, 0.5, 0.3, -0.12]], p: [[0.7, -0.62, 0.4], [0.2, -0.5, 0.85]] };
const enSofa = (e, t) => {
  const { papa, nino, cel, avion } = e; const cae = sube(t, NINO + 0.10, 0.45); const pulsa = sube(t, ESTO - 0.12, 0.14) * (1 - sube(t, ESTO + 0.10, 0.14)); const env = sube(t, ESTO + 0.06, 0.45); const leido = sube(t, w('quien') + 0.1, 0.2);
  cel.position.set(TEL.x - 0.40 * cae, TEL.y - 0.405 * cae + 0.10 * Math.sin(Math.PI * cae), TEL.z - 0.40 * cae); cel.rotation.set(mezclar(-1.22, -Math.PI / 2, cae), Math.PI, 0.5 * cae, 'YXZ'); const r = [Number(env.toFixed(2)), Number(leido.toFixed(2)), Math.round(pulsa)]; cel.pintar(r.join(), pintarChat(...r)); cel.updateMatrixWorld(true);
  // el celular mira al papá: todo se calcula en los ejes del aparato
  const L = (x, y, z) => cel.localToWorld(V3(x, y, z)); const dir = (x, y, z) => V3(x, y, z).transformDirection(cel.matrixWorld).toArray();
  const D = dir(-0.22, 0.80, -0.50); const PAL = dir(0, -0.45, -0.88); const enPulsa = conIndice(L(0.107, -0.212, 0.026 + 0.05 * (1 - pulsa)), D, PAL, { lado: 1 });
  actuar(papa, t, [
    { pos: [PX, 0.80, PZ], inclina: 0.10, cabeza: [0.34, 0, 0], pies: [[PX - 0.17, 0.095, PZ + 0.86, -0.1], [PX + 0.17, 0.095, PZ + 0.86, 0.1]], rodillas: [[-0.1, 0.8, 1], [0.1, 0.8, 1]], cara: { boca: 0.4, ancho: 0.06, abre: 0.85, mira: [0, -0.2] },
      manoI: { en: L(-0.262, -0.215, -0.082).toArray(), dedos: dir(0.42, 0.88, 0.05), palma: dir(0.35, 0, 0.93), pose: 'placa', codo: [1, -0.6, 0.1] }, manoD: { en: enPulsa.toArray(), dedos: D, palma: PAL, pose: 'uno', codo: [-1, -0.5, -0.1] } },
    { t: NINO - 0.02, d: 0.45, inclina: 0.02, lado: 0.05, cabeza: [-0.02, 0.45, 0.02], cara: { boca: 1, ancho: 0.085, abreBoca: 0.05, arriba: 0.1, dientes: 1, ceja: 0.8, abre: 1, mira: [0.2, 0] }, manoD: { loc: true, en: [-0.22, 0.17, 0.42], dedos: [0.05, -0.15, 1], palma: [0, -1, 0], pose: 'relajada', codo: [-1, -0.2, -0.3] }, manoI: { en: [NX + 0.24, 1.05, -1.46], dedos: [0.25, -0.75, 0.6], palma: [-0.9, 0, -0.2], pose: 'copa', estira: 1.2, codo: [0.2, -0.2, -1] } },
  ], { parpadea: [2.9] }); papa.brilloOjos({ luz: 1.8 });
  // el niño entra de un salto y se le echa encima con el avión
  const k = sube(t, NINO - 0.12, 0.55); const bote = 0.05 * Math.max(0, Math.sin((t - NINO - 0.43) * 11)) * (1 - sube(t, NINO + 0.43, 0.6)) * (t > NINO + 0.43 ? 1 : 0); const pos = [mezclar(2.75, NX, k), 0.785 + 0.55 * Math.sin(Math.PI * k) * (1 - k * 0.2) + bote, mezclar(-1.0, -1.50, k)]; const pies = [-0.13, 0.13].map((s, i) => [pos[0] + s, pos[1] - 0.46 + 0.03 * onda(t, 0.9, i * 0.5), pos[2] + 0.46, 0]);
  const M = [pos[0] + 0.33, pos[1] + 0.74 + 0.04 * onda(t, 1.2), pos[2] + 0.30]; nino.grupo.visible = avion.visible = k > 0.001;
  actuar(nino, 0, [{ pos, giro: -0.12, lado: mezclar(0.05, 0.10, gesto(t, NINO + 0.3, 0.5)), cabeza: [-0.05, -0.12 + 0.05 * onda(t, 1.6), 0.10 + 0.03 * onda(t, 1.1)], pies, rodillas: [[-0.1, 0.6, 1], [0.1, 0.6, 1]], cara: { boca: 1.05, ancho: 0.088, abreBoca: 0.082, arriba: 0.08, dientes: 1, ceja: 0.5, abre: 0.88, abajo: 0.3, luz: 0.35, mira: [-0.10, 0.03] }, manoI: { en: M, dedos: [0.05, 1, 0.1], palma: [-0.3, 0, 1], pose: 'agarre', codo: [1, -0.4, 0] }, manoD: { loc: true, en: [-0.34, 0.24, 0.20], dedos: [-0.7, -0.2, 0.5], palma: [0, -1, 0.1], pose: 'copa', codo: [-0.6, -1, 0] } }]);
  avion.position.set(M[0] + 0.02, M[1] + 0.195, M[2] + 0.07); avion.rotation.set(-0.15 + 0.1 * onda(t, 1.2), 0.7, -0.15); avion.helice.rotation.z = t * 21; nino.brilloOjos({ luz: 1.2, ventana: [-0.8, 1.05, 0.8] });
};
export const beat14 = armarBeat({
  id: 'beat_14',
  construir(ctx, { grupo }) {
    grupo.add(sala({ hora: 'dia' })); luces(grupo, { colorSol: '#fff1d2', relleno: 0.35, sol: 2.5, area: 3 }); const nino = crearPersona('nino', { ropa: 'casa' }).tono(0.93); const papa = crearPersona('papa').tono(1.12); const cel = crearCelular(pintarChat(0, 0, 0), 0.30, 0.56); const avion = crearAvion(); grupo.add(nino.grupo, papa.grupo, cel, avion);
    const tapa = new THREE.Mesh(new THREE.SphereGeometry(0.17, 40, 20), papa.torso.children[1].material); tapa.scale.y = 0.35; tapa.position.y = 0.80; papa.torso.add(tapa); const pies = [0, 1].map((i) => ({ id: `papa_pie_${i}`, obj: papa.grupo, y: 0.004, tol: 0.03, punto: () => { const m = papa.piernas[i].sombra; m.updateWorldMatrix(true, false); return V3().setFromMatrixPosition(m.matrixWorld); } })); nino.ojoI.globo.u.uRetrato.value = retratoPapa(renderizador, ctx.escena.environment); return { nino, papa, cuello: papa.torso.children[2], tapa, cel, avion, marcas: { rostros: [nino, papa], apoyos: [...pies, apoyoDe('celular', cel, 0.69, 0.05, () => cel.rotation.x < -1.56)], superficies: [mesaMarca('piso', 0, 0, 2.3, 11, 10), mesaMarca('sofa', 1.15, 0.69, -1.79, 2.4, 0.9)] } };
  },
  planos: [
    { tipo: 'PD', en: 'Mándale', cuadros: [['14a', 'Lo manda', 0.95]], montar(e, camara, t) { e.papa.grupo.visible = e.cel.visible = true; enSofa(e, t); e.papa.cabeza.visible = e.cuello.visible = false; e.tapa.visible = true; e.cel.updateMatrixWorld(true); const q = (x, y, z) => e.cel.localToWorld(V3(x, y, z)).toArray(); enfocar(camara, viaje(t, [[0, q(0.03, -0.10, 1.44), q(0.0, -0.125, 0), 34], [NINO, q(0.0, -0.10, 1.34), q(0.0, -0.125, 0), 34]])); } },
    { tipo: 'PM', en: 'niño', antes: 0.14, cuadros: [['14b', 'Se le echa encima', 2.8]], montar(e, camara, t) { e.tapa.visible = false; e.papa.cabeza.visible = e.cuello.visible = e.papa.grupo.visible = e.cel.visible = true; enSofa(e, t); enfocar(camara, viaje(t, [[NINO - 0.14, [0.75, 2.00, 3.9], [1.06, 1.44, -1.5], 34], [VECES, [0.98, 1.95, 3.5], [1.16, 1.48, -1.5], 34]])); } },
    { tipo: 'PP', en: 'A', cuadros: [['14c', 'No le duele nada', 3.9], ['14d', 'Alguien lo mira', 6.15]],
      montar(e, camara, t) {
        const { nino } = e; e.papa.grupo.visible = e.cel.visible = e.avion.visible = false; nino.grupo.visible = true; const calma = sube(t, OJO, 0.8);
        actuar(nino, t, [{ pos: [0, 0.93, 0], lado: 0.04, cabeza: [-0.06, 0.08, 0.10], cara: { boca: 1.05, ancho: 0.088, abreBoca: 0.082, arriba: 0.1, dientes: 1, ceja: 0.5, abre: 0.88, abajo: 0.3, luz: 0.22 } }, { t: OJO - 0.2, d: 0.6, lado: 0, cabeza: [-0.02, -0.03, 0.03], cara: { boca: 0.9, ancho: 0.08, abreBoca: 0.03, ceja: 0.3, abre: 0.95, abajo: 0.1 } }, { t: w('duele'), d: 0.6, cara: { boca: 0.45, ancho: 0.050, abreBoca: 0 } }], { parpadea: [4.95], respira: 1 - calma, luego: (r) => { r.pos = [0, 0.93 + 0.010 * Math.abs(Math.sin(t * 9)) * (1 - calma), 0]; } });
        nino.expresar({ ...nino.expresion, luz: 0.22 + 0.63 * sube(t, REVISA - 0.05, 0.55) }); nino.brilloOjos({ luz: 1.25, ventana: [-0.8, 1.05, 0.8], reflejo: 1.15 }); const { u } = nino.ojoI.globo; const s = sube(t, NADIE - 0.35, 0.6); u.uVentTam.value.set(mezclar(0.2, 0.02, s), mezclar(0.27, 0.395, s)); u.uSilueta.value = s; if (s > 0) u.uVentana.value.set(-0.62, 0.95, 0.62);
        // la boca queda por encima del subtítulo hasta «y» y luego sale por la izquierda, sin pasar por debajo de las letras
        const o = nino.punto('ojoI'); const c = nino.punto([0, 0, 0]); enfocar(camara, viaje(t, [[VECES - 0.06, [c.x + 0.05, c.y + 0.03, 2.75], [c.x, c.y - 0.16, 0], 34], [OJO, [c.x + 0.02, c.y + 0.02, 2.3], [c.x + 0.02, c.y - 0.12, 0], 34], [w('y'), [o.x + 0.029, o.y - 0.09, o.z + 1.5], [o.x + 0.029, o.y - 0.115, o.z], 34], [NADIE + 0.2, [o.x + 0.042, o.y - 0.047, o.z + 0.95], [o.x + 0.036, o.y - 0.084, o.z], 34], [w.fin, ...encuadreOjo(nino, 0.90)]]));
      } },
  ],
});
