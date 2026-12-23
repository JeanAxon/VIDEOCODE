// Partitura de dirección (escenas/2): imprime cada acción en su segundo real de la voz y marca
// huecos sin acción (aburre) y atascos de cámara (no se entiende). Solo lee; 0 tokens.
// Uso: npm run partitura -- --proyecto=<id>
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { partituraDirector, HUECO_MAX_DIRECCION } from './esquema_laboratorio.mjs';

const id = process.argv.find((a) => a.startsWith('--proyecto='))?.slice(11);
if (!id) {
  console.error('Uso: npm run partitura -- --proyecto=<id>');
  process.exit(1);
}
const dir = path.resolve('proyectos', id);
const escenas = JSON.parse(fs.readFileSync(path.join(dir, 'escenas.json'), 'utf8'));
if (escenas.version !== 'escenas/2') {
  console.error('[partitura] Solo para escenas/2 (director de plano secuencia).');
  process.exit(1);
}
const { ANCLAS } = await import(pathToFileURL(path.join(dir, 'utileria', 'anclasPalabras.js')).href);
const p = partituraDirector(escenas, ANCLAS);
let beat = null;
let prev = 0;
for (const f of p.filas) {
  if (f.beat !== beat) {
    beat = f.beat;
    console.log(`\n── ${beat}`);
  }
  const hueco = f.t - prev > HUECO_MAX_DIRECCION ? `   ⚠ hueco de ${(f.t - prev).toFixed(1)} s` : '';
  console.log(`  ${f.t.toFixed(1).padStart(5)} s  «${f.en}»  ${f.hacer} ${f.actor}${f.camara ? '  [cámara]' : ''}${hueco}`);
  prev = f.t;
}
console.log(`\n[partitura] ${p.filas.length} acciones en ${p.duracion.toFixed(1)} s · ${(p.filas.length / Math.max(1, p.duracion)).toFixed(2)} acciones/s · ${p.huecos.length} hueco(s) · ${p.atascos.length} atasco(s)`);
for (const h of p.huecos) console.log(`  ✗ ${h.beat}: ${h.seg.toFixed(1)} s sin acción mientras dice «${h.frase}»`);
for (const a of p.atascos) console.log(`  ⚠ ${a.beat}: ${a.n} movimientos de cámara en ${a.seg.toFixed(1)} s cerca de «${a.palabra}»`);
process.exit(p.huecos.length ? 1 : 0);
