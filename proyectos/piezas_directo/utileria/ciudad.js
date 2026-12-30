// Edificios, puentes y ciudad de la librería (libreria/ciudad3d), a la mano en cualquier modo. Se corrigen allí, no aquí.
import * as T from 'three';
import { crearCiudad, crearEdificio as edificio, crearPuente as puente, crearRascacielos as torre } from '@libreria/ciudad3d/index.js';
import { crearCieloNubes } from './escenarios.js';

const viva = (p) => { const poner = ({ t = 0, luces = 0 } = {}) => { p.luces(luces); p.actualizar(t); }; poner(); return { grupo: p.grupo, poner }; };
/** Edificio de ciudad: estilo ladrillo, estuco, oficinas, piedra o vidrio; plantas, ancho, fondo, color. poner({ t, luces: 0 a 1 }). familia: edificio */
export function crearEdificio(o = {}) { return viva(edificio(o)); }
/** Rascacielos: tipo escalonado, cristal o redondo; plantas. poner({ t, luces: 0 a 1 }). familia: rascacielos */
export function crearRascacielos(o = {}) { return viva(torre(o)); }
/** Puente colgante o de vigas: tipo, largo, ancho. poner({ t, luces }). familia: puente */
export function crearPuente(o = {}) { return viva(puente(o)); }
/** Avenida de una ciudad entera, con autos, faroles y rascacielos; se actúa en la banqueta. ver(ojos) fija el detalle de la toma y ante(camara, sol), con la cámara puesta, enciende lo que se ve. familia: ciudad */
export function crearAvenida({ hora = 'dia', centro = .8, semilla = 4, noche } = {}) {
  const ciudad = crearCiudad({ manzanas: [4, 4], rio: false, alrededores: 3, centro, semilla, libre: [[1, 26, 10, 52]] }), grupo = new T.Group(), dentro = new T.Group();
  dentro.add(ciudad.grupo); dentro.position.set(-7.4, -.16, -38.5); grupo.add(dentro); ciudad.luces(hora === 'noche' ? 1 : hora === 'atardecer' ? .3 : 0);
  const cielo = crearCieloNubes({ hora: ['atardecer', 'noche'].includes(hora) ? hora : 'dia', radio: 1500, noche }); grupo.add(cielo.grupo);
  return { grupo, vivo: true, ciudad, ponerAstro: cielo.ponerAstro, poner: ({ t = 0 } = {}) => { ciudad.actualizar(t); cielo.fluir(t); }, ver: (ojos) => { ciudad.toma(ojos); }, ante: (camara, sol) => { ciudad.ver(camara, sol); } };
}
