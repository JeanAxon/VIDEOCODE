// Beat 01 — Gancho v3 con intriga ABIERTA (no revela la causa):
// «El banco me vació doce años de ahorros.» -> cajero cae de $20,000 a $0.00 desde 0.45 s.
// «Y fue completamente legal.» -> sello rojo 100% LEGAL estampado sobre el cajero.
// «Por una casilla que tú también firmaste al abrir tu cuenta.» -> contrato con casilla misteriosa
// pulsando + protagonista señalando directo al espectador.

import {
  lim, ease, tramo, componerBeatPapel2D, montarVelosProtectores,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETAS, svgEl, asegurarLienzoSvg, ponerTransform, textoSeguro,
  construirFondoCine, crearSelloImpacto, crearCamaraBeat, transicionActo,
} from '../utileria/escenaComicPro.js';
import { crearPersonajeComicArticulado } from '../utileria/personajeComicArticulado.js';

export const beat01 = componerBeatPapel2D({
  numero: 1,
  anclas: ANCLAS,
  fondo: PALETAS.noche.fondo1,
  velos: false,
  titular: { texto: '12 AÑOS EN CERO', palabraAcento: 'CERO', color: '#FFFFFF', colorAcento: '#FF1E42' },
  bomba: { texto: 'SALDO: $0.00', fondo: '#FF1E42', color: '#FFFFFF' },
  transicion: transicionActo(1),
  construir({ capas, ui, ctx }) {
    montarVelosProtectores(ui.velos, { color: '#080B10', opacidadSup: 0.72, opacidadInf: 0.88, altoSup: 225, yInf: 840 });
    const fx = crearFXPantalla(null, { ctx });
    const fondo = construirFondoCine(capas, 'noche', 1);
    const svgH = asegurarLienzoSvg(capas.heroe, 'svg-heroe');
    const svgF = asegurarLienzoSvg(capas.frente, 'svg-frente');
    const cam = crearCamaraBeat(svgH);

    // === ESCENA A: cajero desplomándose ===
    const gEscATM = svgEl('g', {}, cam.g);
    const gATM = svgEl('g', { transform: 'translate(510, 505)' }, gEscATM);
    svgEl('rect', { x: -135, y: -255, width: 270, height: 520, rx: 22, fill: '#1E293B', stroke: '#080B10', 'stroke-width': 7 }, gATM);
    svgEl('rect', { x: -120, y: -240, width: 240, height: 42, rx: 8, fill: '#0F172A', stroke: '#080B10', 'stroke-width': 4 }, gATM);
    textoSeguro(gATM, 'CAJERO 24H', { x: 0, y: -212, fs: 22, anchoMax: 210, color: '#38E8FF' });
    const pantallaATM = svgEl('rect', { x: -110, y: -182, width: 220, height: 158, rx: 12, fill: '#064E3B', stroke: '#38E8FF', 'stroke-width': 5 }, gATM);
    const txtEtq = textoSeguro(gATM, '12 AÑOS AHORRANDO', { x: 0, y: -142, fs: 15, anchoMax: 196, color: '#A7F3D0' });
    const txtSaldo = textoSeguro(gATM, '$20,000', { x: 0, y: -82, fs: 46, anchoMax: 196, color: '#4ADE80' });
    const txtVacia = textoSeguro(gATM, 'CUENTA VACÍA', { x: 0, y: -44, fs: 18, anchoMax: 196, color: '#FCA5A5' });
    txtVacia.setAttribute('opacity', '0');
    svgEl('rect', { x: -95, y: 12, width: 112, height: 22, rx: 6, fill: '#080B10', stroke: '#FF1E42', 'stroke-width': 3.5 }, gATM);
    svgEl('rect', { x: -95, y: 54, width: 190, height: 92, rx: 10, fill: '#334155', stroke: '#080B10', 'stroke-width': 4 }, gATM);

    // Sello 100% LEGAL que se estampa sobre el cajero
    const gLegal = svgEl('g', {}, gEscATM);
    svgEl('rect', { x: -150, y: -46, width: 300, height: 92, rx: 14, fill: 'none', stroke: '#FF1E42', 'stroke-width': 9 }, gLegal);
    textoSeguro(gLegal, '100% LEGAL', { x: 0, y: 16, fs: 48, anchoMax: 270, color: '#FF1E42' });

    const prota = crearPersonajeComicArticulado(gEscATM, {
      camisa: '#1D4E89', camisaSombra: '#12263A',
      piel: '#F2B892', pielSombra: '#C4845C',
      pelo: '#141824', rimColor: '#FF2A4B',
      barba: true, exprInicial: 'shock',
    });

    // === ESCENA B: la casilla misteriosa que TÚ también firmaste ===
    const gEscCasilla = svgEl('g', { opacity: '0' }, cam.g);
    const gDoc = svgEl('g', { transform: 'translate(455, 560)' }, gEscCasilla);
    svgEl('rect', { x: -196, y: -230, width: 392, height: 440, rx: 20, fill: '#05070C', opacity: '0.45', transform: 'translate(12,16)' }, gDoc);
    svgEl('rect', { x: -196, y: -230, width: 392, height: 440, rx: 20, fill: '#FFFDF7', stroke: '#080B10', 'stroke-width': 7 }, gDoc);
    svgEl('rect', { x: -196, y: -230, width: 392, height: 66, rx: 16, fill: '#1E3A5F' }, gDoc);
    textoSeguro(gDoc, 'APERTURA DE CUENTA', { x: 0, y: -188, fs: 24, anchoMax: 350, color: '#FFFFFF' });
    for (let i = 0; i < 4; i += 1) {
      svgEl('line', { x1: -160, y1: -130 + i * 34, x2: 160 - (i % 2) * 60, y2: -130 + i * 34, stroke: '#CBD5E1', 'stroke-width': 7, 'stroke-linecap': 'round' }, gDoc);
    }
    const gCasilla = svgEl('g', { transform: 'translate(0, 60)' }, gDoc);
    const marcoCasilla = svgEl('rect', { x: -170, y: -46, width: 340, height: 92, rx: 14, fill: '#FFE4E6', stroke: '#FF1E42', 'stroke-width': 6 }, gCasilla);
    svgEl('rect', { x: -150, y: -26, width: 52, height: 52, rx: 9, fill: '#FF1E42', stroke: '#080B10', 'stroke-width': 5 }, gCasilla);
    textoSeguro(gCasilla, 'X', { x: -124, y: 12, fs: 36, anchoMax: 40, color: '#FFFFFF' });
    textoSeguro(gCasilla, '? ? ? ? ? ?', { x: 30, y: 12, fs: 34, anchoMax: 200, color: '#991B1B' });
    svgEl('line', { x1: -150, y1: 150, x2: 150, y2: 150, stroke: '#0F172A', 'stroke-width': 4 }, gDoc);
    textoSeguro(gDoc, 'TU FIRMA', { x: 0, y: 182, fs: 18, anchoMax: 200, color: '#475569' });

    const prota2 = crearPersonajeComicArticulado(gEscCasilla, {
      camisa: '#1D4E89', camisaSombra: '#12263A',
      piel: '#F2B892', pielSombra: '#C4845C',
      pelo: '#141824', rimColor: '#38E8FF',
      barba: true, exprInicial: 'preocupado',
    });
    const selloTu = crearSelloImpacto(svgF, 'TÚ TAMBIÉN LA FIRMASTE', { color: '#FF1E42', w: 420, h: 62, fs: 24 });

    return {
      fondo, fx, cam, gEscATM, pantallaATM, txtEtq, txtSaldo, txtVacia, gLegal, prota,
      gEscCasilla, gCasilla, marcoCasilla, prota2, selloTu,
    };
  },
  render(o, t, { duracion }) {
    o.fondo.actualizar(t);
    const tCero = 0.45;
    const tLegal = duracion * 0.36;
    const tCasilla = duracion * 0.55;

    if (t < tCasilla) {
      o.gEscATM.setAttribute('opacity', '1');
      o.gEscCasilla.setAttribute('opacity', '0');

      const pCaida = ease.out(tramo(t, tCero, tCero + 0.95));
      const pShock = ease.back(tramo(t, tCero, tCero + 0.55));
      o.cam.aplicar({ x: 365 + pCaida * 18, y: 530 - pCaida * 14, zoom: 0.98 + pCaida * 0.1 });

      const monto = Math.round(20000 * (1 - pCaida));
      o.txtSaldo.textContent = monto === 0 ? '$0.00' : `$${monto.toLocaleString('en-US')}`;
      const rojo = t >= tCero + 0.35;
      o.pantallaATM.setAttribute('fill', rojo ? '#450A0A' : '#064E3B');
      o.pantallaATM.setAttribute('stroke', rojo ? '#FF1E42' : '#38E8FF');
      o.txtSaldo.setAttribute('fill', rojo ? '#FF2A4B' : '#4ADE80');
      o.txtEtq.setAttribute('fill', rojo ? '#FECACA' : '#A7F3D0');
      o.txtVacia.setAttribute('opacity', rojo ? '1' : '0');

      // Sello LEGAL cae grande y se estampa con rebote
      const pL = tramo(t, tLegal, tLegal + 0.28);
      const sL = t < tLegal ? 0 : (pL < 1 ? 2.2 - 1.2 * ease.out(pL) : 1 + Math.sin((t - tLegal) * 5) * 0.02);
      ponerTransform(o.gLegal, { x: 505, y: 470, s: sL, r: -12, op: t < tLegal ? 0 : lim(pL * 2, 0, 1) });

      o.prota.actualizar(t, {
        x: 205 - pCaida * 18, y: 515, s: 0.98,
        inclinacionTorso: -12 * pCaida,
        expr: 'shock', miradaX: 5, miradaY: -2,
        hablando: true, sudor: true,
        temblor: (t >= tCero && t < tCero + 0.7) || (t >= tLegal && t < tLegal + 0.35) ? 7 : 0,
      });
      o.prota.poseManosALaCabeza(lim(pShock, 0, 1));
      ponerTransform(o.selloTu, { x: 360, y: 812, s: 0, op: 0 });
    } else {
      o.gEscATM.setAttribute('opacity', '0');
      o.gEscCasilla.setAttribute('opacity', '1');

      const pE = ease.back(tramo(t, tCasilla, tCasilla + 0.4));
      const pSenala = ease.out(tramo(t, tCasilla + 0.5, tCasilla + 0.9));
      o.cam.aplicar({ x: 375, y: 560, zoom: 0.96 + pE * 0.08 });

      // Casilla pulsando en rojo: la intriga queda abierta
      const pulso = 0.5 + Math.sin(t * 9) * 0.5;
      o.marcoCasilla.setAttribute('stroke-width', (6 + pulso * 5).toFixed(1));
      ponerTransform(o.gCasilla, { x: 0, y: 60, s: 1 + pulso * 0.05 });

      o.prota2.actualizar(t, {
        x: 150, y: 540, s: 0.9, expr: 'preocupado',
        miradaX: -3 * pSenala, miradaY: 1,
        inclinacionTorso: -4 * pSenala,
        hablando: t < duracion - 0.2, sudor: true,
      });
      // Señala directo al espectador (brazo derecho al frente)
      o.prota2.brazoDer.ponerAngulos(-20 - pSenala * 62, -10 - pSenala * 40, 0);
      o.prota2.brazoDer.ponerPoseMano(pSenala > 0.4 ? 'senala' : 'abierta');
      o.prota2.brazoIzq.ponerAngulos(14, 18, 0);

      const pS = ease.back(tramo(t, tCasilla + 0.7, tCasilla + 1.1));
      ponerTransform(o.selloTu, { x: 360, y: 812, s: pS, op: pS });
    }

    o.fx.flash(tramo(t, tCero + 0.3, tCero + 0.5), { color: '#FF1E42', opacidadMax: 0.42 });
    o.fx.lineasImpacto(tramo(t, tCero + 0.3, tCero + 0.8), { color: '#FF1E42' });
    o.fx.flash(tramo(t, tLegal, tLegal + 0.18), { color: '#FFFFFF', opacidadMax: 0.3 });
  },
});
