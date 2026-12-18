// beat_15 — «VÁLVULA DE FONDO» (Zoom profundo al fondo de la cisterna: pichancha con compuerta)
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
import { crearDetallePichancha } from '../utileria/detallesPorBeat.js';

export const beat15 = componerBeatPapel2D({
  numero: 15,
  anclas: ANCLAS,
  fondo: PALETA.pizarra,
  titular: titularStupy('VÁLVULA DE FONDO', {
    palabraAcento: 'VÁLVULA',
    colorAcento: PALETA.tecnico,
  }),
  bomba: {
    texto: '¡PICHANCHA!',
    fondo: PALETA.laton,
    color: PALETA.tinta,
    fs: 38,
    y: 258,
    sobrio: true,
    t: (sincro) => Math.min(sincro.duracion * 0.76, sincro.palabra('valvula').t0),
  },
  subtitulos: true,
  camara: false,
  transicion: false,
  semilla: 115,

  construir({ capas }) {
    const fondo = poblarFondoTecnico(capas.fondo, 'pizarra', 115);
    const medio = poblarMedioTecnico(capas.medio, { color: PALETA.tecnico, alerta: false, semilla: 115 });
    const mundo = montarMundoHidraulico(capas.heroe, { semilla: 115 });
    const detalle = crearDetallePichancha(capas.heroe);
    const frente = montarFrenteHidraulico(capas.frente, {
      tipo: 'burbujas',
      color: PALETA.agua,
      cantidad: 11,
      semilla: 115,
    });
    const anillo = crearAnillo(capas.frente, { color: PALETA.tecnico, grosor: 7 });
    const rayas = crearRayas(capas.frente, { cantidad: 10, color: PALETA.tecnico, grosor: 4 });
    return { fondo, medio, mundo, detalle, frente, anillo, rayas, fx: null };
  },

  render(o, t, { ctx, duracion, progreso }) {
    const fx = o.fx || (o.fx = crearFXPantalla(null, { ctx }));
    const tGolpe = Math.min(duracion * 0.74, ANCLAS.beat_15?.sfx?.apriete_tuerca?.[0] ?? 5.78);
    const pGolpe = lim(tGolpe / Math.max(0.1, duracion));

    const cam = camaraHidraulica(15, t, duracion, { tBomba: tGolpe, punch: 0.055 });

    // Fase A: cámara baja al fondo de la cisterna con aire en la punta del tubo
    // Fase B (tGolpe): encaja la pichancha de latón y sella la compuerta
    // Fase C: la columna queda retenida arriba sin poder bajar
    const qPich = tramo(t, Math.max(0.6, tGolpe - 0.65), tGolpe + 0.15, ease.back);
    const qLlenaCol = tramo(t, tGolpe - 0.25, tGolpe + 0.55, ease.out);
    const cerrada = t >= tGolpe + 0.55 ? 1 : 0;

    o.fondo.actualizar(t, { intensidad: 0.9 + qPich * 0.3, cam });
    o.medio.actualizar(t, { op: 1 });

    ponerMundo(o.mundo, cam);
    o.mundo.actualizar(t, {
      caudalLlave: 0.15,
      presionCalle: 0.65,
      tuboDirectoActivo: 0,
      opDerivCisterna: 1,
      opCisterna: 1,
      nivelCisterna: 0.78,
      opFlotadorMec: 1,
      opFlotadorCis: 1,
      opBomba: 1,
      velImpulsor: cerrada ? 0 : 4.5,
      aireEnBomba: 1 - qLlenaCol,
      opSuccion: 1,
      sentidoSuccion: cerrada ? 0 : 1,
      nivelColumnaSuccion: mezcla(0.28, 1.0, qLlenaCol),
      opPichancha: qPich,
      pichanchaCerrada: cerrada,
      opTinaco: 1,
      nivelTinaco: 0.72,
      opBajante: 1,
      flujoBajante: 0.25,
    });

    o.detalle.actualizar(t, { tBomba: tGolpe, duracion, cam });
    o.frente.actualizar(t, { intensidad: 0.9 + qPich * 0.25 });

    const pPich = cam.aPantalla(PIEZAS.pichancha[0], PIEZAS.pichancha[1]);
    o.anillo.poner(t, tGolpe, { x: pPich.x, y: pPich.y, r0: 24, r1: 155, dur: 0.38, col: PALETA.tecnico });
    o.rayas.poner(t, tGolpe, { x: pPich.x, y: pPich.y, r0: 38, r1: 145, largo: 28, dur: 0.28, col: PALETA.tecnico });

    fx.ocultarTodo();
    fx.vigneta(0.05, { color: PALETA.tecnico });
    if (pGolpe <= 0.85) {
      fx.flash(progreso, { inicio: Math.max(0.05, pGolpe - 0.055), duracion: 0.038, intensidad: 0.16, color: PALETA.laton });
    }
  },
});
