import { componerBeatPapel2D, secuenciaTransiciones, tramo, ease } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { montarAmbiente4Capas } from '../utileria/fondosYFx.js';
import { svgEl } from '../utileria/escenasTerreno.js';

export const beat10 = componerBeatPapel2D({
  numero: 10,
  anclas: ANCLAS,
  fondo: '#FBF0D9',
  titular: { texto: 'PASO 2 · QUIÉN FIRMA', palabraAcento: 'FIRMA', colorAcento: '#1D5E4C' },
  bomba: false,
  transicion: secuenciaTransiciones(9, { semilla: 101 }),
  camara: { tipo: 'K1', intensidad: 0.5 },
  construir({ capas }) {
    const amb = montarAmbiente4Capas(capas, { id: 'b10', modo: 'calido', semilla: 101 });
    // Tarjeta de identificación / Cédula deslizándose hacia el renglón del titular
    const cedula = svgEl('g', { transform: 'translate(225 570)' }, amb.svgHeroe);
    svgEl('rect', { x: -120, y: -74, width: 240, height: 148, rx: 16, fill: '#FFFFFF', stroke: '#161A22', 'stroke-width': '5' }, cedula);
    svgEl('rect', { x: -102, y: -52, width: 68, height: 82, rx: 10, fill: '#BFDBFE', stroke: '#161A22', 'stroke-width': '3.5' }, cedula);
    svgEl('circle', { cx: -68, cy: -24, r: 16, fill: '#F3C6A5', stroke: '#161A22', 'stroke-width': '3' }, cedula);
    svgEl('path', { d: 'M-90,22 C-90,2 -46,2 -46,22 Z', fill: '#2563EB', stroke: '#161A22', 'stroke-width': '3' }, cedula);
    svgEl('rect', { x: -18, y: -38, width: 118, height: 14, rx: 6, fill: '#161A22' }, cedula);
    svgEl('rect', { x: -18, y: -12, width: 92, height: 11, rx: 5, fill: '#CBD5E1' }, cedula);
    svgEl('rect', { x: -18, y: 12, width: 104, height: 11, rx: 5, fill: '#CBD5E1' }, cedula);

    // Anillos de matrimonio y segunda firma
    const anillo = svgEl('g', { transform: 'translate(360 725)' }, amb.svgHeroe);
    svgEl('circle', { cx: -26, cy: 0, r: 34, fill: 'none', stroke: '#F4C542', 'stroke-width': '11' }, anillo);
    svgEl('circle', { cx: 26, cy: 0, r: 34, fill: 'none', stroke: '#F59E0B', 'stroke-width': '11' }, anillo);
    const check = svgEl('polyline', {
      points: '446,568 476,598 534,536',
      fill: 'none', stroke: '#1ABC7C', 'stroke-width': '16', 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
    }, amb.svgFrente);

    return { amb, cedula, anillo, check };
  },
  render(o, t, { duracion, tBomba }) {
    o.amb.actualizarAmbiente(t);
    const pSlide = tramo(t, 0.25, 1.4, ease.back);
    const pPair = tramo(t, Math.max(1.2, tBomba - 0.3), Math.max(2.0, tBomba + 0.4), ease.back);
    o.cedula.setAttribute('transform', `translate(${190 + pSlide * 125} ${565 + Math.sin(t * 1.8) * 6}) rotate(${-4 + pSlide * 4})`);
    o.check.setAttribute('opacity', String(pSlide));
    o.anillo.setAttribute('opacity', String(pPair));
    o.anillo.setAttribute('transform', `translate(360 ${730 + Math.sin(t * 2.5) * 6}) scale(${0.65 + pPair * 0.42})`);
    o.amb.golpePantalla(t, tBomba, duracion, { color: '#FEF3C7', intensidad: 0.24 });
  },
});
