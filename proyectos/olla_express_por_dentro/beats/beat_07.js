// beat_07 — «BOMBA EN LA ESTUFA» · Papel 2D Cinético (Stupy Doo · Plano Secuencia Continuo)
// GUION: "Pero si el fuego sigue prendido y nada deja salir el exceso de vapor, la presión crece sin freno. Tu olla se convierte en una bomba."
import {
  componerBeatPapel2D,
  crearAnillo,
  crearRayas,
  ease,
  tramo,
  mezcla,
  lim,
} from '@libreria/papel2d/index.js';
import { aplicarEntrada2D } from '@libreria/ritmo.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA,
  titularStupy,
  poblarFondoTecnico,
  poblarMedioTecnico,
  crearOllaCorte2D,
  crearManometro2D,
  crearFrenteVapor,
  crearExplosion2D,
} from '../utileria/ollaExpress.js';
import { camaraOlla, ponerOlla, PIEZAS } from '../utileria/camaraContinua.js';

export const beat07 = componerBeatPapel2D({
  numero: 7,
  anclas: ANCLAS,
  fondo: PALETA.pizarra,
  titular: titularStupy('BOMBA EN LA ESTUFA', {
    palabraAcento: 'BOMBA',
    colorAcento: PALETA.cobre,
  }),
  bomba: false,
  subtitulos: false,
  transicion: false,
  camara: false,

  construir({ capas }) {
    const fondoTec = poblarFondoTecnico(capas.fondo, 'alerta', 77);
    const medioTec = poblarMedioTecnico(capas.medio, {
      color: PALETA.cobre,
      alerta: true,
    });
    const olla = crearOllaCorte2D(capas.heroe, { semilla: 7 });
    const manometro = crearManometro2D(capas.heroe);
    const frenteVapor = crearFrenteVapor(capas.frente, {
      color: PALETA.cobre,
      cantidad: 12,
      semilla: 71,
    });
    const anilloRojo = crearAnillo(capas.frente, { color: PALETA.cobre, grosor: 7 });
    const anilloReplica = crearAnillo(capas.frente, { color: PALETA.flama, grosor: 4 });
    const rayas = crearRayas(capas.frente, { cantidad: 12, color: PALETA.cobre, grosor: 4 });
    const explosion = crearExplosion2D(capas.frente, { semilla: 77 });

    return { fondoTec, medioTec, olla, manometro, frenteVapor, anilloRojo, anilloReplica, rayas, explosion };
  },

  render(o, t, { ctx, tBomba, progreso, duracion }) {
    const pBomba = lim(tBomba / Math.max(0.1, duracion));

    // Fase A: entrada de manómetro puro sin texto mientras sube la presión
    const pEntMano = tramo(t, 0.14, 0.58, ease.back);
    const pSubidaA = tramo(t, 0.25, tBomba, ease.inOut);

    // Fase B/C: abombamiento progresivo 0 -> 1 y zona roja crítica
    const pCritico = tramo(t, tBomba - 0.1, duracion * 0.88, ease.out);

    // Cámara continua: retrocede al plano general centrado con sacudida por sobrepresión
    const cam = camaraOlla(7, t, duracion, { tBomba, sacudida: pCritico * 0.85 });

    const nivelPresion = mezcla(0.42, 0.82, pSubidaA) + mezcla(0, 0.16, pCritico);
    const temblorAguja = mezcla(0.25, 1.35, pCritico);

    o.fondoTec.actualizar(t, { intensidad: mezcla(1.0, 1.5, pCritico), cam });
    o.medioTec.actualizar(t, { op: tramo(t, 0.04, 0.3) });

    ponerOlla(o.olla, cam);
    o.olla.actualizar(t, {
      flama: 1.4,
      nivelAgua: 0.62,
      hervor: 1.0,
      empaque: 1,
      pestanas: 1,
      vaporInterno: 1,
      flechasPresion: mezcla(0.65, 1.0, pCritico),
      abombar: pCritico,
      vibrarTapa: 0.35 + 0.45 * pCritico,
    });

    // Manómetro puro arriba derecha (565, 355)
    aplicarEntrada2D(o.manometro.obj, pEntMano, {
      tipo: 'deslizar',
      direccion: 'der',
      distancia: 48,
      x: 565,
      y: 355 + Math.sin(t * 5) * 2.5,
      s: 1 + pCritico * 0.04 * Math.abs(Math.sin(t * 10)),
    });
    o.manometro.actualizar(t, Math.min(0.98, nivelPresion), temblorAguja);

    // Capa frente: partículas rojas + anillos de impacto anclados a la olla en mundo
    const pOlla = cam.aPantalla(PIEZAS.general[0], PIEZAS.general[1] - 15);
    o.frenteVapor.actualizar(t, { intensidad: mezcla(1.0, 1.45, pCritico) });
    o.anilloRojo.poner(t, tBomba, { x: pOlla.x, y: pOlla.y, r0: 44, r1: 235, dur: 0.4, col: PALETA.cobre });
    o.anilloReplica.poner(t, Math.min(duracion - 0.45, tBomba + 1.1), {
      x: pOlla.x,
      y: pOlla.y,
      r0: 36,
      r1: 210,
      dur: 0.38,
      col: PALETA.flama,
    });
    o.rayas.poner(t, tBomba, { x: pOlla.x, y: pOlla.y, r0: 60, r1: 225, largo: 36, dur: 0.3, col: PALETA.cobre });
    o.explosion.poner(t, tBomba, { x: pOlla.x, y: pOlla.y - 30, s: 0.95 });

    // FX de pantalla: viñeta roja pulsante + flash rojo en tBomba
    const fx = crearFXPantalla(null, { ctx });
    fx.ocultarTodo();
    const intVigneta = mezcla(0.24, 0.62, pCritico) + 0.16 * Math.sin(t * 11) * pCritico;
    fx.vigneta(intVigneta, { color: 'rgba(232,93,63,0.48)', radioInterno: 36 });
    fx.flash(progreso, { inicio: pBomba, duracion: 0.085, intensidad: 0.32, color: PALETA.cobre });
  },
});
