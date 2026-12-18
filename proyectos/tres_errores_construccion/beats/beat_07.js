import { easing, progresoTramo } from '@motor/escenaBase.js';
import { CASA, PALETA_HEX } from '../utileria/paletaObra.js';
import { aplicarCamaraObra } from '../utileria/rutaCamara.js';
import { prepararFrameObra, ventanaOp, mostrarTitularObra } from '../utileria/escenaObra.js';

// BEAT 07 — Se retira losa temporal -> canaleta U vierte concreto gris completo -> balde llega derecho, se inclina primero y SOLO entonces vierte agua desde su labio!
export const beat07 = {
  id: 'beat_07',
  duracion: 7.00,
  actualizar(ctx, tLocal, progreso) {
    const o = prepararFrameObra(ctx, 'beat_07', tLocal, progreso);
    const { tReal, tGlobal } = o;

    const pRetiraTecho = progresoTramo(tReal, 0.00, 0.95, easing.easeInOutCubic);
    const pAbreTapa = progresoTramo(tReal, 0.00, 0.85, easing.easeInOutCubic);

    // 1) Vaciado completo de concreto gris fresco con canaleta metálica + glóbulos cayendo (0.45..3.25 s)
    const pTolvaIn = progresoTramo(tReal, 0.45, 0.95, easing.easeOutCubic);
    const pTolvaOut = progresoTramo(tReal, 2.85, 3.25, easing.easeInCubic);
    const tolvaAct = Math.max(0, pTolvaIn - pTolvaOut);
    const pConcretoGris = progresoTramo(tReal, 0.72, 3.05, easing.easeOutCubic) * 0.80;

    // 2) Balde llega completamente vertical (3.05..4.00 s), luego se inclina (4.00..4.70 s) y SOLO tras voltearse (>=4.46 s) cae el agua desde su labio!
    const pViajeBalde = progresoTramo(tReal, 3.05, 4.00, easing.easeInOutCubic);
    const pInclina = progresoTramo(tReal, 4.00, 4.70, easing.easeInOutCubic);
    const pEndereza = progresoTramo(tReal, 6.40, 6.92, easing.easeInOutCubic);
    const baldeInc = Math.max(0, pInclina - pEndereza);
    const tChorroExtra = tReal >= 4.46 && baldeInc >= 0.72 ? tReal - 4.46 : -1;
    const pAguaSobra = progresoTramo(tReal, 4.72, 6.50, easing.easeOutCubic);

    o.maqueta.aplicarEstado({
      tGlobal,
      losaRetiradaProgreso: pRetiraTecho,
      mostrarTechoPendiente: pRetiraTecho < 0.35,
      mostrarCanaletas: pRetiraTecho < 0.35,
      lluviaActiva: Math.max(0, 1 - pRetiraTecho * 3),
      inclinacionMuros: 0,
      mostrarEsquinasLadrillo: false,
      armadurasInstaladas: 1,
      vigasInstaladas: 1,
      concretoSecundario: 1,
      mostrarColumnaProt: true,
      aperturaTapa: pAbreTapa,
      posDucto: 'instalado',
      posPVC: 'en_ducto',
      tolvaConcretoActiva: tolvaAct,
      baldeExtraProgreso: pViajeBalde,
      baldeExtraInclinacion: baldeInc,
      chorroExtraSeg: tChorroExtra,
      nivelRelleno: Math.min(1, pConcretoGris + pAguaSobra * 0.20),
      colorRellenoAgua: pAguaSobra,
    });

    aplicarCamaraObra(ctx, 7, progreso, tGlobal);

    mostrarTitularObra(ctx, 'AGUA DE MÁS', 'rojo', tReal, 0.16);

    const esFaseAgua = tReal >= 3.30;
    const opBadge = ventanaOp(progreso, 0.06, 0.94, 0.08);
    o.capas2D.mostrarBadge(
      esFaseAgua ? 'ERROR #2 · EXCESO DE AGUA EN MEZCLA' : '1 · VACIADO DE CONCRETO FRESCO',
      {
        opacidad: opBadge,
        fondo: esFaseAgua ? PALETA_HEX.alerta : PALETA_HEX.verde,
        color: '#FFFFFF',
      }
    );

    const opEtiq = ventanaOp(progreso, 0.62, 0.94, 0.08);
    if (opEtiq > 0.02) {
      ctx.hud.etiqueta3D(
        { x: CASA.colProtX + 0.52, y: CASA.altoMuro + 0.52, z: CASA.colProtZ + 0.04 },
        'AGUA DE MÁS',
        ctx.camara,
        { desfaseX: 105, desfaseY: -18, opacidad: opEtiq }
      );
    }
  },
};
