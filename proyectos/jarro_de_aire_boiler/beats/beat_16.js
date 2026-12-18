// beat_16 — «LA PICHANCHA» (Barrido panorámico del circuito sano hacia el boiler bermellón)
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
import { crearDetalleAcopleBoiler } from '../utileria/detallesPorBeat.js';

export const beat16 = componerBeatPapel2D({
  numero: 16,
  anclas: ANCLAS,
  fondo: PALETA.pizarra,
  titular: titularStupy('LA PICHANCHA', {
    palabraAcento: 'PICHANCHA',
    colorAcento: PALETA.caliente,
  }),
  bomba: false,
  subtitulos: true,
  camara: false,
  transicion: false,
  semilla: 116,

  construir({ capas }) {
    const fondo = poblarFondoTecnico(capas.fondo, 'pizarra', 116);
    const medio = poblarMedioTecnico(capas.medio, { color: PALETA.caliente, alerta: false, semilla: 116 });
    const mundo = montarMundoHidraulico(capas.heroe, { semilla: 116 });
    const detalle = crearDetalleAcopleBoiler(capas.heroe);
    const frente = montarFrenteHidraulico(capas.frente, {
      tipo: 'vapor',
      color: PALETA.caliente,
      cantidad: 10,
      semilla: 116,
    });
    const anillo = crearAnillo(capas.frente, { color: PALETA.caliente, grosor: 6 });
    return { fondo, medio, mundo, detalle, frente, anillo };
  },

  render(o, t, { duracion }) {
    const tBoiler = Math.min(duracion * 0.78, ANCLAS.beat_16?.sfx?.impacto_suave?.[0] ?? 5.26);
    const cam = camaraHidraulica(16, t, duracion, { tBomba: tBoiler, punch: 0.05 });

    // Fase A: sale de la cisterna con el tubo lleno gracias a la pichancha
    // Fase B (tBoiler): aparece el boiler bermellón en el patio trasero y enciende flama azul
    // Fase C: el boiler empieza a hervir y calentar la línea
    const qBoiler = tramo(t, Math.max(0.8, tBoiler - 1.0), tBoiler + 0.2, ease.back);
    const qFlama = tramo(t, tBoiler - 0.2, duracion - 0.2, ease.out);

    o.fondo.actualizar(t, { intensidad: 0.9 + qFlama * 0.35, cam });
    o.medio.actualizar(t, { op: 1 });

    ponerMundo(o.mundo, cam);
    void mezcla;
    o.mundo.actualizar(t, {
      caudalLlave: 0.85,
      presionCalle: 0.75,
      tuboDirectoActivo: 0,
      opDerivCisterna: 1,
      opCisterna: 1,
      nivelCisterna: 0.78,
      opFlotadorMec: 1,
      opFlotadorCis: 1,
      opBomba: 1,
      velImpulsor: 5.2,
      opSuccion: 1,
      sentidoSuccion: 1,
      nivelColumnaSuccion: 1,
      opPichancha: 1,
      pichanchaCerrada: 0,
      opSubida: 1,
      flujoSubida: 1,
      opTinaco: 1,
      nivelTinaco: 0.86,
      opFlotadorTin: 1,
      opBajante: 1,
      flujoBajante: 1,
      opRegaderas: 1,
      fuerzaRegadera2: 0.45,
      fuerzaRegadera1: 0.85,
      temperaturaRegadera: qFlama * 0.35,
      opBoiler: qBoiler,
      flamaBoiler: qFlama * 1.1,
      hervorBoiler: qFlama * 0.7,
    });

    o.detalle.actualizar(t, { tBomba: tBoiler, duracion, cam });
    o.frente.actualizar(t, { intensidad: 0.9 + qFlama * 0.3 });

    const pBoiler = cam.aPantalla(PIEZAS.boiler[0], PIEZAS.boiler[1]);
    o.anillo.poner(t, tBoiler, { x: pBoiler.x, y: pBoiler.y, r0: 26, r1: 165, dur: 0.38, col: PALETA.caliente });
  },
});
