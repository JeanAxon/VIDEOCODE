import { easing, progresoTramo } from '@motor/escenaBase.js';
import { CASA, PALETA_HEX } from '../utileria/paletaObra.js';
import { aplicarCamaraObra } from '../utileria/rutaCamara.js';
import { prepararFrameObra, ventanaOp, mostrarTitularObra } from '../utileria/escenaObra.js';

// BEAT 09 — Exterior gris duro -> transparencia -> varilla oxidada (+45%) revienta pedazos reales cayendo con gravedad balística.
export const beat09 = {
  id: 'beat_09',
  duracion: 7.30,
  actualizar(ctx, tLocal, progreso) {
    const o = prepararFrameObra(ctx, 'beat_09', tLocal, progreso);
    const { tReal, tGlobal } = o;

    const pCierre = progresoTramo(progreso, 0.00, 0.16, easing.easeInOutCubic);
    const pRayosX = progresoTramo(progreso, 0.22, 0.42, easing.easeInOutCubic);
    const opTapa = 1 - pRayosX * 0.78;

    const pOxido = progresoTramo(progreso, 0.28, 0.82, easing.easeInOutCubic);
    const tEstalla = tReal >= 3.45 ? tReal - 3.45 : -1;
    const pEstallaVis = progresoTramo(progreso, 0.47, 0.94, easing.easeOutCubic);

    const sacEstalla = tEstalla >= 0 && tEstalla <= 0.75
      ? Math.sin((tEstalla / 0.75) * Math.PI) * 0.65
      : 0;

    o.maqueta.aplicarEstado({
      tGlobal,
      losaRetiradaProgreso: 1,
      inclinacionMuros: 0,
      mostrarEsquinasLadrillo: false,
      armadurasInstaladas: 1,
      vigasInstaladas: 1,
      concretoSecundario: 1,
      mostrarColumnaProt: true,
      aperturaTapa: 1 - pCierre,
      opacidadTapa: opTapa,
      posDucto: 'instalado',
      posPVC: 'en_ducto',
      nivelRelleno: 1,
      colorRellenoAgua: 0.35,
      porosEscala: 1,
      microGrietasEscala: 1 + pEstallaVis * 0.40,
      oxidacionVarilla: pOxido,
      escombrosOxidoSeg: tEstalla,
      vaporPorosActivo: Math.max(0.25, 0.70 - pEstallaVis * 0.40),
    });

    aplicarCamaraObra(ctx, 9, progreso, tGlobal, { sacudida: sacEstalla });

    mostrarTitularObra(ctx, 'ÓXIDO INTERNO', 'rojo', tReal, 0.16);

    const textoGuia = progreso < 0.24
      ? 'POR FUERA: SE VE GRIS Y DURO'
      : progreso < 0.52
        ? 'VARILLA DE ACERO SE OXIDA (+48%)'
        : 'REVIENTA EL CONCRETO DESDE ADENTRO';
    const opBadge = ventanaOp(progreso, 0.05, 0.95, 0.07);
    o.capas2D.mostrarBadge(textoGuia, {
      opacidad: opBadge,
      fondo: progreso < 0.26 ? '#5E6873' : PALETA_HEX.alerta,
      color: '#FFFFFF',
    });

    // Vectores de expansión radial cuando la varilla revienta el concreto
    const opPresion = ventanaOp(progreso, 0.44, 0.96, 0.08);
    if (opPresion > 0.02) {
      const paso = Math.round(progreso * 36);
      o.capas2D.mostrarGuiasSvg(`b09_exp_${paso}`, opPresion, (svg, crear) => {
        const cx = 360;
        const cy = 605;
        const pul = Math.round(pEstallaVis * 42);
        svg.appendChild(crear('circle', {
          cx, cy, r: 58 + pul, fill: 'none',
          stroke: PALETA_HEX.alerta, 'stroke-width': 4, 'stroke-dasharray': '10 8', opacity: 0.85,
        }));
        [[-1, -0.4], [1, -0.4], [-1, 0.4], [1, 0.4]].forEach(([sx, sy]) => {
          const x1 = cx + sx * (28 + pul * 0.3);
          const y1 = cy + sy * (30 + pul * 0.3);
          const x2 = cx + sx * (78 + pul * 0.85);
          const y2 = cy + sy * (55 + pul * 0.65);
          svg.appendChild(crear('line', {
            x1, y1, x2, y2, stroke: PALETA_HEX.alerta, 'stroke-width': 5, 'stroke-linecap': 'round',
          }));
          svg.appendChild(crear('circle', { cx: x2, cy: y2, r: 5, fill: PALETA_HEX.sol, stroke: '#1C1F24', 'stroke-width': 2 }));
        });
      });
    }

    const opEtiq = ventanaOp(progreso, 0.54, 0.94, 0.08);
    if (opEtiq > 0.02) {
      ctx.hud.etiqueta3D(
        { x: CASA.colProtX, y: CASA.altoMuro * 0.52, z: CASA.colProtZ + 0.18 },
        'ESTALLA POR ÓXIDO',
        ctx.camara,
        { desfaseX: 120, desfaseY: -80, opacidad: opEtiq }
      );
    }

    o.fxPantalla.lineasImpacto(progreso, { inicio: 0.53, duracion: 0.16, intensidad: 0.34 });
    o.fxPantalla.flash(progreso, { inicio: 0.54, duracion: 0.07, intensidad: 0.20, color: PALETA_HEX.alerta });
  },
};
