// Beat 11 — Quién es Martha Susana Toapanta Cuascota + retrato real en alta resolución.
import { easing, mezclar, progresoTramo } from '@motor/escenaBase.js';
import { reiniciarEscena } from '../utileria/estadoEscena.js';

export const beat11 = {
  id: 'beat_11',
  duracion: 6.1,
  actualizar(ctx, tLocal, progreso) {
    reiniciarEscena(ctx);
    ctx.configurarEntorno({ preset: 'maqueta_diorama', fondoHex: 0xf4d2ae, mostrarCesped: false });

    const { diorama, urna, visorMemes } = ctx.objetos;
    diorama.grupo.visible = true;
    urna.grupo.visible = true;
    urna.grupo.position.set(0, 0, -1.6);
    urna.grupo.rotation.set(0, 0.25, 0);

    const pZoom = progresoTramo(progreso, 0.15, 0.95, easing.easeInOutCubic);
    visorMemes.animarTarjetaEnTramo('martha_retrato', progreso, 0.05, 0.99, {
      x: 360,
      y: 600,
      ancho: 560,
      alto: 470,
      rotacionDeg: mezclar(-1.8, 0.6, pZoom),
      zoomImagen: mezclar(1.02, 1.12, pZoom),
      focoX: 46,
      focoY: 28,
      colorBorde: '#ea580c',
      etiqueta: 'MARTHA SUSANA TOAPANTA CUASCOTA',
      sello: 'P1',
      colorSello: '#ea580c',
    });

    visorMemes.mostrarFicha({
      titulo: 'PEDRO MONCAYO · PICHINCHA',
      subtitulo: 'Única candidata en firme para Pueblos y Nacionalidades',
      colorAcento: '#ea580c',
      y: 1020,
      progreso: progresoTramo(progreso, 0.28, 0.56),
    });

    ctx.camaraRig.posicion.set(3.8, 4.1, 6.0);
    ctx.camaraRig.objetivo.set(0, 1.3, 0);
    ctx.camaraRig.zoom = 1.02;
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.85);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('¿QUIÉN ES ELLA?', 'negro', tLocal, 0.12);
  },
};
