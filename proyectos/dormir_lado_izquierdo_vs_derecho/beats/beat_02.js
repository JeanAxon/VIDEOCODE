// Beat 02 — Persona de pie con rayos X: estómago real en forma de J dentro del abdomen.
import { componerBeatPapel2D, tramo, ease, respirarSutil, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { poblarFondoSalud } from '../utileria/anatomiaEstomago.js';
import { crearEscenaDormirRayosX } from '../utileria/rayosXEstudio.js';

export const beat02 = componerBeatPapel2D({
  numero: 2,
  anclas: ANCLAS,
  fondo: '#0F172A',
  velos: false,
  transicion: secuenciaTransiciones(1, { semilla: 2 }),
  camara: { zoom: [0.95, 1.08], pan: [0, 4], orig: [360, 585] },
  titular: {
    texto: 'TU ESTÓMAGO EN FORMA DE J',
    palabraAcento: 'FORMA DE J',
    colorAcento: '#34D399',
    relleno: '#FFFFFF',
    trazoColor: '#0F172A',
    fs: 48,
  },
  bomba: {
    texto: 'CURVA EN LETRA J',
    fondo: '#0284C7',
    color: '#FFFFFF',
    fs: 44,
  },
  construir({ capas }) {
    const bg = poblarFondoSalud(capas, { modo: 'noche', semilla: 2 });
    const xray = crearEscenaDormirRayosX(capas.heroe, { x: 360, y: 605, escala: 0.92 });
    return { bg, xray };
  },
  render(o, t, { tBomba }) {
    o.bg.actualizar(t);
    const esc = 0.88 + 0.05 * tramo(t, tBomba - 0.2, tBomba + 0.3, ease.back) + 0.02 * respirarSutil(t, 2.5, 1);
    o.xray.actualizar({
      px: 360,
      py: 608,
      esc,
      anguloDeg: Math.sin(t * 1.4) * 4,
      nivelY: 22,
      reflujo: 0,
      mostrarCama: false,
      etiqueta: 'DE PIE: ÁCIDO EN EL FONDO',
      colorBordeTag: '#34D399',
      tSeg: t,
    });
  },
});
