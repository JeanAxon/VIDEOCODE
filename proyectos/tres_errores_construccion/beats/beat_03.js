import { easing, progresoTramo } from '@motor/escenaBase.js';
import { PALETA_HEX } from '../utileria/paletaObra.js';
import { aplicarCamaraObra } from '../utileria/rutaCamara.js';
import { prepararFrameObra, ventanaOp, mostrarTitularObra } from '../utileria/escenaObra.js';

// BEAT 03 — Limpia escombros y reconstruye sin titubeos: pilares de acero -> vigas de acero (una sola vez!) -> concreto -> muros Lego.
export const beat03 = {
  id: 'beat_03',
  duracion: 6.70,
  actualizar(ctx, tLocal, progreso) {
    const o = prepararFrameObra(ctx, 'beat_03', tLocal, progreso);
    const { tReal, tGlobal } = o;

    const limpia = progresoTramo(progreso, 0.00, 0.12, easing.easeOutCubic);
    const enLimpieza = progreso < 0.12;

    const pPilaresAcero = progresoTramo(progreso, 0.12, 0.40, easing.easeOutCubic);
    const pVigasAcero = progresoTramo(progreso, 0.36, 0.60, easing.easeOutCubic);
    const pConcreto = progresoTramo(progreso, 0.54, 0.78, easing.easeOutCubic);
    const pMurosNuevos = progresoTramo(progreso, 0.68, 0.96, easing.easeOutCubic);

    // Personaje mira aliviado desde la esquina del jardín cómo se arma el pórtico firme de acero
    const personaje = {
      visible: true,
      x: -2.75,
      y: 0,
      z: 3.22,
      rotY: 0.72,
      faseCaminata: tReal * 8.0,
      amplitudPaso: 0,
      saludo: progreso >= 0.72 ? 1.0 : 0.0,
      brazosArriba: progreso >= 0.80 ? 0.35 : 0.0,
      susto: progreso < 0.14 ? 0.5 * (1 - progreso / 0.14) : 0,
      salto: progreso >= 0.78 ? Math.abs(Math.sin((tReal - 5.2) * 5.0)) * 0.08 : 0,
    };

    o.maqueta.aplicarEstado({
      tGlobal,
      progresoPilares: enLimpieza ? 1 - limpia : 0,
      progresoParedes: enLimpieza ? Math.max(0, 1 - limpia) : pMurosNuevos,
      inclinacionMuros: enLimpieza ? 1.46 * (1 - limpia * 0.35) : 0,
      losaDestrozadaSeg: enLimpieza ? 3.5 : -1,
      losaRetiradaProgreso: enLimpieza ? 0 : 1,
      mostrarEsquinasLadrillo: false,
      armadurasInstaladas: pPilaresAcero,
      vigasInstaladas: pVigasAcero,
      concretoSecundario: pConcreto,
      mostrarColumnaProt: pConcreto > 0.05,
      escalaColProt: pConcreto > 0.05 ? Math.max(0.05, pConcreto) : 1,
      aperturaTapa: 0,
      polvoDerrumbeProgreso: enLimpieza ? 0.96 - limpia * 0.25 : 0,
      personaje,
    });

    aplicarCamaraObra(ctx, 3, progreso, tGlobal);

    mostrarTitularObra(ctx, 'ESQUELETO DE ACERO', PALETA_HEX.verde, tReal, 0.16);

    const textoPaso = progreso < 0.40
      ? '1 · COLUMNAS DE ACERO EN ESQUINAS'
      : progreso < 0.66
        ? '2 · VIGAS DE AMARRE Y CONCRETO'
        : '3 · MUROS DENTRO DEL PÓRTICO';
    const opBadge = ventanaOp(progreso, 0.10, 0.94, 0.08);
    o.capas2D.mostrarBadge(textoPaso, {
      opacidad: opBadge,
      fondo: PALETA_HEX.verde,
      color: '#FFFFFF',
    });

    o.fxPantalla.flash(progreso, { inicio: 0.76, duracion: 0.06, intensidad: 0.12, color: PALETA_HEX.verde });
  },
};
