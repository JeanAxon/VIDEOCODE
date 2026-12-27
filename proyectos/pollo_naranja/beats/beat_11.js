// 11 · Parece listo, pero la carne suelta vapor; una gota de salsa basta para ablandar la capa.
import { crearPlanos, definirBeat } from '../utileria/beat.js';
import { crearMesa } from '../utileria/cocina.js';
import { cima, crearCucharon, crearVaporCorte } from '../utileria/descanso.js';
import { crearVapor, enfocar } from '../utileria/estudio.js';
import { crearEspumadera } from '../utileria/fritura.js';
import { PAN_PALIDO, RUG_HEROE, crearCorte, crearTrozo } from '../utileria/pollo.js';
import { mezclar, paso } from '../utileria/ruido3d.js';
import { crearGota } from '../utileria/salsa.js';
import { crearOlla } from '../utileria/utensilios.js';

const Y = 4.6;
export default definirBeat('beat_11', ['listo', 'vapor', 'salsa', 'ablanda'], ({ g }, cuando) => {
  const { p, ver } = crearPlanos(g, 2), C = cuando('carne') - 0.12, V = cuando('vapor'), B = cuando('Por') - 0.08, S = cuando('salsa'), K = cuando('capa', 0), A = cuando('ablanda');
  const olla = crearOlla(), esp = crearEspumadera(1.5), entero = crearTrozo({ semilla: 3, estado: 'palido', rug: RUG_HEROE }), corte = crearCorte({ semilla: 3, estado: 'palido', pan: PAN_PALIDO, rug: RUG_HEROE }), dentro = crearVaporCorte(corte.borde), vapor = crearVapor(9, 0.2, { desde: Y + 1.2 });
  esp.position.y = Y; entero.g.position.y = corte.g.position.y = Y + 0.6; corte.mitades[0].add(dentro.g); p[0].add(crearMesa(), olla.g, esp, entero.g, corte.g, vapor.g);
  const olla2 = crearOlla(), esp2 = crearEspumadera(1.5), heroe = crearTrozo({ semilla: 3, estado: 'palido', rug: RUG_HEROE }), cu = crearCucharon(0.72), gota = crearGota(0.1), vapor2 = crearVapor(6, 0.1, { desde: Y + 1.2 }), c = cima(heroe.g, 0.05, 0.42), GY = 0.5; esp2.position.y = Y; heroe.g.position.y = Y + 0.6; heroe.g.rotation.y = GY; p[1].add(crearMesa(), olla2.g, esp2, heroe.g, cu.g, gota, vapor2.g);
  const cae = [c[0] * Math.cos(GY) + c[2] * Math.sin(GY), Y + 0.6 + c[1], -c[0] * Math.sin(GY) + c[2] * Math.cos(GY)];
  return (t) => {
    const n = ver(t, [B]);
    if (n === 0) {
      const giro = mezclar(0.5, -1.36, paso(0, C + 0.1, t)), abre = paso(C, C + 0.75, t), fuerte = paso(V - 0.5, V, t); entero.g.visible = abre <= 0; corte.g.visible = abre > 0; entero.g.rotation.y = corte.g.rotation.y = giro; const h = corte.mitades[1]; h.position.set(abre * 1.1, 0, -abre * abre * 4.2); h.rotation.y = abre * 0.9; h.visible = abre < 0.99;
      dentro.poner(t, paso(C + 0.35, C + 0.9, t) * mezclar(0.55, 1, fuerte)); vapor.poner(t, mezclar(0.35, 1, fuerte)); olla.mover(t); enfocar([0.25, Y + 2.5, mezclar(10.6, 8.6, paso(0, V + 0.3, t))], [0, Y + 0.82, 0], { luzEn: [0, 4, 0], luzPos: [-3, 9.5, 6], nitida: 3, fuerza: 0.85 });
    } else {
      const entra = paso(B + 0.15, S + 0.05, t), sale = paso(A + 0.15, A + 0.75, t), sL = K - 0.38, u = Math.min(1, Math.max(0, (t - sL) / (K - sL))), cuelga = paso(S + 0.1, sL, t), R = cu.R, vira = 0.2 + 0.42 * paso(S - 0.1, S + 0.4, t) * (1 - sale); cu.g.scale.setScalar(0.86); cu.g.rotation.z = vira; cu.llenar(0.95);
      const x = cae[0] + Math.cos(vira) * R * 0.86 + (1 - entra) * 3.4 + sale * 4, y = cae[1] + 1.0 + Math.sin(vira) * R * 0.86 + (1 - entra) * 1.2 + sale * 1.6; cu.g.position.set(x, y, cae[2]); const l = cu.labio();
      gota.visible = cuelga > 0.02 && u < 1; gota.position.set(cae[0], mezclar(l[1] - 0.1 * cuelga, cae[1] + 0.05, u * u), cae[2]); gota.scale.setScalar(cuelga); const moja = paso(K - 0.02, K + 0.25, t) * 0.45 + paso(K + 0.2, A + 0.45, t) * 0.55; heroe.estado.manchar(c, 0.2 + moja * 0.55, Math.min(1, moja * 1.6)); heroe.g.scale.y = 1 - 0.05 * paso(A - 0.1, A + 0.5, t);
      vapor2.poner(t); olla2.mover(t); enfocar([0.2, Y + 4.0, mezclar(9.8, 7.9, paso(S, A + 0.3, t))], [0, mezclar(Y + 1.15, Y + 0.85, paso(S, A + 0.3, t)), 0.1], { luzEn: [0, 4, 0], luzPos: [-3, 9.5, 6], nitida: 3, fuerza: 0.85 });
    }
  };
});
