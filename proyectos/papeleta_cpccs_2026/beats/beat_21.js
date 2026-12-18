// Beat 21 — Asignación de suplente: siguientes mayores votaciones de hombres y mujeres.
import { mezclar, progresoTramo } from '@motor/escenaBase.js';
import { reiniciarEscena } from '../utileria/estadoEscena.js';

export const beat21 = {
  id: 'beat_21',
  duracion: 6.1,
  actualizar(ctx, tLocal, progreso) {
    reiniciarEscena(ctx);
    ctx.configurarEntorno({ preset: 'blueprint_luminoso', fondoHex: 0xf4d2ae, mostrarCesped: false });

    const { diorama, diagramaSuplente, visorMemes } = ctx.objetos;
    diorama.grupo.visible = true;
    diagramaSuplente.grupo.visible = true;
    diagramaSuplente.actualizar(0.45 + progreso * 1.15);

    visorMemes.mostrarFicha({
      titulo: 'SUPLENTE DESDE HOMBRES Y MUJERES',
      subtitulo: 'Sale de las siguientes mayores votaciones de las otras listas',
      colorAcento: '#16a34a',
      y: 1035,
      progreso: progresoTramo(progreso, 0.14, 0.42),
    });

    ctx.camaraRig.posicion.set(mezclar(0.8, -0.8, progreso), 6.2, 5.5);
    ctx.camaraRig.objetivo.set(0, 0.85, 0.1);
    ctx.camaraRig.zoom = mezclar(1.02, 1.08, progreso);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.85);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('ASIGNACIÓN DE SUPLENTE', 'negro', tLocal, 0.12);
  },
};
