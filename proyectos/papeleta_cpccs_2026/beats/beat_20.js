// Beat 20 — La pregunta del suplente: si había 1 sola candidata, quién asume la suplencia.
import { easing, mezclar, progresoTramo } from '@motor/escenaBase.js';
import { reiniciarEscena } from '../utileria/estadoEscena.js';

export const beat20 = {
  id: 'beat_20',
  duracion: 6.1,
  actualizar(ctx, tLocal, progreso) {
    reiniciarEscena(ctx);
    ctx.configurarEntorno({ preset: 'blueprint_luminoso', fondoHex: 0xf4d2ae, mostrarCesped: false });

    const { diorama, diagramaSuplente, visorMemes } = ctx.objetos;
    diorama.grupo.visible = true;
    diagramaSuplente.grupo.visible = true;
    diagramaSuplente.actualizar(progreso * 0.45);

    visorMemes.mostrarFicha({
      titulo: '¿QUIÉN SERÍA SU SUPLENTE?',
      subtitulo: 'Con una sola candidata en la hoja, la ley prevé la solución',
      colorAcento: '#ea580c',
      y: 1035,
      progreso: progresoTramo(progreso, 0.18, 0.46),
    });

    ctx.camaraRig.posicion.set(mezclar(2.6, 0.8, progreso), 5.6, 5.8);
    ctx.camaraRig.objetivo.set(0, 0.9, 0.2);
    ctx.camaraRig.zoom = mezclar(0.95, 1.02, progreso);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.85);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('¿Y EL SUPLENTE?', 'rojo', tLocal, 0.12);
  },
};
