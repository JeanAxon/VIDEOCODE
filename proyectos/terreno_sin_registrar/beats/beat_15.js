import { componerBeatPapel2D, secuenciaTransiciones, tramo, ease } from '@libreria/papel2d/index.js';
import { crearPersonajeEditorial2D } from '@libreria/editorial2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { montarAmbiente4Capas } from '../utileria/fondosYFx.js';
import { crearTerrenoIso, crearAvionPapel } from '../utileria/escenasTerreno.js';

export const beat15 = componerBeatPapel2D({
  numero: 15,
  anclas: ANCLAS,
  fondo: '#FBF0D9',
  titular: { texto: 'CUIDA TU AHORRO', palabraAcento: 'AHORRO', colorAcento: '#1ABC7C' },
  bomba: { texto: 'COMPÁRTELO', fondo: '#1ABC7C', color: '#161A22' },
  transicion: { entra: secuenciaTransiciones(14, { semilla: 155 }).entra, sale: null },
  camara: { tipo: 'K6', intensidad: 0.55 },
  construir({ capas }) {
    const amb = montarAmbiente4Capas(capas, { id: 'b15', modo: 'calido', semilla: 155 });
    const terreno = crearTerrenoIso(amb.svgHeroe, { x: 360, y: 695, escala: 1.04, protegido: true });
    const avion = crearAvionPapel(amb.svgHeroe, { x: 200, y: 460, escala: 0.96, rot: -12 });
    const pareja1 = crearPersonajeEditorial2D(amb.svgHeroe, {
      preset: 'hombre_casual', escala: 0.72, direccion: 1, x: 185, sueloY: 840, idInstancia: 'b15-h',
    });
    const pareja2 = crearPersonajeEditorial2D(amb.svgHeroe, {
      preset: 'chica_editorial', escala: 0.72, direccion: -1, x: 535, sueloY: 840, idInstancia: 'b15-m',
    });
    return { amb, terreno, avion, pareja1, pareja2 };
  },
  render(o, t, { duracion, tBomba }) {
    o.amb.actualizarAmbiente(t);
    const pEsc = tramo(t, 0.25, Math.max(1.5, tBomba + 0.3), ease.out);
    const pFly = tramo(t, 0.3, Math.max(2.0, duracion - 0.3), ease.inOut);
    o.terreno.cupula.setAttribute('opacity', String(pEsc * 0.92));
    o.terreno.ponerTransform(360, 695 + Math.sin(t * 1.4) * 4, 1.04);
    const ax = 120 + pFly * 460;
    const ay = 495 - Math.sin(pFly * Math.PI) * 115 + Math.sin(t * 3.0) * 8;
    o.avion.ponerTransform(ax, ay, 0.85 + pFly * 0.2, -16 + Math.cos(pFly * Math.PI) * 18);
    o.pareja1.actualizar(t, { accion: 'saludar', expresion: 'alegre', x: 185, sueloY: 840 });
    o.pareja2.actualizar(t, { accion: 'saludar', expresion: 'alegre', x: 535, sueloY: 840 });
    o.amb.golpePantalla(t, tBomba, duracion, { color: '#FEF3C7', intensidad: 0.24 });
  },
});
