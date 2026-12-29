// Vehículos metálicos de la librería: sedán, camioneta, deportivo, autobús, bicicletas, avión, jet y helicóptero. Se corrigen en `libreria/piezas3d/`, no aquí.
//   Miden lo real en metros y miran hacia +X. `poner({ ... })` los mueve y `explotar(0..1)` los despieza: opciones en libreria/piezas3d/GUIA.md, «Vehículos».
import { crearCarro } from '@libreria/piezas3d/carro.js';
import { crearAutobus as autobus } from '@libreria/piezas3d/autobus.js';
import { crearBicicleta as bicicleta } from '@libreria/piezas3d/bicicleta.js';
import { crearAvion as avion } from '@libreria/piezas3d/avion.js';
import { crearHelicoptero as helicoptero } from '@libreria/piezas3d/helicoptero.js';

/** Carro sedán con interior, motor y puertas que abren: poner({ avance, direccion, puertas, cofre, faros, frenos }). familia: auto */
export function crearCarroSedan(o = {}) { return crearCarro({ tipo: 'sedan', ...o }); }
/** Camioneta familiar (SUV), con lo mismo que el sedán. familia: camioneta */
export function crearCamioneta(o = {}) { return crearCarro({ tipo: 'suv', ...o }); }
/** Carro deportivo rojo con alerón, con lo mismo que el sedán. familia: auto */
export function crearCarroDeportivo(o = {}) { return crearCarro({ tipo: 'deportivo', ...o }); }
/** Autobús urbano con interior, asientos y puertas que abren: poner({ avance, direccion, puertas, faros, interior }). Subir gente: @libreria/piezas3d/montar.js. familia: autobús */
export function crearAutobus(o = {}) { return autobus(o); }
/** Bicicleta a la medida de quien la usa: { tipo: 'urbana' | 'paseo' | 'montana' | 'infantil', para: persona }; poner({ avance, direccion, pata }). Montarla: @libreria/piezas3d/montar.js. familia: bicicleta */
export function crearBicicleta(o = {}) { return bicicleta(o); }
/** Avión de pasajeros: poner({ giro, velocidad, tren, flaps, timon, alerones, luces }). familia: avión */
export function crearAvion(o = {}) { return avion({ tipo: 'comercial', ...o }); }
/** Jet privado, con lo mismo que el avión de pasajeros. familia: avión */
export function crearJetPrivado(o = {}) { return avion({ tipo: 'privado', ...o }); }
/** Helicóptero con cabina y rotor que se difumina al girar: poner({ rotor, velocidad, luces, enTierra }). familia: helicóptero */
export function crearHelicoptero(o = {}) { return helicoptero(o); }
