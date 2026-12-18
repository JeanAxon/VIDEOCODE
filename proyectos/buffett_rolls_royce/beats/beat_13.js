// Beat 13 — «ESCENA 3: LA LIBRETA» · Acto 4 (Pago del bucle del beat 3).
// El chico de 17 años sentado escribiendo a máquina las cuentas del negocio de pinball;
// la hoja ESTADO FINANCIERO sube con cada línea tecleada.
import {
  ease, tramo, mezcla, componerBeatPapel2D, crearAnillo, objeto,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA, transicionBeatRevelado, poblarFondoRevelado,
  crearLibretaCuentas, crearPlacaCifra, crearPersona,
} from '../utileria/revelado.js';

export const beat13 = componerBeatPapel2D({
  numero: 13,
  anclas: ANCLAS,
  fondo: PALETA.azulClaro,
  titular: { texto: 'ESCENA 3: LA LIBRETA', palabraAcento: 'LIBRETA', colorAcento: PALETA.azulOscuro },
  bomba: { texto: 'CUENTAS', fondo: PALETA.azulOscuro, color: '#FFFFFF', fs: 62 },
  transicion: transicionBeatRevelado(13),
  camara: (t, { tBomba }) => ({
    zoom: [0.98, 1.07],
    punch: [{ t: tBomba, amp: 0.08 }],
  }),
  construir({ capas }) {
    const fondoVivo = poblarFondoRevelado(capas, {
      semilla: 133,
      etiquetaEscena: 'ESCENA 3 · LA LIBRETA',
      contadorHabito: '3/3',
    });
    const medio = capas.medio;
    const heroe = capas.heroe;
    const frente = capas.frente;

    // Chico de 17 años sentado detrás/al lado de la máquina escribiendo
    const chico = crearPersona(medio, { camisa: PALETA.azulOscuro, gorra: false });

    const hoja = objeto(medio, `
      <svg width="230" height="220" viewBox="0 0 240 230" style="overflow:visible">
        <rect x="12" y="10" width="216" height="210" rx="8" fill="${PALETA.crema}" stroke="${PALETA.tinta}" stroke-width="5"/>
        <text x="120" y="46" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="18" fill="${PALETA.azulOscuro}">ESTADO FINANCIERO</text>
        <line x1="28" y1="60" x2="212" y2="60" stroke="${PALETA.tinta}" stroke-width="3"/>
        <line x1="28" y1="88" x2="180" y2="88" stroke="${PALETA.verde}" stroke-width="6" stroke-linecap="round"/>
        <line x1="28" y1="116" x2="155" y2="116" stroke="${PALETA.rojo}" stroke-width="6" stroke-linecap="round"/>
        <line x1="28" y1="144" x2="195" y2="144" stroke="${PALETA.verde}" stroke-width="6" stroke-linecap="round"/>
        <line x1="28" y1="172" x2="140" y2="172" stroke="${PALETA.tinta}" stroke-width="5" stroke-linecap="round"/>
      </svg>
    `, 230, 220, { sombra: 5 });

    const maquina = objeto(heroe, `
      <svg width="320" height="200" viewBox="0 0 340 210" style="overflow:visible">
        <rect x="34" y="16" width="272" height="28" rx="8" fill="${PALETA.tinta}"/>
        <circle cx="24" cy="30" r="14" fill="${PALETA.gris}" stroke="${PALETA.tinta}" stroke-width="4"/>
        <circle cx="316" cy="30" r="14" fill="${PALETA.gris}" stroke="${PALETA.tinta}" stroke-width="4"/>
        <path d="M24 44 H316 L330 174 Q330 194 310 194 H30 Q10 194 10 174 Z"
          fill="#3E4C5E" stroke="${PALETA.tinta}" stroke-width="5" stroke-linejoin="round"/>
        <rect x="44" y="106" width="252" height="72" rx="10" fill="${PALETA.tinta}"/>
        <circle cx="74" cy="126" r="11" fill="${PALETA.crema}"/><circle cx="106" cy="126" r="11" fill="${PALETA.crema}"/>
        <circle cx="138" cy="126" r="11" fill="${PALETA.crema}"/><circle cx="170" cy="126" r="11" fill="${PALETA.crema}"/>
        <circle cx="202" cy="126" r="11" fill="${PALETA.crema}"/><circle cx="234" cy="126" r="11" fill="${PALETA.crema}"/>
        <circle cx="266" cy="126" r="11" fill="${PALETA.crema}"/>
        <circle cx="90" cy="156" r="11" fill="${PALETA.crema}"/><circle cx="122" cy="156" r="11" fill="${PALETA.crema}"/>
        <circle cx="154" cy="156" r="11" fill="${PALETA.crema}"/><circle cx="186" cy="156" r="11" fill="${PALETA.crema}"/>
        <circle cx="218" cy="156" r="11" fill="${PALETA.crema}"/><circle cx="250" cy="156" r="11" fill="${PALETA.crema}"/>
      </svg>
    `, 320, 200, { sombra: 8 });

    const libreta = crearLibretaCuentas(frente, { conLapiz: false });
    const etqAburrida = crearPlacaCifra(frente, {
      texto: 'LA MÁS ABURRIDA',
      fondo: PALETA.amarillo,
      color: PALETA.tinta,
      fs: 28,
      relleno: '6px 16px 7px',
    });

    const anillo = crearAnillo(heroe, { color: PALETA.azulOscuro, grosor: 7 });

    return { fondoVivo, chico, hoja, maquina, libreta, etqAburrida, anillo };
  },
  render(o, t, { tBomba, duracion }) {
    o.fondoVivo.actualizar(t);

    const qIn = tramo(t, 0.05, 0.45, ease.back);
    const tecleo = Math.sin(t * 18) * 2.5;

    // Chico tecleando a la izquierda
    o.chico.poner({
      x: 155,
      y: 615 + tecleo * 0.8,
      s: 0.92 * qIn,
      r: Math.sin(t * 9) * 2,
      op: qIn,
    });

    // Hoja subiendo conforme teclea
    const qSube = tramo(t, 0.3, duracion * 0.8, ease.out);
    o.hoja.poner({
      x: 380 + Math.sin(t * 4) * 3,
      y: mezcla(555, 495, qSube) + tecleo * 0.5,
      s: mezcla(0.6, 0.96, qIn),
      op: qIn,
    });
    o.maquina.poner({ x: 380, y: 660 + tecleo * 0.6, s: mezcla(0.65, 0.96, qIn), op: qIn });
    o.libreta.poner({ x: 585, y: 645 + Math.sin(t * 2.4) * 4, s: 0.68 * qIn, r: 7, op: qIn });

    const qEtq = tramo(t, 0.35, 0.65, ease.back);
    o.etqAburrida.poner({ x: 360, y: 795, s: mezcla(0.5, 1.0, qEtq), r: -2, op: qEtq });

    o.anillo.poner(t, tBomba, { x: 380, y: 540, r0: 40, r1: 210, dur: 0.35, col: PALETA.azulOscuro });
  },
});
