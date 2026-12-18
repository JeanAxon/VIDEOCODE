// beat_12 — «GIRA EN SECO» (Cisterna vacía, bomba incandescente #FF4500 con sacudida)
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
import { crearDetalleBombaEnSeco } from '../utileria/detallesPorBeat.js';

export const beat12 = componerBeatPapel2D({
  numero: 12,
  anclas: ANCLAS,
  fondo: PALETA.pizarra,
  titular: titularStupy('GIRA EN SECO', {
    palabraAcento: 'SECO',
    colorAcento: PALETA.calienteSobre,
  }),
  bomba: {
    texto: '¡EN SECO!',
    fondo: PALETA.calienteSobre,
    color: PALETA.blanco,
    fs: 40,
    y: 258,
    sobrio: true,
    t: (sincro) => Math.min(sincro.duracion * 0.78, sincro.palabra('seco').t0),
  },
  subtitulos: true,
  camara: false,
  transicion: false,
  semilla: 112,

  construir({ capas }) {
    const fondo = poblarFondoTecnico(capas.fondo, 'alerta', 112);
    const medio = poblarMedioTecnico(capas.medio, { color: PALETA.calienteSobre, alerta: true, semilla: 112 });
    const mundo = montarMundoHidraulico(capas.heroe, { semilla: 112 });
    const detalle = crearDetalleBombaEnSeco(capas.heroe);
    const frente = montarFrenteHidraulico(capas.frente, {
      tipo: 'chispas',
      color: PALETA.caliente,
      cantidad: 14,
      semilla: 112,
    });
    const anillo = crearAnillo(capas.frente, { color: PALETA.calienteSobre, grosor: 7 });
    const rayas = crearRayas(capas.frente, { cantidad: 10, color: PALETA.tecnico, grosor: 4 });
    return { fondo, medio, mundo, detalle, frente, anillo, rayas, fx: null };
  },

  render(o, t, { ctx, duracion, progreso }) {
    const fx = o.fx || (o.fx = crearFXPantalla(null, { ctx }));
    const tGolpe = Math.min(duracion * 0.74, ANCLAS.beat_12?.sfx?.glitch_error?.[0] ?? 4.26);
    const pGolpe = lim(tGolpe / Math.max(0.1, duracion));

    const qSeco = tramo(t, Math.max(0.5, tGolpe - 0.4), tGolpe + 0.35, ease.out);
    const cam = camaraHidraulica(12, t, duracion, { tBomba: tGolpe, punch: 0.06, sacudida: qSeco * 0.75 });

    // Fase A: baja el nivel de la cisterna debajo de la succión
    // Fase B (tGolpe): la bomba gira en vacío, se torna roja incandescente y tiembla
    // Fase C: chispas y termómetro subiendo hasta el final
    const qVacio = tramo(t, 0.4, tGolpe, ease.inOut);

    o.fondo.actualizar(t, { intensidad: 1.0 + qSeco * 0.55, cam });
    o.medio.actualizar(t, { op: 1 });

    ponerMundo(o.mundo, cam);
    o.mundo.actualizar(t, {
      caudalLlave: 0,
      presionCalle: 0,
      tuboDirectoActivo: 0,
      opDerivCisterna: 1,
      opCisterna: 1,
      nivelCisterna: mezcla(0.36, 0.03, qVacio),
      opFlotadorMec: 1,
      opBomba: 1,
      velImpulsor: 9.2,
      bombaSobrecalentada: qSeco,
      aireEnBomba: qSeco * 0.9,
      opSuccion: 1,
      sentidoSuccion: 0,
      nivelColumnaSuccion: mezcla(1.0, 0.0, qVacio),
      opDirectoCasa: 0,
      opSubida: 1,
      flujoSubida: 0,
      opTinaco: 1,
      nivelTinaco: 0.16,
      opFlotadorTin: 1,
      opBajante: 1,
      flujoBajante: 0,
      pulsoCable: 1,
    });

    o.detalle.actualizar(t, { tBomba: tGolpe, duracion, cam });
    o.frente.actualizar(t, { intensidad: 1.0 + qSeco * 0.55 });

    const pBomba = cam.aPantalla(PIEZAS.bomba[0], PIEZAS.bomba[1]);
    o.anillo.poner(t, tGolpe, { x: pBomba.x, y: pBomba.y, r0: 26, r1: 175, dur: 0.38, col: PALETA.calienteSobre });
    o.rayas.poner(t, tGolpe, { x: pBomba.x, y: pBomba.y, r0: 44, r1: 165, largo: 30, dur: 0.30, col: PALETA.tecnico });

    fx.ocultarTodo();
    fx.vigneta(0.06 + qSeco * 0.06, { color: PALETA.caliente });
    if (pGolpe <= 0.85) {
      fx.lineasImpacto(progreso, { inicio: pGolpe, duracion: 0.11, color: PALETA.caliente });
    }
  },
});
