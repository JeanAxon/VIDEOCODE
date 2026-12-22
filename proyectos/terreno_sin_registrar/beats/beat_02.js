import { componerBeatPapel2D, secuenciaTransiciones, tramo, ease } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { montarAmbiente4Capas } from '../utileria/fondosYFx.js';
import { crearEdificioRegistro, svgEl } from '../utileria/escenasTerreno.js';

export const beat02 = componerBeatPapel2D({
  numero: 2,
  anclas: ANCLAS,
  fondo: '#E8F2F6',
  titular: { texto: 'SOLO ATA A DOS', palabraAcento: 'DOS', colorAcento: '#E5392E' },
  bomba: false,
  transicion: secuenciaTransiciones(1, { semilla: 22 }),
  camara: { tipo: 'K2', intensidad: 0.55 },
  construir({ capas }) {
    const amb = montarAmbiente4Capas(capas, { id: 'b02', modo: 'pastel', semilla: 22 });
    const edificio = crearEdificioRegistro(amb.svgMedio, { x: 505, y: 495, escala: 0.78 });

    // Dos figuras estilizadas (comprador y vendedor) unidas por un hilo frágil
    const hacerFigura = (x, y, col) => {
      const fg = svgEl('g', { transform: `translate(${x} ${y})` }, amb.svgHeroe);
      svgEl('ellipse', { cx: 0, cy: 96, rx: 38, ry: 10, fill: 'rgba(22,26,34,0.18)' }, fg);
      svgEl('rect', { x: -28, y: -12, width: 56, height: 104, rx: 24, fill: col, stroke: '#161A22', 'stroke-width': '4.5' }, fg);
      svgEl('circle', { cx: 0, cy: -42, r: 28, fill: '#F3C6A5', stroke: '#161A22', 'stroke-width': '4.5' }, fg);
      return fg;
    };
    const figA = hacerFigura(145, 710, '#2563EB');
    const figB = hacerFigura(355, 710, '#64748B');
    const cuerda = svgEl('path', {
      d: 'M172,700 Q250,750 328,700',
      fill: 'none', stroke: '#E5392E', 'stroke-width': '8', 'stroke-dasharray': '12 7', 'stroke-linecap': 'round',
    }, amb.svgHeroe);

    // Sello/nota privada flotando sobre la cuerda
    const nota = svgEl('g', { transform: 'translate(250 565)' }, amb.svgHeroe);
    svgEl('rect', { x: -70, y: -86, width: 140, height: 172, rx: 12, fill: '#FFFDF7', stroke: '#161A22', 'stroke-width': '4.5' }, nota);
    svgEl('circle', { cx: 24, cy: 40, r: 26, fill: '#E5392E', stroke: '#161A22', 'stroke-width': '3.5' }, nota);
    svgEl('rect', { x: -48, y: -52, width: 96, height: 12, rx: 6, fill: '#CBD5E1' }, nota);
    svgEl('rect', { x: -48, y: -26, width: 72, height: 12, rx: 6, fill: '#CBD5E1' }, nota);

    // Flecha de un tercero pasando de largo
    const flecha = svgEl('g', { transform: 'translate(640 650)' }, amb.svgFrente);
    svgEl('path', { d: 'M90,0 L-50,0 M-20,-28 L-54,0 L-20,28', fill: 'none', stroke: '#1ABC7C', 'stroke-width': '14', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, flecha);

    return { amb, edificio, figA, figB, cuerda, nota, flecha };
  },
  render(o, t, { duracion, tBomba }) {
    o.amb.actualizarAmbiente(t);
    const pPass = tramo(t, 0.8, Math.max(2.2, duracion - 0.5), ease.inOut);
    const sag = 740 + Math.sin(t * 3.1) * 16;
    o.cuerda.setAttribute('d', `M172,700 Q250,${sag} 328,700`);
    o.nota.setAttribute('transform', `translate(250 ${560 + Math.sin(t * 2.0) * 10}) rotate(${-5 + Math.sin(t * 1.6) * 4})`);
    o.edificio.ponerTransform(505, 495 + Math.sin(t * 1.0) * 5, 0.78 + pPass * 0.14);
    o.flecha.setAttribute('transform', `translate(${720 - pPass * 760} ${645 + Math.sin(t * 4) * 6})`);
    o.figA.setAttribute('transform', `translate(145 ${710 + Math.sin(t * 1.8) * 4})`);
    o.figB.setAttribute('transform', `translate(355 ${710 + Math.cos(t * 1.8) * 4})`);
    o.amb.golpePantalla(t, tBomba, duracion, { color: '#FFFFFF', intensidad: 0.22 });
  },
});
