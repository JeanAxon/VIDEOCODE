// beat_17 — «ESCUPE AIRE» (Burbujas de vapor del boiler hacen escupir la regadera del 2º piso)
import {
  componerBeatPapel2D,
  crearAnillo,
  crearRayas,
  ease,
  tramo,
  mezcla,
  lim,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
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
import { crearDetalleBurbujasVapor } from '../utileria/detallesPorBeat.js';

export const beat17 = componerBeatPapel2D({
  numero: 17,
  anclas: ANCLAS,
  fondo: PALETA.pizarra,
  titular: titularStupy('ESCUPE AIRE', {
    palabraAcento: 'ESCUPE',
    colorAcento: PALETA.caliente,
  }),
  bomba: false,
  subtitulos: true,
  camara: false,
  transicion: false,
  semilla: 117,

  construir({ capas }) {
    const fondo = poblarFondoTecnico(capas.fondo, 'alerta', 117);
    const medio = poblarMedioTecnico(capas.medio, { color: PALETA.caliente, alerta: true, semilla: 117 });
    const mundo = montarMundoHidraulico(capas.heroe, { semilla: 117 });
    const detalle = crearDetalleBurbujasVapor(capas.heroe);
    const frente = montarFrenteHidraulico(capas.frente, {
      tipo: 'vapor',
      color: PALETA.calienteBrillo,
      cantidad: 13,
      semilla: 117,
    });
    const anillo = crearAnillo(capas.frente, { color: PALETA.caliente, grosor: 7 });
    const rayas = crearRayas(capas.frente, { cantidad: 10, color: PALETA.calienteBrillo, grosor: 4 });
    return { fondo, medio, mundo, detalle, frente, anillo, rayas, fx: null };
  },

  render(o, t, { ctx, duracion, progreso }) {
    const fx = o.fx || (o.fx = crearFXPantalla(null, { ctx }));
    const tGolpe = Math.min(duracion * 0.76, ANCLAS.beat_17?.sfx?.rebote_agua?.[0] ?? 5.32);
    const pGolpe = lim(tGolpe / Math.max(0.1, duracion));

    const qEscupe = tramo(t, Math.max(0.6, tGolpe - 0.55), tGolpe + 0.25, ease.out);
    const cam = camaraHidraulica(17, t, duracion, { tBomba: tGolpe, punch: 0.055, sacudida: qEscupe * 0.6 });

    // Fase A: sube por la línea caliente desde el boiler hasta el cabezal del 2º piso
    // Fase B (tGolpe): ráfagas de aire y vapor hacen escupir el chorro
    // Fase C: escupitajos rítmicos y burbujas en primer plano
    const qTemp = tramo(t, 0.3, tGolpe, ease.out);

    o.fondo.actualizar(t, { intensidad: 0.95 + qEscupe * 0.45, cam });
    o.medio.actualizar(t, { op: 1 });

    ponerMundo(o.mundo, cam);
    o.mundo.actualizar(t, {
      caudalLlave: 0.8,
      presionCalle: 0.7,
      tuboDirectoActivo: 0,
      opDerivCisterna: 1,
      opCisterna: 1,
      nivelCisterna: 0.78,
      opFlotadorMec: 1,
      opFlotadorCis: 1,
      opBomba: 1,
      velImpulsor: 4.5,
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
      fuerzaRegadera2: 0.65,
      fuerzaRegadera1: 0.85,
      escupirAire: qEscupe,
      aireEnCaliente: qEscupe,
      temperaturaRegadera: mezcla(0.35, 0.92, qTemp),
      opBoiler: 1,
      flamaBoiler: 1.25,
      hervorBoiler: 1.0,
    });

    o.detalle.actualizar(t, { tBomba: tGolpe, duracion, cam });
    o.frente.actualizar(t, { intensidad: 0.95 + qEscupe * 0.45 });

    const pReg2 = cam.aPantalla(PIEZAS.regadera2[0], PIEZAS.regadera2[1]);
    o.anillo.poner(t, tGolpe, { x: pReg2.x, y: pReg2.y, r0: 24, r1: 165, dur: 0.38, col: PALETA.caliente });
    o.rayas.poner(t, tGolpe, { x: pReg2.x, y: pReg2.y, r0: 38, r1: 150, largo: 28, dur: 0.28, col: PALETA.calienteBrillo });

    fx.ocultarTodo();
    fx.vigneta(0.06 + qEscupe * 0.05, { color: PALETA.caliente });
    if (pGolpe <= 0.85) {
      fx.lineasImpacto(progreso, { inicio: pGolpe, duracion: 0.11, color: PALETA.caliente });
    }
  },
});
