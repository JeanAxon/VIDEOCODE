import { componerBeatPapel2D, secuenciaTransiciones, tramo, ease } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { montarAmbiente4Capas } from '../utileria/fondosYFx.js';
import { crearMapaLatam } from '../utileria/escenasTerreno.js';

export const beat13 = componerBeatPapel2D({
  numero: 13,
  anclas: ANCLAS,
  fondo: '#F8F2E6',
  titular: { texto: 'MÉXICO Y PERÚ', palabraAcento: 'PERÚ', colorAcento: '#2563EB' },
  bomba: false,
  transicion: secuenciaTransiciones(12, { semilla: 133 }),
  camara: { tipo: 'K4', intensidad: 0.5 },
  construir({ capas }) {
    const amb = montarAmbiente4Capas(capas, { id: 'b13', modo: 'crema', semilla: 133 });
    const mapa = crearMapaLatam(amb.svgHeroe, { x: 345, y: 620, escala: 1.04 });
    return { amb, mapa };
  },
  render(o, t, { duracion, tBomba }) {
    o.amb.actualizarAmbiente(t);
    const pMx = tramo(t, 0.25, 1.0, ease.back);
    const pPe = tramo(t, Math.max(1.2, tBomba - 0.3), Math.max(1.9, tBomba + 0.3), ease.back);
    o.mapa.ponerTransform(345, 625 - pPe * 36 + Math.sin(t * 1.2) * 5, 1.02 + pPe * 0.08);
    o.mapa.pines.mx.pg.setAttribute('opacity', String(Math.max(0.25, pMx)));
    o.mapa.pines.mx.onda.setAttribute('r', String(22 + (Math.sin(t * 4) * 0.5 + 0.5) * 18));
    o.mapa.pines.pe.pg.setAttribute('opacity', String(Math.max(0.2, pPe)));
    o.mapa.pines.pe.onda.setAttribute('r', String(22 + (Math.sin(t * 4 + 1.5) * 0.5 + 0.5) * 20));
    o.mapa.pines.co.pg.setAttribute('opacity', '0.28');
    o.mapa.pines.ec.pg.setAttribute('opacity', '0.28');
    o.amb.golpePantalla(t, tBomba, duracion, { color: '#DBEAFE', intensidad: 0.24 });
  },
});
