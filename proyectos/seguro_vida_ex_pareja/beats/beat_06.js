// beat_06 — «ACTA NO BORRA» · Animación física: el acta de boda intenta chocar y empujar la póliza,
// rebota y cae; un sello físico de goma estampa "MANDA LA PÓLIZA" sobre la firma.
import { lim, ease, tramo, mezcla, componerBeatPapel2D, montarVelosProtectores } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETAS, svgEl, asegurarLienzoSvg, ponerTransform, textoSeguro,
  construirFondoCine, montarCamaraBeat, transicionActo,
} from '../utileria/escenaComicPro.js';

export const beat06 = componerBeatPapel2D({
  numero: 6,
  anclas: ANCLAS,
  fondo: PALETAS.papel.fondo1,
  velos: false,
  titular: { texto: 'ACTA NO BORRA', palabraAcento: 'NO BORRA', color: '#111827', colorAcento: '#DC2626', fuente: "'Bricolage Grotesque', 'Plus Jakarta Sans', sans-serif", peso: 800, trazo: 0, fuenteAcento: "'Fraunces', Georgia, serif", estiloAcento: "italic", pesoAcento: 700, escalaAcento: 1.08, relleno: "#111827" },
  bomba: { texto: 'MANDA LA PÓLIZA', fondo: '#FF1E42', color: '#FFFFFF' },
  transicion: transicionActo(6),
  construir({ capas, ui, ctx }) {
    montarVelosProtectores(ui.velos, { color: '#080B10', opacidadSup: 0.06, opacidadInf: 0.68, altoSup: 225, yInf: 840 });
    const fx = crearFXPantalla(null, { ctx });
    const fondo = construirFondoCine(capas, 'papel', 6);
    const svgH = asegurarLienzoSvg(capas.heroe, 'svg-heroe');
    const cam = montarCamaraBeat(svgH);

    // Póliza de acero inamovible a la derecha
    const gPoliza = svgEl('g', {}, cam.g);
    svgEl('rect', { x: -165, y: -190, width: 330, height: 380, rx: 20, fill: '#0F172A', stroke: '#FFD93D', 'stroke-width': 7 }, gPoliza);
    textoSeguro(gPoliza, 'PÓLIZA FIRMADA', { x: 0, y: -110, fs: 24, anchoMax: 290, color: '#FFD93D' });
    svgEl('rect', { x: -130, y: -44, width: 260, height: 86, rx: 14, fill: '#FF1E42', stroke: '#FFFFFF', 'stroke-width': 4 }, gPoliza);
    textoSeguro(gPoliza, 'ÚLTIMO NOMBRE', { x: 0, y: 10, fs: 25, anchoMax: 230, color: '#FFFFFF' });
    textoSeguro(gPoliza, 'INAMOVIBLE', { x: 0, y: 118, fs: 24, anchoMax: 280, color: '#4ADE80' });

    // Acta de boda que embiste desde la izquierda y rebota al chocar!
    const gActa = svgEl('g', {}, cam.g);
    svgEl('rect', { x: -120, y: -140, width: 240, height: 280, rx: 18, fill: '#FFFDF7', stroke: '#080B10', 'stroke-width': 6 }, gActa);
    svgEl('circle', { cx: -20, cy: -30, r: 28, fill: 'none', stroke: '#FFD93D', 'stroke-width': 8 }, gActa);
    svgEl('circle', { cx: 20, cy: -30, r: 28, fill: 'none', stroke: '#F59E0B', 'stroke-width': 8 }, gActa);
    textoSeguro(gActa, 'ACTA DE BODA', { x: 0, y: 55, fs: 22, anchoMax: 200, color: '#0F172A' });
    const xRoja = svgEl('path', { d: 'M-82,-95 L82,95 M82,-95 L-82,95', stroke: '#FF1E42', 'stroke-width': 12, 'stroke-linecap': 'round' }, gActa);

    // Chispa de choque en el punto de impacto
    const gChispa = svgEl('polygon', {
      points: '0,-54 14,-16 54,-18 22,6 44,44 6,22 -20,52 -16,14 -54,0 -16,-14',
      fill: '#FFD93D', stroke: '#FF1E42', 'stroke-width': 5,
    }, cam.g);

    return { fondo, fx, cam, gPoliza, gActa, xRoja, gChispa };
  },
  render(o, t, { tBomba }) {
    o.fondo.actualizar(t);
    const tChoque = 1.35;
    const pEmbiste = ease.in(tramo(t, 0.25, tChoque));
    const pRebota = ease.out(tramo(t, tChoque, tChoque + 0.9));
    const pZoom = ease.inOut(tramo(t, tBomba, tBomba + 0.7));

    o.cam.aplicar({ x: mezcla(360, 445, pZoom),
      y: 555,
      zoom: mezcla(0.96, 1.18, pZoom), t, tImpacto: tBomba });

    const golpe = t >= tChoque;
    const ax = !golpe ? mezcla(-120, 200, pEmbiste) : mezcla(200, 95, pRebota);
    const ay = !golpe ? 555 : 555 + pRebota * pRebota * 170;
    ponerTransform(o.gActa, { x: ax, y: ay, s: 0.92, r: !golpe ? 4 : -26 * pRebota, op: lim(1 - pRebota * 0.4, 0, 1) });
    o.xRoja.setAttribute('opacity', golpe ? '1' : '0');

    const vib = golpe && t < tChoque + 0.35 ? Math.sin(t * 60) * 7 : 0;
    ponerTransform(o.gPoliza, { x: 465 + vib, y: 555, s: 0.96 });

    const sC = golpe ? ease.back(tramo(t, tChoque, tChoque + 0.22)) * (1 - tramo(t, tChoque + 0.35, tChoque + 0.75)) : 0;
    ponerTransform(o.gChispa, { x: 300, y: 555, s: sC, r: t * 45, op: sC > 0.02 ? 1 : 0 });
    o.fx.flash(tramo(t, tBomba - 0.04, tBomba + 0.14), { color: '#FFD93D', opacidadMax: 0.25 });
  },
});
