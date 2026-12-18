// beat_08 — «PRENDIDA TODO EL DÍA» (Plano general: la bomba se prende/apaga con cada llave)
import {
  componerBeatPapel2D,
  crearAnillo,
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
import { crearDetalleCiclosBomba } from '../utileria/detallesPorBeat.js';

export const beat08 = componerBeatPapel2D({
  numero: 8,
  anclas: ANCLAS,
  fondo: PALETA.pizarra,
  titular: titularStupy('PRENDIDA TODO EL DÍA', {
    palabraAcento: 'TODO',
    colorAcento: PALETA.tecnico,
  }),
  bomba: false,
  subtitulos: true,
  camara: false,
  transicion: false,
  semilla: 108,

  construir({ capas }) {
    const fondo = poblarFondoTecnico(capas.fondo, 'alerta', 108);
    const medio = poblarMedioTecnico(capas.medio, { color: PALETA.tecnico, alerta: true, semilla: 108 });
    const mundo = montarMundoHidraulico(capas.heroe, { semilla: 108 });
    const detalle = crearDetalleCiclosBomba(capas.heroe);
    const frente = montarFrenteHidraulico(capas.frente, {
      tipo: 'chispas',
      color: PALETA.tecnico,
      cantidad: 11,
      semilla: 108,
    });
    const anillo = crearAnillo(capas.frente, { color: PALETA.tecnico, grosor: 6 });
    return { fondo, medio, mundo, detalle, frente, anillo, fx: null };
  },

  render(o, t, { ctx, duracion, progreso }) {
    const fx = o.fx || (o.fx = crearFXPantalla(null, { ctx }));
    const tGolpe = Math.min(duracion * 0.76, ANCLAS.beat_08?.sfx?.alerta_ping?.[0] ?? 4.28);
    const pGolpe = lim(tGolpe / Math.max(0.1, duracion));

    const cam = camaraHidraulica(8, t, duracion, { tBomba: tGolpe, punch: 0.05 });

    // Ciclos repetidos ON/OFF enviando agua directo de la bomba a llaves y regaderas (sin tinaco aún)
    void ease;
    void tramo;
    void mezcla;
    const ciclo = Math.sin(t * 9.5) > 0 ? 1 : 0;

    o.fondo.actualizar(t, { intensidad: 0.95 + ciclo * 0.25, cam });
    o.medio.actualizar(t, { op: 1 });

    ponerMundo(o.mundo, cam);
    o.mundo.actualizar(t, {
      caudalLlave: ciclo > 0.5 ? 0.95 : 0,
      presionCalle: 0.6,
      tuboDirectoActivo: 0,
      opDerivCisterna: 1,
      opCisterna: 1,
      nivelCisterna: 0.74,
      opFlotadorMec: 1,
      opBomba: 1,
      velImpulsor: ciclo > 0.5 ? 7.5 : 0,
      opSuccion: 1,
      sentidoSuccion: ciclo > 0.5 ? 1 : 0,
      nivelColumnaSuccion: 1,
      opDirectoCasa: 1,
      flujoDirectoCasa: ciclo,
      opSubida: 0,
      flujoSubida: 0,
      opBajante: 0,
      flujoBajante: 0,
      opRegaderas: 1,
      fuerzaRegadera2: ciclo * 0.55,
      fuerzaRegadera1: ciclo * 0.78,
    });

    o.detalle.actualizar(t, { tBomba: tGolpe, duracion, cam });
    o.frente.actualizar(t, { intensidad: 0.9 + ciclo * 0.35 });

    const pBomba = cam.aPantalla(PIEZAS.bomba[0], PIEZAS.bomba[1]);
    o.anillo.poner(t, tGolpe, { x: pBomba.x, y: pBomba.y, r0: 26, r1: 165, dur: 0.36, col: PALETA.tecnico });

    fx.ocultarTodo();
    fx.vigneta(0.05, { color: PALETA.tecnico });
    if (pGolpe <= 0.85) {
      fx.flash(progreso, { inicio: pGolpe, duracion: 0.07, intensidad: 0.14, color: PALETA.tecnico });
    }
  },
});
