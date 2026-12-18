// Beat 07 — «ÉL, DE CHÓFER» · Acto 2 (Hábito 1).
// Disfraz dinámico: a Danly le cae la gorra de chófer en la cabeza;
// a Buffett se le pone el abrigo de mapache y agarra el bastón.
// SIEMBRA DEL GIRO: bolsa de papel genérica en el suelo (reutilizada en beats 9 y 11).
import {
  ease, tramo, mezcla, componerBeatPapel2D, crearAnillo, objeto,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA, transicionBeatRevelado, poblarFondoRevelado,
  crearSiluetaPersonaje, crearBolsaPapel, crearPlacaCifra, crearPersona,
} from '../utileria/revelado.js';

export const beat07 = componerBeatPapel2D({
  numero: 7,
  anclas: ANCLAS,
  fondo: PALETA.rosa,
  titular: { texto: 'ÉL, DE CHÓFER', palabraAcento: 'CHÓFER', colorAcento: PALETA.azulOscuro },
  bomba: { texto: 'CHÓFER', fondo: PALETA.azulOscuro, color: '#FFFFFF', fs: 64 },
  transicion: transicionBeatRevelado(7),
  camara: (t, { tBomba }) => ({
    zoom: [1.0, 1.06],
    rot: [-0.6, 0.6],
    punch: [{ t: tBomba, amp: 0.08 }],
  }),
  construir({ capas }) {
    const fondoVivo = poblarFondoRevelado(capas, {
      semilla: 77,
      etiquetaEscena: 'EL DISFRAZ',
      contadorHabito: '1/3',
    });
    const medio = capas.medio;
    const heroe = capas.heroe;
    const frente = capas.frente;

    // Danly antes y después del disfraz de chófer
    const danlyBase = crearPersona(medio, { camisa: PALETA.gris, gorra: false });
    const danly = crearSiluetaPersonaje(heroe, { tipo: 'danly' });

    // Buffett antes y después del abrigo de mapache
    const buffettBase = crearPersona(medio, { camisa: PALETA.azulOscuro, gorra: false });
    const buffett = crearSiluetaPersonaje(heroe, { tipo: 'buffett' });

    const baston = objeto(frente, `
      <svg width="40" height="170" viewBox="0 0 40 170">
        <path d="M26 24 C26 8 10 8 10 24 V156" fill="none" stroke="${PALETA.tinta}" stroke-width="9" stroke-linecap="round"/>
        <path d="M26 24 C26 8 10 8 10 24" fill="none" stroke="${PALETA.oro}" stroke-width="5" stroke-linecap="round"/>
      </svg>
    `, 40, 170, { sombra: 3 });

    // Siembra del giro: bolsa de papel genérica en el suelo
    const bolsaSiembra = crearBolsaPapel(medio);

    const lblChofer = crearPlacaCifra(frente, {
      texto: 'CHÓFER',
      fondo: PALETA.azulOscuro,
      color: '#FFFFFF',
      fs: 28,
      relleno: '5px 14px 6px',
    });
    const lblAbrigo = crearPlacaCifra(frente, {
      texto: 'ABRIGO DE MAPACHE',
      fondo: PALETA.marron,
      color: '#FFFFFF',
      fs: 24,
      relleno: '5px 14px 6px',
    });

    const anillo = crearAnillo(heroe, { color: PALETA.azulOscuro, grosor: 7 });

    return {
      fondoVivo, danlyBase, danly, buffettBase, buffett,
      baston, bolsaSiembra, lblChofer, lblAbrigo, anillo,
    };
  },
  render(o, t, { tBomba, duracion }) {
    o.fondoVivo.actualizar(t);

    const qIn = tramo(t, 0.05, 0.4, ease.out);
    const balD = Math.sin(t * 2.2) * 2.5;
    const balB = Math.sin(t * 2.2 + 1.2) * 2.5;

    // Danly se transforma en chófer en tBomba
    const qDan = tramo(t, Math.max(0.5, tBomba - 0.15), tBomba + 0.25, ease.back);
    o.danlyBase.poner({ x: 215, y: 618 + balD, s: 1.05 * qIn, op: (1 - qDan) * qIn });
    o.danly.poner({ x: 215, y: 610 + balD, s: mezcla(0.85, 1.05, qDan), op: qDan });

    // Buffett se pone abrigo y agarra bastón después de tBomba
    const tAbr = Math.min(duracion - 1.2, tBomba + 0.8);
    const qBuf = tramo(t, tAbr, tAbr + 0.35, ease.back);
    o.buffettBase.poner({ x: 455, y: 622 + balB, s: 1.05 * qIn, op: (1 - qBuf) * qIn });
    o.buffett.poner({ x: 455, y: 615 + balB, s: mezcla(0.85, 1.05, qBuf), op: qBuf });
    o.baston.poner({
      x: 548,
      y: mezcla(490, 660, qBuf) + balB,
      r: Math.sin(t * 2.4) * 6,
      op: qBuf,
    });

    o.bolsaSiembra.poner({ x: 604, y: 762, s: 0.44, op: 0.9 * qIn });

    o.lblChofer.poner({ x: 215, y: 785, s: mezcla(0.5, 1.0, qDan), op: qDan });
    o.lblAbrigo.poner({ x: 455, y: 785, s: mezcla(0.5, 1.0, qBuf), op: qBuf });

    o.anillo.poner(t, tBomba, { x: 215, y: 580, r0: 40, r1: 190, dur: 0.35, col: PALETA.azulOscuro });
  },
});
