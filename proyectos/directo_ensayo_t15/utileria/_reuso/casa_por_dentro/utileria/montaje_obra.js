// Montaje de la obra (beats 5 a 9 y tanda 3). Las piezas de obra cuelgan del grupo de cada beat, así nunca aparecen en los beats 1 a 4.
// Usa su propia calle: cambiar aquí la hora o la época no toca la calle de los otros beats.
import * as THREE from 'three';
import { componerEscena3D } from '@libreria/estudio3d/index.js';
import { ANCLAS } from './anclasPalabras.js';
import { palabras } from './animar.js';
import { crearRotulos } from './rotulos.js';
import { ver, camaraDe } from './montaje.js';
import { HEROE } from './casa.js';
import { crearCalle } from './calle.js';
import { crearTerreno, crearAndamio, crearSolGrande } from './terreno_obra.js';
import { crearColumnaNueva } from './columna_nueva.js';
import { crearCimbra, crearArmado } from './cimbra.js';
import { crearBatea, crearCubeta, crearPala } from './mezcla.js';
import { crearManguera, crearLlave, crearChorro } from './manguera.js';
import { crearCharco, crearEsponja } from './esponja.js';
import { crearAlbanil } from './albaniles.js';
import { crearDrenaje } from './tubo_drenaje.js';
import { crearGotasCorte } from './gotas_corte.js';

const en = (g) => { g.position.set(...HEROE); return g; }; const raiz = new THREE.Group(); const P = {};
const HACER = {
  calle: () => crearCalle().epoca('obra'), terreno: crearTerreno, andamio: crearAndamio, sol: crearSolGrande, nueva: () => en(crearColumnaNueva()), cimbra: () => en(crearCimbra()), armado: () => en(crearArmado()),
  batea: crearBatea, cubeta: crearCubeta, pala: crearPala, chorro: crearChorro, chorro2: crearChorro, manguera: crearManguera, llave: crearLlave, charco: crearCharco, esponja: crearEsponja,
  prisa: () => crearAlbanil('prisa'), riega: () => crearAlbanil('riega'), drenaje: crearDrenaje, gotas: crearGotasCorte,
};
export const pieza = (n) => { if (!P[n]) { P[n] = HACER[n](); raiz.add(P[n].grupo || P[n]); } return P[n]; };
/** Deja a la vista solo estas piezas de obra y estos mundos comunes (`sala`, `corte`, `casa`…). Devuelve primero las de obra. */
export const verObra = (mias, ambiente, comunes = []) => { const c = ver(comunes, ambiente); mias.forEach(pieza); for (const k of Object.keys(P)) (P[k].grupo || P[k]).visible = mias.includes(k); return [...mias.map((n) => P[n]), ...c]; };
export function armarObra(id, rotulos, pintar) {
  const { duracion } = ANCLAS[id]; const w = palabras(id); const lista = rotulos(w); let grupo = null;
  return componerEscena3D({ id, duracion, atmosfera: null, construir: (_, estado) => { grupo = estado.grupo; return {}; }, actualizar(ctx, t) { if (raiz.parent !== grupo) grupo.add(raiz); pintar(t, w, camaraDe(ctx, t)); crearRotulos(ctx.contenedor).pintar(t, ANCLAS[id].palabras, { id, rotulos: lista, cuenta: 0 }, ctx.camara); } });
}
