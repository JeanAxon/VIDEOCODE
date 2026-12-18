// beat_16 — «4. ESCALA SEGÚN TU PAÍS» · Acto 4 (#C8F5DC).
// Medallón 4 + 3 tarjetas con banderas SVG limpias (México CONDUSEF, EE. UU. Disputa, Latam Denuncia) + balanza.
import { ease, tramo, mezcla, crearAnillo, crearParticulas } from '@libreria/papel2d/index.js';
import { armarBeat, poblarDecorBeat, PAL } from '../utileria/buzonV2.js';
import { dibujarMedallonPaso, dibujarBalanza, dibujarTarjetaPais } from '../utileria/componentesBuzon.js';

export const beat16 = armarBeat(16, {
  fxImpacto: true,
  sacudidaFuerte: true,
  camara: (_t, { tBomba, duracion }) => ({
    closeup: { tIni: tBomba - 0.14, tFin: duracion - 0.25, orig: [360, 580], zoom: 1.1, vuelta: true },
  }),
  construir({ capas }) {
    const decor = poblarDecorBeat(capas, { color: PAL.verde, x: 360, y: 580, radio: 225, semilla: 161 });
    const balanza = dibujarBalanza(capas.medio, { color: PAL.oro });
    const m4 = dibujarMedallonPaso(capas.heroe, { numero: '4', etiqueta: 'ESCALA', color: PAL.oro });
    const cardMX = dibujarTarjetaPais(capas.heroe, { codigo: 'MX', titulo: 'MÉXICO', subtitulo: 'CONDUSEF · QUEJA', color: PAL.verde });
    const cardUS = dibujarTarjetaPais(capas.heroe, { codigo: 'US', titulo: 'ESTADOS UNIDOS', subtitulo: 'DISPUTA FORMAL', color: PAL.azul });
    const cardLA = dibujarTarjetaPais(capas.heroe, { codigo: 'LA', titulo: 'TU PAÍS · LATAM', subtitulo: 'APROPIACIÓN INDEBIDA', color: PAL.rojo });
    const anillo = crearAnillo(capas.frente, { color: PAL.verde, grosor: 8 });
    const chispas = crearParticulas(capas.frente, 16, 'chispa', { colores: [PAL.verde, PAL.oroRealce, PAL.azul] });
    return { decor, balanza, m4, cardMX, cardUS, cardLA, anillo, chispas };
  },
  render(o, t, { palabra, tBomba }) {
    o.decor.actualizar(t, tBomba);
    const tMx = palabra('mexico', 0, 3.63);
    const tUs = palabra('estados', 0, 5.13);
    const tLa = palabra('denuncia', 0, 5.97);

    const qEnt = tramo(t, 0.08, 0.55, ease.back);
    const qMx = tramo(t, tMx - 0.35, tMx + 0.15, ease.back);
    const qUs = tramo(t, tUs - 0.35, tUs + 0.15, ease.back);
    const qLa = tramo(t, tLa - 0.25, tLa + 0.25, ease.back);

    o.m4.poner({ x: 160, y: 475 + Math.sin(t * 2.5) * 4, s: 0.76 * qEnt, r: -4, op: qEnt });
    o.balanza.actualizar({
      x: 160,
      y: 675 + Math.cos(t * 2.2) * 4,
      s: 0.7 * qEnt,
      angulo: Math.sin(t * 2.5) * 6,
    });
    o.cardMX.poner({ x: mezcla(620, 455, qMx), y: 470 + Math.sin(t * 2.4) * 3, s: 0.85 * qMx, op: qMx });
    o.cardUS.poner({ x: mezcla(620, 455, qUs), y: 595 + Math.cos(t * 2.3) * 3, s: 0.85 * qUs, op: qUs });
    o.cardLA.poner({ x: mezcla(620, 455, qLa), y: 720 + Math.sin(t * 2.6) * 3, s: 0.85 * qLa, op: qLa });

    o.anillo.poner(t, tBomba, { x: 165, y: 455, r0: 45, r1: 205, dur: 0.45, col: PAL.verde });
    o.chispas.poner(t, tBomba, { origen: { x: 360, y: 575 }, vel: [160, 370], ang: [0, Math.PI * 2], g: 460, vida: 0.68, giro: 340, semilla: 1616 });
  },
});
