// beat_05 — «PRESIÓN ENCERRADA» · Acto 2 (Plano secuencia continuo · Vapor presurizado)
// GUION: "Ahora el vapor no tiene por dónde salir. Se acumula adentro y aplasta el agua como una mano invisible, impidiendo que hierva a cien grados."
import { ease, tramo, mezcla, crearAnillo, crearRayas, componerBeatPapel2D } from '@libreria/papel2d/index.js';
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
} from '../utileria/ollaExpress.js';
import { camaraOlla, ponerOlla, localAMundo } from '../utileria/camaraContinua.js';

const POS_CAMARA_VAPOR = localAMundo(240, 235);

export const beat05 = componerBeatPapel2D({
  numero: 5,
  anclas: ANCLAS,
  fondo: PALETA.pizarra,
  titular: titularStupy('PRESIÓN ENCERRADA', { palabraAcento: 'PRESIÓN', colorAcento: PALETA.laton }),
  bomba: false,
  subtitulos: false,
  camara: false,
  transicion: false,
  semilla: 55,
  construir({ capas }) {
    const fondo = poblarFondoTecnico(capas.fondo, 'pizarra', 55);
    const medio = poblarMedioTecnico(capas.medio, {
      etiqueta: 'CÁMARA HERMÉTICA · PRESIÓN',
      color: PALETA.laton,
      alerta: false,
    });
    const olla = crearOllaCorte2D(capas.heroe, { semilla: 5 });
    const manometro = crearManometro2D(capas.heroe, { titulo: 'PRESIÓN' });
    const vaporFrente = crearFrenteVapor(capas.frente, {
      color: PALETA.laton,
      cantidad: 10,
      semilla: 55,
    });
    const anillo = crearAnillo(capas.frente, { color: PALETA.laton, grosor: 7 });
    const rayas = crearRayas(capas.frente, { cantidad: 10, color: PALETA.laton, grosor: 5 });
    return { fondo, medio, olla, manometro, vaporFrente, anillo, rayas };
  },
  render(o, t, { ctx, tBomba, duracion }) {
    const fx = crearFXPantalla(null, { ctx });
    fx.ocultarTodo();

    const tPresion = Math.max(0.95, Math.min(tBomba, duracion * 0.62));
    const qPresion = tramo(t, tPresion, duracion * 0.92, ease.out);
    const cam = camaraOlla(5, t, duracion, {
      tBomba: tPresion,
      punch: 0.05,
      sacudida: t >= tPresion ? 0.28 * qPresion : 0,
    });

    // Fase A: vapor encerrado crece (0.2 -> 1.0) y manómetro entra subiendo
    const qVapor = tramo(t, 0.08, duracion * 0.85, ease.out);
    const vaporInterno = mezcla(0.2, 1.0, qVapor);
    const qManoIn = tramo(t, 0.14, 0.56, ease.back);

    // Fase B: en tBomba aparecen con fuerza las flechas de presión empujando el agua
    const qFlechas = tramo(t, tPresion - 0.06, tPresion + 0.32, ease.back);
    const nivelAgua = mezcla(0.62, 0.54, qPresion);

    // Fase C: flechas de presión bombean continuamente y manómetro sube hasta 0.62 oscilando vivo
    const nivelPresion =
      mezcla(0.15, 0.62, tramo(t, 0.12, duracion * 0.92, ease.out)) +
      (t > tPresion ? Math.sin((t - tPresion) * 5.6) * 0.035 : 0);
    const bombeoFlechas = qFlechas * (0.82 + 0.18 * Math.sin(t * 7.2));
    const tensionCuerpo = qPresion * (0.14 + 0.06 * Math.sin(t * 6.5));

    o.fondo.actualizar(t, { intensidad: 0.95 + qVapor * 0.35, cam });
    o.medio.actualizar(t, { op: 1, alerta: false });

    ponerOlla(o.olla, cam);
    o.olla.actualizar(t, {
      flama: 1.05 + Math.sin(t * 11) * 0.08,
      nivelAgua,
      hervor: mezcla(0.75, 0.38, qPresion),
      empaque: 1,
      pestanas: 1,
      vaporInterno,
      flechasPresion: bombeoFlechas,
      abombar: tensionCuerpo,
    });

    // Manómetro minimalista puro en esquina superior derecha limpia
    aplicarEntrada2D(o.manometro.obj, qManoIn, {
      tipo: 'pop',
      x: 560,
      y: 355 + Math.sin(t * 3.0) * 4,
      s: 0.9 + (t > tPresion ? Math.sin(t * 6.4) * 0.02 : 0),
      r: 1.2 + Math.sin(t * 2.5) * 1.2,
    });
    o.manometro.actualizar(t, nivelPresion, t > tPresion ? 0.55 : 0.15);

    const pCamara = cam.aPantalla(POS_CAMARA_VAPOR[0], POS_CAMARA_VAPOR[1]);
    o.vaporFrente.actualizar(t, { intensidad: 0.9 + qVapor * 0.3 });
    o.anillo.poner(t, tPresion, { x: pCamara.x, y: pCamara.y, r0: 36, r1: 190, dur: 0.34, col: PALETA.laton });
    o.rayas.poner(t, tPresion, { x: pCamara.x, y: pCamara.y, r0: 66, r1: 198, largo: 30, dur: 0.28, col: PALETA.laton });

    fx.vigneta(0.24 * qPresion, {
      color: 'rgba(10,13,18,0.48)',
      radioInterno: 44,
    });
  },
});
