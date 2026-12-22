import { componerBeatPapel2D, secuenciaTransiciones, tramo, ease } from '@libreria/papel2d/index.js';
import { crearPersonajeEditorial2D } from '@libreria/editorial2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { montarAmbiente4Capas } from '../utileria/fondosYFx.js';
import { crearCronometro, crearDocumentoMetafora, crearLupa } from '../utileria/escenasTerreno.js';

export const beat07 = componerBeatPapel2D({
  numero: 7,
  anclas: ANCLAS,
  fondo: '#F8F2E6',
  titular: { texto: 'PRUEBA DE 5 SEGUNDOS', palabraAcento: '5', colorAcento: '#1ABC7C' },
  bomba: { texto: 'BUSCA EL SELLO', fondo: '#1ABC7C', color: '#161A22' },
  transicion: secuenciaTransiciones(6, { semilla: 77 }),
  camara: { tipo: 'K7', intensidad: 0.55 },
  construir({ capas }) {
    const amb = montarAmbiente4Capas(capas, { id: 'b07', modo: 'crema', semilla: 77 });
    const reloj = crearCronometro(amb.svgHeroe, { x: 235, y: 455, escala: 0.88 });
    const doc = crearDocumentoMetafora(amb.svgHeroe, {
      x: 425, y: 605, escala: 1.15, colorSello: '#CBD5E1', textoTitulo: 'TU PAPEL', textoSello: '¿SELLO?',
    });
    const lupa = crearLupa(amb.svgHeroe, { x: 350, y: 580, escala: 0.92 });
    const chica = crearPersonajeEditorial2D(amb.svgHeroe, {
      preset: 'chica_editorial', escala: 0.72, direccion: 1, x: 120, sueloY: 840, idInstancia: 'b07-ch',
    });
    return { amb, reloj, doc, lupa, chica };
  },
  render(o, t, { duracion, tBomba }) {
    o.amb.actualizarAmbiente(t);
    const pScan = tramo(t, 0.2, Math.max(2.5, duracion - 0.6), ease.inOut);
    o.reloj.fijarProgreso((t / Math.max(1, duracion)) * 1.4);
    const lx = 345 + Math.sin(t * 2.1) * 65;
    const ly = 540 + pScan * 105 + Math.cos(t * 1.7) * 18;
    o.lupa.ponerTransform(lx, ly, 0.92 + Math.sin(t * 2.6) * 0.04, Math.sin(t * 1.4) * 6);
    o.doc.ponerTransform(425, 605 + Math.sin(t * 1.3) * 5, 1.15, 2);
    o.chica.actualizar(t, { accion: 'parado', expresion: pScan > 0.5 ? 'sorpresa' : 'neutral', x: 120, sueloY: 840 });
    o.amb.golpePantalla(t, tBomba, duracion, { color: '#DCFCE7', intensidad: 0.26 });
  },
});
