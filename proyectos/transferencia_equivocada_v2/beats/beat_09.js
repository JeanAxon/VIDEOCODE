// beat_09 — «EL PROTOCOLO QUE NO SE ACTIVA» · Acto 3 (#BFD9FF).
// Tablero bancario con interruptor PROTOCOLO en OFF; luz ámbar parpadea; en tBomba cae sello APAGADO.
import { ease, tramo, mezcla, objeto, crearAnillo, crearParticulas } from '@libreria/papel2d/index.js';
import { armarBeat, poblarDecorBeat, PAL } from '../utileria/buzonV2.js';
import { dibujarSelloImpacto } from '../utileria/componentesBuzon.js';

export const beat09 = armarBeat(9, {
  fxImpacto: true,
  sacudidaFuerte: true,
  camara: (_t, { tBomba, duracion }) => ({
    closeup: { tIni: tBomba - 0.14, tFin: duracion - 0.2, orig: [360, 575], zoom: 1.12, vuelta: true },
  }),
  construir({ capas }) {
    const decor = poblarDecorBeat(capas, { color: PAL.violeta, x: 360, y: 575, radio: 225, semilla: 99 });
    const rayos = objeto(
      capas.medio,
      `<svg viewBox="0 0 420 420" width="420" height="420" style="display:block">
         <circle cx="210" cy="210" r="168" fill="none" stroke="${PAL.violeta}" stroke-width="6" stroke-dasharray="16 14" opacity="0.45"/>
       </svg>`,
      420, 420, { sombra: 0 }
    );
    const tablero = objeto(
      capas.heroe,
      `<svg viewBox="0 0 360 320" width="360" height="320" style="display:block;overflow:visible">
         <rect x="16" y="16" width="328" height="288" rx="26" fill="${PAL.acero}" stroke="${PAL.tinta}" stroke-width="6.5"/>
         <rect x="44" y="38" width="272" height="52" rx="12" fill="${PAL.papel}" stroke="${PAL.tinta}" stroke-width="4.5"/>
         <text x="180" y="73" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="26" fill="${PAL.tinta}">PROTOCOLO</text>
         <rect x="64" y="116" width="94" height="156" rx="14" fill="${PAL.tinta}"/>
         <rect x="76" y="128" width="70" height="40" rx="8" fill="${PAL.verde}" opacity="0.4"/>
         <text x="111" y="155" text-anchor="middle" font-family="JetBrains Mono, monospace" font-weight="800" font-size="22" fill="${PAL.blanco}">ON</text>
         <rect x="76" y="218" width="70" height="40" rx="8" fill="${PAL.rojo}"/>
         <text x="111" y="245" text-anchor="middle" font-family="JetBrains Mono, monospace" font-weight="800" font-size="22" fill="${PAL.blanco}">OFF</text>
         <rect class="palanca" x="68" y="206" width="86" height="28" rx="10" fill="${PAL.oroRealce}" stroke="${PAL.tinta}" stroke-width="4.5"/>
         <circle class="foco" cx="246" cy="176" r="44" fill="${PAL.oroRealce}" stroke="${PAL.tinta}" stroke-width="5.5"/>
         <rect x="194" y="236" width="104" height="34" rx="10" fill="${PAL.papel}" stroke="${PAL.tinta}" stroke-width="4"/>
         <text x="246" y="260" text-anchor="middle" font-family="JetBrains Mono, monospace" font-weight="800" font-size="20" fill="${PAL.tinta}">MANUAL</text>
       </svg>`,
      360, 320, { sombra: 9, colorSombra: PAL.tinta }
    );
    const foco = tablero.el.querySelector('.foco');
    const sello = dibujarSelloImpacto(capas.frente, { texto: 'APAGADO', color: PAL.violeta, ancho: 330 });
    const anillo = crearAnillo(capas.frente, { color: PAL.violeta, grosor: 8 });
    const chispas = crearParticulas(capas.frente, 16, 'chispa', { colores: [PAL.violeta, PAL.oroRealce, PAL.rojo] });
    return { decor, rayos, tablero, foco, sello, anillo, chispas };
  },
  render(o, t, { tBomba }) {
    o.decor.actualizar(t, tBomba);
    const qEnt = tramo(t, 0.08, 0.55, ease.back);
    const qApagado = tramo(t, tBomba - 0.14, tBomba + 0.24, ease.back);
    const parp = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 7.5));
    if (o.foco) o.foco.setAttribute('fill-opacity', parp.toFixed(2));

    o.rayos.poner({ x: 360, y: 575, s: 0.96 + 0.06 * Math.sin(t * 3), r: -t * 14, op: 0.75 });
    o.tablero.poner({
      x: 360,
      y: 575 + Math.sin(t * 2.2) * 5,
      s: 0.96 * qEnt + qApagado * 0.04,
      r: Math.sin(t * 2) * 1.3,
      op: qEnt,
    });
    o.sello.poner({
      x: 360,
      y: 685 + Math.sin(t * 3.2) * 3,
      s: mezcla(1.55, 0.94, qApagado),
      r: -6 + Math.sin(t * 2.5) * 1.5,
      op: qApagado,
    });
    o.anillo.poner(t, tBomba, { x: 360, y: 575, r0: 60, r1: 245, dur: 0.44, col: PAL.violeta });
    o.chispas.poner(t, tBomba, { origen: { x: 360, y: 575 }, vel: [160, 380], ang: [0, Math.PI * 2], g: 460, vida: 0.7, giro: 360, semilla: 909 });
  },
});
