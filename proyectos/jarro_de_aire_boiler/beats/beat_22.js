// beat_22 — «YA TIENES EL SISTEMA» (Plano maestro completo + 5 nodos + zoom-in bucle infinito al f0)
import {
  componerBeatPapel2D,
  crearAnillo,
  crearRayas,
  crearParticulas,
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
import { crearDetalleCircuitoCompleto } from '../utileria/detallesPorBeat.js';

export const beat22 = componerBeatPapel2D({
  numero: 22,
  anclas: ANCLAS,
  fondo: PALETA.pizarra,
  titular: titularStupy('YA TIENES EL SISTEMA', {
    palabraAcento: 'SISTEMA',
    colorAcento: PALETA.tecnico,
  }),
  bomba: false,
  subtitulos: true,
  camara: false,
  transicion: false,
  semilla: 122,

  construir({ capas }) {
    const fondo = poblarFondoTecnico(capas.fondo, 'pizarra', 122);
    const medio = poblarMedioTecnico(capas.medio, { color: PALETA.tecnico, alerta: false, semilla: 122 });
    const mundo = montarMundoHidraulico(capas.heroe, { semilla: 122 });
    const detalle = crearDetalleCircuitoCompleto(capas.heroe);
    const frente = montarFrenteHidraulico(capas.frente, {
      tipo: 'chispas',
      color: PALETA.tecnico,
      cantidad: 12,
      semilla: 122,
    });
    const anillo = crearAnillo(capas.frente, { color: PALETA.tecnico, grosor: 6 });
    const rayas = crearRayas(capas.frente, { cantidad: 12, color: PALETA.tecnico, grosor: 4 });
    const particulas = crearParticulas(capas.frente, 18, 'papel', {
      colores: [PALETA.tecnico, PALETA.agua, PALETA.caliente, PALETA.cable],
    });
    return { fondo, medio, mundo, detalle, frente, anillo, rayas, particulas, fx: null };
  },

  render(o, t, { ctx, duracion, progreso }) {
    const fx = o.fx || (o.fx = crearFXPantalla(null, { ctx }));
    const tFiesta = Math.min(duracion * 0.60, ANCLAS.beat_22?.sfx?.remate_exito_01?.[0] ?? 2.48);
    const pFiesta = lim(tFiesta / Math.max(0.1, duracion));

    const cam = camaraHidraulica(22, t, duracion, { tBomba: tFiesta, punch: 0.05 });

    // Fase A: plano maestro de toda la instalación y encendido secuencial de los 5 nodos
    // Fase B (tFiesta): celebración con anillo + confeti determinista
    // Fase C (últimos 1.25 s): encuadre suave hacia K[0] manteniendo el sistema completo para un bucle perfecto
    void mezcla;
    const tLoop = Math.min(1.25, duracion * 0.25);
    const qVivos = 1 - tramo(t, duracion - tLoop, duracion - 0.15, ease.inOut);

    o.fondo.actualizar(t, { intensidad: 0.95 + qVivos * 0.3, cam });
    o.medio.actualizar(t, { op: 1 });

    ponerMundo(o.mundo, cam);
    o.mundo.actualizar(t, {
      caudalLlave: 0.94 + Math.sin(t * 7.2) * 0.04,
      presionCalle: 0.85,
      tuboDirectoActivo: 0,
      opDerivCisterna: 1,
      opCisterna: 1,
      nivelCisterna: 0.82,
      opFlotadorMec: 1,
      opFlotadorCis: 1,
      opBomba: 1,
      velImpulsor: 5.2,
      opSuccion: 1,
      sentidoSuccion: 1,
      nivelColumnaSuccion: 1,
      opPichancha: 1,
      opSubida: 1,
      flujoSubida: 1,
      opTinaco: 1,
      nivelTinaco: 0.86,
      alturaTorreExtra: 50,
      opFlotadorTin: 1,
      opBajante: 1,
      flujoBajante: 1,
      opRegaderas: 1,
      fuerzaRegadera2: 0.88,
      fuerzaRegadera1: 0.95,
      temperaturaRegadera: 0.85,
      opBoiler: 1,
      flamaBoiler: 1.05,
      hervorBoiler: 0.9,
      opJarro: 1,
      vaporJarro: 0.9,
    });

    o.detalle.actualizar(t, { cam, tBomba: tFiesta, duracion });
    o.frente.actualizar(t, { intensidad: 0.95 + qVivos * 0.35 });

    const pCentro = cam.aPantalla(PIEZAS.casaCentro[0], PIEZAS.casaCentro[1]);
    o.anillo.poner(t, tFiesta, { x: pCentro.x, y: pCentro.y, r0: 36, r1: 225, dur: 0.42, col: PALETA.tecnico });
    o.rayas.poner(t, tFiesta, { x: pCentro.x, y: pCentro.y, r0: 54, r1: 210, largo: 34, dur: 0.32, col: PALETA.tecnico });
    o.particulas.poner(t, tFiesta, {
      origen: { x: pCentro.x, y: pCentro.y - 30 },
      vel: [170, 390],
      ang: [-Math.PI * 0.92, -Math.PI * 0.08],
      g: 520,
      vida: 1.05,
      giro: 380,
      semilla: 220,
      escala: 1.05,
    });

    fx.ocultarTodo();
    fx.vigneta(0.05, { color: '#4A6E82' });
    if (pFiesta <= 0.72) {
      fx.flash(progreso, { inicio: pFiesta + 0.03, duracion: 0.045, intensidad: 0.12, color: PALETA.tecnico });
    }
  },
});
