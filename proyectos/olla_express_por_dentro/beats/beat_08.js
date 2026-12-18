// beat_08 — «SALIDA CONTROLADA» · Papel 2D Cinético (Stupy Doo · Plano Secuencia Continuo)
// GUION: "Entonces perforas un tubito hueco arriba de la tapa y le pones encima un tapón pesado de metal. Cuando la presión llega al límite, levanta el peso."
import {
  componerBeatPapel2D,
  objeto,
  crearAnillo,
  crearRayas,
  ease,
  tramo,
  mezcla,
  lim,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA,
  titularStupy,
  poblarFondoTecnico,
  poblarMedioTecnico,
  crearOllaCorte2D,
  crearFrenteVapor,
} from '../utileria/ollaExpress.js';
import { camaraOlla, ponerOlla, ponerEnMundo, PIEZAS } from '../utileria/camaraContinua.js';

function crearReticleValvula(padre) {
  const svg = `
    <svg viewBox="0 0 120 120" width="120" height="120" style="overflow:visible">
      <circle class="foco-aro" cx="60" cy="60" r="36" fill="none" stroke="${PALETA.laton}" stroke-width="2" stroke-dasharray="7 7" opacity="0.85"/>
      <path class="flecha-sube" d="M60 18 L60 2 M53 9 L60 2 L67 9" fill="none" stroke="${PALETA.laton}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;
  const obj = objeto(padre, svg, 120, 120, { sombra: 0 });
  const aro = obj.el.querySelector('.foco-aro');
  const flecha = obj.el.querySelector('.flecha-sube');

  return {
    obj,
    actualizar(t, activo) {
      if (aro) {
        const rot = (t * 26) % 360;
        aro.setAttribute('transform', `rotate(${rot.toFixed(1)} 60 60)`);
      }
      if (flecha) {
        const dy = -Math.abs(Math.sin(t * 8.5)) * 10 * lim(activo);
        flecha.setAttribute('opacity', lim(activo).toFixed(2));
        flecha.setAttribute('transform', `translate(0 ${dy.toFixed(1)})`);
      }
    },
  };
}

export const beat08 = componerBeatPapel2D({
  numero: 8,
  anclas: ANCLAS,
  fondo: PALETA.pizarra,
  titular: titularStupy('SALIDA CONTROLADA', {
    palabraAcento: 'CONTROLADA',
    colorAcento: PALETA.laton,
  }),
  bomba: false,
  subtitulos: false,
  transicion: false,
  camara: false,

  construir({ capas }) {
    const fondoTec = poblarFondoTecnico(capas.fondo, 'pizarra', 83);
    const medioTec = poblarMedioTecnico(capas.medio, {
      color: PALETA.laton,
      alerta: false,
    });
    const olla = crearOllaCorte2D(capas.heroe, { semilla: 8 });
    const reticle = crearReticleValvula(capas.heroe);
    const frenteVapor = crearFrenteVapor(capas.frente, {
      color: PALETA.crema,
      cantidad: 9,
      semilla: 88,
    });
    const anillo = crearAnillo(capas.frente, { color: PALETA.laton, grosor: 5 });
    const rayas = crearRayas(capas.frente, { cantidad: 8, color: PALETA.laton, grosor: 3.5 });

    return { fondoTec, medioTec, olla, reticle, frenteVapor, anillo, rayas };
  },

  render(o, t, { tBomba, duracion }) {
    // Cámara continua: zoom directo al tubito y tapón metálico centrado en x: 360
    const cam = camaraOlla(8, t, duracion, { tBomba });

    // Fase A: aparición del tubito superior sobre la tapa
    const pValvula = tramo(t, 0.35, 1.05, ease.back);

    // Fase B: golpe en tBomba -> el contrapeso se activa y empieza a levantarse
    const pPeso = tramo(t, tBomba - 0.08, tBomba + 0.55, ease.out);

    // Fase C: baile rítmico continuo del peso con chorros de vapor
    const pesoBaila = mezcla(0, 0.88, pPeso) + (t > tBomba + 0.55 ? 0.12 * Math.sin((t - tBomba) * 4.5) : 0);

    o.fondoTec.actualizar(t, { intensidad: mezcla(0.85, 1.25, pPeso), cam });
    o.medioTec.actualizar(t, { op: tramo(t, 0.04, 0.32) });

    ponerOlla(o.olla, cam);
    o.olla.actualizar(t, {
      flama: 1.05,
      nivelAgua: 0.62,
      hervor: 0.85,
      empaque: 1,
      pestanas: 1,
      vaporInterno: 0.8,
      flechasPresion: mezcla(0.4, 0.65, pValvula),
      valvulaReg: pValvula,
      pesoBaila: lim(pesoBaila),
    });

    // Retícula limpia sin texto anclada exactamente al tapón metálico en coordenadas de mundo
    const opReticle = tramo(t, tBomba - 0.12, tBomba + 0.3, ease.out);
    ponerEnMundo(o.reticle.obj, cam, PIEZAS.valvulaReg[0], PIEZAS.valvulaReg[1], {
      escala: 0.95,
      op: opReticle,
      seguirZoom: 0.2,
    });
    o.reticle.actualizar(t, pPeso);

    // Capa frente: vapor continuo + impacto en tBomba sobre la válvula en mundo
    const pValv = cam.aPantalla(PIEZAS.valvulaReg[0], PIEZAS.valvulaReg[1]);
    o.frenteVapor.actualizar(t, { intensidad: mezcla(0.8, 1.3, pPeso) });
    o.anillo.poner(t, tBomba, { x: pValv.x, y: pValv.y, r0: 28, r1: 170, dur: 0.36, col: PALETA.laton });
    o.rayas.poner(t, tBomba, { x: pValv.x, y: pValv.y, r0: 42, r1: 155, largo: 28, dur: 0.28, col: PALETA.laton });
  },
});
