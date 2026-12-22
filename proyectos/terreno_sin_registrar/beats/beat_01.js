import { componerBeatPapel2D, secuenciaTransiciones, tramo, ease, respirarSutil } from '@libreria/papel2d/index.js';
import { crearPersonajeEditorial2D } from '@libreria/editorial2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { montarAmbiente4Capas } from '../utileria/fondosYFx.js';
import { crearTerrenoIso, crearBolsaAhorros, crearLlave, crearDocumentoMetafora, svgEl } from '../utileria/escenasTerreno.js';

export const beat01 = componerBeatPapel2D({
  numero: 1,
  anclas: ANCLAS,
  fondo: '#F8F2E6',
  titular: { texto: 'LA LLAVE NO BASTA', palabraAcento: 'LLAVE', colorAcento: '#E5392E' },
  bomba: { texto: 'OTRO DUEÑO', fondo: '#E5392E', color: '#FFFFFF', tInicio: 3.6 },
  transicion: { entra: null, sale: secuenciaTransiciones(0, { semilla: 11 }).sale },
  camara: { tipo: 'K1', intensidad: 0.6 },
  construir({ capas }) {
    const amb = montarAmbiente4Capas(capas, { id: 'b01', modo: 'crema', semilla: 11 });
    const terreno = crearTerrenoIso(amb.svgHeroe, { x: 360, y: 690, escala: 1.08 });
    const bolsa = crearBolsaAhorros(amb.svgHeroe, { x: 185, y: 585, escala: 0.92 });
    const llave = crearLlave(amb.svgHeroe, { x: 520, y: 505, escala: 0.95, rot: -18 });
    const comprador = crearPersonajeEditorial2D(amb.svgHeroe, {
      preset: 'hombre_casual', escala: 0.72, direccion: 1, x: 185, sueloY: 840, idInstancia: 'b01-comp',
    });
    const rival = crearPersonajeEditorial2D(amb.svgHeroe, {
      preset: 'chica_editorial', escala: 0.72, direccion: -1, x: 545, sueloY: 840, idInstancia: 'b01-rival',
    });
    const tituloOficial = crearDocumentoMetafora(amb.svgHeroe, {
      x: 565, y: 465, escala: 0.62, colorSello: '#1ABC7C', textoTitulo: 'REGISTRO', textoSello: 'OFICIAL',
    });
    const banderaRoja = svgEl('g', { transform: 'translate(360 560)' }, amb.svgHeroe);
    svgEl('rect', { x: -5, y: -70, width: 10, height: 102, rx: 4, fill: '#161A22' }, banderaRoja);
    svgEl('polygon', { points: '5,-70 86,-46 5,-20', fill: '#E5392E', stroke: '#161A22', 'stroke-width': '4' }, banderaRoja);
    return { amb, terreno, bolsa, llave, comprador, rival, tituloOficial, banderaRoja };
  },
  render(o, t, { duracion, tBomba }) {
    o.amb.actualizarAmbiente(t);
    const pIn = tramo(t, 0, 0.55, ease.out);
    const pGiro = tramo(t, Math.max(2.2, tBomba - 0.15), Math.max(2.7, tBomba + 0.35), ease.back);
    const resp = respirarSutil(t, 2.2, 6);

    o.terreno.ponerTransform(360, 690 + Math.sin(t * 1.1) * 4, 1.02 + pIn * 0.06);
    o.bolsa.ponerTransform(175 + pIn * 22, 560 + resp * 0.5, 0.86, -4 + Math.sin(t * 2.1) * 4);
    o.llave.ponerTransform(470 - pGiro * 150, 485 - pGiro * 30 + Math.sin(t * 2.6) * 8, 0.92 * (1 - pGiro * 0.25), -20 + pGiro * 45);
    o.llave.g.setAttribute('opacity', String(Math.max(0.25, 1 - pGiro * 0.75)));

    o.comprador.actualizar(t, {
      accion: pGiro > 0.25 ? 'parado' : 'saludar',
      expresion: pGiro > 0.25 ? 'sorpresa' : 'alegre',
      x: 175 - pGiro * 15,
      sueloY: 840,
    });

    o.rival.grupo.setAttribute('opacity', String(Math.min(1, pGiro * 1.2)));
    o.rival.actualizar(t, {
      accion: pGiro < 0.7 ? 'caminar' : 'parado',
      expresion: 'seria',
      x: 685 - pGiro * 145,
      sueloY: 840,
    });

    o.tituloOficial.g.setAttribute('opacity', String(pGiro));
    o.tituloOficial.ponerTransform(565, 455 + (1 - pGiro) * -50 + Math.sin(t * 2.4) * 5, 0.58 + pGiro * 0.08, 6);
    o.banderaRoja.setAttribute('opacity', String(pGiro));
    o.banderaRoja.setAttribute('transform', `translate(360 ${565 - (1 - pGiro) * 140}) scale(${0.6 + pGiro * 0.45})`);

    o.amb.golpePantalla(t, tBomba, duracion, { color: '#FFE5E2', intensidad: 0.32 });
  },
});
