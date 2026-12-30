// Lo que se construyó deprisa dentro de un video Flash 3D y conviene rehacer bien en otra sesión (0 tokens, sin navegador).
//   npm run directo -- --proyecto=piezas_directo --paso=pulir
import fs from 'node:fs';
import path from 'node:path';
import { RAIZ_REPO as RAIZ } from './nucleo_proyectos.mjs';
import { sinTildes } from './directo_catalogo.mjs';

const leer = (f) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } };
/** Las piezas propias de un video y en cuántos planos salen. */
export function propiasDe(ordenes) {
  const nombres = [].concat(ordenes.importa || []).filter((x) => /['"]\.\.\/\.\.\/utileria\//.test(x)).flatMap((x) => (/\{([^}]*)\}/.exec(x)?.[1] || '').split(',').map((q) => q.trim().split(/\s+as\s+/).pop()).filter(Boolean));
  let lugar = null; const planos = (ordenes.planos || []).map((p) => { lugar = p.cuarto ? null : p.lugar || lugar; return JSON.stringify([p, lugar, p.partida?.lugar]); });
  return [...new Set(nombres)].map((n) => {
    const usa = (x) => new RegExp(`\\b${n}\\s*\\(`).test(JSON.stringify(x)), claves = [...Object.entries(ordenes.lugares || {}), ...Object.entries(ordenes.cosas || {})].filter(([, v]) => usa(v)).map(([k]) => k);
    return { nombre: n, planos: planos.filter((p) => usa(p) || claves.some((k) => p.includes(`"${k}"`))).length };
  });
}
/** Lista de todo lo pendiente, lo más usado primero; `hecha`: una pieza ya aprobada de la misma familia, por si basta con cambiarla. */
export function pendientes(videos, catalogo) {
  const l = [];
  for (const { id, ordenes } of videos) for (const { nombre, planos } of propiasDe(ordenes)) {
    const e = catalogo.find((x) => x.video === id && x.nombre === nombre); if (e?.estado === 'recomendada' || !planos) continue;
    const hecha = e?.familia && catalogo.find((x) => x.familia === e.familia && x.estado === 'recomendada' && x.dimension !== '2d' && x !== e); l.push({ video: id, nombre, planos, descripcion: e?.descripcion || '', hecha: hecha?.pieza });
  }
  return l.sort((a, b) => b.planos - a.planos || sinTildes(a.nombre).localeCompare(sinTildes(b.nombre)));
}
export function decirPulir({ cuantas = 20 } = {}) {
  const base = path.join(RAIZ, 'proyectos'), videos = fs.readdirSync(base).filter((id) => !/ensayo|banco|^piezas_directo$/.test(id)).map((id) => ({ id, ordenes: leer(path.join(base, id, 'planos.json')) })).filter((v) => v.ordenes);
  const l = pendientes(videos, leer(path.join(RAIZ, '.agents/skills/vc-directo/catalogo/catalogo.json')) || []);
  console.log(`[pulir] ${l.length} pieza(s) hechas deprisa en ${new Set(l.map((x) => x.video)).size} video(s). Las que más se ven, primero:`);
  l.slice(0, cuantas).forEach((x, i) => console.log(`${i + 1}. ${x.nombre} · ${x.planos} planos de ${x.video}${x.descripcion ? ` · ${x.descripcion.slice(0, 90)}` : ''}${x.hecha ? ` · ya hay una buena: ${x.hecha}` : ''}`));
  console.log('Al rehacer una: vc-piezas3d, en proyectos/piezas_directo/utileria/; si es un lugar, añádelo a .agents/skills/vc-directo/catalogo/lugares.json y se pedirá por su nombre.');
}
