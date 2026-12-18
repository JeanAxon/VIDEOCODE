import { easing, progresoTramo } from '@motor/escenaBase.js';
import { PALETA_HEX } from '../utileria/paletaObra.js';
import { aplicarCamaraObra } from '../utileria/rutaCamara.js';
import { prepararFrameObra, ventanaOp, mostrarTitularObra } from '../utileria/escenaObra.js';

// BEAT 12 — Sol en el horizonte + junta real de retracción + grietas orgánicas progresivas contenidas en la losa + 55%.
export const beat12 = {
  id: 'beat_12',
  duracion: 9.73,
  actualizar(ctx, tLocal, progreso) {
    const o = prepararFrameObra(ctx, 'beat_12', tLocal, progreso);
    const { tReal, tGlobal } = o;

    const pContrae = progresoTramo(progreso, 0.06, 0.62, easing.easeOutCubic);
    const pGrietas = progresoTramo(progreso, 0.10, 0.82, easing.easeOutCubic);
    const pBarra = progresoTramo(progreso, 0.18, 0.72, easing.easeOutCubic);
    const sacGrieta = progreso >= 0.14 && progreso <= 0.36
      ? Math.sin(((progreso - 0.14) / 0.22) * Math.PI) * 0.22
      : 0;

    o.maqueta.aplicarEstado({
      tGlobal,
      losaRetiradaProgreso: 0,
      escalaLosa: 1 - pContrae * 0.048,
      inclinacionMuros: 0,
      mostrarEsquinasLadrillo: false,
      armadurasInstaladas: 1,
      vigasInstaladas: 1,
      concretoSecundario: 1,
      mostrarColumnaProt: true,
      aperturaTapa: 0,
      posDucto: 'instalado',
      posPVC: 'en_ducto',
      solActivo: 0.88 + progreso * 0.12,
      losaResecaProgreso: 0.85 + progreso * 0.15,
      grietasLosaEscala: 0.06 + pGrietas * 0.96,
      vaporLosaActivo: 0.72 * (1 - pGrietas * 0.45),
    });

    aplicarCamaraObra(ctx, 12, progreso, tGlobal, { sacudida: sacGrieta });

    mostrarTitularObra(ctx, 'SOLO 55% DE FUERZA', 'rojo', tReal, 0.16);

    const opMed = ventanaOp(progreso, 0.08, 0.96, 0.07);
    const pct = Math.round(pBarra * 55);
    o.capas2D.mostrarMedidorResistencia({
      titulo: 'LOSA SE ENCOGE Y AGRIETA · FUERZA',
      valorTexto: `${pct}%`,
      porcentaje: pct,
      color: PALETA_HEX.alerta,
      opacidad: opMed,
    });

    // Flechas animadas de retracción hacia el centro sobre los bordes de la losa
    const opFlechas = ventanaOp(progreso, 0.14, 0.94, 0.08);
    if (opFlechas > 0.02) {
      const paso = Math.round(progreso * 36);
      o.capas2D.mostrarGuiasSvg(`b12_ret_${paso}`, opFlechas * 0.86, (svg, crear) => {
        const pul = Math.round(Math.sin(progreso * Math.PI * 5) * 6);
        const flechas = [
          [110 + pul, 580, 175 + pul, 592],
          [610 - pul, 580, 545 - pul, 592],
          [345, 455 + pul, 355, 505 + pul],
        ];
        flechas.forEach(([x1, y1, x2, y2]) => {
          svg.appendChild(crear('line', {
            x1, y1, x2, y2, stroke: PALETA_HEX.alerta, 'stroke-width': 6, 'stroke-linecap': 'round',
          }));
          const ang = Math.atan2(y2 - y1, x2 - x1);
          const ax = x2 - Math.cos(ang - 0.5) * 14;
          const ay = y2 - Math.sin(ang - 0.5) * 14;
          const bx = x2 - Math.cos(ang + 0.5) * 14;
          const by = y2 - Math.sin(ang + 0.5) * 14;
          svg.appendChild(crear('polygon', {
            points: `${x2},${y2} ${ax},${ay} ${bx},${by}`,
            fill: PALETA_HEX.alerta,
          }));
        });
      });
    }
  },
};
