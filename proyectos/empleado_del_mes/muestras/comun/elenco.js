// Elenco compartido por las dos muestras de estilo.
import { crear } from '@libreria/personajes2d/index.js';

export const empleado = crear({
  base: 'hombre', peinado: 'raya_lado', prenda: 'camiseta', lentes: true, hombros: 0.94, cabeza: 0.9, ojos: 1.12,
  colores: { ropa: '#E9EEF5', ropaOsc: '#A9B6C9', puno: '#C9D3E1', pantalon: '#3A4560', pantalonOsc: '#252D42', zapato: '#2A1D18', zapatoOsc: '#150E0B' },
});
export const jefe = crear({
  base: 'hombre', peinado: 'calvo', prenda: 'chaqueta', bigote: true, lentes: false, arrugas: true, barriga: 0.6, hombros: 1.15, grosor: 1.15,
  colores: { ropa: '#7A2432', ropaOsc: '#4A111C', puno: '#F1E6D6', pantalon: '#2A2230', pantalonOsc: '#17121C' },
});
