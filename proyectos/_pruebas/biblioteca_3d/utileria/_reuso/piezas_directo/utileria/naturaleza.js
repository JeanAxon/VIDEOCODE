// Árboles, flores, pasto y animales con pelo (libreria/piezas3d/naturaleza), a la mano en cualquier modo. Se corrigen allí, no aquí.
//   Miden lo real en metros y se mueven con `poner(t, ...)`. Opciones y peso de cada uno: libreria/piezas3d/naturaleza/GUIA.md.
import { crearAnimal, crearArbol, crearFlor, crearPasto } from '@libreria/piezas3d/naturaleza/index.js';

const animal = (especie, o) => crearAnimal(especie, { detalle: 'medio', ...o }); // `cerca` pesa cuatro veces más: solo en primer plano
/** Perro con pelo: crearPerro({ raza: 'dorado' | 'negro' | 'chocolate' | 'crema' }).poner(t, { sentado, boca, cola, gesto }). familia: perro */
export function crearPerro(o = {}) { return animal('perro', o); }
/** Gato con pelo: crearGato({ raza: 'gris' | 'naranja' | 'negro' | 'blanco' }).poner(t, { sentado, tumbado, gesto }). familia: gato */
export function crearGato(o = {}) { return animal('gato', o); }
/** Zorro con pelo: crearZorro({ raza: 'rojo' | 'artico' }). familia: zorro */
export function crearZorro(o = {}) { return animal('zorro', o); }
/** Conejo con pelo: crearConejo({ raza: 'pardo' | 'blanco' | 'gris' }). familia: conejo */
export function crearConejo(o = {}) { return animal('conejo', o); }
/** Oso con pelo: crearOso({ raza: 'pardo' | 'polar' | 'negro' }). familia: oso */
export function crearOso(o = {}) { return animal('oso', o); }

/** Roble de 7 m con hojas que se mueven: crearRoble({ estacion: 'verano' | 'otono' | 'invierno' }).poner(t, viento). familia: arbol */
export function crearRoble(o = {}) { return crearArbol('roble', o); }
/** Abedul de corteza blanca. familia: arbol */
export function crearAbedul(o = {}) { return crearArbol('abedul', o); }
/** Cerezo en flor. familia: arbol */
export function crearCerezo(o = {}) { return crearArbol('cerezo', o); }
/** Sauce de ramas que cuelgan. familia: arbol */
export function crearSauce(o = {}) { return crearArbol('sauce', o); }
/** Pino. familia: arbol */
export function crearPino(o = {}) { return crearArbol('pino', o); }
/** Palmera. familia: palmera */
export function crearPalmera(o = {}) { return crearArbol('palmera', o); }
/** Arbusto. familia: arbusto */
export function crearArbusto(o = {}) { return crearArbol('arbusto', o); }

/** Rosa que se abre: crearRosa({ color }).poner(t, { abre: 0 a 1 }). familia: flor */
export function crearRosa(o = {}) { return crearFlor('rosa', o); }
/** Girasol. familia: flor */
export function crearGirasol(o = {}) { return crearFlor('girasol', o); }
/** Margarita. familia: flor */
export function crearMargarita(o = {}) { return crearFlor('margarita', o); }
/** Tulipán. familia: flor */
export function crearTulipan(o = {}) { return crearFlor('tulipan', o); }
/** Amapola. familia: flor */
export function crearAmapola(o = {}) { return crearFlor('amapola', o); }
/** Lavanda. familia: flor */
export function crearLavanda(o = {}) { return crearFlor('lavanda', o); }
/** Pasto de briznas sueltas: crearPastoVivo({ ancho, fondo, alto, densidad }).poner(t). familia: pasto */
export function crearPastoVivo(o = {}) { return crearPasto({ ancho: 2, fondo: 2, ...o }); }
