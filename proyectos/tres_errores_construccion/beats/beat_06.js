import { easing, progresoTramo } from '@motor/escenaBase.js';
import { CASA, PALETA_HEX } from '../utileria/paletaObra.js';
import { aplicarCamaraObra } from '../utileria/rutaCamara.js';
import { prepararFrameObra, ventanaOp, mostrarTitularObra } from '../utileria/escenaObra.js';

// BEAT 06 — Restaura obra -> bajante exterior de acero despejado (sin solapar columnas!) -> vuelve la losa con pendiente de drenaje + canaletas -> lluvia al piso.
export const beat06 = {
  id: 'beat_06',
  duracion: 6.37,
  actualizar(ctx, tLocal, progreso) {
    const o = prepararFrameObra(ctx, 'beat_06', tLocal, progreso);
    const { tReal, tGlobal } = o;

    const pRestaura = progresoTramo(progreso, 0.00, 0.22, easing.easeOutCubic);
    const pDucto = progresoTramo(progreso, 0.10, 0.36, easing.easeInOutCubic);
    const pPVC = progresoTramo(progreso, 0.20, 0.44, easing.easeInOutCubic);
    const pCierraTapa = progresoTramo(progreso, 0.28, 0.44, easing.easeInOutCubic);

    // La losa existente vuelve limpia desde el acopio (2.25..3.25 s); luego se acopla su pretil + pendiente + canaletas a ras (sin doble losa flotando!)
    const pLosaVuelve = progresoTramo(tReal, 2.25, 3.25, easing.easeInOutCubic);
    const hayDrenajeLosa = tReal >= 3.22;
    const pLluvia = progresoTramo(tReal, 3.45, 4.20, easing.easeOutCubic);

    o.maqueta.aplicarEstado({
      tGlobal,
      losaRetiradaProgreso: 1 - pLosaVuelve,
      mostrarTechoPendiente: hayDrenajeLosa,
      mostrarCanaletas: hayDrenajeLosa,
      techoDescensoY: 0,
      yLosa: CASA.altoMuro + CASA.altoLosa * 0.5,
      lluviaActiva: pLluvia,
      inclinacionMuros: (1 - pRestaura) * 1.32,
      mostrarEsquinasLadrillo: false,
      armadurasInstaladas: 1,
      vigasInstaladas: 1,
      concretoSecundario: 1,
      mostrarColumnaProt: true,
      aperturaTapa: 1 - pCierraTapa,
      fracturaSismica: 1 - pRestaura,
      colapsoEstructura: 1 - pRestaura,
      aperturaEstribos: 1 - pRestaura,
      posDucto: pDucto <= 0.01 ? 'acopio' : pDucto >= 0.99 ? 'instalado' : 'viajando',
      progresoDucto: pDucto,
      posPVC: pPVC <= 0.01 ? 'en_columna' : pPVC >= 0.99 ? 'en_ducto' : 'saliendo_a_ducto',
      progresoPVC: pPVC,
    });

    aplicarCamaraObra(ctx, 6, progreso, tGlobal);

    mostrarTitularObra(ctx, 'BAJANTE DE ACERO', PALETA_HEX.verde, tReal, 0.16);

    const textoPaso = progreso < 0.48
      ? 'ENTONCES: DUCTO DE ACERO ATRÁS'
      : 'PENDIENTE EN LOSA + CANALETAS + DESCARGA';
    const opGuia = ventanaOp(progreso, 0.08, 0.94, 0.08);
    o.capas2D.mostrarBadge(textoPaso, {
      opacidad: opGuia,
      fondo: PALETA_HEX.verde,
      color: '#FFFFFF',
    });

    const opEtiq = ventanaOp(progreso, 0.52, 0.95, 0.10);
    if (opEtiq > 0.02) {
      ctx.hud.etiqueta3D(
        { x: CASA.bajanteX, y: CASA.altoMuro * 0.62, z: CASA.bajanteZ },
        'BAJANTE ACERO + CANALETAS',
        ctx.camara,
        { desfaseX: -120, desfaseY: -95, opacidad: opEtiq }
      );
    }

    o.fxPantalla.flash(progreso, { inicio: 0.52, duracion: 0.07, intensidad: 0.12, color: PALETA_HEX.verde });
  },
};
