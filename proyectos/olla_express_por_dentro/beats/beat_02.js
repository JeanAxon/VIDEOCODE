// beat_02 — «TOPE: 100 °C» · Acto 1 (Plano secuencia continuo · Tapa vibrando a 100 °C)
// GUION: "Pero en cuanto el agua llega a cien grados, se vuelve vapor y se escapa por la tapa. Por más que subas la flama, nunca pasa de ahí."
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
  crearOdometroTecnico,
  crearFrenteVapor,
} from '../utileria/ollaExpress.js';
import { camaraOlla, ponerOlla, PIEZAS } from '../utileria/camaraContinua.js';

export const beat02 = componerBeatPapel2D({
  numero: 2,
  anclas: ANCLAS,
  fondo: PALETA.pizarra,
  titular: titularStupy('TOPE: 100 °C', { palabraAcento: '100 °C', colorAcento: PALETA.cobre }),
  bomba: false,
  subtitulos: false,
  camara: false,
  transicion: false,
  semilla: 22,
  construir({ capas }) {
    const fondo = poblarFondoTecnico(capas.fondo, 'pizarra', 22);
    const medio = poblarMedioTecnico(capas.medio, {
      etiqueta: 'LÍMITE ATMOSFÉRICO · 100 °C',
      color: PALETA.cobre,
      alerta: true,
    });
    const olla = crearOllaCorte2D(capas.heroe, { semilla: 2 });
    const odometro = crearOdometroTecnico(capas.heroe, {
      etiqueta: 'TEMPERATURA',
      valorInicial: '65 °C',
      colorAcento: PALETA.laton,
      ancho: 196,
    });
    const vaporFrente = crearFrenteVapor(capas.frente, {
      color: PALETA.crema,
      cantidad: 12,
      semilla: 22,
    });
    const anillo = crearAnillo(capas.frente, { color: PALETA.cobre, grosor: 7 });
    const rayas = crearRayas(capas.frente, { cantidad: 10, color: PALETA.cobre, grosor: 5 });
    return { fondo, medio, olla, odometro, vaporFrente, anillo, rayas };
  },
  render(o, t, { ctx, tBomba, progreso, duracion }) {
    const fx = crearFXPantalla(null, { ctx });
    fx.ocultarTodo();

    const tTope = Math.max(0.85, Math.min(tBomba, duracion * 0.62));
    const pTope = tTope / Math.max(0.1, duracion);
    const llegoTope = t >= tTope;

    const cam = camaraOlla(2, t, duracion, {
      tBomba: tTope,
      punch: 0.06,
      sacudida: llegoTope ? 0.42 : 0,
    });

    // Fase A: temperatura sube de 65 °C hasta clavarse en 100 °C
    const qSubida = tramo(t, 0.08, tTope, ease.out);
    const tempActual = Math.round(mezcla(65, 100, qSubida));

    // Fase B: golpe en tBomba -> tapa vibra fuerte, fuga lateral, flama alta + FX pantalla
    const qFuga = tramo(t, tTope - 0.08, tTope + 0.24, ease.out);
    const flama = mezcla(0.88, 1.35, tramo(t, 0.15, tTope + 0.25, ease.out)) + (llegoTope ? Math.sin(t * 13) * 0.08 : 0);

    // Fase C: odómetro parpadea en 100 °C mientras el vapor escapa sin parar
    const parpadeo = llegoTope ? (Math.sin((t - tTope) * 14) > 0 ? PALETA.cobre : PALETA.flama) : PALETA.laton;
    const pulsoOdo = llegoTope ? 1 + Math.sin((t - tTope) * 12) * 0.045 : 1;

    o.fondo.actualizar(t, { intensidad: llegoTope ? 1.35 : 0.95, cam });
    o.medio.actualizar(t, { op: 1, alerta: llegoTope });

    ponerOlla(o.olla, cam);
    o.olla.actualizar(t, {
      flama,
      nivelAgua: mezcla(0.62, 0.56, tramo(t, tTope, duracion, ease.lineal)),
      hervor: mezcla(0.55, 1.0, qSubida),
      vibrarTapa: qFuga,
      fugaLateral: qFuga,
    });

    // Termómetro vertical minimalista en esquina superior derecha
    o.odometro.fijar(`${tempActual} °C`, parpadeo);
    aplicarEntrada2D(o.odometro.obj, tramo(t, 0.05, 0.42, ease.back), {
      tipo: 'pop',
      x: 555,
      y: 390 + Math.sin(t * 3.2) * 3,
      s: pulsoOdo,
      r: llegoTope ? Math.sin(t * 16) * 2.2 : -1.5,
    });

    const pTapa = cam.aPantalla(PIEZAS.tapa[0], PIEZAS.tapa[1]);
    o.vaporFrente.actualizar(t, { intensidad: llegoTope ? 1.4 : 0.85 });
    o.anillo.poner(t, tTope, { x: pTapa.x, y: pTapa.y, r0: 36, r1: 195, dur: 0.34, col: PALETA.cobre });
    o.rayas.poner(t, tTope, { x: pTapa.x, y: pTapa.y, r0: 64, r1: 205, largo: 34, dur: 0.28, col: PALETA.cobre });

    fx.flash(progreso, { inicio: pTope, duracion: 0.06, intensidad: 0.22, color: PALETA.flama });
    fx.lineasImpacto(progreso, {
      inicio: pTope,
      duracion: 0.16,
      cantidad: 12,
      color: 'rgba(232,93,63,0.34)',
      centro: [pTapa.x, pTapa.y],
      intensidad: 0.85,
    });
  },
});
