// Beat 03 — Choque del hermano y embargo judicial (0.0 - 6.07 s):
// 0.0 - 2.9 s: Camioneta roja choca de inmediato contra el poste con chispas, sirenas y hermano en shock!
// 2.9 - 6.07 s: Mazo judicial aplasta sello EMBARGO sobre la bóveda y billetes salen volando!

import {
  lim, ease, tramo, componerBeatPapel2D, montarVelosProtectores,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETAS, svgEl, asegurarLienzoSvg, ponerTransform, textoSeguro,
  construirFondoCine, crearSelloImpacto, crearMazoJuez, crearCamaraBeat, transicionActo,
} from '../utileria/escenaComicPro.js';
import { crearPersonajeComicArticulado } from '../utileria/personajeComicArticulado.js';

export const beat03 = componerBeatPapel2D({
  numero: 3,
  anclas: ANCLAS,
  fondo: PALETAS.noche.fondo1,
  velos: false,
  titular: { texto: 'EL EMBARGO REAL', palabraAcento: 'EMBARGO', color: '#FFFFFF', colorAcento: '#FF2A4B' },
  bomba: { texto: 'CUENTA EMBARGADA', fondo: '#FF1E42', color: '#FFFFFF' },
  transicion: transicionActo(3),
  construir({ capas, ui, ctx }) {
    montarVelosProtectores(ui.velos, { color: '#080B10', opacidadSup: 0.72, opacidadInf: 0.88, altoSup: 225, yInf: 840 });
    const fx = crearFXPantalla(null, { ctx });
    const fondo = construirFondoCine(capas, 'noche', 3);
    const svgH = asegurarLienzoSvg(capas.heroe, 'svg-heroe');
    const svgF = asegurarLienzoSvg(capas.frente, 'svg-frente');
    const cam = crearCamaraBeat(svgH);

    // === SUBESCENA 0: Revelación «Era el de mi hermano» + entrega de tarjeta ===
    const gEscRev = svgEl('g', {}, cam.g);
    const protaR = crearPersonajeComicArticulado(gEscRev, {
      camisa: '#1D4E89', camisaSombra: '#12263A',
      piel: '#F2B892', pielSombra: '#C4845C',
      pelo: '#141824', rimColor: '#38E8FF',
      barba: true, exprInicial: 'preocupado',
    });
    const hermanoR = crearPersonajeComicArticulado(gEscRev, {
      camisa: '#B45309', camisaSombra: '#78350F',
      piel: '#E8AC82', pielSombra: '#B97A52',
      pelo: '#271C19', rimColor: '#FFD93D',
      exprInicial: 'feliz',
    });
    const gTarjR = svgEl('g', {}, protaR.socketManoDer);
    svgEl('rect', { x: -30, y: -16, width: 64, height: 38, rx: 6, fill: '#FFD93D', stroke: '#080B10', 'stroke-width': 4 }, gTarjR);
    const selloHermano = crearSelloImpacto(svgF, 'ERA MI HERMANO', { color: '#FF1E42', w: 340, h: 62, fs: 26 });

    // === SUBESCENA A: Choque de camioneta roja + hermano en shock ===
    const gEscB = svgEl('g', { opacity: '0' }, cam.g);
    svgEl('rect', { x: -40, y: 690, width: 800, height: 150, fill: '#0F172A', stroke: '#080B10', 'stroke-width': 5 }, gEscB);
    svgEl('line', { x1: 0, y1: 755, x2: 720, y2: 755, stroke: '#FFD93D', 'stroke-width': 7, 'stroke-dasharray': '36 28' }, gEscB);
    const gPoste = svgEl('g', { transform: 'translate(575, 700)' }, gEscB);
    svgEl('rect', { x: -12, y: -350, width: 24, height: 350, rx: 6, fill: '#64748B', stroke: '#080B10', 'stroke-width': 6 }, gPoste);
    svgEl('ellipse', { cx: -28, cy: -345, rx: 40, ry: 15, fill: '#FFD93D', stroke: '#080B10', 'stroke-width': 5 }, gPoste);

    const hermano = crearPersonajeComicArticulado(gEscB, {
      camisa: '#B45309', camisaSombra: '#78350F',
      piel: '#E8AC82', pielSombra: '#B97A52',
      pelo: '#271C19', rimColor: '#FF2A4B',
      exprInicial: 'shock',
    });

    const gCamioneta = svgEl('g', {}, gEscB);
    svgEl('path', { d: 'M-160,-18 L-138,-96 L52,-96 L128,-22 L162,-12 L162,48 L-160,48 Z', fill: '#DC2626', stroke: '#080B10', 'stroke-width': 7 }, gCamioneta);
    svgEl('path', { d: 'M-118,-82 L-18,-82 L-18,-28 L-132,-28 Z', fill: '#BAE6FD', stroke: '#080B10', 'stroke-width': 4 }, gCamioneta);
    svgEl('path', { d: 'M-4,-82 L44,-82 L98,-28 L-4,-28 Z', fill: '#BAE6FD', stroke: '#080B10', 'stroke-width': 4 }, gCamioneta);
    svgEl('circle', { cx: -95, cy: 48, r: 36, fill: '#0F172A', stroke: '#080B10', 'stroke-width': 6 }, gCamioneta);
    svgEl('circle', { cx: -95, cy: 48, r: 14, fill: '#CBD5E1' }, gCamioneta);
    svgEl('circle', { cx: 95, cy: 48, r: 36, fill: '#0F172A', stroke: '#080B10', 'stroke-width': 6 }, gCamioneta);
    svgEl('circle', { cx: 95, cy: 48, r: 14, fill: '#CBD5E1' }, gCamioneta);

    const gChispas = svgEl('g', {}, gEscB);
    svgEl('polygon', {
      points: '0,-68 18,-20 68,-26 28,8 56,56 6,28 -26,64 -20,16 -68,0 -20,-18',
      fill: '#FFD93D', stroke: '#FF1E42', 'stroke-width': 6,
    }, gChispas);
    const luzPolicia = svgEl('rect', { x: 0, y: 0, width: 720, height: 1280, fill: '#2563EB', opacity: '0' }, gEscB);

    // === SUBESCENA B (2.85 - fin): Juez embargando bóveda + billetes volando ===
    const gEscC = svgEl('g', { opacity: '0' }, cam.g);
    const gBoveda = svgEl('g', { transform: 'translate(220, 565)' }, gEscC);
    svgEl('rect', { x: -130, y: -135, width: 260, height: 270, rx: 24, fill: '#1E293B', stroke: '#38E8FF', 'stroke-width': 7 }, gBoveda);
    svgEl('circle', { cx: 0, cy: -10, r: 62, fill: '#334155', stroke: '#080B10', 'stroke-width': 6 }, gBoveda);
    textoSeguro(gBoveda, 'MI CUENTA', { x: 0, y: 95, fs: 24, anchoMax: 220, color: '#FFFFFF' });

    const billetes = [];
    for (let i = 0; i < 6; i += 1) {
      const gb = svgEl('g', {}, gEscC);
      svgEl('rect', { x: -34, y: -18, width: 68, height: 36, rx: 6, fill: '#22C55E', stroke: '#080B10', 'stroke-width': 4 }, gb);
      textoSeguro(gb, '$', { x: 0, y: 8, fs: 24, anchoMax: 40, color: '#052E16' });
      billetes.push(gb);
    }

    const mazo = crearMazoJuez(gEscC);
    const selloEmbargo = crearSelloImpacto(svgF, 'EMBARGO JUDICIAL', { color: '#FF1E42', w: 340, h: 64, fs: 26 });

    return {
      fondo, fx, cam, gEscRev, protaR, hermanoR, selloHermano,
      gEscB, gPoste, hermano, gCamioneta, gChispas, luzPolicia,
      gEscC, billetes, mazo, selloEmbargo,
    };
  },
  render(o, t, { tBomba, duracion }) {
    o.fondo.actualizar(t);
    const tCorteRev = duracion * 0.40;
    const tChoque = tCorteRev + 0.7;
    const tCorteJuez = duracion * 0.72;
    const tJuez = Math.min(tCorteJuez + 0.3, duracion - 1.0);
    void tBomba;

    if (t < tCorteRev) {
      o.gEscRev.setAttribute('opacity', '1');
      o.gEscB.setAttribute('opacity', '0');
      o.gEscC.setAttribute('opacity', '0');
      const pH = ease.back(tramo(t, 0.05, 0.45));
      const pEntrega = ease.inOut(tramo(t, 0.5, tCorteRev - 0.2));
      o.cam.aplicar({ x: 360, y: 545, zoom: 1.04 - pH * 0.06 });
      o.protaR.actualizar(t, {
        x: 210, y: 495, s: 0.94, expr: 'preocupado',
        inclinacionTorso: 6 * pEntrega, miradaX: 4, hablando: true, sudor: true,
      });
      o.protaR.brazoDer.apuntarA(130 + pEntrega * 30, 132);
      o.protaR.brazoDer.ponerPoseMano('puno');
      o.protaR.brazoIzq.ponerAngulos(14, 18, 0);
      o.hermanoR.actualizar(t, {
        x: 510, y: 498, s: 0.94 * pH, op: pH, flipX: -1, expr: 'feliz',
        inclinacionTorso: 4 * pEntrega, miradaX: 4,
      });
      o.hermanoR.brazoDer.apuntarA(110 + pEntrega * 35, 132);
      o.hermanoR.brazoDer.ponerPoseMano('abierta');
      o.hermanoR.brazoIzq.ponerAngulos(12, 16, 0);
      ponerTransform(o.selloHermano, { x: 360, y: 812, s: pH, op: pH });
      ponerTransform(o.selloEmbargo, { x: 360, y: 816, s: 0, op: 0 });
    } else if (t < tCorteJuez) {
      o.gEscRev.setAttribute('opacity', '0');
      ponerTransform(o.selloHermano, { x: 360, y: 812, s: 0, op: 0 });
      o.gEscB.setAttribute('opacity', '1');
      o.gEscC.setAttribute('opacity', '0');

      const pAvance = ease.in(tramo(t, tCorteRev, tChoque));
      const pPost = ease.out(tramo(t, tChoque, tChoque + 0.5));
      const golpe = t >= tChoque;

      o.cam.aplicar({
        x: 360 + (golpe ? Math.sin(t * 55) * 9 * (1 - pPost) : 0),
        y: 550,
        zoom: 0.96 + pPost * 0.08,
      });

      const xCam = -140 + pAvance * 535 - (golpe ? Math.sin(pPost * Math.PI) * 18 : 0);
      ponerTransform(o.gCamioneta, { x: xCam, y: 660, s: 0.94, r: golpe ? -4 * pPost : 0, op: 1 });
      o.gPoste.setAttribute('transform', `translate(575, 700) rotate(${(golpe ? 18 * pPost : 0).toFixed(1)})`);

      const sChispas = golpe ? ease.back(tramo(t, tChoque, tChoque + 0.25)) * (1 - tramo(t, tChoque + 0.6, tChoque + 1.2) * 0.5) : 0;
      ponerTransform(o.gChispas, { x: 540, y: 615, s: sChispas, r: t * 40, op: golpe ? 1 : 0 });

      o.hermano.actualizar(t, {
        x: 205, y: 445 - pPost * 18, s: 0.86,
        expr: 'shock', sudor: true,
        temblor: golpe && t < tChoque + 0.5 ? 6 : 0,
      });
      o.hermano.poseManosALaCabeza(1);

      if (golpe) {
        o.luzPolicia.setAttribute('fill', Math.floor(t * 8) % 2 === 0 ? '#2563EB' : '#FF1E42');
        o.luzPolicia.setAttribute('opacity', '0.16');
      } else {
        o.luzPolicia.setAttribute('opacity', '0');
      }
      ponerTransform(o.selloEmbargo, { x: 360, y: 816, s: 0, op: 0 });
    } else {
      o.gEscRev.setAttribute('opacity', '0');
      ponerTransform(o.selloHermano, { x: 360, y: 812, s: 0, op: 0 });
      o.gEscB.setAttribute('opacity', '0');
      o.gEscC.setAttribute('opacity', '1');

      const pMazo = ease.in(tramo(t, tCorteJuez, tJuez));
      const pImpacto = ease.out(tramo(t, tJuez, tJuez + 0.6));
      const pVuelo = tramo(t, tJuez, duracion);

      o.cam.aplicar({ x: 360, y: 550, zoom: 1.0 + pImpacto * 0.08 });

      const angMazo = -65 + pMazo * 77 - Math.sin(pImpacto * Math.PI) * 14;
      ponerTransform(o.mazo, { x: 530, y: 560, s: 1.15, r: angMazo, op: 1 });

      for (let i = 0; i < o.billetes.length; i += 1) {
        const k = lim((pVuelo * 2.2 - i * 0.14) % 1.15, 0, 1);
        const bx = 220 + k * 460;
        const by = 520 + (i - 2.5) * 34 - Math.sin(k * Math.PI) * 75;
        ponerTransform(o.billetes[i], {
          x: bx, y: by,
          s: 0.9 + Math.sin(k * Math.PI) * 0.2,
          r: k * 140 + i * 25,
          op: t >= tJuez ? (1 - k * 0.45) : 0,
        });
      }

      const pSello = ease.back(tramo(t, tJuez + 0.1, tJuez + 0.55));
      ponerTransform(o.selloEmbargo, { x: 360, y: 816, s: pSello, op: pSello });
    }

    o.fx.flash(tramo(t, tJuez - 0.04, tJuez + 0.16), { color: '#FF1E42', opacidadMax: 0.38 });
    o.fx.lineasImpacto(tramo(t, tJuez, tJuez + 0.45), { color: '#FFD93D' });
  },
});
