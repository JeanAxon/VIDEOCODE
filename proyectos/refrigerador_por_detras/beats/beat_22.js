// beat_22 — «YA CONOCES EL CICLO» (4ª aparición refri entero: Rayos X en calma + remate 1.78s fx.flash -> cierre sólido exacto 5.75..6.96s a beat_01 Frame 0)
import {
  componerBeatPapel2D,
  objeto,
  crearAnillo,
  crearParticulas,
  respirarSutil,
  ease,
  tramo,
  mezcla,
  lim,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA_REFRI,
  titularEditorial,
  aplicarCamaraEditorial,
  dibujarCocinaBase,
  dibujarRefriSolido,
  dibujarRefriRayosX,
  dibujarCotaTermica,
} from '../utileria/escenaRefri.js';

export const beat22 = componerBeatPapel2D({
  numero: 22,
  anclas: ANCLAS,
  fondo: PALETA_REFRI.pizarra,
  velos: true,
  titular: titularEditorial('YA CONOCES EL CICLO', {
    palabraAcento: 'CICLO',
    colorAcento: PALETA_REFRI.hielo,
  }),
  bomba: false,
  subtitulos: true,
  camara: () => null,
  transicion: false,
  semilla: 122,

  construir({ capas }) {
    // IDs SVG únicos (semilla: 2201) para no colisionar con <defs> de beat_01 cuando ambos están en el DOM
    const cocina = dibujarCocinaBase(capas.fondo, {
      mostrarCocina: true,
      acento: PALETA_REFRI.caliente,
      colorHalo: PALETA_REFRI.hielo,
      intensidadHalo: 0.75,
      ySuelo: 816,
      semilla: 2201,
    });

    const rayosX = dibujarRefriRayosX(capas.heroe, { x: 356, y: 558, escala: 1.24, semilla: 122 });

    // Flujo limpio celebratorio recorriendo las 4 fases del ciclo sobre rayosX
    const svgFlujo = `
      <svg viewBox="0 0 440 560" width="440" height="560">
        <path class="f-frio" d="M130 132 V436 L224 456"
          fill="none" stroke="${PALETA_REFRI.hielo}" stroke-width="6.5" stroke-dasharray="14 14" stroke-linecap="round"/>
        <path class="f-calor" d="M310 446 L316 80 H348 V398"
          fill="none" stroke="${PALETA_REFRI.caliente}" stroke-width="6.5" stroke-dasharray="14 14" stroke-linecap="round"/>
        <path class="f-cap" d="M316 398 C300 370, 304 330, 304 294 L278 152"
          fill="none" stroke="${PALETA_REFRI.cobre}" stroke-width="5.5" stroke-dasharray="10 12" stroke-linecap="round"/>
      </svg>`;
    const flujoCiclo = objeto(capas.heroe, svgFlujo, 440, 560, { sombra: 0 });

    // Carcasa sólida y cota idénticas al Frame 0 de beat_01.js (semilla única 2201 para evitar choque de SVG <defs>)
    const refriSolido = dibujarRefriSolido(capas.heroe, { x: 356, y: 558, escala: 1.24, semilla: 2201 });
    refriSolido.actualizar(0, { op: 0 });

    const cotaFrio = dibujarCotaTermica(capas.heroe, {
      texto: '-18 °C',
      color: PALETA_REFRI.hielo,
      x: 520,
      y: 405,
      dirLinea: 'izq',
      fs: 44,
    });

    const anillo = crearAnillo(capas.frente, { color: PALETA_REFRI.okVerde, grosor: 7.5 });
    const chispasFrente = crearParticulas(capas.frente, 16, 'cuadro', {
      colores: [PALETA_REFRI.okVerde, PALETA_REFRI.hielo, PALETA_REFRI.marfil],
    });

    return {
      capas,
      cocina,
      rayosX,
      flujoCiclo,
      fFrio: flujoCiclo.el.querySelector('.f-frio'),
      fCalor: flujoCiclo.el.querySelector('.f-calor'),
      fCap: flujoCiclo.el.querySelector('.f-cap'),
      refriSolido,
      cotaFrio,
      anillo,
      chispasFrente,
      fx: null,
    };
  },

  render(o, t, { ctx, duracion, progreso }) {
    const fx = o.fx || (o.fx = crearFXPantalla(null, { ctx }));
    const sfx = ANCLAS.beat_22?.sfx || {};
    const tRemate = Math.min(duracion * 0.85, sfx['banco_cc0/remate_exito_01']?.[0] ?? 1.78);
    const tBucle = sfx.whoosh_entrada?.[0] ?? 5.75;
    const pRemate = lim(tRemate / Math.max(0.1, duracion));

    const qCelebracion = tramo(t, 0.2, tBucle - 0.3, ease.inOut);
    // Converge a exactamente qBucle === 1 antes del último fotograma rendered (totalFrames-1 ≈ 6.967s)
    const qBucle = tramo(t, tBucle, duracion - 0.04, ease.inOut);

    const camX = 356;
    const camY = 558;
    const zoom =
      mezcla(1.04, 1.13, qCelebracion) * (1 - qBucle) +
      1.08 * qBucle +
      respirarSutil(t, 2.4, 0.02) * (1 - qBucle);
    const rotDeg = mezcla(-0.4, 0.4, qCelebracion) * (1 - qBucle);

    aplicarCamaraEditorial(o.capas, { x: camX, y: camY, zoom, rotDeg, t });

    // Al llegar a qBucle=1, tiempo efectivo de cocina va a 0 para igualar f0 de beat_01 al píxel
    o.cocina.actualizar(t * (1 - qBucle), {
      desplazamientoX: 0,
      haloX: 356,
      haloY: mezcla(530, 510, qBucle),
      haloCalorOp: mezcla(0.32, 0, qBucle),
      haloFrioOp: mezcla(0.82, 0.55, qBucle),
    });

    // Rayos X y flujo vivo desaparecen al entrar qBucle
    const opRx = 1 - qBucle;
    o.rayosX.actualizar(t, {
      x: 356,
      y: 558,
      s: 1.24,
      op: opRx,
      zona: 'ciclo',
      intensidadFoco: 1,
      platoOp: 0,
      calorInterior: 0,
      evapLlenoOp: 1,
    });
    o.flujoCiclo.poner({ x: 356, y: 558, s: 1.24, op: 0.9 * opRx });
    if (o.fFrio) o.fFrio.setAttribute('stroke-dashoffset', (-(t * 130)).toFixed(1));
    if (o.fCalor) o.fCalor.setAttribute('stroke-dashoffset', (-(t * 130)).toFixed(1));
    if (o.fCap) o.fCap.setAttribute('stroke-dashoffset', (-(t * 115)).toFixed(1));

    // Refri sólido y cota -18 °C convergen exactamente al Frame 0 de beat_01.js
    o.refriSolido.actualizar(0, {
      x: 356,
      y: 558,
      s: 1.24,
      op: qBucle,
      giro: 0,
      aperturaPuerta: 0,
      calorEspalda: 0,
    });
    o.cotaFrio.poner({
      x: 562,
      y: 405,
      s: 1.0,
      op: 0.92 * qBucle,
    });

    o.anillo.poner(t, tRemate, { x: 356, y: 558, r0: 36, r1: 220, dur: 0.55 });
    o.chispasFrente.poner(t, tRemate, {
      origen: { x: 356, y: 558 },
      vel: [130, 275],
      vida: 1.85,
      g: -80,
      semilla: 122,
    });

    fx.ocultarTodo();
    fx.vigneta(0.14);
    if (tRemate <= duracion * 0.85) {
      fx.flash(progreso, {
        inicio: Math.max(0, pRemate - 0.01),
        duracion: 0.09,
        intensidad: 0.26,
        color: PALETA_REFRI.hielo,
      });
    }
  },
});
