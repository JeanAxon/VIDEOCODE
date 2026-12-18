// beat_01 — «¿PARA QUÉ SUBE ESE TUBO?» (Portada gancho mostrando el corte completo en f0 + zoom a llave)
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
import { crearDetalleLlaveCalle } from '../utileria/detallesPorBeat.js';

export const beat01 = componerBeatPapel2D({
  numero: 1,
  anclas: ANCLAS,
  fondo: PALETA.pizarra,
  titular: titularStupy('¿PARA QUÉ SUBE ESE TUBO?', {
    palabraAcento: 'TUBO',
    colorAcento: PALETA.caliente,
    inmediato: true,
  }),
  bomba: false,
  subtitulos: true,
  camara: false,
  transicion: false,
  semilla: 101,

  construir({ capas }) {
    const fondo = poblarFondoTecnico(capas.fondo, 'pizarra', 101);
    const medio = poblarMedioTecnico(capas.medio, { color: PALETA.agua, alerta: false, semilla: 101 });
    const mundo = montarMundoHidraulico(capas.heroe, { semilla: 101 });
    const detalle = crearDetalleLlaveCalle(capas.heroe);
    const frente = montarFrenteHidraulico(capas.frente, {
      tipo: 'gotas',
      color: PALETA.agua,
      cantidad: 12,
      semilla: 101,
    });
    const anillo = crearAnillo(capas.frente, { color: PALETA.agua, grosor: 6 });
    const rayas = crearRayas(capas.frente, { cantidad: 8, color: PALETA.tecnico, grosor: 4 });
    return { fondo, medio, mundo, detalle, frente, anillo, rayas, fx: null };
  },

  render(o, t, { ctx, duracion, progreso }) {
    const fx = o.fx || (o.fx = crearFXPantalla(null, { ctx }));
    const tGolpe = Math.min(duracion * 0.62, ANCLAS.beat_01?.sfx?.llave_abrir?.[0] ?? 0.76);
    const tChorro = Math.min(duracion * 0.70, ANCLAS.beat_01?.sfx?.agua_chorro?.[0] ?? 3.46);
    const pGolpe = lim(tGolpe / Math.max(0.1, duracion));

    const cam = camaraHidraulica(1, t, duracion, { tBomba: tChorro, punch: 0.05 });

    // Fase A: f0 abre con la casa completa y el misterioso jarro en rojo; luego entra directo a la llave
    // Fase B (tChorro): pulso de llegada del flujo directo desde la red
    // Fase C: chorro continuo y burbujas en el lavabo hasta el final del beat
    const qPortada = 1 - tramo(t, 0.25, 1.05, ease.out);
    const qFlujo = tramo(t, 0.35, tChorro, ease.out);
    const caudalLlave = mezcla(0.92, 1.0, qFlujo) + Math.sin(t * 7.2) * 0.04;

    o.fondo.actualizar(t, { intensidad: 0.95 + qFlujo * 0.2, cam });
    o.medio.actualizar(t, { op: 1 });

    ponerMundo(o.mundo, cam);
    o.mundo.actualizar(t, {
      caudalLlave,
      presionCalle: mezcla(0.85, 0.92, qFlujo),
      tuboDirectoActivo: 1 - qPortada,
      opDerivCisterna: qPortada,
      opCisterna: qPortada,
      nivelCisterna: 0.82,
      opFlotadorMec: qPortada,
      opFlotadorCis: qPortada,
      opBomba: qPortada,
      velImpulsor: 5.2,
      opSuccion: qPortada,
      sentidoSuccion: 1,
      nivelColumnaSuccion: 1,
      opPichancha: qPortada,
      opSubida: qPortada,
      flujoSubida: qPortada,
      opTinaco: qPortada,
      nivelTinaco: 0.86,
      alturaTorreExtra: 50 * qPortada,
      opFlotadorTin: qPortada,
      opBajante: qPortada,
      flujoBajante: qPortada,
      opRegaderas: qPortada,
      fuerzaRegadera2: 0.88,
      fuerzaRegadera1: 0.95,
      temperaturaRegadera: 0.85,
      opBoiler: qPortada,
      flamaBoiler: 1.05,
      hervorBoiler: 0.9,
      opJarro: qPortada,
      vaporJarro: 0.9,
    });

    o.detalle.actualizar(t, { tBomba: tChorro, duracion, cam });
    o.frente.actualizar(t, { intensidad: 0.9 + qFlujo * 0.35 });

    const pLlave = cam.aPantalla(PIEZAS.llave[0], PIEZAS.llave[1]);
    o.anillo.poner(t, tChorro, { x: pLlave.x, y: pLlave.y, r0: 24, r1: 145, dur: 0.36, col: PALETA.agua });
    o.rayas.poner(t, tChorro, { x: pLlave.x, y: pLlave.y, r0: 44, r1: 155, largo: 26, dur: 0.28, col: PALETA.tecnico });

    fx.ocultarTodo();
    fx.vigneta(0.05, { color: '#4A6E82' });
    if (pGolpe <= 0.65) {
      fx.flash(progreso, { inicio: pGolpe, duracion: 0.055, intensidad: 0.12, color: PALETA.blanco });
    }
  },
});
