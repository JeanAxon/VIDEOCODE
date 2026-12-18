// beat_20 — «ARRIBA SALE DÉBIL» (Comparativa de columna de agua entre 2º y 1º piso)
import {
  componerBeatPapel2D,
  crearAnillo,
  ease,
  tramo,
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
import { crearDetalleDobleRegadera } from '../utileria/detallesPorBeat.js';

export const beat20 = componerBeatPapel2D({
  numero: 20,
  anclas: ANCLAS,
  fondo: PALETA.pizarra,
  titular: titularStupy('ARRIBA SALE DÉBIL', {
    palabraAcento: 'DÉBIL',
    colorAcento: PALETA.caliente,
  }),
  bomba: false,
  subtitulos: true,
  camara: false,
  transicion: false,
  semilla: 120,

  construir({ capas }) {
    const fondo = poblarFondoTecnico(capas.fondo, 'pizarra', 120);
    const medio = poblarMedioTecnico(capas.medio, { color: PALETA.tecnico, alerta: false, semilla: 120 });
    const mundo = montarMundoHidraulico(capas.heroe, { semilla: 120 });
    const detalle = crearDetalleDobleRegadera(capas.heroe);
    const frente = montarFrenteHidraulico(capas.frente, {
      tipo: 'gotas',
      color: PALETA.agua,
      cantidad: 11,
      semilla: 120,
    });
    const anillo = crearAnillo(capas.frente, { color: PALETA.caliente, grosor: 6 });
    return { fondo, medio, mundo, detalle, frente, anillo };
  },

  render(o, t, { duracion }) {
    const tDebil = Math.min(duracion * 0.65, ANCLAS.beat_20?.sfx?.pop_gota_01?.[0] ?? 3.30);
    const cam = camaraHidraulica(20, t, duracion, { tBomba: tDebil, punch: 0.05 });

    // Fase A: abre plano comparando ambas regaderas desde el nivel del tinaco
    // Fase B (tDebil): caen las dos flechas amarillas (corta arriba vs larga abajo)
    // Fase C: chorro débil en 2º piso y fuerte en 1º piso
    const qFlechas = tramo(t, Math.max(0.4, tDebil - 0.6), tDebil + 0.35, ease.out);

    o.fondo.actualizar(t, { intensidad: 0.92 + qFlechas * 0.25, cam });
    o.medio.actualizar(t, { op: 1 });

    ponerMundo(o.mundo, cam);
    o.mundo.actualizar(t, {
      caudalLlave: 0.92,
      presionCalle: 0.75,
      tuboDirectoActivo: 0,
      opDerivCisterna: 1,
      opCisterna: 1,
      nivelCisterna: 0.78,
      opFlotadorMec: 1,
      opFlotadorCis: 1,
      opBomba: 1,
      velImpulsor: 4.2,
      opSuccion: 1,
      sentidoSuccion: 1,
      nivelColumnaSuccion: 1,
      opPichancha: 1,
      opSubida: 1,
      flujoSubida: 1,
      opTinaco: 1,
      nivelTinaco: 0.86,
      opFlotadorTin: 1,
      opBajante: 1,
      flujoBajante: 1,
      opRegaderas: 1,
      fuerzaRegadera2: 0.26,
      fuerzaRegadera1: 0.96,
      temperaturaRegadera: 0.85,
      opBoiler: 1,
      flamaBoiler: 1.0,
      hervorBoiler: 0.9,
      opJarro: 1,
      vaporJarro: 0.9,
      opFlechasAltura: qFlechas,
    });

    o.detalle.actualizar(t, { tBomba: tDebil, duracion, cam });
    o.frente.actualizar(t, { intensidad: 0.92 });

    const pReg2 = cam.aPantalla(PIEZAS.regadera2[0], PIEZAS.regadera2[1]);
    o.anillo.poner(t, tDebil, { x: pReg2.x, y: pReg2.y, r0: 20, r1: 135, dur: 0.36, col: PALETA.caliente });
  },
});
