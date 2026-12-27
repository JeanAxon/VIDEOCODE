// 17 · La mezcla entra, espesa y cae como miel; muere la llama y llueve la ralladura apartada en 13.
import * as THREE from 'three';
import { definirBeat } from '../utileria/beat.js';
import { crearMesa, poner } from '../utileria/cocina.js';
import { crearDescanso } from '../utileria/descanso.js';
import { crearVapor, enfocar } from '../utileria/estudio.js';
import { crearHornilla } from '../utileria/fritura.js';
import { JUGOS, crearJarra, crearRalladura } from '../utileria/naranja.js';
import { mezclar, paso } from '../utileria/ruido3d.js';
import { crearCinta, crearMaterialLiquido, hondura } from '../utileria/salsa.js';
import { SALSAS, crearAjoJengibre, crearChile, crearSalsaSarten, crearSarten } from '../utileria/sarten.js';
import { crearBurbujas, crearCuchara } from '../utileria/utensilios.js';

const N = 0.46, HIERVE = [[0.35, 0.5, 0.45], [-0.85, -0.45, 0.55], [0.95, -0.75, 0.4], [-0.5, 1.05, 0.4], [1.35, 0.55, 0.25], [0, -1.35, 0.3]];
export default definirBeat('beat_17', ['revuelve', 'brillante', 'miel', 'apaga', 'ralladura', 'naranja'], ({ g }, cuando) => {
  const V = cuando('Vierte'), R = cuando('revuelve'), C = cuando('caiga'), B = C - 0.1, L = cuando('brillante'), A = cuando('Apaga'), F = A - 0.12, G = cuando('agrega') - 0.1, Z = cuando('ralladura'), H = cuando('huela');
  const sar = crearSarten(), aj = crearAjoJengibre(), ch = crearChile(), salsa = crearSalsaSarten(), burb = crearBurbujas(190), fuego = crearHornilla(1.6), hierve = crearVapor(9, 0.2, { ancho: 3, desde: 0.6 }), huele = crearVapor(12, 0.24, { ancho: 2.6, alto: 3, desde: 0.7 }); sar.rotation.y = -0.75; const luzLlama = fuego.g.children.find((o) => o.isPointLight), llamas = fuego.g.children.find((o) => o.isInstancedMesh); luzLlama.position.set(0, -0.45, 0.6); burb.g.position.y = N; ch.g.position.y = 0.17; aj.g.position.y = 0.2;
  const jarra = crearJarra(1), chorro = crearCinta(0.13, crearMaterialLiquido({ claro: '#ffb24a', hondo: '#d9751a', aFino: 0.75, aHondo: 0.92, luz: 0.12 })), cu = crearCuchara('#e07a10', { op: 0.94 }), miel = crearCinta(0.12, crearMaterialLiquido({ claro: SALSAS.espesa[0], hondo: SALSAS.espesa[1], aFino: 0.8, aHondo: 0.97, luz: 0.12 })); jarra.tenir(JUGOS.claro);
  const hilo = new THREE.Mesh(hondura(new THREE.SphereGeometry(1, 30, 18), -1), chorro.m.material); g.add(hilo);
  const d = crearDescanso(), pl = crearRalladura(), hilos = crearRalladura(200, { plato: false, radio: 1.5, plano: true }); d.estado.poner('palido', 'humedo', 0.8); d.g.position.set(-0.6, -0.66, -9); pl.g.scale.setScalar(0.85); hilos.g.position.y = N + 0.05; g.add(poner(crearMesa('#241a15', '#0e0805'), 0, -0.95, 0), sar, aj.g, ch.g, salsa.m, burb.g, fuego.g, hierve.g, huele.g, jarra.g, chorro.m, cu.g, miel.m, d.g, pl.g, hilos.g);
  const luz = { luzEn: [0, 0.5, 0], luzPos: [-4.5, 9.5, 5], angulo: 0.55, fuerza: 0.88 };
  return (t) => {
    const n = t < B ? 0 : t < F ? 1 : t < G ? 2 : 3, apaga = paso(A + 0.05, A + 0.6, t), esp = paso(R, L + 0.3, t), giro = 0.4 + Math.max(0, t - R + 0.1) * 5.2, gira = -0.45 * Math.max(0, Math.min(t, B) - R), saca = paso(B - 0.05, L + 0.05, t);
    d.g.visible = pl.g.visible = n === 3; hilos.g.visible = n === 3; jarra.g.visible = chorro.m.visible = n === 0; cu.g.visible = n < 2 && t > R - 0.35; aj.poner(9, { dora: 0.8 }); ch.poner(9, { reparte: paso(R, B + 0.3, t) }); aj.g.rotation.y = ch.g.rotation.y = gira - 0.5 * paso(R, B, t); fuego.poner(t, 1 - apaga); luzLlama.intensity = 5 * (1 - apaga); llamas.visible = apaga < 0.99;
    hilo.visible = false; const hv = paso(0.35, 0.9, t) * (1 - apaga); burb.poner(t, HIERVE, hv * mezclar(1.25, 0.8, esp)); hierve.poner(t, hv); hilos.g.position.y = N + 0.05 - 0.03 * paso(H, 8, t); huele.poner(t, paso(H - 0.15, H + 0.5, t)); miel.m.visible = false;
    salsa.poner(t, { nivel: mezclar(0.24, N, paso(0.2, 1.25, t)), cubre: paso(0.12, 1.0, t), espesa: esp, hervor: hv * mezclar(0.9, 0.3, esp), giro: Math.min(giro, 0.4 + (B - R + 0.1) * 5.2 + 0.4), surco: paso(R, R + 0.35, t) * (1 - paso(L, L + 1.1, t)), monton: n === 1 ? [0, 0.53, paso(C + 0.1, L + 0.4, t)] : null });
    if (n === 0) {
      const sale = paso(1.2, 1.65, t), ang = mezclar(0.5, 1.2, paso(-0.2, 1.05, t)) * (1 - 0.6 * sale), c = Math.cos(ang), s = Math.sin(ang), k = 0.88, lx = 0.05 + sale * 3.6, ly = 2.95 + sale * 1.6; jarra.g.scale.setScalar(k); jarra.g.rotation.z = ang; jarra.g.position.set(lx + k * (1.46 * c + 2.38 * s), ly + k * (1.46 * s - 2.38 * c), 0); jarra.verter(ang, Math.min(1.7, 2.3 - 1.2 * Math.tan(ang)) - sale * 2.6); jarra.mover(t);
      chorro.m.position.set(0, 0, 0); hilo.position.set(0.13, 2.965, 0.02); hilo.rotation.z = 0.32; hilo.scale.set(0.42, 0.09, 0.2); hilo.visible = t > 0.04 && t < 1.26; chorro.poner(t, 2.96, mezclar(0.18, N, paso(0.2, 1.2, t)), t > 0.04 && t < 1.26);
      const e = paso(R - 0.35, R, t); cu.llenar(0); cu.g.rotation.set(0, 0, 0.42); cu.g.position.set(Math.cos(giro) * 1.02 + (1 - e) * 2.4, N + 0.14 + (1 - e) * 2.2, Math.sin(giro) * 1.02);
      enfocar([0.3, mezclar(6.2, 6.8, paso(1.0, B, t)), mezclar(14.6, 12.6, paso(0.9, B, t))], [0.15, mezclar(1.35, 0.6, paso(1.0, B, t)), 0.1], { ...luz, nitida: 5 });
    } else if (n === 1) {
      const y = mezclar(0.55, 2.72, saca); cu.g.rotation.set(0.9 * paso(B + 0.1, L, t), 0, 0); cu.g.position.set(0, y, 0.1); cu.llenar(1 - 0.35 * paso(L, F, t)); miel.m.position.set(0, 0, 0.53); miel.poner(t, y - 0.16, N + 0.16, y > 0.95); const z = paso(B, F, t); enfocar([mezclar(0.4, 0, z), 5.2, mezclar(10.9, 9.4, z)], [0, mezclar(1.05, 1.0, z), 0.1], { ...luz, nitida: 4 });
    } else if (n === 2) {
      const z = paso(A + 0.5, G + 0.15, t); enfocar([0.5, mezclar(1.3, 6.4, z), mezclar(11.6, 12.4, z)], [0.1, mezclar(0.05, 0.5, z), 0], { ...luz, nitida: 5 });
    } else {
      d.poner(20 + (8.2 - t) * 9); const en = paso(G - 0.1, G + 0.45, t), v = paso(Z - 0.1, Z + 0.3, t), va = paso(Z + 0.95, Z + 1.4, t); pl.g.position.set(1.25 + (1 - en) * 3 + va * 3.4, 2.35 + (1 - en) * 0.8 + va, 0.35); pl.g.rotation.set(0.12, 0, v * 1.0); pl.vaciar(paso(Z, Z + 0.75, t)); hilos.poner(t, Z + 0.02, Z + 0.72, [0.5, 1.75, 0.3]);
      const z = paso(H - 0.5, 8.2, t); enfocar([0.35, mezclar(6.0, 5.6, z), mezclar(14.2, 12.6, z)], [0, mezclar(1.3, 1.15, z), 0], { ...luz, nitida: 3.4 });
    }
  };
});
