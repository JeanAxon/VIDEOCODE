// Beat 01 — Gancho: persona acostada de lado derecho en cama con RAYOS X mostrando el ácido subiendo a la garganta.
import { componerBeatPapel2D, tramo, ease, respirarSutil, crearParticulas } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { poblarFondoSalud, PALETA_SALUD } from '../utileria/anatomiaEstomago.js';
import { crearEscenaDormirRayosX } from '../utileria/rayosXEstudio.js';

export const beat01 = componerBeatPapel2D({
  numero: 1,
  anclas: ANCLAS,
  fondo: '#0F172A',
  velos: false,
  transicion: { entra: null, sale: 'X1_EMP' },
  camara: { zoom: [0.98, 1.12], pan: [0, 8], orig: [360, 580] },
  titular: {
    texto: 'EL LADO QUE SUBE EL ÁCIDO',
    palabraAcento: 'ÁCIDO',
    colorAcento: '#FBBF24',
    relleno: '#FFFFFF',
    trazoColor: '#0F172A',
    fs: 52,
  },
  bomba: {
    texto: 'LADO DERECHO = REFLUJO',
    fondo: PALETA_SALUD.rojoAlerta,
    color: '#FFFFFF',
    fs: 42,
  },
  construir({ capas, ctx }) {
    const bg = poblarFondoSalud(capas, { modo: 'noche', semilla: 1 });
    const xray = crearEscenaDormirRayosX(capas.heroe, { x: 360, y: 585, escala: 0.96 });
    const fxFrente = crearParticulas(capas.frente, 6, 'chispa', { colores: ['#FDE047', '#FB923C'] });
    const fx = crearFXPantalla(null, { ctx });
    return { bg, xray, fxFrente, fx };
  },
  render(o, t, { duracion, tBomba }) {
    o.bg.actualizar(t);
    const reflujo = 0.55 + 0.45 * tramo(t, tBomba * 0.3, tBomba, ease.inOut);
    o.xray.actualizar({
      px: 360,
      py: 580 + 4 * respirarSutil(t, 2.6, 1),
      esc: 0.94 + 0.02 * respirarSutil(t, 2.8, 1),
      anguloDeg: 88,
      nivelY: 4,
      reflujo,
      mostrarCama: true,
      etiqueta: 'ACOSTADO: LADO DERECHO',
      colorBordeTag: '#F87171',
      tSeg: t,
    });
    o.fxFrente.poner(t, tBomba - 0.1, { origen: { x: 420, y: 540 }, vida: 1.4, vel: [100, 210], g: -60, semilla: 11 });
    o.fx.flash(tramo(t, tBomba - 0.05, Math.min(duracion, tBomba + 0.12), ease.out), { inicio: 0.1, duracion: 0.7, opacidadMax: 0.1 });
  },
});
