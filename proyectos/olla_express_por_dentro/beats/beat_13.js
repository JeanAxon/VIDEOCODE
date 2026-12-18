// beat_13 — «NUNCA LA ABRAS ASÍ» · Papel 2D Cinético (Plano Secuencia Stupy Doo)
// GUION: "Pero todavía falta el peligro más común: alguien desesperado que intenta abrir la tapa cuando adentro todavía hay vapor a toda presión."
import {
  ease,
  tramo,
  mezcla,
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
  crearFrenteVapor,
} from '../utileria/ollaExpress.js';
import {
  camaraOlla,
  ponerOlla,
  ponerEnMundo,
  PIEZAS,
} from '../utileria/camaraContinua.js';

export const beat13 = componerBeatPapel2D({
  numero: 13,
  anclas: ANCLAS,
  fondo: PALETA.pizarra,
  titular: titularStupy('NUNCA LA ABRAS ASÍ', { palabraAcento: 'NUNCA', colorAcento: PALETA.cobre }),
  bomba: false,
  subtitulos: false,
  camara: false,
  transicion: false,
  construir({ capas }) {
    const fondoTec = poblarFondoTecnico(capas.fondo, 'alerta', 133);
    const medioTec = poblarMedioTecnico(capas.medio, {
      color: PALETA.cobre,
      alerta: true,
    });

    const olla = crearOllaCorte2D(capas.heroe, { semilla: 133 });
    const manometro = crearManometro2D(capas.heroe);

    // Flecha curva roja pura sobre el mango derecho (cero texto pequeño)
    const svgFlechaGiro = `
      <svg viewBox="0 0 200 160" width="200" height="160" style="overflow:visible">
        <g class="arco-giro">
          <path d="M46 116 A68 68 0 0 1 144 52" fill="none" stroke="${PALETA.cobre}" stroke-width="10" stroke-linecap="round"/>
          <polygon points="136,28 172,56 128,70" fill="${PALETA.cobre}"/>
          <path d="M30 124 L16 138 M50 132 L40 148" stroke="${PALETA.laton}" stroke-width="3.2" stroke-linecap="round"/>
        </g>
      </svg>`;
    const flechaGiro = objeto(capas.heroe, svgFlechaGiro, 200, 160, { sombra: 0 });
    const arcoGiro = flechaGiro.el.querySelector('.arco-giro');

    const frenteVapor = crearFrenteVapor(capas.frente, {
      color: PALETA.cobre,
      cantidad: 12,
      semilla: 133,
    });
    const anillo = crearAnillo(capas.frente, { color: PALETA.cobre, grosor: 6 });
    const rayas = crearRayas(capas.frente, { cantidad: 8, color: PALETA.cobre, grosor: 5 });

    return {
      fondoTec,
      medioTec,
      olla,
      manometro,
      flechaGiro,
      arcoGiro,
      frenteVapor,
      anillo,
      rayas,
    };
  },
  render(o, t, { ctx, tBomba, duracion }) {
    const tGolpe = Number.isFinite(tBomba) ? tBomba : duracion * 0.44;
    const pMano = tramo(t, 0.14, 0.6, ease.out);
    const pFlecha = tramo(t, tGolpe - 0.15, tGolpe + 0.35, ease.back);
    const forcejeo = t >= tGolpe ? 1 : tramo(t, 0.3, tGolpe, ease.inOut);

    // Cámara continua viajando a los mangos derechos
    const cam = camaraOlla(13, t, duracion, { tBomba: tGolpe, sacudida: 0.28 * forcejeo });
    const pMango = cam.aPantalla(PIEZAS.mangoDer[0], PIEZAS.mangoDer[1]);

    // Fondo con parallax y medio limpio
    o.fondoTec.actualizar(t, { intensidad: mezcla(0.9, 1.3, forcejeo), cam });
    o.medioTec.actualizar(t, { op: 1 });

    // Olla en el mundo (sin pop) con tapa forcejeando en Fase C
    const vibExtra = 0.7 + 0.25 * Math.abs(Math.sin(t * 7.5)) * forcejeo;
    ponerOlla(o.olla, cam);
    o.olla.actualizar(t, {
      flama: 0.95,
      nivelAgua: 0.6,
      hervor: 0.95,
      empaque: 1,
      pestanas: 1,
      vaporInterno: 1,
      flechasPresion: 0.85,
      valvulaReg: 1,
      pesoBaila: 0.45,
      valvulaSeg: 1,
      abombar: 0.42 + 0.12 * Math.sin(t * 9),
      vibrarTapa: vibExtra,
    });

    // HUD arriba derecha: Manómetro en x:560, y:355 marcando 0.88 en rojo
    aplicarEntrada2D(o.manometro.obj, pMano, {
      tipo: 'deslizar',
      direccion: 'der',
      distancia: 55,
      x: 560,
      y: 355,
      s: 1 + 0.03 * Math.sin(t * 12) * forcejeo,
    });
    o.manometro.actualizar(t, 0.88 + 0.025 * Math.sin(t * 6), 1.15);

    // Flecha curva roja anclada en mundo sobre el mango derecho
    const oscGiro = Math.sin(t * 9.5) * 9;
    const escFlecha = (0.86 + 0.07 * Math.sin(t * 9.5)) * (0.2 + 0.8 * pFlecha);
    ponerEnMundo(o.flechaGiro, cam, PIEZAS.mangoDer[0] + 22, PIEZAS.mangoDer[1] - 10, {
      escala: escFlecha,
      op: pFlecha,
      seguirZoom: 0.25,
    });
    if (o.arcoGiro) {
      o.arcoGiro.setAttribute('transform', `rotate(${oscGiro.toFixed(1)} 105 90)`);
    }

    // Capa frente: vapor y pulso de alerta sobre el mango proyectado
    o.frenteVapor.actualizar(t, { intensidad: 1.25 });
    o.anillo.poner(t, tGolpe, { x: pMango.x, y: pMango.y, r0: 32, r1: 175, dur: 0.34, col: PALETA.cobre });
    o.rayas.poner(t, tGolpe, { x: pMango.x, y: pMango.y, r0: 44, r1: 148, largo: 26, dur: 0.28, col: PALETA.cobre });

    // FX de pantalla: viñeta roja de alerta sobre fondo pizarra continuo
    const fx = crearFXPantalla(null, { ctx });
    fx.ocultarTodo();
    fx.vigneta(0.28 + 0.14 * forcejeo + 0.08 * Math.sin(t * 8), {
      color: 'rgba(232, 93, 63, 0.42)',
      radioInterno: 36,
    });
  },
});
