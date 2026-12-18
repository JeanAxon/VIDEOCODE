import { easing, progresoTramo } from '@motor/escenaBase.js';
import { CASA, PALETA_HEX, simularVolteoGravedad } from '../utileria/paletaObra.js';
import { aplicarCamaraObra } from '../utileria/rutaCamara.js';
import { prepararFrameObra, ventanaOp, mostrarTitularObra } from '../utileria/escenaObra.js';

// BEAT 02 — Temblor violento: el personaje huye cómico, el techo se raja por fallas irregulares y luego se parte y cae con esquirlas y polvo.
export const beat02 = {
  id: 'beat_02',
  duracion: 5.87,
  actualizar(ctx, tLocal, progreso) {
    const o = prepararFrameObra(ctx, 'beat_02', tLocal, progreso);
    const { tReal, tGlobal } = o;

    // 0.25..1.15 s: sacudida fuerte aflojando juntas y rajando la losa por 7 líneas de falla
    const tInicioVolteo = 1.15;
    const tInicioTecho = 1.32;
    const grietasQuiebre = progresoTramo(tReal, 0.28, tInicioTecho, easing.easeInQuad);

    const preTemblor = tReal >= 0.25 && tReal < tInicioVolteo
      ? ((tReal - 0.25) / (tInicioVolteo - 0.25)) * 0.11 + Math.sin(tReal * 38) * 0.035
      : 0;
    const simMuros = tReal >= tInicioVolteo
      ? simularVolteoGravedad(tReal - tInicioVolteo, 0.58, 0.11, 1.46)
      : { ang: Math.max(0, preTemblor), golpe: 0, enSuelo: false, dtImpacto: -1 };

    const tTechoSeg = tReal >= tInicioTecho ? tReal - tInicioTecho : -1;
    // Gran nube de polvo explotando rápido justo cuando los muros y el techo golpean el piso (~1.68..3.10 s)
    const tPolvo = Math.max(0, tReal - 1.65);
    const pPolvo = tPolvo > 0 ? Math.min(0.97, Math.pow(Math.min(1, tPolvo / 1.55), 0.72)) : 0;

    const sacSismo = (tReal >= 0.25 && tReal <= 2.25 ? Math.sin(Math.min(1, (tReal - 0.25) / 2.00) * Math.PI) * 0.95 : 0)
      + simMuros.golpe * 0.85;

    // Personaje gracioso: empieza frente a la puerta (continuidad Beat 01), se asusta y corre cómico a salvo antes que caiga el muro!
    const pHuye = progresoTramo(tReal, 0.18, 1.10, easing.easeOutCubic);
    const corriendo = tReal >= 0.18 && tReal < 1.12;
    const asustado = tReal >= 0.16;
    const rotPersonaje = corriendo
      ? -1.18
      : tReal < 0.18
        ? -0.54
        : 0.25;
    const personaje = {
      visible: true,
      x: -0.06 + (-2.75 - (-0.06)) * pHuye,
      y: 0,
      z: 2.32 + (3.22 - 2.32) * pHuye,
      rotY: rotPersonaje,
      faseCaminata: tReal * (corriendo ? 25.0 : 10.0),
      amplitudPaso: corriendo ? 1.35 : 0.0,
      susto: asustado ? (tReal < 2.8 ? 1.0 : 0.65) : 0.0,
      salto: tReal >= 0.18 && tReal < 0.42
        ? Math.sin(((tReal - 0.18) / 0.24) * Math.PI) * 0.32
        : (tReal >= 1.68 && tReal < 2.10 ? Math.sin(((tReal - 1.68) / 0.42) * Math.PI) * 0.22 : 0),
    };

    o.maqueta.aplicarEstado({
      tGlobal,
      progresoPilares: 1,
      progresoParedes: 1,
      yLosa: CASA.altoMuro + CASA.altoLosa * 0.5,
      losaRotZ: tReal >= 0.45 && tTechoSeg < 0 ? Math.sin(tReal * 32) * 0.045 - Math.min(0.11, (tReal - 0.45) * 0.13) : 0,
      grietasQuiebreEscala: grietasQuiebre,
      losaDestrozadaSeg: tTechoSeg,
      losaRetiradaProgreso: 0,
      inclinacionMuros: simMuros.ang,
      mostrarEsquinasLadrillo: true,
      armadurasInstaladas: 0,
      vigasInstaladas: 0,
      concretoSecundario: 0,
      mostrarColumnaProt: false,
      polvoDerrumbeProgreso: pPolvo,
      personaje,
    });

    aplicarCamaraObra(ctx, 2, progreso, tGlobal, { sacudida: sacSismo });

    mostrarTitularObra(ctx, 'SE ABRE COMO CARTAS', 'rojo', tReal, 0.16);

    const opBadge = ventanaOp(progreso, 0.10, 0.94, 0.08);
    o.capas2D.mostrarBadge('SIN AMARRE · MUROS Y TECHO AL PISO', {
      opacidad: opBadge,
      fondo: PALETA_HEX.alerta,
      color: '#FFFFFF',
    });

    o.fxPantalla.lineasImpacto(progreso, { inicio: 0.26, duracion: 0.16, intensidad: 0.36 });
    o.fxPantalla.flash(progreso, { inicio: 0.28, duracion: 0.07, intensidad: 0.22, color: PALETA_HEX.alerta });
  },
};
