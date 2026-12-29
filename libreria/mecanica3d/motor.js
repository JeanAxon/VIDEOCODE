// Motor de cuatro cilindros en línea: por fuera, abierto por la mitad (tipo museo) y en marcha con sus cuatro tiempos. familia: motor
// Cigüeñal a lo largo de X (poleas en +X), arriba +Y, escape en +Z, admisión en −Z. Mide 0,58 × 0,60 × 0,46 m y apoya en y = 0.
import * as THREE from 'three';
import { barra, cano, crearArmador, pesoDe } from '../piezas3d/metales.js';
import { lim, mez, suave } from '../piezas3d/malla.js';
import { abrazo, caja, cil, juego, placa, redondo, tornillo } from './materiales.js';

const CX = [0.1425, 0.0475, -0.0475, -0.1425]; // el cilindro 1 va junto a las poleas
const DESFASE = [0, 540, 180, 360].map((g) => (g * Math.PI) / 180); // orden de encendido 1-3-4-2
const YC = 0.16; const RM = 0.04; const BIELA = 0.135; const TAU = Math.PI * 2;
export const TIEMPOS = ['expansion', 'escape', 'admision', 'compresion'];
const mod = (a, m) => ((a % m) + m) % m;

export function crearMotor({ entorno = 'estudio', mugre = 0.3, tapa = '#23262b' } = {}) {
  const corte = { value: 9 }; const M = juego({ entorno, mugre, corte }); const N = juego({ entorno, mugre: mugre * 0.4 }); const A = crearArmador();
  M.tapa = M.negro.clone(); M.tapa.onBeforeCompile = M.negro.onBeforeCompile; M.tapa.customProgramCacheKey = M.negro.customProgramCacheKey; M.tapa.color.set(tapa);
  for (const [n, y] of [['carter', -0.22], ['bloque', 0], ['cabeza', 0.17], ['tapa', 0.36]]) A.parte(n, { fuera: [0, y, 0] });
  A.parte('escape', { fuera: [0, 0.12, 0.26] }); A.parte('admision', { fuera: [0, 0.12, -0.26] }); A.parte('accesorios', { fuera: [0.24, 0, 0] }); A.parte('correa', { fuera: [0.34, 0, 0] }); A.parte('varilla', { fuera: [0, 0.3, 0.1] }); A.parte('filtro', { fuera: [0, -0.05, 0.2] });
  /* ---- por fuera */
  A.mete('carter', M.hierro, caja(0.40, 0.085, 0.19, 0, 0.0475, 0, 0.02), caja(0.43, 0.012, 0.23, 0, 0.094, 0, 0.004)); for (const x of [-0.18, -0.06, 0.06, 0.18]) for (const z of [-0.107, 0.107]) A.mete('carter', M.acero, tornillo(x, 0.1, z)); A.mete('carter', M.acero, tornillo(-0.1, 0.03, 0.095, 'z', 0.010));
  A.mete('bloque', M.gris, caja(0.42, 0.135, 0.22, 0, 0.167, 0, 0.014), caja(0.42, 0.145, 0.165, 0, 0.297, 0, 0.012));
  for (const x of CX) A.mete('bloque', M.gris, cil(0.052, 0.125, x, 0.30, 0.040), cil(0.052, 0.125, x, 0.30, -0.040)); for (const x of [-0.095, 0, 0.095]) A.mete('bloque', M.acero, cil(0.014, 0.006, x, 0.262, 0.092, 'z')); for (const x of [-0.2, 0.2]) for (const z of [0.1, -0.1]) A.mete('bloque', M.gris, caja(0.02, 0.13, 0.03, x, 0.17, z));
  A.mete('cabeza', M.acero, caja(0.424, 0.004, 0.19, 0, 0.372, 0, 0.001)); A.mete('cabeza', M.aluminio, caja(0.42, 0.095, 0.185, 0, 0.422, 0, 0.012)); for (const x of [-0.19, -0.095, 0, 0.095, 0.19]) A.mete('cabeza', M.aluminio, caja(0.012, 0.07, 0.20, x, 0.42, 0, 0.004));
  A.mete('tapa', M.tapa, caja(0.41, 0.065, 0.165, 0, 0.503, 0, 0.024), caja(0.42, 0.012, 0.185, 0, 0.476, 0, 0.004), caja(0.36, 0.014, 0.06, 0, 0.536, 0.036, 0.006)); for (const x of [-0.2, -0.1, 0, 0.1, 0.2]) for (const z of [-0.085, 0.085]) A.mete('tapa', M.acero, tornillo(x, 0.482, z, 'y', 0.005));
  for (const x of CX) { A.mete('tapa', M.negro, caja(0.034, 0.028, 0.05, x, 0.548, -0.02, 0.007), caja(0.022, 0.018, 0.026, x, 0.550, -0.056, 0.004)); A.mete('tapa', M.acero, tornillo(x, 0.541, 0.016, 'y', 0.004)); A.mete('tapa', M.negro, cano([[x, 0.55, -0.068], [x - 0.012, 0.553, -0.085], [x - 0.03, 0.55, -0.092]], 0.005, 8, 6)); }
  A.mete('tapa', M.negro, cano([[-0.20, 0.55, -0.092], [0, 0.553, -0.094], [0.17, 0.55, -0.092]], 0.008, 16, 8)); A.mete('tapa', M.amarillo, cil(0.024, 0.016, -0.095, 0.551, 0.045, 'y', 10), caja(0.040, 0.012, 0.009, -0.095, 0.563, 0.045, 0.003));
  // escape: cuatro tubos que se juntan y bajan · admisión: cuatro conductos desde una caja, con su mariposa
  A.mete('escape', M.hierro, caja(0.39, 0.055, 0.012, 0, 0.415, 0.099, 0.004)); for (const x of CX) A.mete('escape', M.hierro, cano([[x, 0.415, 0.10], [x * 0.95, 0.41, 0.145], [x * 0.55, 0.36, 0.172], [0, 0.285, 0.172]], 0.019, 18, 10)); A.mete('escape', M.hierro, cil(0.034, 0.11, 0, 0.25, 0.172, 'y', 20, 0.038), cil(0.05, 0.01, 0, 0.192, 0.172)); A.mete('escape', M.acero, cil(0.009, 0.05, 0.03, 0.265, 0.205, 'z', 6));
  A.mete('admision', M.negro, caja(0.40, 0.07, 0.075, 0, 0.36, -0.185, 0.03)); for (const x of CX) A.mete('admision', M.negro, cano([[x, 0.42, -0.088], [x, 0.44, -0.13], [x, 0.415, -0.175], [x, 0.37, -0.185]], 0.021, 14, 10)); A.mete('admision', M.aluminio, cil(0.034, 0.05, -0.22, 0.365, -0.185, 'x', 24)); A.mete('admision', M.acero, cano([[0.19, 0.452, -0.125], [-0.19, 0.452, -0.125]], 0.007, 4, 8));
  // accesorios del frente, con su correa
  const P = [[0, YC, 0.058], [0, 0.325, 0.042], [0.150, 0.300, 0.028], [-0.125, 0.235, 0.040]]; const xp = 0.236; // [z, y, radio]: cigüeñal, bomba de agua, alternador, compresor
  A.mete('accesorios', N.aluminio, caja(0.012, 0.36, 0.17, 0.213, 0.29, 0, 0.004)); A.mete('accesorios', M.aluminio, cil(0.052, 0.085, 0.175, 0.300, 0.150, 'x', 28), cil(0.045, 0.02, 0.122, 0.300, 0.150, 'x', 28), cil(0.045, 0.11, 0.165, 0.235, -0.125, 'x', 24)); for (let i = 0; i < 14; i += 1) { const w = (i / 14) * TAU; A.mete('accesorios', M.negro, caja(0.05, 0.004, 0.010, 0.172, 0.300 + Math.sin(w) * 0.0525, 0.150 + Math.cos(w) * 0.0525, 0.001).rotateX(0)); }
  A.mete('accesorios', M.aluminio, barra([0.17, 0.33, 0.12], [0.17, 0.36, 0.08], 0.012), barra([0.17, 0.27, 0.11], [0.17, 0.25, 0.07], 0.012), cil(0.022, 0.05, 0.19, 0.40, -0.075, 'z', 18)); 
  P.forEach(([z, y, r], i) => { A.parte(`polea${i}`, { eje: [xp, y, z], fuera: [0.30, 0, 0] }); A.mete(`polea${i}`, i ? N.acero : N.hierro, cil(r - 0.003, 0.022, xp, y, z, 'x', 36), cil(r + 0.002, 0.003, xp - 0.0125, y, z, 'x', 36), cil(r + 0.002, 0.003, xp + 0.0125, y, z, 'x', 36)); A.mete(`polea${i}`, N.negro, ...[0, 1, 2].map((k) => cil(r * 0.17, 0.002, xp + 0.0145, y + Math.cos((k / 3) * TAU) * r * 0.58, z + Math.sin((k / 3) * TAU) * r * 0.58, 'x', 12))); A.mete(`polea${i}`, N.acero, tornillo(xp + 0.013, y, z, 'x', Math.min(0.012, r * 0.3))); });
  const c = P.map(([z, y, r]) => [-z, y, r]); A.mete('correa', N.goma, placa(abrazo(c, 0.0035), 0.019, [abrazo(c, -0.001).reverse()]).rotateY(Math.PI / 2).translate(xp, 0, 0));
  A.mete('filtro', N.blanco, cil(0.036, 0.075, 0.1, 0.17, 0.152, 'z', 28)); A.mete('filtro', N.negro, cil(0.039, 0.012, 0.1, 0.17, 0.118, 'z', 28)); A.mete('filtro', N.azul, cil(0.0365, 0.02, 0.1, 0.17, 0.158, 'z', 28));
  A.mete('varilla', N.amarillo, new THREE.TorusGeometry(0.013, 0.0035, 8, 20).translate(-0.17, 0.475, 0.118)); A.mete('varilla', N.acero, barra([-0.17, 0.462, 0.118], [-0.17, 0.07, 0.118], 0.0028)); A.mete('bloque', M.acero, barra([-0.17, 0.43, 0.118], [-0.17, 0.115, 0.112], 0.0052));
  /* ---- por dentro */
  A.parte('interior'); const hueco = [[-0.195, 0.012], [0.195, 0.012], [0.195, 0.232]]; for (const x of CX) hueco.push([x + 0.0405, 0.232], [x + 0.0405, 0.374], [x + 0.026, 0.390], [x - 0.026, 0.390], [x - 0.0405, 0.374], [x - 0.0405, 0.232]); hueco.push([-0.195, 0.232]);
  const seccion = (pts, h = []) => placa(pts, 0.002, h); const rect = (a, b, c2, d) => [[a, b], [c2, b], [c2, d], [a, d]];
  A.mete('interior', M.corte, seccion(rect(-0.208, 0.004, 0.208, 0.466), [hueco.reverse(), ...CX.flatMap((x) => [-1, 1].map((s) => rect(x + s * 0.018 - 0.005, 0.394, x + s * 0.018 + 0.005, 0.44).reverse())), rect(-0.2, 0.445, 0.2, 0.4655).reverse(), ...[-0.095, 0, 0.095, -0.197, 0.197].map((x) => redondo(x, 0.33, 0.0045, 12).reverse())]).translate(0, 0, -0.002), seccion(rect(-0.205, 0.468, 0.205, 0.535), [rect(-0.199, 0.4685, 0.199, 0.529).reverse()]).translate(0, 0, -0.002));
  for (const x of CX) { const g = new THREE.CylinderGeometry(0.0405, 0.0405, 0.142, 28, 1, true).translate(x, 0.303, 0); A.mete('interior', M.acero, g); }
  A.mete('interior', M.hierro, caja(0.392, 0.23, 0.003, 0, 0.12, -0.088, 0.001));
  const aceite = new THREE.MeshPhysicalMaterial({ color: '#b87812', roughness: 0.12, transparent: true, opacity: 0.82, clearcoat: 1, side: THREE.DoubleSide }); A.mete('interior', aceite, caja(0.386, 0.036, 0.085, 0, 0.032, -0.044, 0.002));
  A.parte('ciguenal', { eje: [0, YC, 0] }); A.mete('ciguenal', N.acero, ...[-0.19, -0.095, 0, 0.095, 0.19].map((x) => cil(0.021, 0.022, x, YC, 0, 'x')), cil(0.016, 0.05, 0.215, YC, 0, 'x'));
  CX.forEach((x, i) => { const s = i === 0 || i === 3 ? 1 : -1; A.mete('ciguenal', N.acero, cil(0.017, 0.026, x, YC + s * RM, 0, 'x')); for (const d of [-0.0175, 0.0175]) { const f = [...redondo(0, s * RM, 0.022, 12, s > 0 ? 0 : Math.PI, s > 0 ? Math.PI : TAU), ...redondo(0, -s * 0.012, 0.050, 18, s > 0 ? Math.PI * 1.08 : 0.08 * Math.PI, s > 0 ? Math.PI * 1.92 : 0.92 * Math.PI)]; A.mete('ciguenal', N.hierro, placa(f, 0.008).rotateY(Math.PI / 2).translate(x + d, YC, 0)); } });
  const camaras = [];
  CX.forEach((x, i) => {
    A.parte(`piston${i}`, { eje: [x, 0, 0] }); A.mete(`piston${i}`, N.aluminio, cil(0.0385, 0.044, x, 0.008, 0, 'y', 32), cil(0.0360, 0.012, x, -0.018, 0, 'y', 32)); A.mete(`piston${i}`, N.negro, ...[0.012, 0.019, 0.025].map((y) => cil(0.0392, 0.0022, x, y, 0, 'y', 32))); A.mete(`piston${i}`, N.acero, cil(0.009, 0.066, x, 0, 0, 'x', 16));
    A.parte(`biela${i}`, { eje: [x, 0, 0] }); A.mete(`biela${i}`, N.acero, placa([[-0.009, 0.012], [-0.0065, BIELA - 0.012], [0.0065, BIELA - 0.012], [0.009, 0.012]], 0.012, [], 0.002).rotateY(Math.PI / 2).translate(x, 0, 0), cil(0.0255, 0.017, x, 0, 0, 'x', 28), cil(0.0145, 0.017, x, BIELA, 0, 'x', 22));
    [-1, 1].forEach((s, k) => { A.parte(`valvula${i}${k}`, { eje: [x + s * 0.018, 0.388, 0] }); const X = x + s * 0.018; A.mete(`valvula${i}${k}`, k ? N.cobre : N.cromo, cil(0.0150, 0.004, X, 0.386, 0), cil(0.0150, 0.008, X, 0.392, 0, 'y', 24, 0.003), cil(0.0026, 0.07, X, 0.425, 0, 'y', 10), cil(0.009, 0.004, X, 0.459, 0)); const e = Array.from({ length: 49 }, (_, j) => [X + Math.cos((j / 12) * TAU) * 0.0072, 0.434 + (j / 48) * 0.022, Math.sin((j / 12) * TAU) * 0.0072]); A.mete(`valvula${i}${k}`, N.hierro, cano(e, 0.0011, 60, 5)); });
    A.mete('interior', N.blanco, barra([x, 0.402, -0.022], [x, 0.46, -0.052], 0.0048)); A.mete('interior', N.acero, barra([x, 0.388, -0.015], [x, 0.404, -0.023], 0.0032), barra([x, 0.43, -0.036], [x, 0.442, -0.043], 0.0085, 0.0085, 6));
    const gas = new THREE.Mesh(new THREE.CylinderGeometry(0.0375, 0.0375, 1, 24).translate(0, -0.5, 0), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, opacity: 0.5 })); gas.position.set(x, 0.383, 0); gas.renderOrder = 4; camaras.push(gas);
  });
  A.parte('arbol', { eje: [0, 0.4775, 0] }); A.mete('arbol', N.acero, cil(0.009, 0.40, 0, 0.4775, 0, 'x'));
  // la leva empuja en el centro de su apertura; gira a la mitad que el cigüeñal
  CX.forEach((x, i) => [-1, 1].forEach((s, k) => { const centro = ((k ? 270 : 450) * Math.PI) / 180 + DESFASE[i]; const g = placa([...redondo(0, 0, 0.0155, 20, Math.PI * 0.1, Math.PI * 1.9), [0.021, -0.006], [0.0245, 0], [0.021, 0.006]].map(([a, b]) => [a, b]), 0.012); g.rotateY(Math.PI / 2); g.rotateX(-Math.PI / 2 - centro / 2); A.mete('arbol', N.acero, g.translate(x + s * 0.018, 0.4775, 0)); }));
  const grupo = A.cerrar(); grupo.name = 'motor'; for (const g of camaras) grupo.add(g);
  const dentro = ['interior', 'ciguenal', 'arbol', ...CX.flatMap((_, i) => [`piston${i}`, `biela${i}`, `valvula${i}0`, `valvula${i}1`])].map((n) => A.grupoDe(n)); const cubiertas = ['carter', 'bloque', 'cabeza', 'tapa', 'escape', 'admision'].map((n) => A.grupoDe(n)); const color = new THREE.Color();
  const FASES = [new THREE.Color('#ff7a1c'), new THREE.Color('#7d7a78'), new THREE.Color('#3f9ce8'), new THREE.Color('#8a55d6')];
  /**
   * Estado completo. giro: radianes del cigüeñal (t * 6 se entiende; t * 60 parece en marcha) · corte 0..1: abre el frente · explotar 0..1 · gases 0..1: color de cada tiempo ·
   * varilla 0..1: sale la varilla del aceite · correa: 1 puesta, 0 sin ella · filtro 0..1: se desenrosca · vibra 0..1.
   */
  const poner = ({ giro = 0, corte: k = 0, explotar = 0, gases = 1, varilla = 0, correa = 1, filtro = 0, vibra = 0 } = {}) => {
    A.explotar(explotar); corte.value = k <= 0 ? 9 : mez(0.24, 0, suave(lim(k))); const abierto = k > 0 || explotar > 0; for (const g of dentro) g.visible = abierto; for (const g of cubiertas) g.traverse((o) => { if (o.isMesh) o.castShadow = k <= 0; });
    A.grupoDe('interior').visible = k > 0; A.grupoDe('interior').children.forEach((m) => { if (m.material === M.corte) m.visible = k >= 0.98 && explotar < 0.02; });
    P.forEach(([, , r], i) => { A.grupoDe(`polea${i}`).rotation.x = correa > 0.5 || !i ? (giro * P[0][2]) / r : 0; }); A.grupoDe('correa').visible = correa > 0.5;
    A.grupoDe('varilla').position.y += 0.42 * varilla; A.grupoDe('filtro').position.z += 0.12 * filtro; A.grupoDe('filtro').visible = A.grupoDe('varilla').visible = k < 0.5 || explotar > 0.02;
    A.grupoDe('ciguenal').rotation.x = giro; A.grupoDe('arbol').rotation.x = giro / 2;
    CX.forEach((x, i) => {
      const f = mod(giro - DESFASE[i], TAU * 2); const cy = YC + Math.cos(f) * RM; const cz = Math.sin(f) * RM; const py = cy + Math.sqrt(BIELA ** 2 - cz * cz); const p = A.grupoDe(`piston${i}`); p.position.y += py; const b = A.grupoDe(`biela${i}`); b.position.y += cy; b.position.z += cz; b.rotation.x = Math.atan2(-cz, py - cy);
      const abre = (c) => { const d = (f - c) / (Math.PI * 0.55); return Math.abs(d) < 1 ? 0.009 * Math.cos((d * Math.PI) / 2) ** 2 : 0; }; A.grupoDe(`valvula${i}0`).position.y -= abre(Math.PI * 2.5); A.grupoDe(`valvula${i}1`).position.y -= abre(Math.PI * 1.5);
      const g = camaras[i]; const n = Math.floor(f / Math.PI) % 4; const u = (f % Math.PI) / Math.PI; g.visible = k > 0.6 && gases > 0 && explotar < 0.02; g.scale.y = Math.max(0.002, 0.383 - (py + 0.030)); color.copy(FASES[n]); if (n === 0) color.lerp(FASES[1], u ** 1.5); if (n === 3) color.copy(FASES[2]).lerp(FASES[3], u); g.material.color.copy(color); g.material.opacity = gases * (n === 0 ? mez(0.95, 0.45, u) : n === 3 ? mez(0.35, 0.75, u) : 0.42);
    });
    grupo.rotation.z = vibra * 0.004 * Math.sin(giro * 1.7); return grupo;
  };
  poner();
  return { grupo, poner, parte: (n) => A.grupoDe(n), materiales: M, peso: pesoDe(grupo),
    /** En qué tiempo va cada cilindro (1 a 4) con ese giro. */
    tiempoDe: (cilindro, giro) => TIEMPOS[Math.floor(mod(giro - DESFASE[cilindro - 1], TAU * 2) / Math.PI) % 4],
    puntos: { varilla: [-0.17, 0.475, 0.118], tapaAceite: [-0.095, 0.56, 0.045], filtro: [0.1, 0.17, 0.18], tapon: [-0.1, 0.03, 0.10], correa: [0.25, 0.25, 0.06], bujia1: [CX[0], 0.548, -0.02], alternador: [0.17, 0.30, 0.15] } };
}
