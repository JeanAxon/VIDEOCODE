import { componerBeatPapel2D, secuenciaTransiciones, tramo, ease } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { montarAmbiente4Capas } from '../utileria/fondosYFx.js';
import { crearTerrenoIso, svgEl } from '../utileria/escenasTerreno.js';

export const beat08 = componerBeatPapel2D({
  numero: 8,
  anclas: ANCLAS,
  fondo: '#C8D8E4',
  titular: { texto: 'SI EL VENDEDOR MUERE', palabraAcento: 'MUERE', colorAcento: '#E5392E' },
  bomba: { texto: 'A JUICIO', fondo: '#F4C542', color: '#161A22' },
  transicion: secuenciaTransiciones(7, { semilla: 88 }),
  camara: { tipo: 'K8', intensidad: 0.6 },
  construir({ capas }) {
    const amb = montarAmbiente4Capas(capas, { id: 'b08', modo: 'noche', semilla: 88 });
    const terreno = crearTerrenoIso(amb.svgMedio, { x: 360, y: 725, escala: 1.02 });
    const carpetas = [];
    for (let i = 0; i < 4; i += 1) {
      const cg = svgEl('g', { transform: `translate(${360 + (i % 2 === 0 ? -24 : 24)} ${360 + i * 54})` }, amb.svgHeroe);
      svgEl('rect', { x: -124, y: -24, width: 248, height: 52, rx: 10, fill: i === 3 ? '#E5392E' : '#E2C290', stroke: '#161A22', 'stroke-width': '4.5' }, cg);
      svgEl('rect', { x: -96, y: -38, width: 82, height: 18, rx: 5, fill: i === 3 ? '#FF5A4E' : '#D4B07A', stroke: '#161A22', 'stroke-width': '3.5' }, cg);
      svgEl('text', {
        x: 0, y: 10, 'text-anchor': 'middle', 'font-family': 'Outfit, sans-serif',
        'font-size': '21', 'font-weight': '800', fill: i === 3 ? '#FFFFFF' : '#161A22',
      }, cg).textContent = i === 3 ? 'JUICIO HEREDEROS' : 'EXPEDIENTE';
      carpetas.push(cg);
    }
    // Mazo gigante de juez arriba
    const mazo = svgEl('g', { transform: 'translate(360 390)' }, amb.svgFrente);
    svgEl('rect', { x: -54, y: -24, width: 108, height: 48, rx: 10, fill: '#9A6324', stroke: '#0F172A', 'stroke-width': '5' }, mazo);
    svgEl('rect', { x: -10, y: 24, width: 20, height: 78, rx: 6, fill: '#754614', stroke: '#0F172A', 'stroke-width': '4' }, mazo);
    return { amb, terreno, carpetas, mazo };
  },
  render(o, t, { duracion, tBomba }) {
    o.amb.actualizarAmbiente(t);
    o.carpetas.forEach((cg, i) => {
      const p = tramo(t, 0.2 + i * 0.2, 0.8 + i * 0.2, ease.rebote);
      const yy = 240 + p * (230 + i * 50) + Math.sin(t * 1.8 + i) * 4;
      cg.setAttribute('transform', `translate(${360 + (i % 2 === 0 ? -20 : 20)} ${yy}) rotate(${(i % 2 === 0 ? -3 : 3)})`);
      cg.setAttribute('opacity', String(Math.min(1, p * 1.4)));
    });
    const pHit = tramo(t, Math.max(1.2, tBomba - 0.15), Math.max(1.7, tBomba + 0.25), ease.back);
    o.mazo.setAttribute('transform', `translate(530 ${425 + pHit * 30}) rotate(${-38 + pHit * 55 + Math.sin(t * 2) * 3})`);
    o.terreno.ponerTransform(360, 725 + Math.sin(t * 1.2) * 4, 1.02);
    o.amb.golpePantalla(t, tBomba, duracion, { color: '#F4C542', intensidad: 0.26 });
  },
});
