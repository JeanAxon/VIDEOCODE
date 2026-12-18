import { easing, progresoTramo } from '@motor/escenaBase.js';
import { CASA, PALETA_HEX, simularCaidaGravedad } from '../utileria/paletaObra.js';
import { aplicarCamaraObra } from '../utileria/rutaCamara.js';
import { prepararFrameObra, ventanaOp, mostrarTitularObra } from '../utileria/escenaObra.js';

// BEAT 10 — Probeta exacta llega vertical -> se inclina -> vierte dosis exacta desde el labio -> vibrador compacta -> losa fresca aterriza con gravedad.
export const beat10 = {
  id: 'beat_10',
  duracion: 6.07,
  actualizar(ctx, tLocal, progreso) {
    const o = prepararFrameObra(ctx, 'beat_10', tLocal, progreso);
    const { tReal, tGlobal } = o;

    const pAbre = progresoTramo(tReal, 0.00, 0.72, easing.easeInOutCubic);
    const pCierra = progresoTramo(tReal, 3.65, 4.30, easing.easeInOutCubic);
    const aperturaTapa = Math.max(0, pAbre - pCierra);
    const opTapa = 0.22 + 0.78 * (1 - pAbre + pCierra);

    // Probeta graduada llega vertical (0.16..1.02 s), se inclina (1.02..1.46 s), vierte SOLO al estar inclinada (>=1.32 s), se endereza y regresa!
    const pProbetaIda = progresoTramo(tReal, 0.16, 1.02, easing.easeInOutCubic);
    const pProbetaVuelta = progresoTramo(tReal, 2.48, 3.12, easing.easeInOutCubic);
    const pProbeta = Math.max(0, pProbetaIda - pProbetaVuelta);
    const pProbInc = progresoTramo(tReal, 1.02, 1.46, easing.easeInOutCubic);
    const pProbEnd = progresoTramo(tReal, 2.18, 2.46, easing.easeInOutCubic);
    const probetaInc = Math.max(0, pProbInc - pProbEnd);
    const tChorroExacto = tReal >= 1.32 && probetaInc >= 0.72 ? tReal - 1.32 : -1;

    const pVibSube = progresoTramo(tReal, 2.15, 2.85, easing.easeOutCubic);
    const pVibSale = progresoTramo(tReal, 3.70, 4.25, easing.easeInCubic);
    const pVibrador = Math.max(0, pVibSube - pVibSale);

    const pSana = progresoTramo(tReal, 2.25, 4.05, easing.easeOutCubic);

    // Losa recién colada desciende firme por gravedad real a los 4.35 s (color cemento fresco gris oscuro)
    const yBase = CASA.altoMuro + CASA.altoLosa * 0.5;
    const tLosa = tReal - 4.35;
    const simLosa = tLosa >= 0
      ? simularCaidaGravedad(tLosa, yBase + 3.4, yBase, { g: 26, rebote: 0.025, durRebote: 0.085 })
      : null;
    const hayLosaArriba = simLosa !== null;
    const pPolvoLosa = simLosa && simLosa.enSuelo && simLosa.dtImpacto >= 0
      ? Math.min(0.97, simLosa.dtImpacto / 0.65)
      : 0;

    o.maqueta.aplicarEstado({
      tGlobal,
      losaRetiradaProgreso: hayLosaArriba ? 0 : 1,
      yLosa: hayLosaArriba ? simLosa.y : yBase,
      losaFrescaProgreso: hayLosaArriba ? 1.0 : 0,
      polvoLosaProgreso: pPolvoLosa,
      inclinacionMuros: 0,
      mostrarEsquinasLadrillo: false,
      armadurasInstaladas: 1,
      vigasInstaladas: 1,
      concretoSecundario: 1,
      mostrarColumnaProt: true,
      aperturaTapa,
      opacidadTapa: Math.min(1, opTapa),
      posDucto: 'instalado',
      posPVC: 'en_ducto',
      nivelRelleno: 1,
      colorRellenoAgua: Math.max(0, 0.35 * (1 - pSana)),
      porosEscala: Math.max(0, 1 - pSana),
      microGrietasEscala: Math.max(0, 1 - pSana),
      oxidacionVarilla: Math.max(0, 1 - pSana * 1.25),
      escombrosOxidoProgreso: 0,
      probetaExactaProgreso: pProbeta,
      probetaExactaInclinacion: probetaInc,
      chorroExactoSeg: tChorroExacto,
      vibradorActivo: pVibrador,
    });

    aplicarCamaraObra(ctx, 10, progreso, tGlobal, { sacudida: simLosa ? simLosa.intensidadGolpe * 0.42 : 0 });

    mostrarTitularObra(ctx, 'AGUA EXACTA', PALETA_HEX.verde, tReal, 0.16);

    const textoPaso = progreso < 0.36
      ? '1 · PROBETA GRADUADA · MEDIDA EXACTA'
      : progreso < 0.70
        ? '2 · VIBRADOR COMPACTA SIN POROS'
        : '3 · CONCRETO FRESCO EN COLUMNA Y LOSA';
    const opGuia = ventanaOp(progreso, 0.05, 0.95, 0.07);
    o.capas2D.mostrarBadge(textoPaso, {
      opacidad: opGuia,
      fondo: PALETA_HEX.verde,
      color: '#FFFFFF',
    });

    const opProb = ventanaOp(progreso, 0.16, 0.38, 0.06);
    if (opProb > 0.02) {
      ctx.hud.etiqueta3D(
        { x: CASA.colProtX + 0.52, y: CASA.altoMuro + 0.50, z: CASA.colProtZ + 0.04 },
        'PROBETA · DOSIS EXACTA',
        ctx.camara,
        { desfaseX: 60, desfaseY: -90, opacidad: opProb }
      );
    }

    const opVib = ventanaOp(progreso, 0.42, 0.66, 0.06);
    if (opVib > 0.02) {
      ctx.hud.etiqueta3D(
        { x: CASA.colProtX, y: CASA.altoMuro + 0.30, z: CASA.colProtZ + 0.04 },
        'VIBRADOR · CERO BURBUJAS',
        ctx.camara,
        { desfaseX: 115, desfaseY: -80, opacidad: opVib }
      );
    }

    o.fxPantalla.flash(progreso, { inicio: 0.72, duracion: 0.07, intensidad: 0.12, color: PALETA_HEX.verde });
  },
};
