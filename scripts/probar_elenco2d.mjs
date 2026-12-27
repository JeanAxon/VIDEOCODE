// Revisa todas las fichas: huesos constantes, límites, pies en el suelo y dibujo sin valores rotos.
import { crear, FICHAS, caminar, gatear, sentar, bocaVoz, trotar, volar } from '../libreria/personajes2d/index.js';
import { LIMITES, resolver, resta, largo, unit, punto } from '../libreria/personajes2d/esqueleto.js';
const fallos = new Set(); let n = 0, ms = performance.now();
const ang = (a, b, c) => (Math.acos(Math.max(-1, Math.min(1, punto(unit(resta(b, a)), unit(resta(c, b)))))) * 180) / Math.PI;
for (const [id, f] of Object.entries(FICHAS)) {
  const p = crear(id), ciclos = f.tipo === 'persona' ? [caminar, gatear] : f.tipo === 'ave' ? [volar] : [trotar];
  for (const ciclo of ciclos) for (let g = 0; g < 360; g += 30) for (let k = 0; k < 12; k += 1) {
    const pose = ciclo(k / 12, { guinada: g }), svg = p.dibuja(pose); n += 1;
    if (/NaN|Infinity|undefined/.test(svg)) fallos.add(`${id}: dibujo roto a ${g}° (${ciclo.name})`);
    if (f.tipo !== 'persona') continue;
    const a = resolver(pose, p.huesos), H = p.huesos;
    a.brazos.forEach((b) => { const c = ang(b.hombro, b.codo, b.muneca); if (c > LIMITES.codo[1] + 0.1 || Math.abs(largo(resta(b.codo, b.hombro)) - H.brazo) > 0.01 || Math.abs(largo(resta(b.muneca, b.codo)) - H.antebrazo) > 0.01) fallos.add(`${id}: brazo fuera de límites`); });
    a.piernas.forEach((q) => { if (Math.abs(largo(resta(q.rodilla, q.cadera)) - H.muslo) > 0.01 || Math.abs(largo(resta(q.tobillo, q.rodilla)) - H.pierna) > 0.01) fallos.add(`${id}: pierna cambia de largo`); });
    if (!Number.isFinite(a.suelo)) fallos.add(`${id}: sin suelo`);
  }
  if (f.tipo === 'persona') {
    const anclas = { beat_01: { duracion: 2, palabras: [{ txt: 'hola', t0: 0.2, t1: 0.8 }] } };
    for (const brazos of ['regazo', 'mesa', 'libre']) for (const g of [0, 45, 90, -90]) {
      const pose = sentar({ guinada: g, brazos, cruza: 0.4, cabeza: { boca: bocaVoz(anclas, 'beat_01', 0.5) } });
      const svg = p.dibuja(pose); n += 1;
      if (/NaN|Infinity|undefined/.test(svg)) fallos.add(`${id}: sentar roto a ${g}° (${brazos})`);
      const a = resolver(pose, p.huesos), H = p.huesos;
      a.piernas.forEach((q) => { if (Math.abs(largo(resta(q.rodilla, q.cadera)) - H.muslo) > 0.01 || Math.abs(largo(resta(q.tobillo, q.rodilla)) - H.pierna) > 0.01) fallos.add(`${id}: pierna sentada cambia de largo`); });
    }
  }
}
console.log(`${Object.keys(FICHAS).length} fichas · ${n} fotogramas · ${((performance.now() - ms) / n).toFixed(2)} ms por dibujo · ${fallos.size} fallos`); [...fallos].forEach((x) => console.log(' -', x)); if (fallos.size) process.exit(1);
await import('./probar_esqueleto2d.mjs'); // sigue con el esqueleto y cierra con su resultado
