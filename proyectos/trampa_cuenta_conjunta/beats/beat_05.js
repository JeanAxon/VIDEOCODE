// beat_05 — «ESA SOLA CASILLA» · Gerente articulado desliza el contrato y señala [X] TAMBIÉN ES DUEÑO
import { ease, tramo, mezcla, componerBeatPapel2D, montarVelosProtectores } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETAS, svgEl, asegurarLienzoSvg, ponerTransform, textoSeguro,
  construirFondoCine, crearCamaraBeat, crearCirculoTrazo, transicionActo,
} from '../utileria/escenaComicPro.js';
import { crearPersonajeComicArticulado } from '../utileria/personajeComicArticulado.js';

export const beat05 = componerBeatPapel2D({
  numero: 5,
  anclas: ANCLAS,
  fondo: PALETAS.banco.fondo1,
  velos: false,
  titular: { texto: 'ESA SOLA CASILLA', palabraAcento: 'CASILLA', color: '#FFFFFF', colorAcento: '#FF4D5A' },
  bomba: { texto: 'TAMBIÉN ES DUEÑO', fondo: '#FF1E42', color: '#FFFFFF' },
  transicion: transicionActo(5),
  construir({ capas, ui, ctx }) {
    montarVelosProtectores(ui.velos, { color: '#080B10', opacidadSup: 0.70, opacidadInf: 0.88, altoSup: 225, yInf: 840 });
    const fx = crearFXPantalla(null, { ctx });
    const fondo = construirFondoCine(capas, 'banco', 5);
    const svgH = asegurarLienzoSvg(capas.heroe, 'svg-heroe');
    const cam = crearCamaraBeat(svgH);
    const svgFr = asegurarLienzoSvg(capas.frente, 'svg-frente');

    const gerente = crearPersonajeComicArticulado(cam.g, {
      camisa: '#182026', camisaSombra: '#0A0D12', pelo: '#4A5568',
      exprInicial: 'neutro', lentes: true, corbata: true, rimColor: '#FFE699',
    });
    svgEl('polygon', { points: '-60,670 780,630 780,1040 -60,1040', fill: '#4E301B', stroke: '#080B10', 'stroke-width': 7 }, cam.g);

    const gDoc = svgEl('g', {}, cam.g);
    svgEl('rect', { x: -225, y: -220, width: 450, height: 430, rx: 22, fill: '#05070C', opacity: '0.48', transform: 'translate(14,18)' }, gDoc);
    svgEl('rect', { x: -225, y: -220, width: 450, height: 430, rx: 20, fill: '#FFFDF7', stroke: '#080B10', 'stroke-width': 7 }, gDoc);
    svgEl('rect', { x: -225, y: -220, width: 450, height: 70, rx: 16, fill: '#1E3A5F' }, gDoc);
    textoSeguro(gDoc, 'CONTRATO BANCARIO', { x: 0, y: -176, fs: 25, anchoMax: 400, color: '#FFFFFF' });

    const gFila1 = svgEl('g', {}, gDoc);
    svgEl('rect', { x: -186, y: -122, width: 372, height: 64, rx: 12, fill: '#F1F5F9', stroke: '#CBD5E0', 'stroke-width': 3 }, gFila1);
    svgEl('rect', { x: -166, y: -108, width: 34, height: 34, rx: 6, fill: '#FFF', stroke: '#64748B', 'stroke-width': 4 }, gFila1);
    textoSeguro(gFila1, 'Solo autorizado', { x: -116, y: -82, fs: 23, anchoMax: 270, color: '#64748B', ancla: 'start' });

    const gFila2 = svgEl('g', {}, gDoc);
    svgEl('rect', { x: -194, y: -36, width: 388, height: 112, rx: 16, fill: '#FFE4E6', stroke: '#FF1E42', 'stroke-width': 6 }, gFila2);
    svgEl('rect', { x: -172, y: -8, width: 54, height: 54, rx: 10, fill: '#FF1E42', stroke: '#080B10', 'stroke-width': 5 }, gFila2);
    const txtX = textoSeguro(gFila2, 'X', { x: -145, y: 32, fs: 40, anchoMax: 44, color: '#FFFFFF' });
    textoSeguro(gFila2, 'TAMBIÉN ES DUEÑO', { x: -102, y: 14, fs: 26, anchoMax: 274, color: '#991B1B', ancla: 'start' });
    textoSeguro(gFila2, 'RESPONDE CON TODO TU SALDO', { x: -102, y: 46, fs: 18, anchoMax: 274, color: '#D63031', ancla: 'start' });

    const gTrazo = svgEl('g', { transform: 'translate(0, 20)' }, gDoc);
    const trazo = crearCirculoTrazo(gTrazo, { rx: 205, ry: 68, color: '#FF1E42', grosor: 10 });

    const gFila3 = svgEl('g', {}, gDoc);
    svgEl('rect', { x: -186, y: 102, width: 372, height: 64, rx: 12, fill: '#F1F5F9', stroke: '#CBD5E0', 'stroke-width': 3 }, gFila3);
    svgEl('rect', { x: -166, y: 116, width: 34, height: 34, rx: 6, fill: '#FFF', stroke: '#64748B', 'stroke-width': 4 }, gFila3);
    textoSeguro(gFila3, 'Beneficiario directo', { x: -116, y: 142, fs: 23, anchoMax: 270, color: '#64748B', ancla: 'start' });

    svgEl('path', { d: 'M-40,1050 C-15,870 95,820 220,910 L250,1050 Z', fill: '#0B132B', opacity: '0.88' }, svgFr);

    return { fondo, fx, cam, gerente, gDoc, gFila1, gFila2, gFila3, txtX, trazo };
  },
  render(o, t, { tBomba, duracion }) {
    o.fondo.actualizar(t);
    const pDesliza = ease.back(tramo(t, 0.1, 0.85));
    const pSenala = ease.inOut(tramo(t, tBomba - 0.8, tBomba));

    o.gerente.actualizar(t, {
      x: 545, y: 445, s: 0.98, flipX: -1,
      inclinacionTorso: 5 * pSenala,
      expr: 'neutro', miradaX: 4, miradaY: 3,
      hablando: t > 0.2 && t < duracion - 0.3,
    });
    o.gerente.brazoDer.apuntarA(138 + pSenala * 34, 155 + Math.sin(t * 5) * 6);
    o.gerente.brazoDer.ponerPoseMano(t >= tBomba - 0.6 ? 'senala' : 'abierta');
    o.gerente.brazoIzq.ponerAngulos(12, 18, 0);

    ponerTransform(o.gDoc, {
      x: mezcla(520, 305, pDesliza),
      y: mezcla(540, 615, pDesliza),
      s: mezcla(0.45, 0.94, pDesliza),
      r: mezcla(18, -4, pDesliza),
      op: pDesliza,
    });

    const pX = ease.back(tramo(t, tBomba - 0.55, tBomba - 0.25));
    o.txtX.setAttribute('opacity', pX > 0.05 ? '1' : '0');
    o.trazo.progreso(ease.inOut(tramo(t, tBomba - 0.25, tBomba + 0.45)));

    const pZoom = ease.inOut(tramo(t, tBomba, tBomba + 1.0));
    o.gFila1.setAttribute('opacity', (1 - pZoom * 0.65).toFixed(2));
    o.gFila3.setAttribute('opacity', (1 - pZoom * 0.65).toFixed(2));
    o.cam.aplicar({
      x: mezcla(360, 305, pZoom),
      y: mezcla(560, 615, pZoom),
      zoom: mezcla(1.0, 1.32, pZoom),
    });

    o.fx.flash(tramo(t, tBomba - 0.04, tBomba + 0.14), { color: '#FF1E42', opacidadMax: 0.3 });
    o.fx.lineasImpacto(tramo(t, tBomba, tBomba + 0.45), { color: '#FFD93D' });
  },
});
