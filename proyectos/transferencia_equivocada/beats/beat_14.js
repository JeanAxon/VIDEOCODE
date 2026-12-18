// beat_14 — «1. GUARDA LA EVIDENCIA» · Acto 4 (oficio)
// Escena: Medallón 1 arriba-izquierda + comprobante bancario gigante (FOLIO #8492, $500.00, 10:42 AM)
// + lupa recorriendo folio, monto y hora → en tBomba flash de cámara y sello GUARDADO.
import {
  ease,
  tramo,
  mezcla,
  objeto,
  componerBeatPapel2D,
  crearLupa,
  crearParticulas,
  crearAnillo,
  crearRayas,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA,
  transicionDeBeat,
  poblarFondoActo,
  poblarMedioDecor,
  crearMedallonPaso,
  crearComprobante,
  crearSelloImpacto,
} from '../utileria/buzon.js';

export const beat14 = componerBeatPapel2D({
  numero: 14,
  anclas: ANCLAS,
  fondo: PALETA.cremaArchivo,
  titular: {
    texto: '1. GUARDA LA EVIDENCIA',
    palabraAcento: 'EVIDENCIA',
    colorAcento: PALETA.azul,
  },
  bomba: {
    texto: 'PASO 1',
    fondo: PALETA.azul,
    color: PALETA.blanco,
  },
  transicion: transicionDeBeat(14),
  construir({ capas }) {
    const fondoVivo = poblarFondoActo(capas.fondo, 'oficio', 14);
    const medioDecor = poblarMedioDecor(capas.medio, {
      color: PALETA.dorado,
      x: 380,
      y: 595,
      radio: 220,
    });

    // Marco visor de cámara fotográfica en capas.medio
    const marcoCamara = objeto(
      capas.medio,
      `<svg viewBox="0 0 430 460" width="430" height="460">
         <path d="M18 76 L18 18 L76 18 M354 18 L412 18 L412 76 M18 384 L18 442 L76 442 M354 442 L412 442 L412 384"
               fill="none" stroke="${PALETA.azul}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
         <circle cx="378" cy="48" r="10" fill="${PALETA.rojo}"/>
       </svg>`,
      430,
      460,
      { sombra: 0 }
    );

    const medallon1 = crearMedallonPaso(capas.heroe, {
      numero: '1',
      etiqueta: 'PASO',
      color: PALETA.azul,
    });
    const comprobante = crearComprobante(capas.heroe, {
      folio: 'FOLIO #8492',
      monto: '$500.00',
      hora: '10:42 AM',
      colorAcento: PALETA.azul,
    });

    const lupa = crearLupa(capas.frente, { etiqueta: '' });
    const selloGuardado = crearSelloImpacto(capas.frente, {
      texto: 'GUARDADO',
      color: PALETA.verde,
      ancho: 350,
    });

    // Capa de flash de cámara determinista
    const flashCamara = objeto(
      capas.frente,
      `<svg viewBox="0 0 720 1280" width="720" height="1280">
         <rect x="0" y="0" width="720" height="1280" fill="${PALETA.blanco}"/>
       </svg>`,
      720,
      1280,
      { sombra: 0 }
    );

    const anillo = crearAnillo(capas.frente, { color: PALETA.verde, grosor: 7 });
    const rayas = crearRayas(capas.frente, { cantidad: 10, color: PALETA.dorado, grosor: 6 });
    const chispas = crearParticulas(capas.frente, 16, 'chispa', {
      colores: [PALETA.verde, PALETA.ambar, PALETA.azulClaro, PALETA.blanco],
    });

    return {
      fondoVivo,
      medioDecor,
      marcoCamara,
      medallon1,
      comprobante,
      lupa,
      selloGuardado,
      flashCamara,
      anillo,
      rayas,
      chispas,
    };
  },
  render(o, t, { sfx, tBomba }) {
    const tb = Number.isFinite(tBomba) ? tBomba : (sfx?.bomba_riser_hit?.[0] ?? 4.4);
    const tCam = sfx?.camara_evidencia?.[0] ?? 2.41;

    o.fondoVivo.actualizar(t);
    o.medioDecor.actualizar(t, tb);

    // Fase A: entrada de medallón 1 arriba-izquierda y comprobante gigante al centro
    const qMed = tramo(t, 0.0, 0.42, ease.back);
    const qComp = tramo(t, 0.04, 0.48, ease.back);
    const qSello = tramo(t, tb - 0.05, tb + 0.32, ease.back);

    o.medallon1.actualizar({
      x: mezcla(76, 126, qMed),
      y: 432 + Math.sin(t * 2.9) * 5,
      s: mezcla(0.5, 0.72, qMed) * (1 + 0.03 * Math.sin(t * 3.4)),
      r: -6 + Math.sin(t * 2.2) * 3,
      op: 1,
    });

    const impactoComp = Math.exp(-Math.pow((t - tb) / 0.16, 2));
    o.comprobante.actualizar({
      x: 386,
      y: mezcla(740, 594, qComp) + Math.sin(t * 2.2) * 4 + impactoComp * 7,
      s: mezcla(0.95, 1.22, qComp) * (1 - impactoComp * 0.04),
      r: mezcla(5, -1.5, qComp) + Math.sin(t * 1.8) * 1.4,
      op: 1,
    });

    // Marco visor de cámara se contrae en disparo fotográfico (tCam y tb)
    const pulsoDisparo =
      Math.exp(-Math.pow((t - tb) / 0.14, 2)) + 0.55 * Math.exp(-Math.pow((t - tCam) / 0.14, 2));
    o.marcoCamara.poner({
      x: 386,
      y: 594,
      s: 1.0 - pulsoDisparo * 0.08 + Math.sin(t * 2.5) * 0.015,
      r: 0,
      op: tramo(t, 0.25, 0.6, ease.out) * 0.85,
    });

    // Lupa recorre Folio (y=535) → Monto (y=632) → Hora (y=694) en Fase A, y orbita viva en Fase C
    const qLupaEnt = tramo(t, 0.22, 0.65, ease.back);
    const qAMonto = tramo(t, 1.45, 2.35, ease.inOut);
    const qAHora = tramo(t, 2.65, 3.55, ease.inOut);
    const qFaseC = tramo(t, tb + 0.35, tb + 1.05, ease.inOut);

    const lupaXBase = mezcla(mezcla(355, 420, qAMonto), 375, qAHora);
    const lupaYBase = mezcla(mezcla(535, 632, qAMonto), 694, qAHora);
    const lupaX = mezcla(lupaXBase, 515 + Math.cos(t * 2.4) * 32, qFaseC);
    const lupaY = mezcla(lupaYBase, 495 + Math.sin(t * 2.4) * 28, qFaseC);
    const lupaR = mezcla(-14 + Math.sin(t * 3.2) * 7, 10 + Math.sin(t * 2.6) * 8, qFaseC);
    o.lupa.poner({
      x: lupaX,
      y: lupaY,
      s: mezcla(0.35, 0.86, qLupaEnt) * mezcla(1.0, 0.78, qFaseC),
      r: lupaR,
      op: qLupaEnt,
    });

    // Fase B y C: Flash de cámara + sello GUARDADO estampado con pulso continuo
    const opFlash =
      Math.exp(-Math.pow((t - tb) / 0.11, 2)) * 0.78 +
      Math.exp(-Math.pow((t - tCam) / 0.09, 2)) * 0.32;
    o.flashCamara.poner({
      x: 360,
      y: 640,
      s: 1,
      r: 0,
      op: Math.min(0.85, opFlash),
    });

    const pulsoSello = qSello > 0.9 ? 1 + 0.035 * Math.sin((t - tb) * 5.2) : 1;
    o.selloGuardado.actualizar({
      x: 392,
      y: 626 + Math.sin(t * 2.2) * 3,
      s: mezcla(1.65, 0.96, qSello) * pulsoSello,
      r: mezcla(-22, -9, qSello) + Math.sin(t * 2.8) * 1.4,
      op: qSello > 0.01 ? 1 : 0,
    });

    o.anillo.poner(t, tb - 0.04, { x: 392, y: 626, r0: 40, r1: 230, dur: 0.4, col: PALETA.verde });
    o.rayas.poner(t, tb - 0.04, { x: 392, y: 626, r0: 70, r1: 240, largo: 42, dur: 0.32, col: PALETA.dorado });
    o.chispas.poner(t, tb - 0.02, {
      origen: { x: 392, y: 626 },
      vel: [180, 410],
      ang: [0, Math.PI * 2],
      g: 420,
      vida: 0.9,
      giro: 300,
      semilla: 1402,
    });
  },
});
