// Beat 03 — Persona inclinándose con rayos X: la entrada del esófago está de lado.
import { componerBeatPapel2D, tramo, ease, respirarSutil, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { poblarFondoSalud } from '../utileria/anatomiaEstomago.js';
import { crearEscenaDormirRayosX } from '../utileria/rayosXEstudio.js';

export const beat03 = componerBeatPapel2D({
  numero: 3,
  anclas: ANCLAS,
  fondo: '#0F172A',
  velos: false,
  transicion: secuenciaTransiciones(2, { semilla: 3 }),
  camara: { zoom: [0.96, 1.06], rot: [-1.8, 1.8], orig: [360, 595] },
  titular: {
    texto: 'LA PUERTA ESTÁ DE LADO',
    palabraAcento: 'LADO',
    colorAcento: '#FBBF24',
    relleno: '#FFFFFF',
    trazoColor: '#0F172A',
    fs: 50,
  },
  bomba: {
    texto: 'GRAVEDAD DECIDE TODO',
    fondo: '#D97706',
    color: '#0F172A',
    fs: 42,
  },
  construir({ capas }) {
    const bg = poblarFondoSalud(capas, { modo: 'noche', semilla: 3 });
    const xray = crearEscenaDormirRayosX(capas.heroe, { x: 360, y: 600, escala: 0.9 });
    return { bg, xray };
  },
  render(o, t, { duracion }) {
    o.bg.actualizar(t);
    const u = tramo(t, 0.25, duracion * 0.9, ease.inOut);
    const ang = -58 * Math.sin(u * Math.PI * 2);
    const reflujo = Math.max(0, (ang - 14) / 44) * 0.65;
    o.xray.actualizar({
      px: 360,
      py: 600 + 3 * respirarSutil(t, 2.5, 1),
      esc: 0.9,
      anguloDeg: ang,
      nivelY: 10,
      reflujo,
      mostrarCama: false,
      etiqueta: ang > 15 ? 'INCLINADO: LADO DERECHO' : ang < -15 ? 'INCLINADO: LADO IZQUIERDO' : 'DE PIE: EQUILIBRIO',
      colorBordeTag: ang > 15 ? '#F87171' : '#34D399',
      tSeg: t,
    });
  },
});
