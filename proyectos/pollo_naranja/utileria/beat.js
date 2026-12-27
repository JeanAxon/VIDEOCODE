// Molde de un beat: tiempos por palabra, planos con corte seco y subtítulos.
import * as THREE from 'three';
import { crearSubtitulosLab } from '@libreria/laboratorio2d/subtitulos.js';
import { ANCLAS } from './anclasPalabras.js';
import { crearEspacio } from './estudio.js';

const limpia = (s) => s.normalize('NFD').replace(/[^\p{L}\p{N}]/gu, '').toLowerCase();
/** `construir(espacio, cuando)` crea las piezas y devuelve `dibujar(t)`. `cuando('pollo', n)` da el segundo de la palabra. */
export function definirBeat(id, enfasis, construir) {
  const a = ANCLAS[id], cuando = (p, n = 0) => { const x = a.palabras.filter((q) => limpia(q.txt) === limpia(p))[n]; if (!x) throw new Error(`${id}: no se dice «${p}»`); return x.t0; };
  return { id, duracion: a.duracion, crear() { const s = crearEspacio(), dibujar = construir(s, cuando), capa = document.createElement('div'); Object.assign(capa.style, { position: 'absolute', inset: '0' }); s.capa.appendChild(capa); const sub = crearSubtitulosLab(capa, a, { enfasis }); return { id, duracion: a.duracion, actualizar(ctx, t) { s.activar(); dibujar(t); sub.poner(t); } }; } };
}
/** n grupos de los que solo se ve uno; `ver(t, [cortes])` elige según el tiempo y devuelve su número. */
export function crearPlanos(g, n) { const p = Array.from({ length: n }, () => { const x = new THREE.Group(); g.add(x); return x; }); return { p, ver(t, cortes) { let k = 0; cortes.forEach((c, i) => { if (t >= c) k = i + 1; }); p.forEach((x, i) => { x.visible = i === k; }); return k; } }; }
