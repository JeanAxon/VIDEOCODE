// beat_07 — «CONECTAS LA BOMBA» (Bomba centrífuga succionando agua y empujando arriba)
import {
  componerBeatPapel2D,
  crearAnillo,
  crearRayas,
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
import { crearDetalleBombaCentrifuga } from '../utileria/detallesPorBeat.js';

export const beat07 = componerBeatPapel2D({
  numero: 7,
  anclas: ANCLAS,
  fondo: PALETA.pizarra,
  titular: titularStupy('CONECTAS LA BOMBA', {
    palabraAcento: 'BOMBA',
    colorAcento: PALETA.agua,
  }),
  bomba: false,
  subtitulos: true,
  camara: false,
  transicion: false,
  semilla: 107,

  construir({ capas }) {
    const fondo = poblarFondoTecnico(capas.fondo, 'pizarra', 107);
    const medio = poblarMedioTecnico(capas.medio, { color: PALETA.agua, alerta: false, semilla: 107 });
    const mundo = montarMundoHidraulico(capas.heroe, { semilla: 107 });
    const detalle = crearDetalleBombaCentrifuga(capas.heroe);
    const frente = montarFrenteHidraulico(capas.frente, {
      tipo: 'gotas',
      color: PALETA.agua,
      cantidad: 11,
      semilla: 107,
    });
    const anillo = crearAnillo(capas.frente, { color: PALETA.agua, grosor: 6 });
    const rayas = crearRayas(capas.frente, { cantidad: 8, color: PALETA.tecnico, grosor: 4 });
    return { fondo, medio, mundo, detalle, frente, anillo, rayas };
  },

  render(o, t, { duracion }) {
    const tGolpe = Math.min(duracion * 0.45, ANCLAS.beat_07?.sfx?.clank_metal?.[0] ?? 1.60);
    const tEmpuja = Math.min(duracion * 0.78, ANCLAS.beat_07?.sfx?.agua_chorro?.[0] ?? 4.08);
    const cam = camaraHidraulica(7, t, duracion, { tBomba: tEmpuja, punch: 0.055 });

    // Fase A: aparece la bomba en la losa y cae el tubo de succión
    // Fase B: arranca impulsor, succiona agua y empuja hacia arriba
    // Fase C: flujo sostenido subiendo por la tubería
    const qBomba = tramo(t, 0.25, tGolpe, ease.back);
    const qSuc = tramo(t, Math.max(0.4, tGolpe - 0.1), tGolpe + 0.55, ease.out);
    const qEmpuja = tramo(t, tGolpe + 0.3, tEmpuja + 0.35, ease.out);

    o.fondo.actualizar(t, { intensidad: 0.9 + qEmpuja * 0.35, cam });
    o.medio.actualizar(t, { op: 1 });

    ponerMundo(o.mundo, cam);
    o.mundo.actualizar(t, {
      caudalLlave: mezcla(0, 0.85, qEmpuja),
      presionCalle: 0.65,
      tuboDirectoActivo: 0,
      opDerivCisterna: 1,
      opCisterna: 1,
      nivelCisterna: 0.82 - qEmpuja * 0.06,
      opFlotadorMec: 1,
      opBomba: qBomba,
      velImpulsor: mezcla(0.4, 6.2, qEmpuja),
      opSuccion: qSuc,
      sentidoSuccion: qEmpuja > 0.1 ? 1 : 0,
      nivelColumnaSuccion: qSuc,
      opDirectoCasa: qEmpuja,
      flujoDirectoCasa: qEmpuja,
      opSubida: 0,
      flujoSubida: 0,
      opBajante: 0,
      flujoBajante: 0,
    });

    o.detalle.actualizar(t, { tBomba: tEmpuja, duracion, cam });
    o.frente.actualizar(t, { intensidad: 0.88 + qEmpuja * 0.35 });

    const pBomba = cam.aPantalla(PIEZAS.bomba[0], PIEZAS.bomba[1]);
    o.anillo.poner(t, tEmpuja, { x: pBomba.x, y: pBomba.y, r0: 26, r1: 155, dur: 0.36, col: PALETA.agua });
    o.rayas.poner(t, tEmpuja, { x: pBomba.x, y: pBomba.y, r0: 42, r1: 145, largo: 26, dur: 0.28, col: PALETA.tecnico });
  },
});
