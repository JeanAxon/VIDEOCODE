import { easing, progresoTramo } from '@motor/escenaBase.js';
import { PALETA_HEX } from '../utileria/paletaObra.js';
import { aplicarCamaraObra } from '../utileria/rutaCamara.js';
import { prepararFrameObra, ventanaOp, mostrarTitularObra } from '../utileria/escenaObra.js';

// BEAT 13 — Regadera inclinada regando desde su boquilla con gravedad + película húmeda radial + sol retirándose + 100%.
export const beat13 = {
  id: 'beat_13',
  duracion: 7.17,
  actualizar(ctx, tLocal, progreso) {
    const o = prepararFrameObra(ctx, 'beat_13', tLocal, progreso);
    const { tReal, tGlobal } = o;

    const pReg = progresoTramo(progreso, 0.04, 0.28, easing.easeInOutCubic);
    const pCurado = progresoTramo(progreso, 0.16, 0.92, easing.easeOutCubic);
    const pMed = progresoTramo(progreso, 0.16, 0.88, easing.easeOutCubic);

    o.maqueta.aplicarEstado({
      tGlobal,
      losaRetiradaProgreso: 0,
      escalaLosa: 0.952 + pCurado * 0.048,
      inclinacionMuros: 0,
      mostrarEsquinasLadrillo: false,
      armadurasInstaladas: 1,
      vigasInstaladas: 1,
      concretoSecundario: 1,
      mostrarColumnaProt: true,
      aperturaTapa: 0,
      posDucto: 'instalado',
      posPVC: 'en_ducto',
      solActivo: Math.max(0, 1 - pCurado * 2.0),
      losaResecaProgreso: Math.max(0, 1 - pCurado * 1.2),
      losaFrescaProgreso: pCurado * 0.45,
      grietasLosaEscala: Math.max(0, 1.02 * (1 - pCurado * 1.18)),
      humedadLosaOp: pCurado * 0.92,
      regaderaProgreso: pReg,
      riegoActivo: pReg > 0.45 ? 1.0 : 0,
    });

    aplicarCamaraObra(ctx, 13, progreso, tGlobal);

    mostrarTitularObra(ctx, 'CURAR POR 7 DÍAS', PALETA_HEX.verde, tReal, 0.16);

    const dia = Math.min(7, 1 + Math.floor(pCurado * 6.8));
    const pct = Math.round(55 + pMed * 45);
    const opMed = ventanaOp(progreso, 0.08, 0.96, 0.07);
    o.capas2D.mostrarMedidorResistencia({
      titulo: `CURADO HÚMEDO · DÍA ${dia} DE 7`,
      valorTexto: `${pct}%`,
      porcentaje: pct,
      color: PALETA_HEX.verde,
      opacidad: opMed,
    });

    o.fxPantalla.flash(progreso, { inicio: 0.78, duracion: 0.07, intensidad: 0.12, color: PALETA_HEX.verde });
  },
};
