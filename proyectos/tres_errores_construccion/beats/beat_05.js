import { easing, progresoTramo } from '@motor/escenaBase.js';
import { PALETA_HEX, simularVolteoGravedad } from '../utileria/paletaObra.js';
import { aplicarCamaraObra } from '../utileria/rutaCamara.js';
import { prepararFrameObra, ventanaOp, mostrarTitularObra } from '../utileria/escenaObra.js';

// BEAT 05 — Corta estribos -> quiebre seco diagonal real (0.50 s) -> desplome pesado por gravedad de toda la obra (~0.65 s).
export const beat05 = {
  id: 'beat_05',
  duracion: 8.87,
  actualizar(ctx, tLocal, progreso) {
    const o = prepararFrameObra(ctx, 'beat_05', tLocal, progreso);
    const { tReal, tGlobal } = o;

    const pEstribos = progresoTramo(tReal, 0.65, 2.85, easing.easeOutBack);
    // Quiebre cortante seco de la propia columna (3.30..3.85 s)
    const pFractura = progresoTramo(tReal, 3.30, 3.85, easing.easeInCubic);

    // Colapso gravitacional real empezando a los 4.45 s: todo cae pesado al piso en ~0.65 s
    const tInicioColapso = 4.45;
    const tColapsoSeg = tReal >= tInicioColapso ? tReal - tInicioColapso : -1;
    const simMuros = tColapsoSeg >= 0
      ? simularVolteoGravedad(tColapsoSeg, 0.60, 0, 1.32)
      : { ang: 0, golpe: 0 };

    const tPolvo = Math.max(0, tReal - 4.95);
    const pPolvo = tPolvo > 0 ? Math.min(0.97, Math.pow(Math.min(1, tPolvo / 1.85), 0.72)) : 0;

    const sacQuiebre = tReal >= 3.25 && tReal <= 4.10
      ? Math.sin(((tReal - 3.25) / 0.85) * Math.PI) * 0.85
      : 0;
    const sacColapso = (tReal >= 4.40 && tReal <= 5.45 ? Math.sin(((tReal - 4.40) / 1.05) * Math.PI) * 0.95 : 0)
      + simMuros.golpe * 0.95;

    o.maqueta.aplicarEstado({
      tGlobal,
      losaRetiradaProgreso: 1,
      inclinacionMuros: simMuros.ang,
      mostrarEsquinasLadrillo: false,
      armadurasInstaladas: 1,
      vigasInstaladas: 1,
      concretoSecundario: 1,
      mostrarColumnaProt: true,
      aperturaTapa: 1,
      posPVC: 'en_columna',
      transparenciaPVC: 1 - progresoTramo(progreso, 0.00, 0.16, easing.linear),
      flujoAguaPVC: Math.max(0, 1 - progresoTramo(progreso, 0.00, 0.14, easing.linear)),
      aperturaEstribos: pEstribos,
      fracturaSismica: pFractura,
      colapsoSeg: tColapsoSeg,
      polvoDerrumbeProgreso: pPolvo,
    });

    aplicarCamaraObra(ctx, 5, progreso, tGlobal, { sacudida: Math.max(sacQuiebre, sacColapso) });

    mostrarTitularObra(ctx, 'QUIEBRE EN SISMO', 'rojo', tReal, 0.16);

    if (tReal < 3.30) {
      const opCota = ventanaOp(progreso, 0.05, 0.37, 0.05);
      o.capas2D.mostrarBadge('ESTRIBOS CORTADOS · -45% NÚCLEO', {
        opacidad: opCota,
        fondo: PALETA_HEX.alerta,
        color: '#FFFFFF',
      });
    } else {
      const opSismo = ventanaOp(progreso, 0.37, 0.96, 0.06);
      o.capas2D.mostrarBadge(
        tReal < 4.55 ? 'LA COLUMNA SE PARTE EN DOS' : 'COLAPSO TOTAL EN SISMO',
        {
          opacidad: opSismo,
          fondo: PALETA_HEX.alerta,
          color: '#FFFFFF',
        }
      );
      o.fxPantalla.lineasImpacto(progreso, { inicio: 0.41, duracion: 0.14, intensidad: 0.34 });
      o.fxPantalla.flash(progreso, { inicio: 0.56, duracion: 0.08, intensidad: 0.24, color: PALETA_HEX.alerta });
    }
  },
};
