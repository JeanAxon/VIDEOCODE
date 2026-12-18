// beat_09 — «VÁLVULA REGULADORA» · Papel 2D Cinético (Stupy Doo · Plano Secuencia Continuo)
// GUION: "Suelta un chorro de vapor, vuelve a caer por su propio peso y mantiene la presión pareja todo el tiempo. Esa es la válvula reguladora."
import {
  componerBeatPapel2D,
  objeto,
  crearAnillo,
  crearRayas,
  ease,
  tramo,
  mezcla,
} from '@libreria/papel2d/index.js';
import { aplicarEntrada2D } from '@libreria/ritmo.js';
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
import { camaraOlla, ponerOlla, PIEZAS } from '../utileria/camaraContinua.js';

function crearMonitorEstable(padre) {
  const svg = `
    <svg viewBox="0 0 184 52" width="184" height="52">
      <defs>
        <clipPath id="clip-onda-09"><rect x="6" y="6" width="172" height="40"/></clipPath>
      </defs>
      <line x1="6" y1="26" x2="178" y2="26" stroke="${PALETA.petroleo}" stroke-width="1.5" stroke-dasharray="4 5" opacity="0.65"/>
      <g clip-path="url(#clip-onda-09)">
        <path class="onda-estable" d="M-40 26 Q-20 12 0 26 T40 26 T80 26 T120 26 T160 26 T200 26 T240 26"
          fill="none" stroke="${PALETA.laton}" stroke-width="3.2" stroke-linecap="round"/>
      </g>
    </svg>`;
  const obj = objeto(padre, svg, 184, 52, { sombra: 0 });
  const onda = obj.el.querySelector('.onda-estable');

  return {
    obj,
    actualizar(t) {
      if (!onda) return;
      const dx = -((t * 52) % 40);
      onda.setAttribute('transform', `translate(${dx.toFixed(1)} 0)`);
    },
  };
}

export const beat09 = componerBeatPapel2D({
  numero: 9,
  anclas: ANCLAS,
  fondo: PALETA.pizarra,
  titular: titularStupy('LA REGULADORA', {
    palabraAcento: 'REGULADORA',
    colorAcento: PALETA.laton,
  }),
  bomba: false,
  subtitulos: false,
  transicion: false,
  camara: false,

  construir({ capas }) {
    const fondoTec = poblarFondoTecnico(capas.fondo, 'pizarra', 91);
    const medioTec = poblarMedioTecnico(capas.medio, {
      color: PALETA.petroleo,
      alerta: false,
    });
    const olla = crearOllaCorte2D(capas.heroe, { semilla: 9 });
    const manometro = crearManometro2D(capas.heroe);
    const monitor = crearMonitorEstable(capas.heroe);
    const frenteVapor = crearFrenteVapor(capas.frente, {
      color: PALETA.aguaClara,
      cantidad: 10,
      semilla: 95,
    });
    const anillo = crearAnillo(capas.frente, { color: PALETA.laton, grosor: 6 });
    const rayas = crearRayas(capas.frente, { cantidad: 8, color: PALETA.aguaClara, grosor: 3.5 });

    return { fondoTec, medioTec, olla, manometro, monitor, frenteVapor, anillo, rayas };
  },

  render(o, t, { tBomba, duracion }) {
    // Cámara continua centrada sobre la válvula reguladora en operación
    const cam = camaraOlla(9, t, duracion, { tBomba });

    // Fase A: entrada de manómetro puro y onda sinusoidal limpia
    const pEntMano = tramo(t, 0.14, 0.58, ease.back);
    const pEntMon = tramo(t, 0.24, 0.72, ease.out);

    // Fase B/C: presión pareja en 0.58 ± 0.04 y válvula bailando continuamente
    const nivelEstable = 0.58 + Math.sin(t * 4.2) * 0.04;
    const nivelInicial = mezcla(0.32, nivelEstable, tramo(t, 0.15, 0.9, ease.out));

    o.fondoTec.actualizar(t, { intensidad: 1.05, cam });
    o.medioTec.actualizar(t, { op: tramo(t, 0.04, 0.32) });

    ponerOlla(o.olla, cam);
    o.olla.actualizar(t, {
      flama: 1.0,
      nivelAgua: 0.62,
      hervor: 0.85,
      empaque: 1,
      pestanas: 1,
      vaporInterno: 0.75,
      flechasPresion: 0.55,
      valvulaReg: 1,
      pesoBaila: 1,
    });

    // Manómetro puro arriba derecha (565, 355)
    aplicarEntrada2D(o.manometro.obj, pEntMano, {
      tipo: 'deslizar',
      direccion: 'der',
      distancia: 48,
      x: 565,
      y: 355 + Math.sin(t * 3.4) * 2.5,
      s: 1,
    });
    o.manometro.actualizar(t, nivelInicial, 0.08);

    // Onda sinusoidal limpia sin texto arriba izquierda (155, 355)
    aplicarEntrada2D(o.monitor.obj, pEntMon, {
      tipo: 'deslizar',
      direccion: 'izq',
      distancia: 48,
      x: 155,
      y: 355 + Math.cos(t * 3.1) * 2.5,
      s: 1,
    });
    o.monitor.actualizar(t);

    // Capa frente: vapor constante + anillo y rayas sobre la válvula en mundo
    const pValv = cam.aPantalla(PIEZAS.valvulaReg[0], PIEZAS.valvulaReg[1]);
    o.frenteVapor.actualizar(t, { intensidad: 1.1 });
    o.anillo.poner(t, tBomba, { x: pValv.x, y: pValv.y, r0: 32, r1: 185, dur: 0.38, col: PALETA.laton });
    o.rayas.poner(t, tBomba, { x: pValv.x, y: pValv.y, r0: 44, r1: 165, largo: 28, dur: 0.28, col: PALETA.aguaClara });
  },
});
