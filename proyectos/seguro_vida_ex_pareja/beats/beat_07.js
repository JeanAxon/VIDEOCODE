// beat_07 — «NI EL TESTAMENTO» · Animación de 2 carriles físicos:
// Arriba el TESTAMENTO queda frenado por un candado/reja de herencia;
// Abajo el CHEQUE $100,000 cruza directo por un carril exprés verde hacia BENEFICIARIO!
import { ease, tramo, mezcla, componerBeatPapel2D, montarVelosProtectores } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETAS, svgEl, asegurarLienzoSvg, ponerTransform, textoSeguro,
  construirFondoCine, montarCamaraBeat, transicionActo,
} from '../utileria/escenaComicPro.js';

export const beat07 = componerBeatPapel2D({
  numero: 7,
  anclas: ANCLAS,
  fondo: PALETAS.noche.fondo1,
  velos: false,
  titular: { texto: 'NI EL TESTAMENTO', palabraAcento: 'TESTAMENTO', color: '#FFFFFF', colorAcento: '#FF1E42', fuente: "'Bricolage Grotesque', 'Plus Jakarta Sans', sans-serif", peso: 800, trazo: 0, fuenteAcento: "'Fraunces', Georgia, serif", estiloAcento: "italic", pesoAcento: 700, escalaAcento: 1.08, relleno: "#FFFFFF" },
  bomba: { texto: 'FUERA DE LA HERENCIA', fondo: '#FF1E42', color: '#FFFFFF' },
  transicion: transicionActo(7),
  construir({ capas, ui, ctx }) {
    montarVelosProtectores(ui.velos, { color: '#080B10', opacidadSup: 0.72, opacidadInf: 0.88, altoSup: 225, yInf: 840 });
    const fx = crearFXPantalla(null, { ctx });
    const fondo = construirFondoCine(capas, 'noche', 7);
    const svgH = asegurarLienzoSvg(capas.heroe, 'svg-heroe');
    const cam = montarCamaraBeat(svgH);

    // Carril superior: HERENCIA / TESTAMENTO con barrera roja
    svgEl('rect', { x: 48, y: 385, width: 624, height: 110, rx: 18, fill: '#1E293B', stroke: '#64748B', 'stroke-width': 5 }, cam.g);
    textoSeguro(cam.g, 'CARRIL DE HERENCIA (JUZGADO)', { x: 360, y: 370, fs: 18, anchoMax: 580, color: '#94A3B8' });
    // Barrera vertical
    svgEl('rect', { x: 390, y: 385, width: 18, height: 110, fill: '#FF1E42', stroke: '#080B10', 'stroke-width': 4 }, cam.g);

    const gTest = svgEl('g', {}, cam.g);
    svgEl('rect', { x: -82, y: -38, width: 164, height: 76, rx: 12, fill: '#FEF3C7', stroke: '#080B10', 'stroke-width': 5 }, gTest);
    textoSeguro(gTest, 'TESTAMENTO', { x: 0, y: 8, fs: 20, anchoMax: 146, color: '#0F172A' });

    // Carril inferior: SEGURO DIRECTO (vía libre verde)
    svgEl('rect', { x: 48, y: 605, width: 624, height: 120, rx: 18, fill: '#064E3B', stroke: '#22C55E', 'stroke-width': 6 }, cam.g);
    textoSeguro(cam.g, 'CONTRATO DIRECTO (FUERA DE HERENCIA)', { x: 360, y: 588, fs: 18, anchoMax: 600, color: '#4ADE80' });
    // Meta derecha: BENEFICIARIO
    svgEl('rect', { x: 525, y: 618, width: 134, height: 94, rx: 12, fill: '#FF1E42', stroke: '#FFFFFF', 'stroke-width': 4 }, cam.g);
    textoSeguro(cam.g, 'EX', { x: 592, y: 676, fs: 38, anchoMax: 110, color: '#FFFFFF' });

    const gCheq = svgEl('g', {}, cam.g);
    svgEl('rect', { x: -78, y: -38, width: 156, height: 76, rx: 12, fill: '#FFD93D', stroke: '#080B10', 'stroke-width': 5 }, gCheq);
    textoSeguro(gCheq, '$100,000', { x: 0, y: 10, fs: 26, anchoMax: 140, color: '#052E16' });

    return { fondo, fx, cam, gTest, gCheq };
  },
  render(o, t, { tBomba, duracion }) {
    o.fondo.actualizar(t);
    const pTest = ease.out(tramo(t, 0.2, 1.5));
    const pCheq = ease.inOut(tramo(t, 1.6, Math.min(tBomba + 0.6, duracion - 0.5)));

    // Testamento choca contra la barrera en x=300 y se frena!
    const reb = t > 1.5 && t < 1.9 ? Math.sin((t - 1.5) * Math.PI * 5) * 8 : 0;
    ponerTransform(o.gTest, { x: mezcla(135, 300, pTest) - reb, y: 440 });

    // Cheque viaja libre y rápido hasta frenar limpio justo antes de la meta EX
    const cx = mezcla(135, 442, pCheq);
    ponerTransform(o.gCheq, { x: cx, y: 665, s: 1 + Math.sin(pCheq * Math.PI) * 0.12 });

    // Cámara acompaña el movimiento del cheque hacia la meta
    o.cam.aplicar({ x: mezcla(340, 400, pCheq), y: mezcla(535, 580, pCheq), zoom: mezcla(0.96, 1.1, pCheq), t, tImpacto: tBomba });
    o.fx.flash(tramo(t, tBomba - 0.04, tBomba + 0.14), { color: '#FF1E42', opacidadMax: 0.3 });
  },
});
