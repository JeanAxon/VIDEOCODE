// beat_04 — «SE DESBORDA» (Cisterna al 100 % derramando agua sobre el patio)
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
import { crearDetalleDesborde } from '../utileria/detallesPorBeat.js';

export const beat04 = componerBeatPapel2D({
  numero: 4,
  anclas: ANCLAS,
  fondo: PALETA.pizarra,
  titular: titularStupy('SE DESBORDA', {
    palabraAcento: 'DESBORDA',
    colorAcento: PALETA.caliente,
  }),
  bomba: {
    texto: '¡SE DESBORDA!',
    fondo: PALETA.caliente,
    color: PALETA.blanco,
    fs: 40,
    y: 258,
    sobrio: true,
    t: (sincro) => Math.min(sincro.duracion * 0.78, sincro.palabra('desborda').t0),
  },
  subtitulos: true,
  camara: false,
  transicion: false,
  semilla: 104,

  construir({ capas }) {
    const fondo = poblarFondoTecnico(capas.fondo, 'alerta', 104);
    const medio = poblarMedioTecnico(capas.medio, { color: PALETA.calienteSobre, alerta: true, semilla: 104 });
    const mundo = montarMundoHidraulico(capas.heroe, { semilla: 104 });
    const detalle = crearDetalleDesborde(capas.heroe);
    const frente = montarFrenteHidraulico(capas.frente, {
      tipo: 'gotas',
      color: PALETA.agua,
      cantidad: 14,
      semilla: 104,
    });
    const anillo = crearAnillo(capas.frente, { color: PALETA.caliente, grosor: 7 });
    const rayas = crearRayas(capas.frente, { cantidad: 10, color: PALETA.agua, grosor: 4 });
    return { fondo, medio, mundo, detalle, frente, anillo, rayas, fx: null };
  },

  render(o, t, { ctx, duracion, progreso }) {
    const fx = o.fx || (o.fx = crearFXPantalla(null, { ctx }));
    const tGolpe = Math.min(duracion * 0.78, ANCLAS.beat_04?.sfx?.rebote_agua?.[0] ?? 4.86);
    const pGolpe = lim(tGolpe / Math.max(0.1, duracion));

    const qDesb = tramo(t, tGolpe - 0.18, tGolpe + 0.25, ease.out);
    const cam = camaraHidraulica(4, t, duracion, { tBomba: tGolpe, punch: 0.055, sacudida: qDesb * 0.55 });

    // Fase A: sube el nivel rápido del 36 % al 99 % con presión alta de la calle
    const qSube = tramo(t, 0.2, tGolpe, ease.inOut);
    const nivelCisterna = mezcla(0.36, 1.0, qSube);

    o.fondo.actualizar(t, { intensidad: 1.0 + qDesb * 0.45, cam });
    o.medio.actualizar(t, { op: 1 });

    ponerMundo(o.mundo, cam);
    o.mundo.actualizar(t, {
      caudalLlave: 0,
      presionCalle: mezcla(0.68, 0.98, qSube),
      tuboDirectoActivo: 0,
      opDerivCisterna: 1,
      opCisterna: 1,
      nivelCisterna,
      desbordeCisterna: qDesb,
    });

    o.detalle.actualizar(t, { tBomba: tGolpe, duracion, cam });
    o.frente.actualizar(t, { intensidad: 1.0 + qDesb * 0.5 });

    const pCuello = cam.aPantalla(PIEZAS.cuelloCisterna[0], PIEZAS.cuelloCisterna[1]);
    o.anillo.poner(t, tGolpe, { x: pCuello.x, y: pCuello.y, r0: 28, r1: 175, dur: 0.38, col: PALETA.agua });
    o.rayas.poner(t, tGolpe, { x: pCuello.x, y: pCuello.y, r0: 42, r1: 165, largo: 30, dur: 0.30, col: PALETA.caliente });

    fx.ocultarTodo();
    fx.vigneta(0.06 + qDesb * 0.05, { color: PALETA.caliente });
    if (pGolpe <= 0.85) {
      fx.lineasImpacto(progreso, { inicio: pGolpe, duracion: 0.12, color: PALETA.agua });
    }
  },
});
