// Regleta de cinco tomas: 0,32 × 0,055 (fondo) × 0,04 (alto). Origen: centro en su apoyo; las tomas miran hacia +Y.
// .tomas[0..4] de izquierda a derecha: sirven con enchufar(clavija, regleta, i, fuera) · .encender(k) bascula el interruptor y prende su luz blanca
// .interruptor (grupo; ahí va el dedo) · .entrada = ancla de su cable, en el costado izquierdo.
import * as THREE from 'three';
import { MAT, cajaR, placaR, cil, pieza, grupo, ancla } from './materiales.js';
import { placaHueca, girada } from './formas2a.js';
import { sombraContacto } from './sombra.js';

const PATA = 0.0064; const PASO = 0.0505; const X0 = -0.0615;
export function crearRegleta() {
  const g = grupo(); const acostada = grupo(); acostada.rotation.x = -Math.PI / 2; acostada.position.y = 0.0375; g.add(acostada);
  g.add(cajaR(0.32, 0.034, 0.055, MAT.claro, 0, 0.0205, 0, 0.0085, 6)); const bisel = new THREE.MeshStandardMaterial({ color: '#B9AE9E', roughness: 0.8 });
  g.tomas = [0, 1, 2, 3, 4].map((i) => { const x = X0 + i * PASO; const fondo = cajaR(0.026, 0.022, 0.0008, MAT.hueco, x, 0, 0.0006, 0.0003); fondo.castShadow = false; const cara = placaHueca(0.0345, 0.0300, 0.0030, 0.009, [[-PATA, 0.003, 0.0026, 0.0085, 0.0005], [PATA, 0.003, 0.0026, 0.0075, 0.0005], [0, -0.0078, 0.0048, 0.0048, 0.0023]], MAT.claro, { b: 0.0006, curvas: 12 }); cara.position.set(x, 0, 0); acostada.add(placaR(0.0385, 0.0340, 0.0012, 0.0105, bisel, x, 0, -0.0004), fondo, cara); return ancla(acostada, x, 0, 0.0030); });
  // Interruptor basculante dentro de su marco.
  const ix = -0.123; const luz = new THREE.MeshStandardMaterial({ color: '#8C94A3', roughness: 0.35, emissive: '#FFFFFF', emissiveIntensity: 0 }); const marco = placaHueca(0.030, 0.038, 0.0042, 0.004, [[0, 0, 0.0205, 0.0285, 0.002]], MAT.oscuro, { b: 0.0008 }); marco.position.set(ix, 0, -0.0004); const pozo = cajaR(0.0225, 0.0305, 0.0008, MAT.hueco, ix, 0, 0.0002, 0.0003); pozo.castShadow = false; const tecla = grupo(cajaR(0.0190, 0.0270, 0.0060, luz, 0, 0, 0, 0.0018)); tecla.position.set(ix, 0, 0.0036);
  const raya = cajaR(0.0016, 0.0062, 0.0006, MAT.hueco, 0, 0.0068, 0.0030, 0.0002); const cero = pieza(new THREE.TorusGeometry(0.0027, 0.0006, 8, 28), MAT.hueco, 0, -0.0068, 0.0030); raya.castShadow = cero.castShadow = false; tecla.add(raya, cero); acostada.add(marco, pozo, tecla); g.interruptor = tecla;
  // Cuello del cable y patas
  const cuello = cil(0.0044, 0.0085, 0.020, MAT.cableClaro, -0.168, 0.019, 0, 28); cuello.rotation.z = Math.PI / 2; g.add(cuello); for (let i = 0; i < 3; i += 1) { const a = pieza(new THREE.TorusGeometry(0.0078 - i * 0.0012, 0.0011, 10, 28), MAT.cableClaro, -0.1635 - i * 0.0052, 0.019, 0); a.rotation.y = Math.PI / 2; g.add(a); }
  for (const x of [-0.13, 0.13]) g.add(cajaR(0.03, 0.006, 0.040, MAT.hueco, x, 0.003, 0, 0.002)); g.add(sombraContacto(0.178, 0.040, { fuerza: 0.65, y: 0.0008 })); g.entrada = girada(ancla(g, -0.177, 0.019, 0), 0, -Math.PI / 2);
  g.encender = (k = 1) => { luz.emissiveIntensity = 0.95 * k; tecla.rotation.x = 0.13 * (1 - 2 * k); return g; }; return g.encender(1);
}
