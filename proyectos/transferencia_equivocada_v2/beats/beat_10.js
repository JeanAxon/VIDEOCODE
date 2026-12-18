// beat_10 — «CUENTA FANTASMA VS. REAL» · Acto 3 (#BFD9FF).
// Escena dividida: izq buzón fantasma punteado donde el sobre rebota; der buzón sólido que lo encierra.
import { ease, tramo, mezcla, objeto, crearAnillo, crearParticulas } from '@libreria/papel2d/index.js';
import { armarBeat, poblarDecorBeat, PAL } from '../utileria/buzonV2.js';
import { dibujarBuzonMetalico, dibujarSobreEfectivo } from '../utileria/componentesBuzon.js';

export const beat10 = armarBeat(10, {
  fxImpacto: true,
  camara: (_t, { tBomba, duracion }) => ({
    closeup: { tIni: tBomba - 0.14, tFin: duracion - 0.2, orig: [490, 590], zoom: 1.12, vuelta: true },
  }),
  construir({ capas }) {
    const decor = poblarDecorBeat(capas, { color: PAL.azul, x: 360, y: 575, radio: 225, semilla: 101 });
    const vs = objeto(
      capas.medio,
      `<svg viewBox="0 0 84 440" width="84" height="440" style="display:block">
         <line x1="42" y1="10" x2="42" y2="430" stroke="${PAL.acero}" stroke-width="5" stroke-dasharray="14 12" opacity="0.5"/>
         <circle cx="42" cy="220" r="32" fill="${PAL.oroRealce}" stroke="${PAL.tinta}" stroke-width="4.5"/>
         <text x="42" y="230" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="24" fill="${PAL.tinta}">VS</text>
       </svg>`,
      84, 440, { sombra: 0 }
    );
    const buzonFantasma = dibujarBuzonMetalico(capas.heroe, {
      colorCuerpo: PAL.gris, colorPuerta: '#94A3B8', etiqueta: 'NO EXISTE', fantasma: true,
    });
    const buzonReal = dibujarBuzonMetalico(capas.heroe, {
      colorCuerpo: PAL.acero, colorPuerta: '#334155', etiqueta: 'SÍ EXISTE',
    });
    const sobreIzq = dibujarSobreEfectivo(capas.heroe, { monto: '$500', colorSello: PAL.verde });
    const sobreDer = dibujarSobreEfectivo(capas.heroe, { monto: '$500', colorSello: PAL.rojo });
    const anillo = crearAnillo(capas.frente, { color: PAL.rojo, grosor: 7 });
    const chispas = crearParticulas(capas.frente, 14, 'chispa', { colores: [PAL.rojo, PAL.oroRealce, PAL.azul] });
    return { decor, vs, buzonFantasma, buzonReal, sobreIzq, sobreDer, anillo, chispas };
  },
  render(o, t, { palabra, tBomba }) {
    o.decor.actualizar(t, tBomba);
    const tRebota = palabra('rebota', 0, 2.37);
    const qEnt = tramo(t, 0.1, 0.55, ease.out);
    const qReb = tramo(t, tRebota - 0.2, tRebota + 0.8, ease.out);
    const qAtrap = tramo(t, tBomba - 0.15, tBomba + 0.25, ease.back);

    o.vs.poner({ x: 360, y: 580, s: qEnt, op: qEnt });
    o.buzonFantasma.actualizar({
      x: 205,
      y: 625 + Math.sin(t * 2.5) * 6,
      s: 0.72 * qEnt,
      r: -3 + Math.sin(t * 2) * 1.5,
      op: 0.85 * qEnt,
    });
    const rebY = qReb < 0.5 ? mezcla(450, 560, qReb * 2) : mezcla(560, 420, (qReb - 0.5) * 2);
    o.sobreIzq.actualizar({
      x: 205 - qReb * 25,
      y: rebY + Math.sin(t * 4) * 5,
      s: 0.56 * qEnt,
      r: mezcla(-8, 12, qReb),
      op: qEnt,
      billeteSal: 0.5,
    });

    const qEntraDer = tramo(t, tBomba - 0.45, tBomba, ease.in);
    o.buzonReal.actualizar({
      x: 510,
      y: 625 + Math.cos(t * 2.4) * 5,
      s: 0.74 * qEnt + qAtrap * 0.04,
      r: 2 + Math.sin(t * 2.1) * 1.4,
      candado: qAtrap,
      cerrojos: qAtrap,
      bandera: qAtrap,
    });
    o.sobreDer.actualizar({
      x: 510,
      y: mezcla(430, 585, qEntraDer),
      s: mezcla(0.56, 0.2, qEntraDer),
      r: 4,
      op: t < tBomba + 0.1 ? 1 - qEntraDer * 0.9 : 0,
      billeteSal: 0.3,
    });
    o.anillo.poner(t, tBomba, { x: 510, y: 625, r0: 45, r1: 195, dur: 0.44, col: PAL.rojo });
    o.chispas.poner(t, tBomba, { origen: { x: 510, y: 625 }, vel: [150, 360], ang: [0, Math.PI * 2], g: 460, vida: 0.65, giro: 340, semilla: 1010 });
  },
});
