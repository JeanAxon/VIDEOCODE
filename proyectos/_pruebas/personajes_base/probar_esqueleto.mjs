// Prueba numérica del esqueleto: node proyectos/_pruebas/cajero_actuado/probar_esqueleto.mjs
import { HUESOS as H, LIMITES, resolver, caminar, mezclar, resta, largo, punto, unit } from './esqueleto.js';
const fallos = []; let poses = 0, salto = 0;
const ang = (a, b, c) => (Math.acos(Math.max(-1, Math.min(1, punto(unit(resta(b, a)), unit(resta(c, b)))))) * 180) / Math.PI;
function revisar(pose, donde) {
  const a = resolver(pose), frente = a.T([0, 0, 1]), abre = a.T([1, 0, 0]); poses += 1;
  a.brazos.forEach((b) => {
    if (Math.abs(largo(resta(b.codo, b.hombro)) - H.brazo) > 0.01 || Math.abs(largo(resta(b.muneca, b.codo)) - H.antebrazo) > 0.01) fallos.push(`${donde}: hueso del brazo cambia de largo`);
    const f = ang(b.hombro, b.codo, b.muneca); if (f < LIMITES.codo[0] - 0.1 || f > LIMITES.codo[1] + 0.1) fallos.push(`${donde}: codo a ${f.toFixed(0)}°`);
    const bi = unit(resta(b.codo, b.hombro)), an = unit(resta(b.muneca, b.codo)), bajo = bi[1] > 0.3;
    if (bajo && f > 12 && punto(resta(an, bi.map((v) => v * punto(an, bi))), frente) < -0.02 && punto(resta(an, bi.map((v) => v * punto(an, bi))), abre) * b.lado > 0.02) fallos.push(`${donde}: codo doblado al revés`);
  });
  a.piernas.forEach((p) => {
    if (Math.abs(largo(resta(p.rodilla, p.cadera)) - H.muslo) > 0.01 || Math.abs(largo(resta(p.tobillo, p.rodilla)) - H.pierna) > 0.01) fallos.push(`${donde}: hueso de la pierna cambia de largo`);
    const m = unit(resta(p.rodilla, p.cadera)), t = unit(resta(p.tobillo, p.rodilla)), fr = a.Y([0, 0, 1]); if (punto(t, fr) - punto(m, fr) > 0.02) fallos.push(`${donde}: rodilla al revés`);
  });
  return a;
}
const alcance = { meta: [-158, -128, -20], mundo: true, polo: [-0.5, 0.9, -0.3] };
const reposo = { guinada: -58, brazos: [{ meta: [-70, -40, 20], mundo: true, polo: [-0.5, 0.9, -0.3] }, {}] }, fin = { guinada: -58, brazos: [alcance, {}] };
const giro = (p) => ({ ...caminar(0.3, { guinada: p * 360 }) });
const casos = [['alcance', (p) => mezclar(reposo, fin, p)], ['giro', giro]];
for (let g = 0; g < 360; g += 15) for (const enojo of [0, 1]) casos.push([`caminata ${g}° enojo ${enojo}`, (p) => caminar(p, { guinada: g, enojo })]);
const mayor = (f, pasos, nombre) => { let ant = null, m = 0; for (let k = 0; k <= pasos; k += 1) { const a = revisar(f(k / pasos), `${nombre} ${k}/${pasos}`); if (ant) a.brazos.forEach((b, i) => { m = Math.max(m, largo(resta(b.muneca, ant.brazos[i].muneca)), largo(resta(b.codo, ant.brazos[i].codo))); }); ant = a; } return m; };
for (const [nombre, f] of casos) { const m1 = mayor(f, 60, nombre), m2 = mayor(f, 120, nombre); salto = Math.max(salto, m1); if (m2 > m1 * 0.62) fallos.push(`${nombre}: salto real (${m1.toFixed(1)} → ${m2.toFixed(1)} con el doble de pasos)`); }
console.log(`${poses} poses · mayor paso de codo o muñeca ${salto.toFixed(1)} · ${fallos.length} fallos`); fallos.slice(0, 8).forEach((f) => console.log(' -', f)); process.exit(fallos.length ? 1 : 0);
