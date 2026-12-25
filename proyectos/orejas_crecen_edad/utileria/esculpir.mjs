// Hornea las mallas de Julián una sola vez: node proyectos/orejas_crecen_edad/utileria/esculpir.mjs [cara,nuca,oreja,mano,jersey,manga,dientes_arriba,dientes_abajo]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { malla } from './escultor.js';
import { cabezaF, bajoOrejaF, conjuntoF, corteBoca, BOCA, lineaBoca, colorPiel, dientesF, colorDiente, Z0 } from './anatomia_cabeza.js';
import { jerseyF, mangaF, colorTela } from './anatomia_ropa.js';
import { manoF, colorMano } from './anatomia_mano.js';

const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), 'mallas'); fs.mkdirSync(DIR, { recursive: true });
/** Quita la piel de más adentro de los labios y deja el borde del corte parejo: ahí empieza el saco de la boca. */
function abreBoca(m) {
  const p = m.pos; const dentro = (i) => { const z = Math.abs(p[i * 3 + 2]); return z < BOCA.ancho + 0.2 && Math.abs(p[i * 3 + 1] - lineaBoca(z)) < 0.6 && p[i * 3] > corteBoca(z) && p[i * 3] < -6; }; const ind = []; const borde = new Set();
  for (let i = 0; i < m.ind.length; i += 3) { const t = [m.ind[i], m.ind[i + 1], m.ind[i + 2]]; const q = t.filter(dentro); if (q.length === 3) continue; q.forEach((v) => borde.add(v)); ind.push(...t); }
  for (const i of borde) p[i * 3] = corteBoca(Math.abs(p[i * 3 + 2])); m.ind = new Uint32Array(ind); return m;
}
const PIEZAS = {
  cara: () => abreBoca(malla(cabezaF, [-12.6, -11.0, -7.6], [-3.7, 11.5, 7.6], 0.075, colorPiel, { hueco: 1.1 })),
  nuca: () => malla(bajoOrejaF, [-4.2, -22, -9.2], [11.2, 13.6, 9.2], 0.13, colorPiel, { hueco: 1.2 }),
  oreja: () => malla(conjuntoF, [-2.45, -5.0, Z0 - 3.2], [3.3, 4.2, Z0 + 2.5], 0.045, colorPiel, { hueco: 0.8 }),
  mano: () => malla(manoF, [-11.5, -29, -3], [4, -0.4, 5.8], 0.055, colorMano, { hueco: 0.9 }),
  jersey: () => malla(jerseyF, [-8, -42, -24], [16, -11, 24], 0.24, colorTela, { hueco: 1.6 }), manga: () => malla(mangaF, [-24, -46, Z0 - 6], [-0.5, -17, Z0 + 14], 0.2, colorTela, { hueco: 1.4 }),
  dientes_arriba: () => malla(dientesF(true), [-9.5, -4.8, -4], [-5.8, -2.4, 4], 0.05, colorDiente(true), { hueco: 0.4 }), dientes_abajo: () => malla(dientesF(false), [-9.3, -7.0, -4], [-5.6, -4.7, 4], 0.05, colorDiente(false), { hueco: 0.4 }),
};
/** Formato: [nº puntos, nº índices] · posiciones f32 · normales i8×4 · color+brillo u8×4 · índices u32. */
function guarda(nombre, m) {
  const N = m.pos.length / 3; const nor = new Int8Array(N * 4); const col = new Uint8Array(N * 4); for (let i = 0; i < N; i += 1) { for (let k = 0; k < 3; k += 1) nor[i * 4 + k] = Math.round(m.nor[i * 3 + k] * 127); for (let k = 0; k < 4; k += 1) col[i * 4 + k] = Math.round((k < 3 ? Math.sqrt(m.col[i * 4 + k]) : m.col[i * 4 + k]) * 255); }
  fs.writeFileSync(path.join(DIR, `${nombre}.bin`), Buffer.concat([new Uint32Array([N, m.ind.length]), m.pos, nor, col, m.ind].map((a) => Buffer.from(a.buffer, a.byteOffset, a.byteLength)))); return N;
}
for (const id of (process.argv[2] || Object.keys(PIEZAS).join(',')).split(',')) { const t = Date.now(); const N = guarda(id, PIEZAS[id]()); console.log(`[esculpir] ${id}: ${N} puntos, ${((Date.now() - t) / 1000).toFixed(1)} s`); }
