// beat_11 — «SILENCIO PELIGROSO» · Papel 2D Cinético (Plano Secuencia Stupy Doo)
// GUION: "El silencio en una olla express nunca es buena noticia. La presión vuelve a subir a escondidas mientras el metal empieza a aguantar de más."
import {
  ease,
  tramo,
  mezcla,
  lim,
  objeto,
  crearAnillo,
  crearRayas,
  componerBeatPapel2D,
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
  crearOdometroTecnico,
  crearFrenteVapor,
} from '../utileria/ollaExpress.js';
import {
  camaraOlla,
  ponerOlla,
  PIEZAS,
} from '../utileria/camaraContinua.js';

export const beat11 = componerBeatPapel2D({
  numero: 11,
  anclas: ANCLAS,
  fondo: PALETA.pizarra,
  titular: titularStupy('SILENCIO PELIGROSO', { palabraAcento: 'PELIGROSO', colorAcento: PALETA.cobre }),
  bomba: false,
  subtitulos: false,
  camara: false,
  transicion: false,
  construir({ capas }) {
    const fondoTec = poblarFondoTecnico(capas.fondo, 'alerta', 111);
    const medioTec = poblarMedioTecnico(capas.medio, {
      color: PALETA.cobre,
      alerta: true,
    });

    const olla = crearOllaCorte2D(capas.heroe, { semilla: 111 });
    const manometro = crearManometro2D(capas.heroe);
    const odometro = crearOdometroTecnico(capas.heroe, {
      valorInicial: 'SILENCIO',
      colorAcento: PALETA.laton,
      ancho: 204,
    });

    // Onda pura sobre el negro (cero texto pequeño: plana en silencio, pulsante en rojo al llegar a crítico)
    const svgOnda = `
      <svg viewBox="0 0 210 44" width="210" height="44">
        <line x1="12" y1="22" x2="198" y2="22" stroke="rgba(244,239,228,0.22)" stroke-width="1.2" stroke-dasharray="5 5"/>
        <path class="trazo-onda" d="M12 22 L198 22" fill="none" stroke="${PALETA.laton}" stroke-width="3.2" stroke-linecap="round"/>
      </svg>`;
    const onda = objeto(capas.heroe, svgOnda, 210, 44, { sombra: 0 });
    const trazoOnda = onda.el.querySelector('.trazo-onda');

    const frenteVapor = crearFrenteVapor(capas.frente, {
      color: PALETA.cobre,
      cantidad: 12,
      semilla: 111,
    });
    const anillo = crearAnillo(capas.frente, { color: PALETA.cobre, grosor: 7 });
    const rayas = crearRayas(capas.frente, { cantidad: 10, color: PALETA.cobre, grosor: 5 });

    return {
      fondoTec,
      medioTec,
      olla,
      manometro,
      odometro,
      onda,
      trazoOnda,
      frenteVapor,
      anillo,
      rayas,
    };
  },
  render(o, t, { ctx, tBomba, duracion, progreso }) {
    const tGolpe = Number.isFinite(tBomba) ? tBomba : duracion * 0.48;
    const pEntrada = tramo(t, 0.0, 0.5, ease.out);
    const pSubida = tramo(t, 0.35, duracion * 0.92, ease.inOut);
    const pGolpe = tramo(t, tGolpe, tGolpe + 0.42, ease.back);
    const enCritico = t >= tGolpe;

    // Cámara continua en plano secuencia con sacudida creciente al sobrepresurizarse
    const sacudida = enCritico ? 0.5 + 0.4 * pSubida : 0.12 * pSubida;
    const cam = camaraOlla(11, t, duracion, { tBomba: tGolpe, sacudida });

    // Fondo con parallax de cámara y visor limpio
    o.fondoTec.actualizar(t, { intensidad: mezcla(0.85, 1.45, pSubida), cam });
    o.medioTec.actualizar(t, { op: 1 });

    // Olla siempre presente en el mundo desde frame 0
    const abombar = mezcla(0.5, 1.0, pSubida);
    const vibMetal = mezcla(0.18, 0.85, pSubida);
    ponerOlla(o.olla, cam);
    o.olla.actualizar(t, {
      flama: 1.15,
      nivelAgua: 0.58,
      hervor: 1.0,
      empaque: 1,
      pestanas: 1,
      vaporInterno: 1,
      flechasPresion: mezcla(0.45, 1, pSubida),
      valvulaReg: 1,
      pesoBaila: 0,
      obstruccion: 1,
      abombar,
      vibrarTapa: vibMetal,
    });

    // HUD arriba derecha: Manómetro sube de 0.6 hasta 1.0 temblando
    const pMano = tramo(t, 0.12, 0.62, ease.out);
    const pulsoMano = enCritico ? 1 + 0.04 * Math.sin(t * 14) : 1;
    aplicarEntrada2D(o.manometro.obj, pMano, {
      tipo: 'deslizar',
      direccion: 'der',
      distancia: 60,
      x: 560,
      y: 355,
      s: pulsoMano,
    });
    o.manometro.actualizar(t, mezcla(0.6, 1.0, pSubida), mezcla(0.35, 1.45, pSubida));

    // HUD abajo derecha: Odómetro SILENCIO -> CRÍTICO en tBomba
    const pOdo = tramo(t, 0.2, 0.7, ease.out);
    const golpeEsc = 1 + 0.12 * Math.sin(lim(pGolpe) * Math.PI) + (enCritico ? 0.03 * Math.sin(t * 10) : 0);
    aplicarEntrada2D(o.odometro.obj, pOdo, {
      tipo: 'sello',
      x: 545,
      y: 865,
      s: golpeEsc,
    });
    if (enCritico) {
      o.odometro.fijar('CRÍTICO', PALETA.cobre);
    } else {
      o.odometro.fijar('SILENCIO', PALETA.laton);
    }

    // HUD abajo izquierda: Onda pura que se aplana en silencio y pulsa en rojo en crítico
    const pOnda = tramo(t, 0.28, 0.78, ease.out);
    o.onda.poner({
      x: 175,
      y: 865 + Math.sin(t * 4) * 2.5,
      s: 0.96 + 0.04 * pOnda,
      op: pOnda,
    });
    if (o.trazoOnda) {
      if (enCritico) {
        const amp = 8 + 4.5 * Math.sin(t * 18);
        const f = t * 14;
        const y1 = (22 + Math.sin(f) * amp).toFixed(1);
        const y2 = (22 - Math.sin(f + 1.2) * amp).toFixed(1);
        const y3 = (22 + Math.sin(f + 2.4) * amp).toFixed(1);
        o.trazoOnda.setAttribute('d', `M12 22 L58 ${y1} L105 ${y2} L152 ${y3} L198 22`);
        o.trazoOnda.setAttribute('stroke', PALETA.cobre);
      } else {
        o.trazoOnda.setAttribute('d', 'M12 22 L198 22');
        o.trazoOnda.setAttribute('stroke', PALETA.laton);
      }
    }

    // Capa frente: partículas de calor + anillo anclado al mundo de la olla y rayas en golpe
    o.frenteVapor.actualizar(t, { intensidad: mezcla(0.8, 1.4, pSubida) });
    const pCentroOlla = cam.aPantalla(PIEZAS.general[0], PIEZAS.general[1] - 40);
    o.anillo.poner(t, tGolpe, { x: pCentroOlla.x, y: pCentroOlla.y, r0: 42, r1: 215, dur: 0.36, col: PALETA.cobre });
    o.rayas.poner(t, tGolpe, { x: 545, y: 865, r0: 54, r1: 165, largo: 30, dur: 0.32, col: PALETA.cobre });

    // FX de pantalla: viñeta roja pulsante + flash en tBomba (mantiene tensión alerta sobre pizarra)
    const fx = crearFXPantalla(null, { ctx });
    fx.ocultarTodo();
    const pulsoVig = 0.3 + 0.25 * pSubida + 0.14 * Math.sin(t * 7.5);
    fx.vigneta(pulsoVig, { color: 'rgba(232, 93, 63, 0.46)', radioInterno: 34 });
    const pBomba = duracion > 0 ? tGolpe / duracion : 0.48;
    fx.flash(progreso, { inicio: pBomba, duracion: 0.08, intensidad: 0.34, color: PALETA.cobre });
    void pEntrada;
  },
});
