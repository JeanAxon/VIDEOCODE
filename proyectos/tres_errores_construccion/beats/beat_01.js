import { easing, progresoTramo } from '@motor/escenaBase.js';
import { CASA, simularCaidaGravedad } from '../utileria/paletaObra.js';
import { aplicarCamaraObra } from '../utileria/rutaCamara.js';
import { prepararFrameObra, ventanaOp, mostrarTitularObra } from '../utileria/escenaObra.js';

// BEAT 01 — Construcción rápida ladrillo-por-ladrillo tipo Lego + caída pesada de losa + personaje saliendo orgulloso por la puerta.
export const beat01 = {
  id: 'beat_01',
  duracion: 6.03,
  actualizar(ctx, tLocal, progreso) {
    const o = prepararFrameObra(ctx, 'beat_01', tLocal, progreso);
    const { tReal, tGlobal } = o;

    // 1) Pilares de ladrillo se arman pieza por pieza rápido como Lego (0.00..1.35 s)
    const pPilares = 0.08 + 0.92 * progresoTramo(tReal, 0.0, 1.35, easing.easeOutCubic);
    // 2) Muros de ladrillo se ensamblan ladrillo por ladrillo hilada por hilada (1.00..3.20 s)
    const pParedes = progresoTramo(tReal, 1.00, 3.20, easing.easeOutCubic);

    // 3) Losa pesada cae en caída libre acelerada (3.6 m en ~0.52 s con g=26 m/s²) + golpe seco
    const yBase = CASA.altoMuro + CASA.altoLosa * 0.5;
    const tInicioCaida = 3.40;
    let yLosa = -10;
    let polvoP = 0;
    let sac = 0;
    if (tReal >= tInicioCaida) {
      const sim = simularCaidaGravedad(tReal - tInicioCaida, yBase + 3.6, yBase, {
        g: 26,
        rebote: 0.025,
        durRebote: 0.085,
      });
      yLosa = sim.y;
      sac = sim.intensidadGolpe * 0.62;
      if (sim.enSuelo && sim.dtImpacto >= 0) {
        polvoP = Math.min(0.97, sim.dtImpacto / 0.72);
      }
    }

    // 4) Personaje gracioso sale caminando orgulloso por la puerta frontal y saluda mirando a cámara (4.10..6.03 s)
    const pSale = progresoTramo(tReal, 4.10, 5.15, easing.easeOutCubic);
    const pGira = progresoTramo(tReal, 4.95, 5.45, easing.easeInOutCubic);
    const caminando = tReal >= 4.10 && tReal < 5.15;
    const personaje = tReal >= 4.05
      ? {
          visible: true,
          x: -0.06 * pSale,
          y: 0,
          z: 0.72 + pSale * 1.60,
          rotY: -0.54 * pGira,
          faseCaminata: tReal * 12.5,
          amplitudPaso: caminando ? 1.0 : 0.0,
          saludo: tReal >= 5.10 ? 1.0 : 0.0,
          brazosArriba: tReal >= 5.20 ? 0.55 : 0.0,
          salto: tReal >= 5.18 ? Math.abs(Math.sin((tReal - 5.18) * 5.2)) * 0.12 : 0,
        }
      : { visible: false };

    o.maqueta.aplicarEstado({
      tGlobal,
      progresoPilares: pPilares,
      progresoParedes: pParedes,
      yLosa,
      losaRetiradaProgreso: 0,
      inclinacionMuros: 0,
      mostrarEsquinasLadrillo: true,
      armadurasInstaladas: 0,
      vigasInstaladas: 0,
      concretoSecundario: 0,
      mostrarColumnaProt: false,
      polvoLosaProgreso: polvoP,
      personaje,
    });

    aplicarCamaraObra(ctx, 1, progreso, tGlobal, { sacudida: sac });

    mostrarTitularObra(ctx, 'YA TIENES UNA CASA', 'negro', tReal - 0.35, 0.16);

    const etiquetaFase = tReal < 1.35
      ? '1 · LEVANTAS PILARES'
      : tReal < 3.35
        ? '2 · SUBES 4 MUROS DE LADRILLO'
        : '3 · PONES UNA LOSA ENCIMA';
    const opBadge = ventanaOp(progreso, 0.06, 0.94, 0.08);
    o.capas2D.mostrarBadge(etiquetaFase, {
      opacidad: opBadge,
      fondo: '#FFFFFF',
      color: '#1C1F24',
      escala: 0.96 + Math.sin(progreso * Math.PI * 2) * 0.03,
    });

    o.fxPantalla.lineasImpacto(progreso, { inicio: 0.65, duracion: 0.12, intensidad: 0.34 });

    const opAcopio = ventanaOp(progreso, 0.42, 0.92, 0.12);
    if (opAcopio > 0.02) {
      ctx.hud.etiqueta3D(
        { x: 3.9, y: 0.35, z: 1.1 },
        'ACOPIO DE OBRA',
        ctx.camara,
        { desfaseX: -65, desfaseY: -135, opacidad: opAcopio }
      );
    }
  },
};
