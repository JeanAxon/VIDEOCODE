// Elenco del video. El pantalón claro separa las piernas del fondo azul: ellas cuentan que se aguanta.
import { crear } from '@libreria/personajes2d/index.js';

const FICHA_TU = { base: 'hombre', peinado: 'raya_lado', prenda: 'camiseta', lentes: true, hombros: 0.94, cabeza: 0.9, ojos: 1.12, brazos: 1.14 };
const ROPA_TU = { ropa: '#E9EEF5', ropaOsc: '#A9B6C9', puno: '#C9D3E1', pantalon: '#D2A866', pantalonOsc: '#9A7440', zapato: '#5A2E1E', zapatoOsc: '#331810' };
export const empleado = crear({ ...FICHA_TU, colores: ROPA_TU });
export const jefe = crear({
  base: 'hombre', peinado: 'calvo', prenda: 'chaqueta', bigote: true, lentes: false, arrugas: true, barriga: 0.6, hombros: 1.15, grosor: 1.15,
  colores: { ropa: '#7A2432', ropaOsc: '#4A111C', puno: '#F1E6D6', pantalon: '#2A2230', pantalonOsc: '#17121C' },
});
