import { componerBeatPapel2D, secuenciaTransiciones, tramo, ease } from '@libreria/papel2d/index.js';
import { crearPersonajeEditorial2D } from '@libreria/editorial2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { montarAmbiente4Capas } from '../utileria/fondosYFx.js';
import { crearTerrenoIso, crearCandadoBanco, svgEl } from '../utileria/escenasTerreno.js';

export const beat05 = componerBeatPapel2D({
  numero: 5,
  anclas: ANCLAS,
  fondo: '#C8D8E4',
  titular: { texto: 'HIPOTECA AJENA', palabraAcento: 'AJENA', colorAcento: '#E5392E' },
  bomba: { texto: 'EMBARGADO', fondo: '#E5392E', color: '#FFFFFF' },
  transicion: secuenciaTransiciones(4, { semilla: 55 }),
  camara: { tipo: 'K5', intensidad: 0.65 },
  construir({ capas }) {
    const amb = montarAmbiente4Capas(capas, { id: 'b05', modo: 'noche', semilla: 55 });
    const terreno = crearTerrenoIso(amb.svgHeroe, { x: 360, y: 705, escala: 1.02 });
    const cadena = svgEl('line', {
      x1: 360, y1: 180, x2: 360, y2: 520,
      stroke: '#CBD5E1', 'stroke-width': '16', 'stroke-dasharray': '24 14', 'stroke-linecap': 'round',
    }, amb.svgHeroe);
    const candado = crearCandadoBanco(amb.svgHeroe, { x: 360, y: 560, escala: 1.05 });
    const comprador = crearPersonajeEditorial2D(amb.svgHeroe, {
      preset: 'hombre_casual', escala: 0.72, direccion: 1, x: 145, sueloY: 840, idInstancia: 'b05-c',
    });
    return { amb, terreno, cadena, candado, comprador };
  },
  render(o, t, { duracion, tBomba }) {
    o.amb.actualizarAmbiente(t);
    const pCaida = tramo(t, 0.25, Math.max(1.3, tBomba), ease.rebote);
    const yy = 280 + pCaida * 290;
    const balanceo = Math.sin(t * 2.4) * (1 - pCaida * 0.45) * 8;
    o.cadena.setAttribute('y2', String(yy - 40));
    o.candado.ponerTransform(360, yy, 0.92 + pCaida * 0.16, balanceo);
    o.terreno.ponerTransform(360, 705 + Math.sin(t * 1.4) * 3, 1.02);
    o.comprador.actualizar(t, {
      accion: 'parado',
      expresion: pCaida > 0.5 ? 'sorpresa' : 'neutral',
      x: 145 - pCaida * 15,
      sueloY: 840,
    });
    o.amb.golpePantalla(t, tBomba, duracion, { color: '#FF5A4E', intensidad: 0.34 });
  },
});
