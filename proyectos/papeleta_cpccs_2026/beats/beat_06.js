// Beat 06 — Al inicio se inscribieron 40 postulantes para buscar ese puesto.
import { easing, mezclar, progresoTramo } from '@motor/escenaBase.js';
import { reiniciarEscena } from '../utileria/estadoEscena.js';

export const beat06 = {
  id: 'beat_06',
  duracion: 6.1,
  actualizar(ctx, tLocal, progreso) {
    reiniciarEscena(ctx);
    ctx.configurarEntorno({ preset: 'blueprint_luminoso', fondoHex: 0xf4d2ae, mostrarCesped: false });

    const { diorama, matriz40, visorMemes } = ctx.objetos;
    diorama.grupo.visible = true;
    matriz40.grupo.visible = true;
    matriz40.grupo.position.set(0, 0, 0);
    matriz40.grupo.scale.setScalar(1);
    // Solo la fase de entrada de las 40 fichas (0.0..0.27)
    matriz40.actualizar(progreso * 0.26);

    const inscritos = Math.min(40, Math.round(progresoTramo(progreso, 0.06, 0.72, easing.easeOutCubic) * 40));

    visorMemes.mostrarFicha({
      titulo: `${inscritos} POSTULANTES INSCRITOS`,
      subtitulo: 'Categoría Pueblos, Nacionalidades y Exterior del CPCCS',
      colorAcento: '#2563eb',
      y: 1035,
      progreso: progresoTramo(progreso, 0.1, 0.3),
    });

    ctx.camaraRig.posicion.set(mezclar(3.4, 2.4, progreso), 6.6, 5.8);
    ctx.camaraRig.objetivo.set(0, 0.9, -0.2);
    ctx.camaraRig.zoom = mezclar(0.92, 1.0, progreso);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.85);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('40 INSCRITOS AL INICIO', 'negro', tLocal, 0.12);
  },
};
