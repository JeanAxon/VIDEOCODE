// Personas del video. Cada una sale de una ficha de @libreria/personajes2d con sus colores.
import { crear } from '@libreria/personajes2d/index.js';

export const senor = crear({ base: 'hombre', nombre: 'senor' });
export const cajera = crear({ base: 'mujer', nombre: 'cajera', peinado: 'mono', colores: { ropa: '#3446E8', ropaOsc: '#1E2A9C', puno: '#2A38C4' } });
export const gerente = crear({ base: 'hombre', nombre: 'gerente', lentes: false, bigote: true, hombros: 1.12, cintura: 1.12, grosor: 1.08, barriga: 0.35, nariz: 1.25, colores: { piel: '#E3B08C', pielOsc: '#B17B58', pielMed: '#D8A27C', pielLuz: '#F0C6A6', pelo: '#5C6076', peloLuz: '#9298B0', ceja: '#3B3F52', ropa: '#3A4468', ropaOsc: '#232A48', puno: '#F7F5EF', pantalon: '#2A3252', pantalonOsc: '#1A2038' } });
export const vendedor = crear({ base: 'hombre', nombre: 'vendedor', lentes: false, peinado: 'rizado', prenda: 'camiseta', colores: { piel: '#A86F48', pielOsc: '#7A4C2E', pielMed: '#9B6440', pielLuz: '#BE845B', pelo: '#1C1513', peloLuz: '#4A3A34', ceja: '#1C1513', ropa: '#F2552C', ropaOsc: '#B83A1B', puno: '#D9471F' } });
export const tecnica = crear({ base: 'mujer', nombre: 'tecnica', peinado: 'coletas', lentes: true, colores: { piel: '#E8B48E', pielOsc: '#B57F5B', pielMed: '#DBA57E', pielLuz: '#F3CBAC', pelo: '#A2491F', peloLuz: '#D47A45', ropa: '#3FA7B8', ropaOsc: '#26717F', puno: '#2F8C9B', pantalon: '#2B4A66', pantalonOsc: '#1B3147' } });
export const tendero = crear({ base: 'abuelo', nombre: 'tendero', accesorio: null, lentes: false });
export const encargada = crear({ base: 'abuela', nombre: 'encargada', prenda: 'chaqueta', colores: { ropa: '#8C5BD6', ropaOsc: '#5F3A9C', puno: '#7A4CC0', pantalon: '#3A3550', pantalonOsc: '#262238' } });
export const amigo = crear({ base: 'hombre', nombre: 'amigo', lentes: false, peinado: 'rizado', barriga: 0.45, cintura: 1.1, redondez: 0.35, colores: { piel: '#8E5B3A', pielOsc: '#643C24', pielMed: '#825233', pielLuz: '#A9734E', pelo: '#17110F', peloLuz: '#43342E', ceja: '#17110F', ropa: '#3FD08A', ropaOsc: '#1F9A60', puno: '#2FB576' } });
