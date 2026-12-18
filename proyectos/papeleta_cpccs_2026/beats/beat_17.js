// Beat 17 — Escenario A (Art. 147): Si los votos nulos superan a los válidos, la elección se anula.
import { easing, mezclar, progresoTramo } from '@motor/escenaBase.js';
import { reiniciarEscena } from '../utileria/estadoEscena.js';

export const beat17 = {
  id: 'beat_17',
  duracion: 6.1,
  actualizar(ctx, tLocal, progreso) {
    reiniciarEscena(ctx);
    ctx.configurarEntorno({ preset: 'estudio_claro', fondoHex: 0xf4d2ae, mostrarCesped: false });

    const { diorama, balanza, visorMemes } = ctx.objetos;
    diorama.grupo.visible = true;
    balanza.grupo.visible = true;
    balanza.grupo.position.set(0, 0, -0.35);

    const pInc = progresoTramo(progreso, 0.1, 0.64, easing.easeInOutCubic);
    const vaiven = Math.sin(progreso * Math.PI * 3.0) * 0.014 * progresoTramo(progreso, 0.6, 1.0);
    balanza.fijarInclinacion(
      mezclar(0, 0.24, pInc) + vaiven,
      mezclar(0.95, 1.38, pInc),
      mezclar(0.95, 0.72, pInc)
    );

    // Inserto de papeleta anulada ubicado abajo a la derecha (bajo el platillo alto) para NO tapar el bloque rojo que baja
    visorMemes.animarTarjetaEnTramo('papeleta_anulada', progreso, 0.16, 0.96, {
      x: 525,
      y: 840,
      ancho: 295,
      alto: 225,
      rotacionDeg: 3.0,
      colorBorde: '#e5392e',
      mostrarEtiqueta: false,
      sello: 'ANULADA',
      colorSello: '#e5392e',
    });

    visorMemes.mostrarFicha({
      titulo: 'SI NULOS > VÁLIDOS: SE ANULA',
      subtitulo: 'La elección de esta dignidad queda anulada por Art. 147',
      colorAcento: '#e5392e',
      y: 1065,
      progreso: progresoTramo(progreso, 0.3, 0.58),
    });

    ctx.camaraRig.posicion.set(mezclar(-2.2, -1.6, progreso), 4.2, 6.4);
    ctx.camaraRig.objetivo.set(0, 1.65, -0.2);
    ctx.camaraRig.zoom = mezclar(0.96, 1.02, progreso);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.85);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('SI GANAN LOS NULOS', 'rojo', tLocal, 0.12);
  },
};
