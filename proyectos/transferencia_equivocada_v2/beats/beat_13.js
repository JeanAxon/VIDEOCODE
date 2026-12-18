// beat_13 — «RESCATE EN 24 HORAS» · Acto 4 (#C8F5DC).
// Cronómetro 24:00 + llave dorada girando -> en tBomba se despliegan en abanico 4 medallones (1..4).
import { ease, tramo, mezcla, crearAnillo, crearRayas, crearParticulas } from '@libreria/papel2d/index.js';
import { armarBeat, poblarDecorBeat, PAL } from '../utileria/buzonV2.js';
import { dibujarCronometro, dibujarLlaveDorada, dibujarMedallonPaso } from '../utileria/componentesBuzon.js';

export const beat13 = armarBeat(13, {
  fxImpacto: true,
  sacudidaFuerte: true,
  camara: (_t, { tBomba, duracion }) => ({
    closeup: { tIni: tBomba - 0.14, tFin: duracion - 0.25, orig: [360, 580], zoom: 1.12, vuelta: true },
  }),
  construir({ capas }) {
    const decor = poblarDecorBeat(capas, { color: PAL.verde, x: 360, y: 560, radio: 225, semilla: 131 });
    const crono = dibujarCronometro(capas.medio, { texto: '24:00', color: PAL.verde });
    const llave = dibujarLlaveDorada(capas.heroe, { color: PAL.oroRealce });
    const m1 = dibujarMedallonPaso(capas.heroe, { numero: '1', etiqueta: 'PRUEBA', color: PAL.azul });
    const m2 = dibujarMedallonPaso(capas.heroe, { numero: '2', etiqueta: 'FOLIO', color: PAL.azul });
    const m3 = dibujarMedallonPaso(capas.heroe, { numero: '3', etiqueta: 'ESCRITO', color: PAL.verde });
    const m4 = dibujarMedallonPaso(capas.heroe, { numero: '4', etiqueta: 'ESCALA', color: PAL.oro });
    const anillo = crearAnillo(capas.frente, { color: PAL.verde, grosor: 8 });
    const rayas = crearRayas(capas.frente, { cantidad: 12, color: PAL.oroRealce, grosor: 6 });
    const chispas = crearParticulas(capas.frente, 16, 'chispa', { colores: [PAL.verde, PAL.oroRealce, PAL.azul] });
    return { decor, crono, llave, m1, m2, m3, m4, anillo, rayas, chispas };
  },
  render(o, t, { palabra, tBomba }) {
    o.decor.actualizar(t, tBomba);
    const tCuatro = palabra('cuatro', 0, 3.73);
    const qEnt = tramo(t, 0.08, 0.55, ease.back);
    const qAbanico = tramo(t, tCuatro - 0.2, tBomba + 0.2, ease.back);

    o.crono.actualizar({
      x: 360,
      y: mezcla(550, 480, qAbanico) + Math.sin(t * 2.2) * 4,
      s: mezcla(1.0, 0.78, qAbanico) * qEnt,
      anguloAguja: t * 140,
    });
    o.llave.poner({
      x: 360,
      y: 485 + Math.sin(t * 3) * 5,
      s: 0.9 * (1 - qAbanico * 0.25) * qEnt,
      r: -12 + Math.sin(t * 4) * 14 + qAbanico * 20,
      op: qEnt,
    });

    const meds = [
      [o.m1, 145, -10],
      [o.m2, 288, -3],
      [o.m3, 432, 3],
      [o.m4, 575, 10],
    ];
    meds.forEach(([m, fx, rot], i) => {
      const qm = tramo(t, tCuatro - 0.15 + i * 0.14, tCuatro + 0.28 + i * 0.14, ease.back);
      m.poner({
        x: mezcla(360, fx, qm),
        y: mezcla(560, 680, qm) + Math.sin(t * 2.6 + i) * 5,
        s: 0.76 * qm,
        r: rot + Math.sin(t * 2.2 + i) * 2,
        op: qm,
      });
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 580, r0: 60, r1: 260, dur: 0.45, col: PAL.verde });
    o.rayas.poner(t, tBomba - 0.02, { x: 360, y: 580, r0: 70, r1: 230, largo: 38, dur: 0.36, modo: 'explosion', col: PAL.oroRealce });
    o.chispas.poner(t, tBomba, { origen: { x: 360, y: 580 }, vel: [160, 380], ang: [0, Math.PI * 2], g: 480, vida: 0.7, giro: 360, semilla: 1313 });
  },
});
