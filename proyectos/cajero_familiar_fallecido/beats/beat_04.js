// beat_04 — «EL RETIRO FÁCIL» · Acto 1: panel + nota **** -> tarjeta entra -> cronómetro 00:30 + fajo ✓.
import { ease, tramo, mezcla, lim, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_CAJERO, PALETA_POR_BEAT, transicionBeatNumero, poblarFondoCajero,
  grupoPapel, ponerGrupo, sombraPapel, textoSvg, svgEl,
} from '../utileria/escenaCajero.js';

function armarPanelRetiro(padre) {
  const g = grupoPapel(padre, 360, 585);

  // Panel izquierdo: ranura + teclado + nota adhesiva ****
  sombraPapel(g, -270, -195, 295, 385, 22, 8, 10);
  svgEl('rect', { x: -270, y: -195, width: 295, height: 385, rx: 22, fill: '#DCE4EE', stroke: C_CAJERO.tinta, 'stroke-width': 6.5 }, g);
  svgEl('rect', { x: -244, y: -165, width: 170, height: 34, rx: 10, fill: C_CAJERO.tinta }, g);
  svgEl('rect', { x: -230, y: -152, width: 142, height: 8, rx: 4, fill: C_CAJERO.verde }, g);

  // Teclado 3x2 + visor PIN
  svgEl('rect', { x: -244, y: -20, width: 170, height: 48, rx: 10, fill: C_CAJERO.tinta }, g);
  const txtPin = textoSvg(g, '____', { x: -159, y: 15, fs: 34, color: '#2EE588', mono: true });
  for (let r = 0; r < 2; r += 1) {
    for (let c = 0; c < 3; c += 1) {
      svgEl('rect', { x: -236 + c * 52, y: 46 + r * 48, width: 42, height: 38, rx: 8, fill: C_CAJERO.blanco, stroke: C_CAJERO.tinta, 'stroke-width': 3.5 }, g);
    }
  }

  // Nota adhesiva amarilla ****
  const gNota = svgEl('g', { transform: 'translate(-22, -135) rotate(7)' }, g);
  sombraPapel(gNota, -54, -44, 108, 88, 8, 4, 5);
  svgEl('rect', { x: -54, y: -44, width: 108, height: 88, rx: 8, fill: '#FFE26A', stroke: C_CAJERO.tinta, 'stroke-width': 4 }, gNota);
  textoSvg(gNota, 'CLAVE', { x: 0, y: -14, fs: 16, color: C_CAJERO.cafe });
  textoSvg(gNota, '****', { x: 0, y: 24, fs: 32, color: C_CAJERO.tinta, mono: true });

  // Tarjeta entrando hacia la ranura
  const gTarjeta = svgEl('g', {}, g);
  sombraPapel(gTarjeta, -56, 0, 112, 138, 12, 4, 5);
  svgEl('rect', { x: -56, y: 0, width: 112, height: 138, rx: 12, fill: C_CAJERO.azul, stroke: C_CAJERO.tinta, 'stroke-width': 5 }, gTarjeta);
  svgEl('rect', { x: -38, y: 22, width: 30, height: 22, rx: 4, fill: C_CAJERO.oro, stroke: C_CAJERO.tinta, 'stroke-width': 2.5 }, gTarjeta);
  textoSvg(gTarjeta, 'BANCO', { x: 0, y: 106, fs: 18, color: C_CAJERO.blanco });

  // Panel derecho: Cronómetro 00:30 + fajo limpio con palomita verde
  const gReloj = svgEl('g', { transform: 'translate(160, -88)' }, g);
  sombraPapel(gReloj, -92, -92, 184, 184, 92, 6, 8);
  svgEl('circle', { cx: 0, cy: 0, r: 92, fill: C_CAJERO.blanco, stroke: C_CAJERO.tinta, 'stroke-width': 6.5 }, gReloj);
  const arcoReloj = svgEl('circle', { cx: 0, cy: 0, r: 74, fill: 'none', stroke: C_CAJERO.ambar, 'stroke-width': 12, 'stroke-dasharray': '465', 'stroke-dashoffset': '465', transform: 'rotate(-90)' }, gReloj);
  const txtReloj = textoSvg(gReloj, '00:00', { x: 0, y: 12, fs: 36, color: C_CAJERO.tinta, mono: true });

  const gBandeja = svgEl('g', { transform: 'translate(160, 105)' }, g);
  svgEl('rect', { x: -102, y: -56, width: 204, height: 112, rx: 16, fill: '#DCE4EE', stroke: C_CAJERO.tinta, 'stroke-width': 4, 'stroke-dasharray': '10 6' }, gBandeja);
  textoSvg(gBandeja, 'DISPENSADOR', { x: 0, y: 6, fs: 18, color: C_CAJERO.gris });

  const gFajo = svgEl('g', { transform: 'translate(160, 105)', opacity: 0 }, g);
  sombraPapel(gFajo, -102, -62, 204, 124, 16, 6, 8);
  svgEl('rect', { x: -102, y: -62, width: 204, height: 124, rx: 16, fill: C_CAJERO.verde, stroke: C_CAJERO.tinta, 'stroke-width': 6 }, gFajo);
  svgEl('rect', { x: -24, y: -62, width: 48, height: 124, fill: C_CAJERO.ambarClaro, stroke: C_CAJERO.tinta, 'stroke-width': 4 }, gFajo);
  textoSvg(gFajo, '$5,000', { x: 0, y: 10, fs: 30, color: C_CAJERO.tinta, mono: true });
  const gCheck = svgEl('g', { transform: 'translate(84, -52)' }, gFajo);
  svgEl('circle', { cx: 0, cy: 0, r: 30, fill: C_CAJERO.verde, stroke: C_CAJERO.tinta, 'stroke-width': 5 }, gCheck);
  svgEl('path', { d: 'M-12,0 L-3,10 L14,-10', fill: 'none', stroke: C_CAJERO.blanco, 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, gCheck);

  return { el: g, txtPin, gNota, gTarjeta, gReloj, arcoReloj, txtReloj, gFajo, gCheck };
}

export const beat04 = componerBeatPapel2D({
  numero: 4,
  anclas: ANCLAS,
  fondo: PALETA_POR_BEAT[4].fondo,
  titular: {
    texto: 'EL RETIRO FÁCIL',
    palabraAcento: 'FÁCIL',
    colorAcento: C_CAJERO.verde,
    y: 148,
  },
  bomba: {
    texto: '30 SEG',
    fondo: C_CAJERO.verde,
    color: C_CAJERO.blanco,
    t: 4.77,
    y: 290,
  },
  transicion: transicionBeatNumero(4),
  construir({ capas }) {
    const amb = poblarFondoCajero(capas, 4, { semilla: 44 });
    const panel = armarPanelRetiro(capas.heroe);
    return { amb, panel };
  },
  render(o, t, { sfx }) {
    const tPop = sfx('banco_cc0/pop_01', 0.04);
    const tEncaje = sfx('encaje_pvc', 1.39);
    const tTick = sfx('banco_cc0/tick_cuenta_01', 4.77);
    const tOk = sfx('banco_cc0/ui_confirmar_01', 6.70);

    o.amb.animar(t);

    const qEnt = tramo(t, tPop, tPop + 0.45, ease.back);
    const qEnc = tramo(t, tEncaje - 0.05, tEncaje + 0.6, ease.back);
    const qCrono = tramo(t, tTick - 0.05, tOk, ease.lineal);
    const qOk = tramo(t, tOk - 0.05, tOk + 0.42, ease.back);

    ponerGrupo(o.panel.el, { x: 360, y: 590 + Math.sin(t * 2.0) * 4, s: qEnt });

    // Tarjeta entra a la ranura en F2
    const tarY = mezcla(-62, -148, qEnc);
    o.panel.gTarjeta.setAttribute('transform', `translate(-159, ${tarY.toFixed(1)}) scale(${(1 - qEnc * 0.28).toFixed(3)})`);
    o.panel.gTarjeta.style.opacity = String(lim(1 - qEnc * 0.72).toFixed(2));

    const dig = Math.floor(tramo(t, tEncaje + 0.3, tTick - 0.2, ease.lineal) * 4);
    o.panel.txtPin.textContent = '*'.repeat(dig) + '_'.repeat(4 - dig);
    o.panel.gNota.setAttribute('transform', `translate(-22, -135) rotate(${(7 + Math.sin(t * 3) * 3).toFixed(1)})`);

    // Cronómetro avanza 00:00 -> 00:30 en F3
    const segs = Math.min(30, Math.round(qCrono * 30));
    o.panel.txtReloj.textContent = `00:${String(segs).padStart(2, '0')}`;
    o.panel.arcoReloj.setAttribute('stroke-dashoffset', (465 * (1 - qCrono)).toFixed(1));
    const pulsoReloj = 0.85 + 0.15 * qCrono + Math.sin(t * 6) * 0.03 * qCrono;
    o.panel.gReloj.setAttribute('transform', `translate(160, -88) scale(${pulsoReloj.toFixed(3)})`);

    // Fajo y palomita verde salen en F3 (sin fantasma antes de tOk)
    const fajoY = mezcla(165, 105, qOk) + Math.sin(t * 3.2) * 4 * qOk;
    o.panel.gFajo.setAttribute('transform', `translate(160, ${fajoY.toFixed(1)}) scale(${(0.75 + 0.28 * qOk).toFixed(3)})`);
    o.panel.gFajo.style.opacity = String(t >= tOk - 0.04 ? qOk.toFixed(2) : '0');
    o.panel.gCheck.setAttribute('transform', `translate(84, -52) scale(${(qOk * (1 + 0.08 * Math.sin(t * 7))).toFixed(3)})`);
  },
});
