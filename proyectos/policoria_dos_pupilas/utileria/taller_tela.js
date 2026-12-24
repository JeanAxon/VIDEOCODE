// Mesa de la explicación: tela(s) en bastidor, lámpara detrás, haz que cruza cada agujero y mancha sobre la mesa.
import * as THREE from 'three';
import { V3 } from './malla.js';
import { escritorio, luces } from './lugares.js';
import { crearTela, crearHaz, bordeAgujero } from './tela.js';
import { crearLampara } from './objetos_policoria.js';

export function montarTaller(grupo, { color, agujeros, giro = 0, fondo, foco = [-0.32, 1.72, -0.95], lampara = true }) {
  const g = new THREE.Group(); grupo.add(g); g.add(escritorio({ fondo })); const tela = crearTela({ color, agujeros }); tela.grupo.rotation.y = giro; g.add(tela.grupo); g.updateMatrixWorld(true);
  const cen = agujeros.reduce((a, _, i) => a.add(tela.centro(i)), V3()).multiplyScalar(1 / agujeros.length);
  const lam = crearLampara({ base: [foco[0] - 0.62, 0, foco[2] - 0.05], codo: [foco[0] - 0.78, 0.95, foco[2] - 0.08], cabeza: foco, mira: cen.toArray() }); lam.visible = lampara; g.add(lam);
  const l = luces(g, { desde: [2.2, 3.6, 3.4], hacia: [0, 0.5, 0], sol: 1.5, contra: 0.9 }); const luzLam = new THREE.SpotLight('#ffd98a', 0, 6, 0.62, 0.6, 1.1); luzLam.position.set(...foco); luzLam.target.position.copy(cen); g.add(luzLam, luzLam.target);
  const haces = agujeros.map(() => { const h = crearHaz(); g.add(h); return h; });
  return { g, tela, lam, luces: l,
    /** luz 0..1: brillo de la lámpara · aprieta: por agujero · cordon: 0..1 visible */
    poner({ luz = 1, aprieta, cordon = 1, sol = 1.5, vuelta = 1 }) {
      tela.poner({ aprieta, cordon, vuelta, luz: luz * 0.8 }); lam.encender(luz); luzLam.intensity = 9 * luz; l.sol.intensity = sol;
      haces.forEach((h, i) => h.poner({ foco: V3(...foco), borde: bordeAgujero(tela, i), plano: { n: V3(0, 1, 0), d: 0 }, fuerza: 0.2 + 0.75 * luz, mancha: 0.28 + 0.66 * luz }));
    } };
}
