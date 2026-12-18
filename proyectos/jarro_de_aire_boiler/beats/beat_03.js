// beat_03 — «LA CISTERNA» (Excavación bajo el patio y depósito subterráneo)
import {
  componerBeatPapel2D,
  crearAnillo,
  ease,
  tramo,
  mezcla,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA,
  titularStupy,
  poblarFondoTecnico,
  poblarMedioTecnico,
  montarMundoHidraulico,
  montarFrenteHidraulico,
} from '../utileria/casaHidraulica.js';
import { camaraHidraulica, ponerMundo, PIEZAS } from '../utileria/camaraContinua.js';
import { crearDetalleExcavacionCisterna } from '../utileria/detallesPorBeat.js';

export const beat03 = componerBeatPapel2D({
  numero: 3,
  anclas: ANCLAS,
  fondo: PALETA.pizarra,
  titular: titularStupy('LA CISTERNA', {
    palabraAcento: 'CISTERNA',
    colorAcento: PALETA.tecnico,
  }),
  bomba: false,
  subtitulos: true,
  camara: false,
  transicion: false,
  semilla: 103,

  construir({ capas }) {
    const fondo = poblarFondoTecnico(capas.fondo, 'pizarra', 103);
    const medio = poblarMedioTecnico(capas.medio, { color: PALETA.tecnico, alerta: false, semilla: 103 });
    const mundo = montarMundoHidraulico(capas.heroe, { semilla: 103 });
    const detalle = crearDetalleExcavacionCisterna(capas.heroe);
    const frente = montarFrenteHidraulico(capas.frente, {
      tipo: 'gotas',
      color: PALETA.agua,
      cantidad: 11,
      semilla: 103,
    });
    const anillo = crearAnillo(capas.frente, { color: PALETA.tecnico, grosor: 6 });
    return { fondo, medio, mundo, detalle, frente, anillo };
  },

  render(o, t, { duracion }) {
    const tGolpe = Math.min(duracion * 0.75, ANCLAS.beat_03?.sfx?.cimientos_subir?.[0] ?? 4.26);
    const cam = camaraHidraulica(3, t, duracion, { tBomba: tGolpe, punch: 0.05 });

    // Fase A: aparece la cisterna y se cierra paso directo de la calle para llenar abajo
    // Fase B (tGolpe): solidifica muros y entra el chorro desde la calle a la cisterna
    // Fase C: agua azul llena hasta el 36 % con menisco ondulante y burbujas
    const qAparece = tramo(t, 0.35, 1.45, ease.out);
    const qCierreDir = 1 - tramo(t, 0.25, 0.95, ease.out);
    const qSolida = tramo(t, tGolpe - 0.3, tGolpe + 0.35, ease.out);
    const qLlenado = tramo(t, 1.5, duracion - 0.2, ease.inOut);

    o.fondo.actualizar(t, { intensidad: 0.9 + qSolida * 0.25, cam });
    o.medio.actualizar(t, { op: 1 });

    ponerMundo(o.mundo, cam);
    o.mundo.actualizar(t, {
      caudalLlave: mezcla(0.18, 0, 1 - qCierreDir),
      presionCalle: 0.72,
      tuboDirectoActivo: qCierreDir,
      opDerivCisterna: qAparece,
      opCisterna: qAparece,
      resalteCisterna: qAparece * (1 - qSolida * 0.78),
      nivelCisterna: mezcla(0.02, 0.36, qLlenado),
    });

    o.detalle.actualizar(t, { tBomba: tGolpe, duracion, cam });
    o.frente.actualizar(t, { intensidad: 0.85 + qLlenado * 0.25 });

    const pCis = cam.aPantalla(PIEZAS.cisterna[0], PIEZAS.cisterna[1]);
    o.anillo.poner(t, tGolpe, { x: pCis.x, y: pCis.y, r0: 36, r1: 175, dur: 0.38, col: PALETA.tecnico });
  },
});
