import { componerBeatPapel2D, secuenciaTransiciones, tramo, ease } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { montarAmbiente4Capas } from '../utileria/fondosYFx.js';
import { crearLibroOficial, crearDocumentoMetafora, svgEl } from '../utileria/escenasTerreno.js';

export const beat03 = componerBeatPapel2D({
  numero: 3,
  anclas: ANCLAS,
  fondo: '#C8D8E4',
  titular: { texto: 'CAJÓN VS REGISTRO', palabraAcento: 'REGISTRO', colorAcento: '#1D5E4C' },
  bomba: { texto: 'GANA EL LIBRO', fondo: '#2EE09A', color: '#161A22' },
  transicion: secuenciaTransiciones(2, { semilla: 33 }),
  camara: { tipo: 'K3', intensidad: 0.65 },
  construir({ capas }) {
    const amb = montarAmbiente4Capas(capas, { id: 'b03', modo: 'noche', semilla: 33 });
    // Haz de luz cenital sobre el libro oficial
    const haz = svgEl('polygon', {
      points: '270,220 450,220 570,830 150,830',
      fill: 'rgba(244,197,66,0.12)',
    }, amb.svgMedio);
    // Cajón oscuro que se hunde con el contrato privado
    const cajon = svgEl('g', { transform: 'translate(185 735)' }, amb.svgHeroe);
    svgEl('rect', { x: -110, y: -42, width: 220, height: 84, rx: 10, fill: '#5C4033', stroke: '#0F172A', 'stroke-width': '5' }, cajon);
    svgEl('rect', { x: -28, y: -8, width: 56, height: 14, rx: 7, fill: '#F4C542' }, cajon);
    const privado = crearDocumentoMetafora(amb.svgHeroe, {
      x: 185, y: 650, escala: 0.66, colorSello: '#E5392E', textoTitulo: 'CONTRATO', textoSello: 'CAJÓN',
    });
    const libro = crearLibroOficial(amb.svgHeroe, { x: 455, y: 605, escala: 1.0 });
    return { amb, haz, cajon, privado, libro };
  },
  render(o, t, { duracion, tBomba }) {
    o.amb.actualizarAmbiente(t);
    const pUp = tramo(t, 0.4, Math.max(2.0, tBomba + 0.5), ease.back);
    o.haz.setAttribute('opacity', String(0.45 + Math.sin(t * 2.2) * 0.2));
    o.privado.ponerTransform(185, 650 + pUp * 65, 0.68 - pUp * 0.14, -10 - pUp * 12);
    o.cajon.setAttribute('transform', `translate(185 ${740 + pUp * 18})`);
    o.libro.ponerTransform(455 - pUp * 25, 610 - pUp * 55 + Math.sin(t * 1.9) * 8, 0.92 + pUp * 0.22);
    o.libro.escudo.setAttribute('transform', `translate(0 ${-92 + Math.sin(t * 3.1) * 10}) scale(${1 + pUp * 0.16})`);
    o.amb.golpePantalla(t, tBomba, duracion, { color: '#2EE09A', intensidad: 0.28 });
  },
});
