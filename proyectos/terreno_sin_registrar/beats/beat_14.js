import { componerBeatPapel2D, secuenciaTransiciones, tramo, ease } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { montarAmbiente4Capas } from '../utileria/fondosYFx.js';
import { crearMapaLatam } from '../utileria/escenasTerreno.js';

export const beat14 = componerBeatPapel2D({
  numero: 14,
  anclas: ANCLAS,
  fondo: '#E8F2F6',
  titular: { texto: 'COLOMBIA Y ECUADOR', palabraAcento: 'ECUADOR', colorAcento: '#1ABC7C' },
  bomba: { texto: 'SOLO AL INSCRIBIR', fondo: '#1ABC7C', color: '#161A22' },
  transicion: secuenciaTransiciones(13, { semilla: 144 }),
  camara: { tipo: 'K5', intensidad: 0.55 },
  construir({ capas }) {
    const amb = montarAmbiente4Capas(capas, { id: 'b14', modo: 'pastel', semilla: 144 });
    const mapa = crearMapaLatam(amb.svgHeroe, { x: 345, y: 655, escala: 0.96 });
    return { amb, mapa };
  },
  render(o, t, { duracion, tBomba }) {
    o.amb.actualizarAmbiente(t);
    const pCo = tramo(t, 0.2, 0.9, ease.back);
    const pEc = tramo(t, Math.max(1.0, tBomba - 0.35), Math.max(1.7, tBomba + 0.25), ease.back);
    o.mapa.ponerTransform(345, 655 + Math.sin(t * 1.2) * 5, 0.96 + pEc * 0.06);
    o.mapa.pines.mx.pg.setAttribute('opacity', '0.35');
    o.mapa.pines.pe.pg.setAttribute('opacity', '0.35');
    o.mapa.pines.co.pg.setAttribute('opacity', String(Math.max(0.25, pCo)));
    o.mapa.pines.co.onda.setAttribute('r', String(22 + (Math.sin(t * 4) * 0.5 + 0.5) * 20));
    o.mapa.pines.ec.pg.setAttribute('opacity', String(Math.max(0.25, pEc)));
    o.mapa.pines.ec.onda.setAttribute('r', String(22 + (Math.sin(t * 4 + 1.2) * 0.5 + 0.5) * 24));
    o.amb.golpePantalla(t, tBomba, duracion, { color: '#DCFCE7', intensidad: 0.28 });
  },
});
