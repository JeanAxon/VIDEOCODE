// Beat 07 — La prueba de 5 segundos: la persona GIRA en la cama de lado derecho a izquierdo con rayos X en vivo.
import { componerBeatPapel2D, tramo, ease, respirarSutil, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { poblarFondoSalud, PALETA_SALUD } from '../utileria/anatomiaEstomago.js';
import { crearEscenaDormirRayosX } from '../utileria/rayosXEstudio.js';

export const beat07 = componerBeatPapel2D({
  numero: 7,
  anclas: ANCLAS,
  fondo: '#0F172A',
  velos: false,
  transicion: secuenciaTransiciones(6, { semilla: 7 }),
  camara: { zoom: [0.98, 1.04], rot: [1.5, -1.5], orig: [360, 585] },
  titular: {
    texto: 'LA PRUEBA DE 5 SEGUNDOS',
    palabraAcento: '5 SEGUNDOS',
    colorAcento: '#34D399',
    relleno: '#FFFFFF',
    trazoColor: '#0F172A',
    fs: 48,
  },
  bomba: {
    texto: 'GIRA A LA IZQUIERDA',
    fondo: PALETA_SALUD.verdeOk,
    color: '#FFFFFF',
    fs: 42,
  },
  construir({ capas, ctx }) {
    const bg = poblarFondoSalud(capas, { modo: 'noche', semilla: 7 });
    const xray = crearEscenaDormirRayosX(capas.heroe, { x: 360, y: 585, escala: 0.94 });
    const fx = crearFXPantalla(null, { ctx });
    return { bg, xray, fx };
  },
  render(o, t, { duracion, tBomba }) {
    o.bg.actualizar(t);
    const u = tramo(t, duracion * 0.2, duracion * 0.72, ease.inOut);
    const ang = 88 - 176 * u;
    const reflujo = Math.max(0, 1 - u * 1.45);
    o.xray.actualizar({
      px: 360,
      py: 585 + 3 * respirarSutil(t, 2.5, 1),
      esc: 0.94,
      anguloDeg: ang,
      nivelY: 4 + u * 18,
      reflujo,
      mostrarCama: true,
      etiqueta: u > 0.55 ? 'ALIVIO: LADO IZQUIERDO' : 'GIRANDO EN LA CAMA...',
      colorBordeTag: u > 0.55 ? '#34D399' : '#FBBF24',
      tSeg: t,
    });
    o.fx.vigneta(0.14);
    o.fx.flash(tramo(t, tBomba - 0.04, tBomba + 0.14), { inicio: 0.1, duracion: 0.7, opacidadMax: 0.1 });
  },
});
