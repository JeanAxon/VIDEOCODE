// beat_21 — «LE FALTA ALTURA» (Se eleva la torre del tinaco y el chorro de arriba cobra fuerza)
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
import { crearDetalleAlturaTinaco } from '../utileria/detallesPorBeat.js';

export const beat21 = componerBeatPapel2D({
  numero: 21,
  anclas: ANCLAS,
  fondo: PALETA.pizarra,
  titular: titularStupy('LE FALTA ALTURA', {
    palabraAcento: 'ALTURA',
    colorAcento: PALETA.tecnico,
  }),
  bomba: false,
  subtitulos: true,
  camara: false,
  transicion: false,
  semilla: 121,

  construir({ capas }) {
    const fondo = poblarFondoTecnico(capas.fondo, 'pizarra', 121);
    const medio = poblarMedioTecnico(capas.medio, { color: PALETA.tecnico, alerta: false, semilla: 121 });
    const mundo = montarMundoHidraulico(capas.heroe, { semilla: 121 });
    const detalle = crearDetalleAlturaTinaco(capas.heroe);
    const frente = montarFrenteHidraulico(capas.frente, {
      tipo: 'gotas',
      color: PALETA.agua,
      cantidad: 11,
      semilla: 121,
    });
    const anillo = crearAnillo(capas.frente, { color: PALETA.tecnico, grosor: 6 });
    return { fondo, medio, mundo, detalle, frente, anillo };
  },

  render(o, t, { duracion }) {
    const tSube = Math.min(duracion * 0.76, ANCLAS.beat_21?.sfx?.cimientos_subir?.[0] ?? 5.50);
    const cam = camaraHidraulica(21, t, duracion, { tBomba: tSube, punch: 0.055 });

    // Fase A: la regadera superior sale débil con la torre baja
    // Fase B (tSube): la torre del tinaco se eleva +56 px
    // Fase C: el chorro de la regadera del 2º piso cobra fuerza estable
    const qEleva = tramo(t, Math.max(0.8, tSube - 0.9), tSube + 0.35, ease.inOut);

    o.fondo.actualizar(t, { intensidad: 0.92 + qEleva * 0.3, cam });
    o.medio.actualizar(t, { op: 1 });

    ponerMundo(o.mundo, cam);
    o.mundo.actualizar(t, {
      caudalLlave: 0.94,
      presionCalle: 0.78,
      tuboDirectoActivo: 0,
      opDerivCisterna: 1,
      opCisterna: 1,
      nivelCisterna: 0.78,
      opFlotadorMec: 1,
      opFlotadorCis: 1,
      opBomba: 1,
      velImpulsor: 4.8,
      opSuccion: 1,
      sentidoSuccion: 1,
      nivelColumnaSuccion: 1,
      opPichancha: 1,
      opSubida: 1,
      flujoSubida: 1,
      opTinaco: 1,
      nivelTinaco: 0.86,
      alturaTorreExtra: mezcla(0, 56, qEleva),
      opFlotadorTin: 1,
      opBajante: 1,
      flujoBajante: 1,
      opRegaderas: 1,
      fuerzaRegadera2: mezcla(0.24, 0.95, qEleva),
      fuerzaRegadera1: 0.96,
      temperaturaRegadera: 0.85,
      opBoiler: 1,
      flamaBoiler: 1.0,
      hervorBoiler: 0.9,
      opJarro: 1,
      vaporJarro: 0.9,
      opFlechasAltura: 1 - qEleva * 0.3,
    });

    o.detalle.actualizar(t, { tBomba: tSube, duracion, cam });
    o.frente.actualizar(t, { intensidad: 0.92 + qEleva * 0.25 });

    const pTin = cam.aPantalla(PIEZAS.tinaco[0], PIEZAS.tinaco[1] - 40);
    o.anillo.poner(t, tSube, { x: pTin.x, y: pTin.y, r0: 30, r1: 165, dur: 0.38, col: PALETA.tecnico });
  },
});
