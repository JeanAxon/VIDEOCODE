// beat_17 — «FONDO DIFUSOR» (plano secuencia continuo, estilo Stupy Doo sin texto redundante)
// GUION: "Entonces pegas en la base un disco grueso de metal que reparte el calor parejo de pared a pared. Ese es el fondo difusor."
import {
  objeto,
  ease,
  tramo,
  mezcla,
  lim,
  componerBeatPapel2D,
  crearAnillo,
  crearRayas,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA,
  titularStupy,
  poblarFondoTecnico,
  poblarMedioTecnico,
  crearOllaCorte2D,
  crearFrenteVapor,
} from '../utileria/ollaExpress.js';
import {
  camaraOlla,
  ponerOlla,
  ponerEnMundo,
  localAMundo,
  PIEZAS,
} from '../utileria/camaraContinua.js';

const POS_REPARTO_MUNDO = localAMundo(240, 458);

function crearFlechasRepartoCalor(padre) {
  const svg = `
    <svg viewBox="0 0 280 48" width="280" height="48" style="overflow:visible">
      <line x1="20" y1="24" x2="260" y2="24" stroke="${PALETA.laton}" stroke-width="1.6" stroke-dasharray="5 6" opacity="0.5"/>
      <g class="flecha-izq">
        <line x1="124" y1="24" x2="36" y2="24" stroke="${PALETA.laton}" stroke-width="3.6" stroke-linecap="round"/>
        <polygon points="44,16 24,24 44,32" fill="${PALETA.laton}"/>
      </g>
      <g class="flecha-der">
        <line x1="156" y1="24" x2="244" y2="24" stroke="${PALETA.laton}" stroke-width="3.6" stroke-linecap="round"/>
        <polygon points="236,16 256,24 236,32" fill="${PALETA.laton}"/>
      </g>
      <circle cx="140" cy="24" r="5.5" fill="${PALETA.cobre}"/>
    </svg>`;
  const obj = objeto(padre, svg, 280, 48, { sombra: 0 });
  return {
    obj,
    izq: obj.el.querySelector('.flecha-izq'),
    der: obj.el.querySelector('.flecha-der'),
  };
}

export const beat17 = componerBeatPapel2D({
  numero: 17,
  anclas: ANCLAS,
  fondo: PALETA.pizarra,
  titular: titularStupy('FONDO DIFUSOR', { palabraAcento: 'DIFUSOR', colorAcento: PALETA.laton }),
  bomba: false,
  subtitulos: false,
  camara: false,
  transicion: false,
  construir({ capas }) {
    const bg = poblarFondoTecnico(capas.fondo, 'pizarra', 170);
    const medio = poblarMedioTecnico(capas.medio, {
      etiqueta: '',
      color: PALETA.laton,
      alerta: false,
    });

    const olla = crearOllaCorte2D(capas.heroe, { semilla: 17 });
    const reparto = crearFlechasRepartoCalor(capas.heroe);

    const vapor = crearFrenteVapor(capas.frente, {
      color: PALETA.laton,
      cantidad: 10,
      semilla: 17,
    });
    const anillo = crearAnillo(capas.frente, { color: PALETA.laton, grosor: 6 });
    const rayas = crearRayas(capas.frente, { cantidad: 10, color: PALETA.laton, grosor: 4 });

    return { bg, medio, olla, reparto, vapor, anillo, rayas, fx: null };
  },
  render(o, t, { ctx, tBomba, duracion, progreso }) {
    const fx = o.fx || (o.fx = crearFXPantalla(null, { ctx }));
    const pBomba = lim(tBomba / Math.max(0.1, duracion));

    // Fase A: cámara sobre el fondo con calor disparejo
    // Fase B: en tBomba se acopla el disco bimetálico difusor y reparte el calor parejo
    const pDif = tramo(t, tBomba - 0.12, tBomba + 0.32, ease.back);
    const pCalor = tramo(t, tBomba, tBomba + 0.55, ease.out);
    const pReparto = tramo(t, tBomba + 0.14, tBomba + 0.58, ease.out);

    const cam = camaraOlla(17, t, duracion, { tBomba, punch: 0.06 });

    o.bg.actualizar(t, { intensidad: mezcla(0.9, 1.25, pCalor), cam });
    o.medio.actualizar(t, { op: 1 });

    ponerOlla(o.olla, cam);
    o.olla.actualizar(t, {
      flama: 1.15 + 0.06 * Math.sin(t * 10),
      nivelAgua: 0.62,
      hervor: 0.8,
      empaque: 1,
      pestanas: 1,
      valvulaReg: 1,
      pesoBaila: 0.68,
      valvulaSeg: 1,
      seguroBloqueo: 1,
      pernoArriba: 1,
      difusor: lim(pDif),
      calorDisparejo: lim(1 - pCalor),
      calorParejo: lim(pCalor),
    });

    // Fase C: flechas térmicas horizontales limpias bajo el disco bimetálico
    ponerEnMundo(o.reparto.obj, cam, POS_REPARTO_MUNDO[0], POS_REPARTO_MUNDO[1], {
      escala: mezcla(0.60, 0.76, pReparto),
      op: lim(pReparto),
      seguirZoom: 0.45,
    });
    const dxFlecha = Math.sin(t * 7.5) * 7;
    if (o.reparto.izq) o.reparto.izq.setAttribute('transform', `translate(${(-Math.abs(dxFlecha)).toFixed(1)} 0)`);
    if (o.reparto.der) o.reparto.der.setAttribute('transform', `translate(${Math.abs(dxFlecha).toFixed(1)} 0)`);

    // Capa frente + impactos proyectados al fondo + FX pantalla sutil
    const pFondo = cam.aPantalla(PIEZAS.fondo[0], PIEZAS.fondo[1]);
    o.vapor.actualizar(t, { intensidad: mezcla(0.85, 1.25, pCalor) });
    o.anillo.poner(t, tBomba, { x: pFondo.x, y: pFondo.y, r0: 32, r1: 210, dur: 0.38, col: PALETA.laton });
    o.rayas.poner(t, tBomba, { x: pFondo.x, y: pFondo.y, r0: 48, r1: 185, largo: 32, dur: 0.28, col: PALETA.laton });

    fx.ocultarTodo();
    fx.flash(progreso, {
      inicio: pBomba,
      duracion: 0.08,
      color: PALETA.laton,
      intensidad: 0.28,
    });
  },
});
