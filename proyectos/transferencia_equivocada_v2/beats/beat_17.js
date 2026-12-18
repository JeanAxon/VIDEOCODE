// beat_17 — «DIEZ SEGUNDOS QUE TE SALVAN» · Acto 5 (#B9F2D4).
// Cronómetro 00:10 + sobre con $500 -> en tBomba se despliega escudo verde 10 SEG protegiendo el envío.
import { ease, tramo, mezcla, crearAnillo, crearRayas, crearParticulas } from '@libreria/papel2d/index.js';
import { armarBeat, poblarDecorBeat, PAL } from '../utileria/buzonV2.js';
import { dibujarCronometro, dibujarSobreEfectivo, dibujarEscudo } from '../utileria/componentesBuzon.js';

export const beat17 = armarBeat(17, {
  fxImpacto: true,
  sacudidaFuerte: true,
  camara: (_t, { tBomba, duracion }) => ({
    closeup: { tIni: tBomba - 0.14, tFin: duracion - 0.25, orig: [360, 580], zoom: 1.12, vuelta: true },
  }),
  construir({ capas }) {
    const decor = poblarDecorBeat(capas, { color: PAL.verde, x: 360, y: 580, radio: 225, semilla: 171 });
    const crono = dibujarCronometro(capas.medio, { texto: '00:10', color: PAL.verde });
    const sobre = dibujarSobreEfectivo(capas.heroe, { monto: '$500', colorSello: PAL.verde });
    const escudo = dibujarEscudo(capas.heroe, { texto: '10 SEG', color: PAL.verde });
    const anillo = crearAnillo(capas.frente, { color: PAL.verde, grosor: 8 });
    const rayas = crearRayas(capas.frente, { cantidad: 12, color: PAL.oroRealce, grosor: 6 });
    const chispas = crearParticulas(capas.frente, 18, 'papel', { colores: [PAL.verde, PAL.oroRealce, PAL.menta] });
    return { decor, crono, sobre, escudo, anillo, rayas, chispas };
  },
  render(o, t, { tBomba }) {
    o.decor.actualizar(t, tBomba);
    const qEnt = tramo(t, 0.08, 0.55, ease.back);
    const qEscudo = tramo(t, tBomba - 0.14, tBomba + 0.28, ease.back);

    o.crono.actualizar({
      x: mezcla(360, 215, qEscudo),
      y: 475 + Math.sin(t * 2.5) * 5,
      s: mezcla(0.95, 0.78, qEscudo) * qEnt,
      anguloAguja: t * 180,
    });
    o.sobre.actualizar({
      x: mezcla(360, 235, qEscudo),
      y: 665 + Math.cos(t * 2.4) * 5,
      s: 0.85 * qEnt,
      r: -3 + Math.sin(t * 2) * 1.5,
      op: qEnt,
      billeteSal: 0.45,
    });
    o.escudo.poner({
      x: mezcla(580, 465, qEscudo),
      y: 575 + Math.sin(t * 2.8) * 6,
      s: 1.05 * qEscudo,
      r: Math.sin(t * 2.2) * 2,
      op: qEscudo,
    });

    o.anillo.poner(t, tBomba, { x: 465, y: 575, r0: 55, r1: 245, dur: 0.45, col: PAL.verde });
    o.rayas.poner(t, tBomba - 0.02, { x: 465, y: 575, r0: 65, r1: 215, largo: 38, dur: 0.36, modo: 'explosion', col: PAL.oroRealce });
    o.chispas.poner(t, tBomba, { origen: { x: 465, y: 575 }, vel: [160, 390], ang: [0, Math.PI * 2], g: 480, vida: 0.75, giro: 360, semilla: 1717 });
  },
});
