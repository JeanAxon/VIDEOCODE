// Beat 05 — Persona acostada sobre su lado IZQUIERDO en la cama + rayos X: bolsillo curvo y garganta despejada.
import { componerBeatPapel2D, tramo, ease, respirarSutil, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { poblarFondoSalud, PALETA_SALUD } from '../utileria/anatomiaEstomago.js';
import { crearEscenaDormirRayosX } from '../utileria/rayosXEstudio.js';

export const beat05 = componerBeatPapel2D({
  numero: 5,
  anclas: ANCLAS,
  fondo: '#0F1F1A',
  velos: false,
  transicion: secuenciaTransiciones(4, { semilla: 5 }),
  camara: { zoom: [1.08, 0.95], pullBack: true, orig: [360, 585] },
  titular: {
    texto: 'EL BOLSILLO DEL LADO IZQUIERDO',
    palabraAcento: 'IZQUIERDO',
    colorAcento: '#34D399',
    relleno: '#FFFFFF',
    trazoColor: '#0F172A',
    fs: 46,
  },
  bomba: {
    texto: 'PUERTA DESPEJADA',
    fondo: PALETA_SALUD.verdeOk,
    color: '#FFFFFF',
    fs: 46,
  },
  construir({ capas }) {
    const bg = poblarFondoSalud(capas, { modo: 'noche', semilla: 5 });
    const xray = crearEscenaDormirRayosX(capas.heroe, { x: 360, y: 585, escala: 0.96 });
    return { bg, xray };
  },
  render(o, t) {
    o.bg.actualizar(t);
    const giro = -28 - 60 * tramo(t, 0.1, 1.0, ease.inOut);
    o.xray.actualizar({
      px: 360,
      py: 585 + 4 * respirarSutil(t, 2.8, 1),
      esc: 0.96,
      anguloDeg: giro,
      nivelY: 22,
      reflujo: 0,
      mostrarCama: true,
      etiqueta: 'IZQUIERDO: ÁCIDO CONTENIDO',
      colorBordeTag: '#34D399',
      tSeg: t,
    });
  },
});
