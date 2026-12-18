// beat_10 — «LA ALTURA EMPUJA» (Columna vertical de agua y presión por gravedad)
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
import { crearDetalleColumnaPresion } from '../utileria/detallesPorBeat.js';

export const beat10 = componerBeatPapel2D({
  numero: 10,
  anclas: ANCLAS,
  fondo: PALETA.pizarra,
  titular: titularStupy('LA ALTURA EMPUJA', {
    palabraAcento: 'ALTURA',
    colorAcento: PALETA.tecnico,
  }),
  bomba: false,
  subtitulos: true,
  camara: false,
  transicion: false,
  semilla: 110,

  construir({ capas }) {
    const fondo = poblarFondoTecnico(capas.fondo, 'pizarra', 110);
    const medio = poblarMedioTecnico(capas.medio, { color: PALETA.tecnico, alerta: false, semilla: 110 });
    const mundo = montarMundoHidraulico(capas.heroe, { semilla: 110 });
    const detalle = crearDetalleColumnaPresion(capas.heroe);
    const frente = montarFrenteHidraulico(capas.frente, {
      tipo: 'gotas',
      color: PALETA.agua,
      cantidad: 11,
      semilla: 110,
    });
    const anillo = crearAnillo(capas.frente, { color: PALETA.tecnico, grosor: 6 });
    return { fondo, medio, mundo, detalle, frente, anillo };
  },

  render(o, t, { duracion }) {
    const tGolpe = Math.min(duracion * 0.65, ANCLAS.beat_10?.sfx?.agua_chorro?.[0] ?? 2.66);
    const cam = camaraHidraulica(10, t, duracion, { tBomba: tGolpe, punch: 0.05 });

    // Fase A: encuadra tinaco arriba y regaderas abajo
    // Fase B (tGolpe): aparecen las flechas amarillas de columna de agua
    // Fase C: chorro firme abajo mientras el nivel oscila
    const qFlechas = tramo(t, Math.max(0.4, tGolpe - 0.5), tGolpe + 0.35, ease.out);

    o.fondo.actualizar(t, { intensidad: 0.92 + qFlechas * 0.25, cam });
    o.medio.actualizar(t, { op: 1 });

    ponerMundo(o.mundo, cam);
    void mezcla;
    o.mundo.actualizar(t, {
      caudalLlave: 0.96,
      presionCalle: 0.65,
      tuboDirectoActivo: 0,
      opDerivCisterna: 1,
      opCisterna: 1,
      nivelCisterna: 0.72,
      opFlotadorMec: 1,
      opBomba: 1,
      velImpulsor: 2.5,
      opSuccion: 1,
      sentidoSuccion: 1,
      nivelColumnaSuccion: 1,
      opSubida: 1,
      flujoSubida: 0.6,
      opTinaco: 1,
      nivelTinaco: 0.86 + Math.sin(t * 2.1) * 0.04,
      opBajante: 1,
      flujoBajante: 1,
      opRegaderas: 1,
      fuerzaRegadera2: 0.48,
      fuerzaRegadera1: 0.94,
      opFlechasAltura: qFlechas,
    });

    o.detalle.actualizar(t, { tBomba: tGolpe, duracion, cam });
    o.frente.actualizar(t, { intensidad: 0.95 });

    const pReg1 = cam.aPantalla(PIEZAS.regadera1[0], PIEZAS.regadera1[1]);
    o.anillo.poner(t, tGolpe, { x: pReg1.x, y: pReg1.y, r0: 24, r1: 155, dur: 0.36, col: PALETA.tecnico });
  },
});
