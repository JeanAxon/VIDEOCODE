// Beat 04 — Oficina del gerente articulada Cómic Pro:
// Fase A: Protagonista furioso golpea el escritorio con su puño (papeles y taza saltan!).
// Fase B: Gerente extiende el brazo, voltea el monitor hacia la cámara revelando [X] CODUEÑO.
// Fase C: Zoom a la pantalla + dedo del gerente señalando la casilla + protagonista helado en shock.

import {
  ease, tramo, componerBeatPapel2D, montarVelosProtectores,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETAS, svgEl, asegurarLienzoSvg, ponerTransform, textoSeguro,
  construirFondoCine, crearSelloImpacto, crearCirculoTrazo, crearCamaraBeat, transicionActo,
} from '../utileria/escenaComicPro.js';
import { crearPersonajeComicArticulado } from '../utileria/personajeComicArticulado.js';

export const beat04 = componerBeatPapel2D({
  numero: 4,
  anclas: ANCLAS,
  fondo: PALETAS.banco.fondo1,
  velos: false,
  titular: { texto: 'LA CASILLA FATAL', palabraAcento: 'FATAL', color: '#FFFFFF', colorAcento: '#38E8FF' },
  bomba: { texto: 'FIRMADO: CODUEÑO', fondo: '#FF1E42', color: '#FFFFFF' },
  transicion: transicionActo(4),
  construir({ capas, ui, ctx }) {
    montarVelosProtectores(ui.velos, { color: '#080B10', opacidadSup: 0.72, opacidadInf: 0.88, altoSup: 225, yInf: 840 });
    const fx = crearFXPantalla(null, { ctx });
    const fondo = construirFondoCine(capas, 'banco', 4);
    const svgH = asegurarLienzoSvg(capas.heroe, 'svg-heroe');
    const svgF = asegurarLienzoSvg(capas.frente, 'svg-frente');
    const cam = crearCamaraBeat(svgH);

    const gerente = crearPersonajeComicArticulado(cam.g, {
      camisa: '#0F172A', camisaSombra: '#020617',
      piel: '#F0C09E', pielSombra: '#BF8862',
      pelo: '#334155', rimColor: '#38E8FF',
      lentes: true, corbata: true, exprInicial: 'neutro',
    });

    const prota = crearPersonajeComicArticulado(cam.g, {
      camisa: '#1D4E89', camisaSombra: '#12263A',
      piel: '#F2B892', pielSombra: '#C4845C',
      pelo: '#141824', rimColor: '#FF2A4B',
      barba: true, exprInicial: 'enojado',
    });

    const gEscritorio = svgEl('g', {}, cam.g);
    svgEl('rect', { x: 14, y: 638, width: 692, height: 180, rx: 18, fill: '#3B1E12', stroke: '#080B10', 'stroke-width': 7 }, gEscritorio);
    svgEl('rect', { x: 26, y: 648, width: 668, height: 22, rx: 8, fill: '#5C2E1B' }, gEscritorio);

    const gTaza = svgEl('g', {}, gEscritorio);
    svgEl('rect', { x: -20, y: -38, width: 40, height: 38, rx: 6, fill: '#F8FAFC', stroke: '#080B10', 'stroke-width': 4.5 }, gTaza);
    svgEl('path', { d: 'M20,-30 C34,-30 34,-10 20,-10', fill: 'none', stroke: '#080B10', 'stroke-width': 4.5 }, gTaza);

    const gPapeles = svgEl('g', {}, gEscritorio);
    svgEl('rect', { x: -42, y: -14, width: 84, height: 14, rx: 3, fill: '#FFFDF7', stroke: '#080B10', 'stroke-width': 3.5 }, gPapeles);
    svgEl('rect', { x: -38, y: -26, width: 76, height: 14, rx: 3, fill: '#FEF3C7', stroke: '#080B10', 'stroke-width': 3.5 }, gPapeles);

    const gMonitor = svgEl('g', {}, cam.g);
    svgEl('rect', { x: -16, y: 74, width: 32, height: 52, rx: 6, fill: '#334155', stroke: '#080B10', 'stroke-width': 5 }, gMonitor);
    svgEl('rect', { x: -64, y: 118, width: 128, height: 18, rx: 6, fill: '#1E293B', stroke: '#080B10', 'stroke-width': 5 }, gMonitor);

    const gCarcasa = svgEl('g', {}, gMonitor);
    svgEl('rect', { x: -158, y: -108, width: 316, height: 188, rx: 16, fill: '#0F172A', stroke: '#38E8FF', 'stroke-width': 6 }, gCarcasa);

    const gEspaldaMon = svgEl('g', {}, gCarcasa);
    svgEl('rect', { x: -142, y: -92, width: 284, height: 156, rx: 10, fill: '#1E293B' }, gEspaldaMon);
    textoSeguro(gEspaldaMon, 'BANCO', { x: 0, y: 10, fs: 30, anchoMax: 200, color: '#475569' });

    const gPantallaMon = svgEl('g', { display: 'none' }, gCarcasa);
    svgEl('rect', { x: -144, y: -94, width: 288, height: 160, rx: 10, fill: '#091426' }, gPantallaMon);
    textoSeguro(gPantallaMon, 'CONTRATO FIRMADO', { x: 0, y: -62, fs: 18, anchoMax: 260, color: '#94A3B8' });
    svgEl('rect', { x: -124, y: -42, width: 28, height: 28, rx: 5, fill: '#1E293B', stroke: '#64748B', 'stroke-width': 3.5 }, gPantallaMon);
    textoSeguro(gPantallaMon, 'AUTORIZADO', { x: -84, y: -20, fs: 22, anchoMax: 200, color: '#94A3B8', ancla: 'start' });
    svgEl('rect', { x: -124, y: 10, width: 28, height: 28, rx: 5, fill: '#FF1E42', stroke: '#FFFFFF', 'stroke-width': 3.5 }, gPantallaMon);
    textoSeguro(gPantallaMon, 'X', { x: -110, y: 32, fs: 22, anchoMax: 24, color: '#FFFFFF' });
    textoSeguro(gPantallaMon, 'CODUEÑO', { x: -84, y: 32, fs: 26, anchoMax: 200, color: '#FFD93D', ancla: 'start' });

    const circuloMarca = crearCirculoTrazo(gPantallaMon, { rx: 122, ry: 30, color: '#FF2A4B', grosor: 7 });
    circuloMarca.el.setAttribute('transform', 'translate(-4, 24)');

    const selloHelado = crearSelloImpacto(svgF, 'MARCADO: CODUEÑO', { color: '#FF1E42', w: 340, h: 64, fs: 26 });

    return {
      fondo, fx, cam, gerente, prota, gTaza, gPapeles,
      gMonitor, gCarcasa, gEspaldaMon, gPantallaMon, circuloMarca, selloHelado,
    };
  },
  render(o, t, { tBomba, duracion }) {
    o.fondo.actualizar(t);
    const tGolpeMesa = 0.95;
    const tGiro = 3.7;
    const tFinal = Math.min(Math.max(5.8, tBomba), duracion - 1.8);

    const pGolpe = ease.in(tramo(t, 0.4, tGolpeMesa));
    const pRebote = Math.sin(tramo(t, tGolpeMesa, tGolpeMesa + 0.55) * Math.PI);
    const pGiro = ease.inOut(tramo(t, tGiro, tGiro + 1.2));
    const pZoomC = ease.inOut(tramo(t, tFinal, tFinal + 0.85));
    const pCirculo = ease.out(tramo(t, tFinal + 0.15, tFinal + 1.05));

    o.cam.aplicar({
      x: 360 + pZoomC * 10,
      y: 535 - pZoomC * 28,
      zoom: 0.96 + pGiro * 0.04 + pZoomC * 0.12,
    });

    const helado = t >= tFinal;
    o.prota.actualizar(t, {
      x: 205 - pZoomC * 35,
      y: 455,
      s: 0.95,
      inclinacionTorso: helado ? -12 * pZoomC : (12 * pGolpe),
      expr: helado ? 'shock' : 'enojado',
      miradaX: 4,
      miradaY: helado ? 4 : 1,
      hablando: t < tGiro,
      sudor: helado,
      temblor: (t >= tGolpeMesa && t < tGolpeMesa + 0.35) ? 6 : 0,
    });

    if (!helado) {
      // Golpe limpio en FK: brazo sube en arco y baja con fuerza sobre el escritorio (CERO torsión)
      const angHombro = t < tGolpeMesa ? (-98 + pGolpe * 64) : (-34 - pRebote * 18);
      const angCodo = t < tGolpeMesa ? (-68 + pGolpe * 44) : (-24 - pRebote * 14);
      o.prota.brazoDer.ponerAngulos(angHombro, angCodo, 0);
      o.prota.brazoDer.ponerPoseMano('puno');
      o.prota.brazoIzq.ponerAngulos(34 + Math.sin(t * 7) * 8, 42, 0);
      o.prota.brazoIzq.ponerPoseMano('abierta');
    } else {
      o.prota.poseManosALaCabeza(pZoomC);
    }

    o.gerente.actualizar(t, {
      x: 525 + pZoomC * 28,
      y: 450,
      s: 0.94,
      flipX: -1,
      inclinacionTorso: pGiro * 6,
      expr: 'neutro',
      miradaX: 4,
      miradaY: pGiro * 3,
      hablando: t > tGiro && t < duracion - 0.3,
    });

    if (t < tGiro) {
      o.gerente.poseBrazosCruzados();
    } else if (t < tFinal) {
      o.gerente.brazoDer.apuntarA(135 + pGiro * 32, 145);
      o.gerente.brazoDer.ponerPoseMano('abierta');
      o.gerente.brazoIzq.ponerAngulos(12, 18, 0);
    } else {
      o.gerente.brazoDer.apuntarA(162, 152 + Math.sin(t * 6) * 5);
      o.gerente.brazoDer.ponerPoseMano('senala');
      o.gerente.brazoIzq.ponerAngulos(12, 18, 0);
    }

    ponerTransform(o.gTaza, { x: 112, y: 642 - pRebote * 36, s: 1, r: -pRebote * 16, op: 1 });
    ponerTransform(o.gPapeles, { x: 255, y: 644 - pRebote * 28, s: 1, r: pRebote * 12, op: 1 });

    const sxMon = Math.cos(pGiro * Math.PI);
    const muestraFrente = pGiro >= 0.5;
    o.gEspaldaMon.setAttribute('display', muestraFrente ? 'none' : '');
    o.gPantallaMon.setAttribute('display', muestraFrente ? '' : 'none');
    ponerTransform(o.gMonitor, { x: 372, y: 580, s: 1, op: 1 });
    o.gCarcasa.setAttribute('transform', `scale(${Math.max(0.06, Math.abs(sxMon)).toFixed(3)}, 1)`);

    o.circuloMarca.progreso(pCirculo);

    ponerTransform(o.selloHelado, { x: 360, y: 816, s: 0, op: 0 });

    o.fx.flash(tramo(t, tFinal - 0.04, tFinal + 0.16), { color: '#38E8FF', opacidadMax: 0.36 });
    o.fx.lineasImpacto(tramo(t, tFinal, tFinal + 0.45), { color: '#FF2A4B' });
  },
});
