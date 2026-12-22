import { componerBeatPapel2D, secuenciaTransiciones, tramo, ease } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { montarAmbiente4Capas } from '../utileria/fondosYFx.js';
import { crearEdificioRegistro, crearDocumentoMetafora, svgEl } from '../utileria/escenasTerreno.js';

export const beat12 = componerBeatPapel2D({
  numero: 12,
  anclas: ANCLAS,
  fondo: '#C8D8E4',
  titular: { texto: 'PASO 4 · INSCRIBE RÁPIDO', palabraAcento: 'INSCRIBE', colorAcento: '#1D5E4C' },
  bomba: { texto: 'BLINDADO', fondo: '#2EE09A', color: '#161A22' },
  transicion: secuenciaTransiciones(11, { semilla: 122 }),
  camara: { tipo: 'K3', intensidad: 0.6 },
  construir({ capas }) {
    const amb = montarAmbiente4Capas(capas, { id: 'b12', modo: 'noche', semilla: 122 });
    // Cinta transportadora
    const banda = svgEl('rect', { x: 40, y: 745, width: 640, height: 34, rx: 17, fill: '#334155', stroke: '#0F172A', 'stroke-width': '5' }, amb.svgHeroe);
    const ruedas = [];
    for (let i = 0; i < 6; i += 1) {
      ruedas.push(svgEl('circle', { cx: 88 + i * 108, cy: 762, r: 9, fill: '#F4C542' }, amb.svgHeroe));
    }
    const edificio = crearEdificioRegistro(amb.svgMedio, { x: 525, y: 550, escala: 0.82, color: '#1D5E4C', acento: '#2EE09A' });
    const escritura = crearDocumentoMetafora(amb.svgHeroe, {
      x: 185, y: 615, escala: 0.86, colorSello: '#2EE09A', textoTitulo: 'ESCRITURA', textoSello: 'INSCRITA',
    });
    return { amb, banda, ruedas, edificio, escritura };
  },
  render(o, t, { duracion, tBomba }) {
    o.amb.actualizarAmbiente(t);
    const pMove = tramo(t, 0.25, Math.max(1.8, tBomba + 0.5), ease.out);
    o.ruedas.forEach((r, i) => {
      r.setAttribute('cx', String(88 + ((i * 108 + t * 90) % 540)));
    });
    o.escritura.ponerTransform(165 + pMove * 235, 625 + Math.sin(t * 3.0) * 6, 0.86 + pMove * 0.1, -6 + pMove * 6);
    o.edificio.ponerTransform(535, 550 + Math.sin(t * 1.4) * 5, 0.82 + pMove * 0.08);
    o.amb.golpePantalla(t, tBomba, duracion, { color: '#2EE09A', intensidad: 0.3 });
  },
});
