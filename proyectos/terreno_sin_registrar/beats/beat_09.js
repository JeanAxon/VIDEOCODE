import { componerBeatPapel2D, secuenciaTransiciones, tramo, ease } from '@libreria/papel2d/index.js';
import { crearPersonajeEditorial2D } from '@libreria/editorial2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { montarAmbiente4Capas } from '../utileria/fondosYFx.js';
import { crearEdificioRegistro, crearDocumentoMetafora } from '../utileria/escenasTerreno.js';

export const beat09 = componerBeatPapel2D({
  numero: 9,
  anclas: ANCLAS,
  fondo: '#E8F2F6',
  titular: { texto: 'PASO 1 · REVISA DEUDAS', palabraAcento: 'DEUDAS', colorAcento: '#1ABC7C' },
  bomba: { texto: 'LIBRE DE DEUDA', fondo: '#1ABC7C', color: '#161A22' },
  transicion: secuenciaTransiciones(8, { semilla: 99 }),
  camara: { tipo: 'K9', intensidad: 0.55 },
  construir({ capas }) {
    const amb = montarAmbiente4Capas(capas, { id: 'b09', modo: 'pastel', semilla: 99 });
    const edificio = crearEdificioRegistro(amb.svgMedio, { x: 430, y: 505, escala: 0.88, color: '#1D5E4C' });
    const cert = crearDocumentoMetafora(amb.svgHeroe, {
      x: 410, y: 615, escala: 0.92, colorSello: '#1ABC7C', textoTitulo: 'CERTIFICADO', textoSello: 'LIBRE',
    });
    const comprador = crearPersonajeEditorial2D(amb.svgHeroe, {
      preset: 'hombre_casual', escala: 0.72, direccion: 1, x: 145, sueloY: 840, idInstancia: 'b09-c',
    });
    return { amb, edificio, cert, comprador };
  },
  render(o, t, { duracion, tBomba }) {
    o.amb.actualizarAmbiente(t);
    const pIn = tramo(t, 0.25, Math.max(1.5, tBomba), ease.back);
    o.edificio.ponerTransform(435, 505 + Math.sin(t * 1.1) * 4, 0.88);
    o.cert.ponerTransform(425 - pIn * 55, 635 - pIn * 20 + Math.sin(t * 2.1) * 6, 0.72 + pIn * 0.22, -4 + pIn * 8);
    o.comprador.actualizar(t, {
      accion: pIn < 0.7 ? 'caminar' : 'saludar',
      expresion: 'alegre',
      x: 110 + pIn * 65,
      sueloY: 840,
    });
    o.amb.golpePantalla(t, tBomba, duracion, { color: '#DCFCE7', intensidad: 0.26 });
  },
});
