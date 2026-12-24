// De dónde salen las falsas: de nacimiento, por enfermedad, por golpe o por cirugía. Todo ocurre en la tela.
// @modo infografico
import * as THREE from 'three';
import { armarBeat } from '../utileria/montaje.js';
import { palabras, sube, gesto, pulso, viaje } from '../utileria/animar.js';
import { escritorio, luces } from '../utileria/lugares.js';
import { crearTela } from '../utileria/tela.js';
import { crearPelota, crearPulsera, crearTijera } from '../utileria/objetos_policoria.js';
import { crearMano } from '../utileria/mano.js';
import { apoyoDe, mesaMarca } from '../utileria/marcas.js';
import { V3, mate, paño, tubo, lim } from '../utileria/malla.js';
import { enfocar } from '../utileria/poses.js';

const w = palabras('beat_10'); const NACEN = w('nacen'); const FALSOS = w('falsos'); const OTRAS = w('otras'); const ENF = w('enfermedad'); const GOLPE = w('golpe'); const CIR = w('cirugía');
const PASO = 1.32; const TOCA = GOLPE + 0.08; const BLANCO = '#17333b';
const mover = (e, t) => {
  const { enf, gol, cir, pel, tijG, tij, foco } = e; const k = sube(t, ENF - 0.25, 0.95);
  // la luz pasa de largo por la primera: el agujero no se cierra
  foco.position.x = -0.9 + 1.8 * sube(t, NACEN - 0.2, 2.0); foco.target.position.set(foco.position.x * 0.55, 0.45, 0); foco.target.updateMatrixWorld(); foco.intensity = 16 * sube(t, NACEN - 0.3, 0.4) * (1 - sube(t, FALSOS + 0.9, 0.4));
  enf.poner({ abre: enf.agujeros.map((_, i) => 0.55 + 0.45 * sube(t, ENF - 0.1 + i * 0.10, 0.7)) }); e.entera.material.opacity = 1 - k; e.entera.visible = k < 0.995; /* el tejido se adelgaza hasta abrirse */ gol.poner({ abre: [gesto(t, TOCA - 0.02, 0.22, 1.2)] }); cir.poner({ abre: [sube(t, CIR + 0.10, 0.6)] });
  const c = gol.centro(0); const u = lim((t - (TOCA - 0.42)) / 0.42); const v = lim((t - TOCA) / 0.55); const r = 0.135;
  if (t < TOCA) pel.position.set(c.x - 0.75 + 0.75 * u, c.y + 0.10 + 0.42 * Math.sin(Math.PI * u) * (1 - u * 0.5), c.z + 1.7 - 1.58 * u); else { const cae = Math.min(1, v / 0.72); const b = v > 0.72 ? 0.05 * Math.sin((Math.PI * (v - 0.72)) / 0.28) : 0; pel.position.set(c.x - 0.30 * v, r + (c.y + 0.10 - r) * (1 - cae * cae) + b, c.z + 0.12 + 0.42 * v); }
  pel.visible = t > TOCA - 0.42; pel.rotation.set(0.5 - t * 5 * (1 - v), 0.4, 0.6 + 0.4 * v);
  const entra = sube(t, CIR - 0.40, 0.45); tijG.position.set(0.55 * (1 - entra), -0.35 * (1 - entra), 0.5 * (1 - entra)); const abre = 0.34 - 0.28 * Math.max(pulso(t, CIR + 0.02, 0.32), pulso(t, CIR + 0.36, 0.36)); tij.children[0].rotation.y = -abre; tij.children[1].rotation.y = abre;
};
export const beat10 = armarBeat({
  id: 'beat_10',
  construir(ctx, { grupo }) {
    const mesa = escritorio({ fondo: '#7a5a86' }); mesa.position.x = PASO * 1.5; grupo.add(mesa); const l = luces(grupo, { desde: [0.2, 4.0, 3.9], hacia: [PASO * 1.5, 0.4, 0], sol: 2.0, contra: 1.0, area: 3.6 }); void l;
    const T = (o, x, e) => { const t = crearTela({ color: 'gris', radio: 0.4, pie: 0.12, ...o }); t.grupo.position.set(x, 0, 0); t.grupo.scale.setScalar(e); grupo.add(t.grupo); return t; };
    const bebe = T({ agujeros: [{ x: 0.08, y: 0.03, r: 0.10 }] }, 0, 0.82);
    const enf = T({ agujeros: [{ x: 0.0, y: 0.03, r: 0.085, ex: 1.35, giro: 0.4 }, { x: 0.16, y: 0.13, r: 0.034 }, { x: -0.14, y: -0.08, r: 0.030 }, { x: 0.11, y: -0.11, r: 0.022 }, { x: -0.12, y: 0.14, r: 0.018 }] }, PASO, 1.05);
    const entera = new THREE.Mesh(new THREE.CircleGeometry(0.398, 72), enf.mat.clone()); entera.material.map = bebe.mat.map; entera.material.emissiveIntensity = 0; entera.material.transparent = true; entera.position.z = 0.012; entera.receiveShadow = true; enf.disco.add(entera);
    const gol = T({ agujeros: [{ x: 0, y: 0.02, r: 0.15 }] }, PASO * 2, 1.05); const cir = T({ agujeros: [{ x: 0.0, y: 0.04, r: 0.028, ex: 5.2, giro: 0.5 }] }, PASO * 3, 1.05); grupo.updateMatrixWorld(true);
    const pel = crearPelota(0.135); grupo.add(pel); const pul = crearPulsera(0.085); pul.scale.setScalar(1.5); pul.position.set(-0.20, 0, 0.56); pul.rotation.y = 0.25; grupo.add(pul);
    const tijG = new THREE.Group(); grupo.add(tijG); const c = cir.disco.localToWorld(V3(0.10, 0.10, 0)); const dir = V3(-0.62, -0.12, -0.77).normalize(); const tij = crearTijera(0.2); tij.scale.setScalar(1.15); tij.position.copy(c).addScaledVector(dir, -0.2); tij.lookAt(c.clone().addScaledVector(dir, 1)); tij.rotateZ(1.2); tijG.add(tij); tij.updateMatrixWorld(true);
    const gu = mate('#4f9fe0', { roughness: 0.36, clearcoat: 0.35 }); const m = crearMano(gu, { escala: 1.35, uñas: false, puño: gu }); m.poner('agarre'); const q = tij.localToWorld(V3(0, 0, -0.2)).add(V3(0.13, -0.085, 0.1)); m.position.copy(q); m.orientar(V3(-0.75, 0.55, -0.35), V3(-0.4, 0.1, -0.9)); tijG.add(m, tubo([q.clone().add(V3(0.055, -0.045, 0.025)), q.clone().add(V3(0.3, -0.25, 0.16)), q.clone().add(V3(0.9, -0.7, 0.45))], [0.074, 0.092, 0.115], paño('#f1f3f2')));
    const foco = new THREE.SpotLight('#ffe0a0', 0, 5, 0.22, 0.7, 1.2); foco.position.set(0, 1.5, 1.7); grupo.add(foco, foco.target);
    const e = { bebe, entera, enf, gol, cir, pel, tij, tijG, foco }; mover(e, 0);
    e.marcas = { apoyos: [apoyoDe('tela_1', bebe.grupo, 0), apoyoDe('tela_2', enf.grupo, 0), apoyoDe('tela_3', gol.grupo, 0), apoyoDe('tela_4', cir.grupo, 0), apoyoDe('pulsera', pul, 0), apoyoDe('pelota', pel, 0, 0.03, () => pel.position.z > 0.539)], superficies: [mesaMarca('escritorio', PASO * 1.5, 0, 1.9, 8, 6)] }; return e;
  },
  rotulos: [['DE NACIMIENTO', 0, NACEN - 0.05, 0.98], ['ENFERMEDAD', 1, ENF, 1.24], ['GOLPE', 2, TOCA, 1.24], ['CIRUGÍA', 3, CIR, 1.24]].map(([texto, i, de, y]) => ({ texto, de, a: i < 3 ? [w('A') - 0.10, GOLPE - 0.15, CIR - 0.1][i] : 99, px: 50, fondo: BLANCO, y: 116, i, alto: y })),
  planos: [
    { tipo: 'PM', en: 'Algunas', cuadros: [['10a', 'Nacer con ellas', 2.6], ['10b', 'Enfermedad', 5.8], ['10c', 'Golpe', 6.45], ['10d', 'Cirugía', 7.6]], ambiente: 0.26,
      montar(e, camara, t) { mover(e, t); const v = (i, d, dx = 0) => [[PASO * i + 0.30 + dx, 1.12, d], [PASO * i, 0.52, 0], 34]; const conMano = ([p, q, f]) => [[p[0] + 0.11, p[1], p[2]], [q[0] + 0.11, q[1], q[2]], f]; /* deja entera la mano de la tijera */ enfocar(camara, viaje(t, [[0, ...v(0, 3.1, 0.5)], [NACEN, ...v(0, 2.7)], [w('ojo') + 0.04, ...v(0, 2.45, -0.3)], [OTRAS, ...v(1, 3.0)], [ENF + 0.62, ...v(1, 2.85, -0.2)], [GOLPE - 0.02, ...v(2, 3.0)], [CIR - 0.42, ...v(2, 2.9, -0.1)], [CIR, ...conMano(v(3, 3.65, -0.1))], [w.fin, ...conMano(v(3, 3.5, -0.2))]])); } },
  ],
});
