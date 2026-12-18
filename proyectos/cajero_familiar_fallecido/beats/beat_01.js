// beat_01 — «¿SACAR SU DINERO?» · Acto 1 Gancho (entra: null · Frame 0 limpio 100 %).
import { ease, tramo, mezcla, lim, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_CAJERO, PALETA_POR_BEAT, transicionBeatNumero, poblarFondoCajero,
  grupoPapel, ponerGrupo, sombraPapel, textoSvg, svgEl,
} from '../utileria/escenaCajero.js';

function armarCajeroHeroe(padre) {
  const g = grupoPapel(padre, 345, 595);

  // Cuerpo del cajero (centrado x: -165..165, y: -215..205 -> 720x1280 en y: 380..800)
  sombraPapel(g, -165, -205, 310, 410, 26, 10, 12);
  svgEl('rect', { x: -165, y: -205, width: 310, height: 410, rx: 26, fill: '#DCE4EE', stroke: C_CAJERO.tinta, 'stroke-width': 7 }, g);
  svgEl('rect', { x: -145, y: -185, width: 270, height: 42, rx: 12, fill: C_CAJERO.azul, stroke: C_CAJERO.tinta, 'stroke-width': 4 }, g);
  textoSvg(g, 'CAJERO 24H', { x: -10, y: -156, fs: 22, color: C_CAJERO.blanco });

  // Pantalla luminosa
  svgEl('rect', { x: -138, y: -128, width: 175, height: 118, rx: 14, fill: C_CAJERO.verdeClaro, stroke: C_CAJERO.tinta, 'stroke-width': 5 }, g);
  const txtMonto = textoSvg(g, '$5,000', { x: -50, y: -62, fs: 38, color: C_CAJERO.verde, mono: true });
  const txtEstado = textoSvg(g, 'LISTO', { x: -50, y: -28, fs: 18, color: C_CAJERO.tinta });

  // Ranura tarjeta + botón teclado derecha
  svgEl('rect', { x: 52, y: -124, width: 64, height: 34, rx: 8, fill: C_CAJERO.tinta }, g);
  svgEl('rect', { x: 60, y: -112, width: 48, height: 8, rx: 4, fill: C_CAJERO.ambar }, g);
  const gBoton = svgEl('g', { transform: 'translate(84, -46)' }, g);
  svgEl('rect', { x: -28, y: -24, width: 56, height: 48, rx: 10, fill: C_CAJERO.verde, stroke: C_CAJERO.tinta, 'stroke-width': 4.5 }, gBoton);
  textoSvg(gBoton, 'OK', { x: 0, y: 7, fs: 20, color: C_CAJERO.blanco });

  // Ranura dispensadora inferior
  svgEl('rect', { x: -132, y: 18, width: 246, height: 32, rx: 10, fill: C_CAJERO.tinta }, g);

  // Tarjeta saliendo por la ranura derecha
  const gTarjeta = svgEl('g', { transform: 'translate(84, -78)' }, g);
  sombraPapel(gTarjeta, -24, 0, 74, 92, 10, 4, 5);
  svgEl('rect', { x: -24, y: 0, width: 74, height: 92, rx: 10, fill: C_CAJERO.azul, stroke: C_CAJERO.tinta, 'stroke-width': 4.5 }, gTarjeta);
  svgEl('rect', { x: -12, y: 18, width: 22, height: 16, rx: 3, fill: C_CAJERO.oro, stroke: C_CAJERO.tinta, 'stroke-width': 2.5 }, gTarjeta);
  textoSvg(gTarjeta, 'DEBITO', { x: 13, y: 72, fs: 13, color: C_CAJERO.blanco });

  // Abanico de billetes $5,000 saliendo por abajo
  const gBilletes = svgEl('g', { transform: 'translate(-10, 42)' }, g);
  for (let i = 0; i < 3; i += 1) {
    const rot = (i - 1) * 9;
    const dx = (i - 1) * 26;
    const gB = svgEl('g', { transform: `translate(${dx}, ${i * 12}) rotate(${rot})` }, gBilletes);
    sombraPapel(gB, -74, 0, 148, 86, 12, 4, 5);
    svgEl('rect', { x: -74, y: 0, width: 148, height: 86, rx: 12, fill: C_CAJERO.verde, stroke: C_CAJERO.tinta, 'stroke-width': 4.5 }, gB);
    svgEl('rect', { x: -62, y: 10, width: 124, height: 66, rx: 8, fill: C_CAJERO.verdeClaro, stroke: C_CAJERO.tinta, 'stroke-width': 2.5, 'stroke-dasharray': '8 4' }, gB);
    textoSvg(gB, '$5,000', { x: 0, y: 54, fs: 28, color: C_CAJERO.tinta, mono: true });
  }

  // Monedas brillantes expulsadas
  const gMonedas = svgEl('g', {}, g);
  const monedas = [];
  for (let i = 0; i < 4; i += 1) {
    const m = svgEl('g', {}, gMonedas);
    svgEl('circle', { cx: 0, cy: 0, r: 22, fill: C_CAJERO.oro, stroke: C_CAJERO.tinta, 'stroke-width': 4 }, m);
    textoSvg(m, '$', { x: 0, y: 9, fs: 24, color: C_CAJERO.tinta, mono: true });
    monedas.push(m);
  }

  // Ticket + bomba negra con mecha encendida detrás del recibo
  const gRecibo = svgEl('g', { transform: 'translate(135, 95)' }, g);
  const gBomba = svgEl('g', { transform: 'translate(30, -28)' }, gRecibo);
  const halo = svgEl('circle', { cx: 0, cy: 10, r: 68, fill: C_CAJERO.rojo, opacity: 0 }, gBomba);
  svgEl('path', { d: 'M12,-42 Q38,-72 52,-54', fill: 'none', stroke: C_CAJERO.cafe, 'stroke-width': 6, 'stroke-linecap': 'round' }, gBomba);
  const chispa = svgEl('circle', { cx: 52, cy: -54, r: 12, fill: C_CAJERO.ambar, stroke: C_CAJERO.rojo, 'stroke-width': 4 }, gBomba);
  svgEl('rect', { x: -16, y: -44, width: 32, height: 14, rx: 4, fill: C_CAJERO.gris, stroke: C_CAJERO.tinta, 'stroke-width': 4 }, gBomba);
  svgEl('circle', { cx: 0, cy: 8, r: 44, fill: C_CAJERO.tinta, stroke: C_CAJERO.blanco, 'stroke-width': 4 }, gBomba);
  textoSvg(gBomba, '!', { x: 0, y: 24, fs: 48, color: C_CAJERO.rojo });

  // Hoja de recibo delante de la bomba
  sombraPapel(gRecibo, -42, -14, 86, 102, 8, 4, 5);
  svgEl('rect', { x: -42, y: -14, width: 86, height: 102, rx: 8, fill: C_CAJERO.blanco, stroke: C_CAJERO.tinta, 'stroke-width': 4 }, gRecibo);
  textoSvg(gRecibo, 'RETIRO', { x: 1, y: 18, fs: 14, color: C_CAJERO.tinta });
  textoSvg(gRecibo, '-$5,000', { x: 1, y: 48, fs: 18, color: C_CAJERO.rojo, mono: true });
  textoSvg(gRecibo, 'LEGAL?', { x: 1, y: 74, fs: 14, color: C_CAJERO.rojo });

  return {
    el: g,
    actualizar({ t, qClick, qMoneda, qDetona }) {
      const yFlote = Math.sin(t * 2.4) * 5;
      const dtDet = Math.max(0, t - 5.56);
      const sacudida = qDetona > 0.01 ? Math.sin(dtDet * 42) * Math.exp(-dtDet * 2.6) * 8 : 0;
      ponerGrupo(g, { x: 345 + sacudida, y: 552 + yFlote, s: 0.92 + qDetona * 0.04, r: Math.sin(t * 1.6) * 1.2 });

      const escBtn = 1 - 0.16 * Math.sin(lim(qClick) * Math.PI);
      gBoton.setAttribute('transform', `translate(84, -46) scale(${escBtn.toFixed(3)})`);
      if (qClick > 0.2 && qMoneda < 0.3) txtEstado.textContent = 'PROCESA';
      else if (qDetona > 0.1) txtEstado.textContent = 'ALERTA';
      else txtEstado.textContent = 'LISTO';
      txtMonto.setAttribute('fill', qDetona > 0.1 ? C_CAJERO.rojo : C_CAJERO.verde);

      const tarY = -78 + qClick * 24 + Math.sin(t * 3.1) * 3;
      gTarjeta.setAttribute('transform', `translate(84, ${tarY.toFixed(1)}) rotate(${(6 + qClick * 6).toFixed(1)})`);

      const bilY = 42 + qMoneda * 52 + Math.sin(t * 2.8) * 4;
      const bilS = 0.94 + qMoneda * 0.14;
      gBilletes.setAttribute('transform', `translate(-10, ${bilY.toFixed(1)}) scale(${bilS.toFixed(3)})`);

      for (let i = 0; i < monedas.length; i += 1) {
        const ang = (i - 1.5) * 0.55;
        const dist = 36 + qMoneda * 115 + Math.sin(t * 4 + i) * 8;
        const mx = -10 + Math.sin(ang) * dist;
        const my = 125 + Math.cos(ang) * dist * 0.45 + qMoneda * 35;
        monedas[i].setAttribute('transform', `translate(${mx.toFixed(1)}, ${my.toFixed(1)}) rotate(${(t * 90 + i * 45).toFixed(0)})`);
        monedas[i].style.opacity = String((0.75 + 0.25 * qMoneda).toFixed(2));
      }

      const bomX = mezcla(28, -22, qDetona);
      const bomY = mezcla(-28, -68, qDetona);
      const bomS = mezcla(0.86, 1.38, qDetona) * (1 + 0.08 * Math.sin(t * 10) * qDetona);
      gBomba.setAttribute('transform', `translate(${bomX.toFixed(1)}, ${bomY.toFixed(1)}) scale(${bomS.toFixed(3)})`);
      const chR = 9 + Math.sin(t * 26) * 4 + qDetona * 8;
      chispa.setAttribute('r', Math.max(4, chR).toFixed(1));
      halo.setAttribute('opacity', String((qDetona * (0.35 + 0.2 * Math.sin(t * 16))).toFixed(2)));
    },
  };
}

export const beat01 = componerBeatPapel2D({
  numero: 1,
  anclas: ANCLAS,
  fondo: PALETA_POR_BEAT[1].fondo,
  titular: {
    texto: '¿SACAR SU DINERO?',
    palabraAcento: 'DINERO?',
    colorAcento: C_CAJERO.rojo,
    y: 148,
    t0: 0,
  },
  bomba: {
    texto: '¡TRAMPA!',
    fondo: C_CAJERO.rojo,
    color: C_CAJERO.blanco,
    t: 0,
    y: 290,
  },
  transicion: transicionBeatNumero(1),
  construir({ capas, ctx }) {
    const amb = poblarFondoCajero(capas, 1, { semilla: 11 });
    const cajero = armarCajeroHeroe(capas.heroe);
    const fx = crearFXPantalla(null, { ctx });
    return { amb, cajero, fx };
  },
  render(o, t, { sfx, duracion }) {
    const tClick = sfx('banco_cc0/click_suave_01', 1.51);
    const tMoneda = sfx('moneda_cae', 3.02);
    const tDetona = sfx('bomba_riser_hit', 5.56);

    o.amb.animar(t);

    const qClick = t >= tClick - 0.05 ? tramo(t, tClick - 0.05, tClick + 0.45, ease.back) : 0;
    const qMoneda = t >= tMoneda - 0.05 ? tramo(t, tMoneda - 0.05, tMoneda + 0.65, ease.out) : 0;
    const qDetona = t >= tDetona - 0.05 ? tramo(t, tDetona - 0.05, tDetona + 0.35, ease.back) : 0;

    o.cajero.actualizar({ t, qClick, qMoneda, qDetona });

    // FX pantalla sincronizado con bomba_riser_hit@5.56s (termina antes del 86% para no lavar el frame 92%)
    const p = t / duracion;
    o.fx.flash(p, { inicio: tDetona / duracion, duracion: 0.05, opacidad: 0.45 });
    o.fx.lineasImpacto(p, { inicio: tDetona / duracion, duracion: 0.16, color: C_CAJERO.rojo });
    o.fx.vigneta(qDetona * 0.48, { color: 'rgba(217,56,41,0.55)' });
  },
});
