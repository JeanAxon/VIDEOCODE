// Órganos de la librería (libreria/personajes3d), a la mano en cualquier modo. Se corrigen allí, no aquí.
//   Vistos por dentro de una persona: orden "rayos" en Flash 3D, o rayosX(p, { organos: true, t }).
import * as T from 'three';
import { crearCorazon as corazon, crearPulmones as pulmones } from '@libreria/personajes3d/organos.js';
import { crearCorazonAbierto as abierto } from '@libreria/personajes3d/corazon_abierto.js';

/** Con la base en y = 0. Flota a propósito: es una ilustración. */
const suelta = (o, poner) => { const b = new T.Box3().setFromObject(o), grupo = new T.Group(); o.position.y -= b.min.y; grupo.add(o); poner(); return { grupo, poner, flota: true, sitios: o.sitios }; };
/** Corazón que late, con sus grandes vasos: poner({ t, lpm }). familia: corazon */
export function crearCorazon({ escala = 1 } = {}) { const c = corazon({ escala }); return suelta(c, ({ t = 0, lpm = 70 } = {}) => c.latir(t, lpm)); }
/** Corazón abierto: cavidades, válvulas y sangre que cruza. poner({ t, lpm, abre: 0 a 1 }); para explicar las válvulas, lpm 25. familia: corazon */
export function crearCorazonAbierto({ escala = 1, sangre = true } = {}) { const c = abierto({ escala, sangre }); return suelta(c, ({ t = 0, lpm = 70, abre = 1 } = {}) => c.latir(t, lpm).abrir(abre)); }
/** Pulmones que respiran, con tráquea y bronquios: poner({ t, rpm }). familia: pulmon */
export function crearPulmones({ escala = 1, alfa = .55 } = {}) { const c = pulmones({ escala, alfa }); return suelta(c, ({ t = 0, rpm = 14 } = {}) => c.respirar(t, rpm)); }
