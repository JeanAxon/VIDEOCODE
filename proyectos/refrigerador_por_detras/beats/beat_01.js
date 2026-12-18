// beat_01 — «QUEMA PARA ENFRIAR» (Plano entero Frame 0 -> giro 2.5D + push-in 1.78x a espalda +55 °C -> corte a puerta fría 1.48x)
import {
  componerBeatPapel2D,
  crearAnillo,
  crearParticulas,
  crearRayas,
  anticiparSalida,
  llegadaConPeso,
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
  dibujarManoTermica,
  dibujarCotaTermica,
} from '../utileria/escenaRefri.js';

export const beat01 = componerBeatPapel2D({
  numero: 1,
  anclas: ANCLAS,
  fondo: PALETA_REFRI.pizarra,
  velos: true,
  titular: titularEditorial('QUEMA PARA ENFRIAR', {
    palabraAcento: 'ENFRIAR',
    colorAcento: PALETA_REFRI.caliente,
    inmediato: true,
  }),
  bomba: false,
  subtitulos: true,
  camara: () => null,
  transicion: false,
  entra: null,
  semilla: 101,

  construir({ capas }) {
    const cocina = dibujarCocinaBase(capas.fondo, {
      mostrarCocina: true,
      acento: PALETA_REFRI.caliente,
      colorHalo: PALETA_REFRI.hielo,
      intensidadHalo: 0.75,
      ySuelo: 816,
      semilla: 101,
    });
    const refri = dibujarRefriSolido(capas.heroe, { x: 356, y: 558, escala: 1.24, semilla: 101 });
    const mano = dibujarManoTermica(capas.heroe, { x: 560, y: 495, escala: 1.12, semilla: 101 });
    const cotaFrio = dibujarCotaTermica(capas.heroe, {
      texto: '-18 °C',
      color: PALETA_REFRI.hielo,
      x: 520,
      y: 405,
      dirLinea: 'izq',
      fs: 44,
    });
    const cotaCalor = dibujarCotaTermica(capas.heroe, {
      texto: '+55 °C',
      color: PALETA_REFRI.caliente,
      x: 416,
      y: 412,
      dirLinea: 'izq',
      fs: 46,
    });

    const anillo = crearAnillo(capas.frente, { color: PALETA_REFRI.caliente, grosor: 7 });
    const rayas = crearRayas(capas.frente, { cantidad: 10, color: PALETA_REFRI.tecnico, grosor: 4.5 });
    const chispasFrente = crearParticulas(capas.frente, 14, 'chispa', {
      colores: [PALETA_REFRI.caliente, PALETA_REFRI.tibio, PALETA_REFRI.tecnico],
    });
    return { capas, cocina, refri, mano, cotaFrio, cotaCalor, anillo, rayas, chispasFrente, fx: null };
  },

  render(o, t, { ctx, duracion, progreso }) {
    const fx = o.fx || (o.fx = crearFXPantalla(null, { ctx }));
    const sfx = ANCLAS.beat_01?.sfx || {};
    const tGolpe = Math.min(duracion * 0.85, sfx.vapor_silbido?.[0] ?? 2.18);
    const tCorteFrio = sfx['banco_cc0/whoosh_rapido_01']?.[0] ?? 4.3;
    const pGolpe = lim(tGolpe / Math.max(0.1, duracion));

    // Fases:
    //  0.00-0.80: Plano entero (zoom 1.08) en cocina real con aura fría -18 °C al frente
    //  0.80-2.18: Giro 2.5D + push-in a 1.78x (rot -2.2°) descentrado a rejilla +55 °C y retirada brusca + flash
    //  3.60-5.60: Paneo fluido a puerta delantera entreabierta (zoom 1.48x, rot +1.5°) con neblina azul
    const qGiro = tramo(t, 0.72, 1.54, anticiparSalida);
    const qPush = tramo(t, 0.75, 2.02, ease.inOut);
    const qVuelve = tramo(t, tCorteFrio - 0.75, tCorteFrio + 0.08, ease.inOut);
    const qPuerta = tramo(t, tCorteFrio - 0.15, duracion - 0.15, llegadaConPeso);
    const qAcercar = tramo(t, 1.05, tGolpe - 0.06, ease.out);
    const qRetira = tramo(t, tGolpe - 0.03, tGolpe + 0.44, llegadaConPeso);
    const qSalidaMano = tramo(t, tCorteFrio - 0.75, tCorteFrio - 0.1, ease.in);

    // Rig cinematográfico con paralaje 3 capas
    const camX = mezcla(356, 374, qPush) + mezcla(0, -48, qVuelve);
    const camY = mezcla(558, 494, qPush) + mezcla(0, 18, qVuelve);
    const zoom = mezcla(1.08, 1.78, qPush) + mezcla(0, -0.3, qVuelve) + respirarSutil(t, 2.8, 0.02);
    const rotDeg = mezcla(0, -2.2, qPush) + mezcla(0, 3.7, qVuelve);
    const sacGolpe =
      tramo(t, tGolpe - 0.02, tGolpe + 0.08, ease.out) *
      (1 - tramo(t, tGolpe + 0.08, tGolpe + 0.45, ease.out)) *
      11;

    aplicarCamaraEditorial(o.capas, { x: camX, y: camY, zoom, rotDeg, sacudida: sacGolpe, t });

    const giro = mezcla(0, 1.0, qGiro) - mezcla(0, 0.96, qVuelve);
    const xRefri = mezcla(356, 268, qGiro) + mezcla(0, 74, qVuelve);
    const calorRejilla =
      mezcla(0, 1.05, tramo(t, 1.05, tGolpe - 0.06, ease.out)) +
      mezcla(0, 0.35, tramo(t, tGolpe - 0.04, tGolpe + 0.3, ease.out)) -
      mezcla(0, 1.3, qVuelve);

    // Halo de cocina alterna de cian sutil -> luz de rebote naranja caliente -> neblina cian puerta
    const haloCalorOp = lim(calorRejilla * 0.95, 0, 1.15);
    const haloFrioOp = lim(0.55 * (1 - qGiro) + qPuerta * 0.95, 0.1, 1.15);
    o.cocina.actualizar(t, {
      desplazamientoX: xRefri - 356,
      haloX: xRefri,
      haloY: 510,
      haloCalorOp,
      haloFrioOp,
    });

    o.refri.actualizar(t, {
      x: xRefri,
      y: 558,
      s: 1.24,
      op: 1,
      giro,
      aperturaPuerta: qPuerta * 0.62,
      calorEspalda: lim(calorRejilla, 0, 1.4),
    });

    // Etiquetas térmicas editoriales integradas (-18 °C en frente/cierre, +55 °C en espalda)
    const opCotaFrioIni = (1 - tramo(t, 0.72, 1.05, ease.out)) * 0.92;
    const opCotaFrioFin = tramo(t, tCorteFrio + 0.1, tCorteFrio + 0.45, ease.out);
    const opCotaFrio = Math.max(opCotaFrioIni, opCotaFrioFin);
    o.cotaFrio.poner({
      x: opCotaFrioFin > 0.1 ? 236 : 562,
      y: opCotaFrioFin > 0.1 ? 452 : 405,
      s: 1.0,
      op: opCotaFrio,
    });

    const opCotaCalor =
      tramo(t, 1.4, 1.85, ease.out) * (1 - tramo(t, tCorteFrio - 0.65, tCorteFrio - 0.2, ease.in));
    o.cotaCalor.poner({ x: 404, y: 392, s: 0.92, op: opCotaCalor });

    // Mano entra con anticipación y se retira de golpe en 2.18 s
    const opMano = tramo(t, 1.1, 1.38, ease.out) * (1 - qSalidaMano);
    const xMano = mezcla(580, 424, qAcercar) + mezcla(0, 96, qRetira) + mezcla(0, 80, qSalidaMano);
    const yMano = 508 + mezcla(0, -24, qRetira) + respirarSutil(t, 1.8, 3.5);
    const susto =
      tramo(t, tGolpe - 0.02, tGolpe + 0.16, ease.out) *
      (1 - tramo(t, tGolpe + 0.45, tGolpe + 0.95, ease.inOut));

    o.mano.actualizar({
      x: lim(xMano, 380, 650),
      y: yMano,
      s: 1.1,
      r: mezcla(-5, 0, qAcercar) + mezcla(0, 15, qRetira),
      op: opMano,
      calor: lim(tramo(t, 1.55, tGolpe + 0.12) * (1 - qSalidaMano), 0, 1),
      sustoOp: susto,
    });

    // FX en capas.frente (1.4x paralaje)
    o.anillo.poner(t, tGolpe, { x: 382, y: 502, r0: 24, r1: 158, dur: 0.48 });
    o.rayas.poner(t, tGolpe, { x: 382, y: 502, r0: 40, r1: 168, largo: 34, dur: 0.36, modo: 'explosion' });
    o.chispasFrente.poner(t, tGolpe, {
      origen: { x: 382, y: 502 },
      vel: [160, 320],
      vida: 0.85,
      g: 180,
      semilla: 101,
    });

    fx.ocultarTodo();
    fx.vigneta(0.14);
    if (tGolpe <= duracion * 0.85) {
      fx.flash(progreso, { inicio: Math.max(0, pGolpe - 0.01), duracion: 0.08, intensidad: 0.3, color: '#EAE5D9' });
    }
  },
});
