// beat_04 — «LA HOJA OLVIDADA» · Permanencia de objeto cinematográfica:
// La misma hoja firmada en el Año 1 permanece intacta en el centro mientras los años pasan volando
// (anillos de boda Año 4, biberón Año 7, hojas de calendario) y la cámara hace zoom-in al Año 12: sigue EX NOVIA!
import { ease, tramo, mezcla, componerBeatPapel2D, montarVelosProtectores } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETAS, svgEl, asegurarLienzoSvg, ponerTransform, textoSeguro,
  construirFondoCine, crearCirculoTrazo, montarCamaraBeat, transicionActo,
} from '../utileria/escenaComicPro.js';

export const beat04 = componerBeatPapel2D({
  numero: 4,
  anclas: ANCLAS,
  fondo: PALETAS.cielo.fondo1,
  velos: false,
  titular: { texto: 'LA HOJA OLVIDADA', palabraAcento: 'OLVIDADA', color: '#111827', colorAcento: '#D97706', fuente: "'Bricolage Grotesque', 'Plus Jakarta Sans', sans-serif", peso: 800, trazo: 0, fuenteAcento: "'Fraunces', Georgia, serif", estiloAcento: "italic", pesoAcento: 700, escalaAcento: 1.08, relleno: "#111827" },
  bomba: { texto: '12 AÑOS SIN CAMBIAR', fondo: '#FF1E42', color: '#FFFFFF' },
  transicion: transicionActo(4),
  construir({ capas, ui, ctx }) {
    montarVelosProtectores(ui.velos, { color: '#080B10', opacidadSup: 0.06, opacidadInf: 0.68, altoSup: 225, yInf: 840 });
    const fx = crearFXPantalla(null, { ctx });
    const fondo = construirFondoCine(capas, 'cielo', 4);
    const svgH = asegurarLienzoSvg(capas.heroe, 'svg-heroe');
    const cam = montarCamaraBeat(svgH);

    // La hoja de póliza del Año 1 (objeto permanente al centro)
    const gHoja = svgEl('g', { transform: 'translate(360, 560)' }, cam.g);
    svgEl('rect', { x: -195, y: -215, width: 390, height: 420, rx: 18, fill: '#05070C', opacity: '0.45', transform: 'translate(12,16)' }, gHoja);
    svgEl('rect', { x: -195, y: -215, width: 390, height: 420, rx: 18, fill: '#FEF3C7', stroke: '#080B10', 'stroke-width': 7 }, gHoja);
    svgEl('rect', { x: -195, y: -215, width: 390, height: 64, rx: 14, fill: '#1E3A5F' }, gHoja);
    textoSeguro(gHoja, 'PRIMER TRABAJO · AÑO 1', { x: 0, y: -174, fs: 22, anchoMax: 350, color: '#FFD93D' });
    textoSeguro(gHoja, 'BENEFICIARIA:', { x: -158, y: -96, fs: 18, anchoMax: 200, color: '#475569', ancla: 'start' });
    svgEl('rect', { x: -162, y: -74, width: 324, height: 76, rx: 12, fill: '#FFE4E6', stroke: '#FF1E42', 'stroke-width': 5 }, gHoja);
    textoSeguro(gHoja, 'EX NOVIA', { x: 0, y: -24, fs: 36, anchoMax: 280, color: '#991B1B' });
    const trazo = svgEl('path', {
      d: 'M-125,84 C-80,48 -35,102 10,64 C48,38 85,96 135,68',
      fill: 'none', stroke: '#1D4E89', 'stroke-width': 6, 'stroke-linecap': 'round',
      'stroke-dasharray': 340, 'stroke-dashoffset': 340,
    }, gHoja);
    const circ = crearCirculoTrazo(gHoja, { rx: 168, ry: 46, color: '#FF1E42', grosor: 9 });
    circ.el.setAttribute('transform', 'translate(0, -36)');

    // Indicador de año en zona segura (arriba de subtítulos incluso con zoom)
    const gReloj = svgEl('g', { transform: 'translate(360, 772)' }, cam.g);
    svgEl('rect', { x: -120, y: -32, width: 240, height: 64, rx: 16, fill: '#0F172A', stroke: '#38E8FF', 'stroke-width': 5 }, gReloj);
    const txtAno = textoSeguro(gReloj, 'AÑO 1', { x: 0, y: 12, fs: 34, anchoMax: 210, color: '#38E8FF' });

    return { fondo, fx, cam, trazo, circ, txtAno };
  },
  render(o, t, { tBomba, duracion }) {
    o.fondo.actualizar(t);
    const pFirma = ease.inOut(tramo(t, 0.25, 1.35));
    const pAnos = ease.inOut(tramo(t, 1.4, tBomba));
    const pZoom = ease.inOut(tramo(t, tBomba, tBomba + 0.85));

    o.trazo.setAttribute('stroke-dashoffset', (340 * (1 - pFirma)).toFixed(1));
    const ano = Math.round(1 + pAnos * 11);
    o.txtAno.textContent = `AÑO ${ano}`;
    o.txtAno.setAttribute('fill', ano >= 12 ? '#FF2A4B' : '#38E8FF');

    o.cam.aplicar({ x: 360, y: mezcla(555, 535, pZoom), zoom: mezcla(0.96, 1.14, pZoom), t, tImpacto: tBomba });
    o.circ.progreso(ease.out(tramo(t, tBomba + 0.1, Math.min(tBomba + 0.85, duracion))));
    o.fx.flash(tramo(t, tBomba - 0.04, tBomba + 0.14), { color: '#FF1E42', opacidadMax: 0.3 });
  },
});
