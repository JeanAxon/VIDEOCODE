// Árboles, flores, pasto, animales con pelo e insectos (libreria/piezas3d/naturaleza), a la mano en cualquier modo. Se corrigen allí, no aquí.
//   Miden lo real en metros y se mueven con `poner(t, ...)`. Opciones y peso de cada uno: libreria/piezas3d/naturaleza/GUIA.md.
import { crearAnimal, crearArbol, crearFilaInsectos, crearFlor, crearInsecto, crearPasto } from '@libreria/piezas3d/naturaleza/index.js';

const animal = (especie, o) => { const a = crearAnimal(especie, { detalle: 'medio', ...o }); a.poner(0); return a; }; // `cerca` pesa cuatro veces más: solo en primer plano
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

// Insectos en su tamaño real (una hormiga mide 6 mm): para un protagonista gigante, `escala: 60` o `largo` en metros.
/** Hormiga: crearHormiga({ raza: 'roja' | 'negra' | 'dorada', escala }).poner(t, { avance, gesto, muerto }). familia: hormiga */
export function crearHormiga(o = {}) { return crearInsecto('hormiga', o); }
/** Fila de hormigas repartida por un camino: crearFilaHormigas({ cuantos, camino: [[x, y, z], ...], escala }).poner(t, { avance }). familia: hormiga */
export function crearFilaHormigas(o = {}) { return crearFilaInsectos('hormiga', { cuantos: 8, ...o }); }
/** Cucaracha: crearCucaracha({ raza: 'americana' | 'oriental' | 'alemana' }).poner(t, { avance, vuela, muerto, patalea }). familia: cucaracha */
export function crearCucaracha(o = {}) { return crearInsecto('cucaracha', o); }
/** Mariquita: crearMariquita({ raza: 'roja' | 'amarilla' | 'naranja' }).poner(t, { avance, vuela }). familia: mariquita */
export function crearMariquita(o = {}) { return crearInsecto('mariquita', o); }
/** Escarabajo con cuerno: crearEscarabajo({ raza: 'esmeralda' | 'negro' | 'cobre' }).poner(t, { avance, vuela }). familia: escarabajo */
export function crearEscarabajo(o = {}) { return crearInsecto('escarabajo', o); }
/** Araña: crearArana({ raza: 'jardin' | 'tarantula' | 'viuda' }).poner(t, { avance, cuelga, hilo: metros }). familia: araña */
export function crearArana(o = {}) { return crearInsecto('arana', o); }
/** Mariposa: crearMariposa({ raza: 'monarca' | 'azul' | 'amarilla' | 'blanca' | 'rosa' }).poner(t, { vuela, alas: 0 a 1, bebe }). familia: mariposa */
export function crearMariposa(o = {}) { return crearInsecto('mariposa', o); }
/** Abeja: crearAbeja({ raza: 'miel' | 'abejorro' }).poner(t, { vuela, avance }). familia: abeja */
export function crearAbeja(o = {}) { return crearInsecto('abeja', o); }
/** Mosca: crearMosca({ raza: 'casera' | 'verde' | 'azul' }).poner(t, { vuela, avance }). familia: mosca */
export function crearMosca(o = {}) { return crearInsecto('mosca', o); }
/** Mosquito: crearMosquito({ raza: 'tigre' | 'comun' }).poner(t, { vuela, pica, lleno: 0 a 1 de sangre }). familia: mosquito */
export function crearMosquito(o = {}) { return crearInsecto('mosquito', o); }
/** Gusano: crearGusano({ raza: 'tierra' | 'manzana' | 'palido' }).poner(t, { avance, erguido }). familia: gusano */
export function crearGusano(o = {}) { return crearInsecto('gusano', o); }
/** Oruga: crearOruga({ raza: 'verde' | 'monarca' | 'peluda' }).poner(t, { avance, erguido }). familia: oruga */
export function crearOruga(o = {}) { return crearInsecto('oruga', o); }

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
