// beat_19 — «LA MISMA ALTURA» (Vasos comunicantes entre tinaco y jarro de aire)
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
import { crearDetalleVasosComunicantes } from '../utileria/detallesPorBeat.js';

export const beat19 = componerBeatPapel2D({
  numero: 19,
  anclas: ANCLAS,
  fondo: PALETA.pizarra,
  titular: titularStupy('LA MISMA ALTURA', {
    palabraAcento: 'MISMA',
    colorAcento: PALETA.tecnico,
  }),
  bomba: false,
  subtitulos: true,
  camara: false,
  transicion: false,
  semilla: 119,

  construir({ capas }) {
    const fondo = poblarFondoTecnico(capas.fondo, 'pizarra', 119);
    const medio = poblarMedioTecnico(capas.medio, { color: PALETA.tecnico, alerta: false, semilla: 119 });
    const mundo = montarMundoHidraulico(capas.heroe, { semilla: 119 });
    const detalle = crearDetalleVasosComunicantes(capas.heroe);
    const frente = montarFrenteHidraulico(capas.frente, {
      tipo: 'vapor',
      color: PALETA.tecnico,
      cantidad: 11,
      semilla: 119,
    });
    const anillo = crearAnillo(capas.frente, { color: PALETA.tecnico, grosor: 6 });
    const rayas = crearRayas(capas.frente, { cantidad: 8, color: PALETA.tecnico, grosor: 4 });
    return { fondo, medio, mundo, detalle, frente, anillo, rayas, fx: null };
  },

  render(o, t, { ctx, duracion, progreso }) {
    const fx = o.fx || (o.fx = crearFXPantalla(null, { ctx }));
    const tNivel = Math.min(duracion * 0.56, ANCLAS.beat_19?.sfx?.brillo_cristal_01?.[0] ?? 4.42);
    const tBajo = Math.min(duracion * 0.78, ANCLAS.beat_19?.sfx?.alerta_ping?.[0] ?? 6.04);
    const pFlash = lim((tNivel + 0.05) / Math.max(0.1, duracion));

    const cam = camaraHidraulica(19, t, duracion, { tBomba: tNivel, punch: 0.05 });

    // Fase A: encuadra cima del tinaco y jarro de aire lado a lado
    // Fase B (tNivel): se traza la línea amarilla punteada al mismo nivel (ly = 165)
    // Fase C: en la 2.ª frase baja temporalmente el jarro demostrando el derrame si fuera más bajo
    const qLinea = tramo(t, Math.max(0.5, tNivel - 0.8), tNivel + 0.25, ease.out);
    const qBajaJarro = tramo(t, tBajo - 0.15, tBajo + 0.45, ease.inOut) * (1 - tramo(t, duracion - 0.75, duracion - 0.18, ease.inOut));

    o.fondo.actualizar(t, { intensidad: 0.92 + qLinea * 0.25, cam });
    o.medio.actualizar(t, { op: 1 });

    ponerMundo(o.mundo, cam);
    void mezcla;
    o.mundo.actualizar(t, {
      caudalLlave: 0.9,
      presionCalle: 0.75,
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
      fuerzaRegadera2: 0.52,
      fuerzaRegadera1: 0.90,
      temperaturaRegadera: 0.92,
      opBoiler: 1,
      flamaBoiler: 1.1,
      hervorBoiler: 0.95,
      opJarro: 1,
      jarroBajo: qBajaJarro,
      vaporJarro: 1 - qBajaJarro,
      opNivelIgual: qLinea,
    });

    o.detalle.actualizar(t, { tBomba: tNivel, duracion, cam });
    o.frente.actualizar(t, { intensidad: 0.9 + qLinea * 0.25 });

    const pCruce = cam.aPantalla(1392, 165);
    o.anillo.poner(t, tNivel, { x: pCruce.x, y: pCruce.y, r0: 18, r1: 140, dur: 0.36, col: PALETA.tecnico });
    o.rayas.poner(t, tNivel, { x: pCruce.x, y: pCruce.y, r0: 32, r1: 130, largo: 24, dur: 0.28, col: PALETA.tecnico });

    fx.ocultarTodo();
    fx.vigneta(0.05, { color: '#4A6E82' });
    if (pFlash <= 0.85 && (pFlash < 0.45 || pFlash > 0.52)) {
      fx.flash(progreso, { inicio: pFlash, duracion: 0.045, intensidad: 0.12, color: PALETA.tecnico });
    }
  },
});
