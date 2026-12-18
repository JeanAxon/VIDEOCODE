import { easing, progresoTramo } from '@motor/escenaBase.js';
import { PALETA_HEX } from '../utileria/paletaObra.js';
import { aplicarCamaraObra } from '../utileria/rutaCamara.js';
import { prepararFrameObra, ventanaOp, mostrarTitularObra } from '../utileria/escenaObra.js';

// BEAT 08 — Zoom enorme + Lupa microscópica 100x mostrando poros y red de grietas capilares en el concreto.
export const beat08 = {
  id: 'beat_08',
  duracion: 8.87,
  actualizar(ctx, tLocal, progreso) {
    const o = prepararFrameObra(ctx, 'beat_08', tLocal, progreso);
    const { tReal, tGlobal } = o;

    const pBaldeRet = 1 - progresoTramo(progreso, 0.00, 0.18, easing.easeInOutCubic);
    const pPoros = progresoTramo(progreso, 0.12, 0.92, easing.easeOutCubic);
    const pGrietasMicro = progresoTramo(progreso, 0.18, 0.94, easing.easeOutCubic);
    const vapor = progreso >= 0.06 ? Math.sin(Math.min(1, (progreso - 0.06) / 0.94) * Math.PI * 0.85) : 0;
    const pLupa = progresoTramo(progreso, 0.28, 0.95, easing.easeOutCubic);
    const opLupa = ventanaOp(progreso, 0.26, 0.97, 0.08);

    o.maqueta.aplicarEstado({
      tGlobal,
      losaRetiradaProgreso: 1,
      inclinacionMuros: 0,
      mostrarEsquinasLadrillo: false,
      armadurasInstaladas: 1,
      vigasInstaladas: 1,
      concretoSecundario: 1,
      mostrarColumnaProt: true,
      aperturaTapa: 1,
      posDucto: 'instalado',
      posPVC: 'en_ducto',
      baldeExtraProgreso: pBaldeRet,
      nivelRelleno: 1,
      colorRellenoAgua: Math.max(0.28, 1 - pPoros * 0.65),
      porosEscala: pPoros,
      microGrietasEscala: pGrietasMicro,
      vaporPorosActivo: vapor,
    });

    aplicarCamaraObra(ctx, 8, progreso, tGlobal);

    mostrarTitularObra(ctx, 'COMO UNA ESPONJA', 'rojo', tReal, 0.16);

    const textoGuia = progreso < 0.30
      ? 'SOLO USA UNA MEDIDA EXACTA'
      : 'ZOOM 100× · TÚNELES MICROSCÓPICOS';
    const opGuia = ventanaOp(progreso, 0.06, 0.95, 0.08);
    o.capas2D.mostrarBadge(textoGuia, {
      opacidad: opGuia,
      fondo: PALETA_HEX.alerta,
      color: '#FFFFFF',
    });

    o.capas2D.mostrarLupaMicro(opLupa > 0.02, pLupa, { opacidad: opLupa });
  },
};
