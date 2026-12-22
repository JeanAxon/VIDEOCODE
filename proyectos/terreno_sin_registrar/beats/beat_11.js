import { componerBeatPapel2D, secuenciaTransiciones, tramo, ease } from '@libreria/papel2d/index.js';
import { crearPersonajeEditorial2D } from '@libreria/editorial2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { montarAmbiente4Capas } from '../utileria/fondosYFx.js';
import { crearTerrenoIso, svgEl } from '../utileria/escenasTerreno.js';

export const beat11 = componerBeatPapel2D({
  numero: 11,
  anclas: ANCLAS,
  fondo: '#E8F2F6',
  titular: { texto: 'PASO 3 · MIDE EL LOTE', palabraAcento: 'MIDE', colorAcento: '#F59E0B' },
  bomba: false,
  transicion: secuenciaTransiciones(10, { semilla: 111 }),
  camara: { tipo: 'K2', intensidad: 0.55 },
  construir({ capas }) {
    const amb = montarAmbiente4Capas(capas, { id: 'b11', modo: 'pastel', semilla: 111 });
    const terreno = crearTerrenoIso(amb.svgHeroe, { x: 360, y: 690, escala: 1.06 });
    // Cinta métrica amarilla extendiéndose por el contorno
    const cinta = svgEl('line', {
      x1: 155, y1: 690, x2: 155, y2: 790,
      stroke: '#F4C542', 'stroke-width': '14', 'stroke-linecap': 'round',
    }, amb.svgHeroe);
    const recibo = svgEl('g', { transform: 'translate(175 470)' }, amb.svgHeroe);
    svgEl('rect', { x: -72, y: -52, width: 144, height: 104, rx: 12, fill: '#FFFDF7', stroke: '#161A22', 'stroke-width': '4' }, recibo);
    svgEl('text', { x: 0, y: -8, 'text-anchor': 'middle', 'font-family': 'Outfit, sans-serif', 'font-size': '22', 'font-weight': '800', fill: '#1D5E4C' }, recibo).textContent = 'IMPUESTO';
    svgEl('text', { x: -12, y: 24, 'text-anchor': 'middle', 'font-family': 'Outfit, sans-serif', 'font-size': '24', 'font-weight': '800', fill: '#1ABC7C' }, recibo).textContent = 'AL DÍA';
    svgEl('polyline', {
      points: '34,12 43,22 58,4',
      fill: 'none', stroke: '#1ABC7C', 'stroke-width': '6', 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
    }, recibo);

    const caminante = crearPersonajeEditorial2D(amb.svgHeroe, {
      preset: 'hombre_casual', escala: 0.72, direccion: 1, x: 180, sueloY: 840, idInstancia: 'b11-w',
    });
    return { amb, terreno, cinta, recibo, caminante };
  },
  render(o, t, { duracion, tBomba }) {
    o.amb.actualizarAmbiente(t);
    const pWalk = tramo(t, 0.2, Math.max(2.0, duracion - 0.4), ease.inOut);
    o.terreno.ponerTransform(360, 690 + Math.sin(t * 1.2) * 3, 1.06);
    const x2 = 155 + pWalk * 210;
    const y2 = 710 + pWalk * 110;
    o.cinta.setAttribute('x2', String(x2));
    o.cinta.setAttribute('y2', String(y2));
    o.recibo.setAttribute('transform', `translate(175 ${415 + Math.sin(t * 2.0) * 6}) rotate(${-5 + Math.sin(t * 1.5) * 3})`);
    o.caminante.actualizar(t, {
      accion: pWalk < 0.92 ? 'caminar' : 'parado',
      expresion: 'alegre',
      x: 160 + pWalk * 340,
      sueloY: 840,
    });
    o.amb.golpePantalla(t, tBomba, duracion, { color: '#FEF3C7', intensidad: 0.22 });
  },
});
