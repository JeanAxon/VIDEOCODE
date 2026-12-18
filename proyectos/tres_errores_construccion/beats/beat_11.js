import { easing, progresoTramo } from '@motor/escenaBase.js';
import { PALETA_HEX } from '../utileria/paletaObra.js';
import { aplicarCamaraObra } from '../utileria/rutaCamara.js';
import { prepararFrameObra, ventanaOp, mostrarTitularObra } from '../utileria/escenaObra.js';

// BEAT 11 — Día siguiente sobre la losa recién colada: el sol sale en el horizonte detrás de las colinas, seca el concreto y levanta vapor.
export const beat11 = {
  id: 'beat_11',
  duracion: 5.23,
  actualizar(ctx, tLocal, progreso) {
    const o = prepararFrameObra(ctx, 'beat_11', tLocal, progreso);
    const { tReal, tGlobal } = o;

    // Sol real saliendo sobre la colina en el horizonte
    const pSol = progresoTramo(progreso, 0.05, 0.78, easing.easeOutCubic);
    const pSecado = progresoTramo(progreso, 0.14, 0.94, easing.easeOutCubic);

    o.maqueta.aplicarEstado({
      tGlobal,
      losaRetiradaProgreso: 0,
      inclinacionMuros: 0,
      mostrarEsquinasLadrillo: false,
      armadurasInstaladas: 1,
      vigasInstaladas: 1,
      concretoSecundario: 1,
      mostrarColumnaProt: true,
      aperturaTapa: 0,
      posDucto: 'instalado',
      posPVC: 'en_ducto',
      solActivo: pSol * 0.88,
      losaFrescaProgreso: Math.max(0, 1 - pSecado * 1.45),
      losaResecaProgreso: Math.max(0, (pSecado - 0.35) / 0.65) * 0.85,
      vaporLosaActivo: pSecado,
    });

    aplicarCamaraObra(ctx, 11, progreso, tGlobal);

    mostrarTitularObra(ctx, 'SECARSE AL SOL', 'rojo', tReal, 0.16);

    const opGuia = ventanaOp(progreso, 0.06, 0.94, 0.08);
    o.capas2D.mostrarBadge('DÍA SIGUIENTE · LOSA SIN CURADO', {
      opacidad: opGuia,
      fondo: PALETA_HEX.alerta,
      color: '#FFFFFF',
    });

    // Ondas térmicas ascendentes sobre la azotea
    const opCalor = ventanaOp(progreso, 0.22, 0.96, 0.10);
    if (opCalor > 0.02) {
      const paso = Math.round(progreso * 36);
      o.capas2D.mostrarGuiasSvg(`b11_calor_${paso}`, opCalor * 0.82, (svg, crear) => {
        for (let i = 0; i < 4; i++) {
          const bx = 225 + i * 92;
          const fase = (progreso * 2.2 + i * 0.23) % 1;
          const by = 560 - fase * 115;
          const amp = 14 * Math.sin(fase * Math.PI);
          svg.appendChild(crear('path', {
            d: `M ${bx} ${by + 58} Q ${bx - amp} ${by + 30} ${bx + amp} ${by + 10} T ${bx} ${by - 32}`,
            fill: 'none',
            stroke: i % 2 === 0 ? '#FFD15C' : '#E5392E',
            'stroke-width': 5,
            'stroke-linecap': 'round',
            opacity: Math.sin(fase * Math.PI),
          }));
        }
      });
    }
  },
};
