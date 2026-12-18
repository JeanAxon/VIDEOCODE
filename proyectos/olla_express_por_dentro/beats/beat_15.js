// beat_15 — «SEGURO DE BLOQUEO» · Papel 2D Cinético (Plano Secuencia Stupy Doo)
// GUION: "Entonces escondes un perno ligero que sube con el vapor y traba los dos mangos entre sí. Mientras haya presión, no baja. Ese es el seguro de bloqueo."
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
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA,
  titularStupy,
  poblarFondoTecnico,
  poblarMedioTecnico,
  crearOllaCorte2D,
  crearLupaDetalle,
  crearFrenteVapor,
} from '../utileria/ollaExpress.js';
import {
  camaraOlla,
  ponerOlla,
  PIEZAS,
} from '../utileria/camaraContinua.js';

export const beat15 = componerBeatPapel2D({
  numero: 15,
  anclas: ANCLAS,
  fondo: PALETA.pizarra,
  titular: titularStupy('SEGURO DE BLOQUEO', { palabraAcento: 'BLOQUEO', colorAcento: PALETA.laton }),
  bomba: false,
  subtitulos: false,
  camara: false,
  transicion: false,
  construir({ capas }) {
    const fondoTec = poblarFondoTecnico(capas.fondo, 'pizarra', 155);
    const medioTec = poblarMedioTecnico(capas.medio, {
      color: PALETA.laton,
      alerta: false,
    });

    // Línea conectora técnica dinámica desde el perno en el mango derecho (mundo) hasta la lupa (abajo derecha)
    const svgConector = `
      <svg viewBox="0 0 720 1280" width="720" height="1280">
        <path class="linea-perno" d="M330 610 L420 855 L452 855" fill="none" stroke="${PALETA.laton}" stroke-width="2.4" stroke-dasharray="7 6" stroke-linecap="round"/>
        <circle class="nodo-perno" cx="330" cy="610" r="5" fill="${PALETA.laton}"/>
      </svg>`;
    const conector = objeto(capas.medio, svgConector, 720, 1280, { sombra: 0 });
    const lineaPerno = conector.el.querySelector('.linea-perno');
    const nodoPerno = conector.el.querySelector('.nodo-perno');

    const olla = crearOllaCorte2D(capas.heroe, { semilla: 155 });
    const lupa = crearLupaDetalle(capas.heroe, {
      modo: 'perno_bloqueo',
      colorAro: PALETA.laton,
    });

    const frenteVapor = crearFrenteVapor(capas.frente, {
      color: PALETA.laton,
      cantidad: 10,
      semilla: 155,
    });
    const anillo = crearAnillo(capas.frente, { color: PALETA.laton, grosor: 7 });
    const rayas = crearRayas(capas.frente, { cantidad: 10, color: PALETA.laton, grosor: 5 });

    return {
      fondoTec,
      medioTec,
      conector,
      lineaPerno,
      nodoPerno,
      olla,
      lupa,
      frenteVapor,
      anillo,
      rayas,
    };
  },
  render(o, t, { ctx, tBomba, duracion }) {
    if (ctx?.objetos?.fxPantalla) ctx.objetos.fxPantalla.ocultarTodo();

    const tGolpe = Number.isFinite(tBomba) ? tBomba : duracion * 0.46;
    const pLupa = tramo(t, 0.18, 0.68, ease.back);
    const pPerno = tramo(t, tGolpe - 0.12, tGolpe + 0.38, ease.out);
    const trabado = t >= tGolpe;

    // Cámara continua en primer plano del perno en el mango derecho
    const cam = camaraOlla(15, t, duracion, { tBomba: tGolpe, punch: 0.04 });
    const posPerno = cam.aPantalla(PIEZAS.mangoDer[0], PIEZAS.mangoDer[1]);

    // Fondo con parallax y medio vivos
    o.fondoTec.actualizar(t, { intensidad: trabado ? 1.15 : 0.85, cam });
    o.medioTec.actualizar(t, { op: 1 });

    // Conector punteado dinámico hacia la lupa abajo derecha
    const lupaY = 855 + Math.sin(t * 3.0) * 4;
    o.conector.poner({ x: 360, y: 640, op: pLupa });
    if (o.lineaPerno) {
      const codoX = mezcla(posPerno.x, 452, 0.55);
      o.lineaPerno.setAttribute(
        'd',
        `M${posPerno.x.toFixed(1)} ${posPerno.y.toFixed(1)} L${codoX.toFixed(1)} ${lupaY.toFixed(1)} L452 ${lupaY.toFixed(1)}`
      );
      o.lineaPerno.setAttribute('stroke-dashoffset', (-(t * 30) % 30).toFixed(1));
    }
    if (o.nodoPerno) {
      o.nodoPerno.setAttribute('cx', posPerno.x.toFixed(1));
      o.nodoPerno.setAttribute('cy', posPerno.y.toFixed(1));
    }

    // Olla en el mundo (sin pop) con seguroBloqueo: 1 y pernoArriba subiendo 0 -> 1 en Fase B
    const pernoConVida = lim(pPerno) - (trabado ? 0.03 * Math.abs(Math.sin(t * 7)) : 0);
    ponerOlla(o.olla, cam);
    o.olla.actualizar(t, {
      flama: 0.9,
      nivelAgua: 0.6,
      hervor: 0.85,
      empaque: 1,
      pestanas: 1,
      vaporInterno: 0.85,
      flechasPresion: 0.5,
      valvulaReg: 1,
      pesoBaila: 0.55,
      valvulaSeg: 1,
      seguroBloqueo: 1,
      pernoArriba: lim(pernoConVida),
      vibrarTapa: trabado ? 0.08 : 0.22,
    });

    // Lupa circular pura abajo derecha (x: 545, y: 855)
    const respLupa = 1 + 0.025 * Math.sin(t * 3.8);
    aplicarEntrada2D(o.lupa.obj, pLupa, {
      tipo: 'pop',
      x: 545,
      y: lupaY,
      s: respLupa,
    });
    o.lupa.actualizar(t, lim(pernoConVida));

    // Capa frente: vapor técnico + anillo sobre el perno proyectado y rayas en lupa
    o.frenteVapor.actualizar(t, { intensidad: trabado ? 1.15 : 0.85 });
    o.anillo.poner(t, tGolpe, { x: posPerno.x, y: posPerno.y, r0: 32, r1: 185, dur: 0.34, col: PALETA.laton });
    o.rayas.poner(t, tGolpe, { x: 545, y: lupaY, r0: 54, r1: 175, largo: 30, dur: 0.3, col: PALETA.laton });
  },
});
