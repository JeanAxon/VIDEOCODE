// Beat 05 — Origen en Montecristi 2008: libro constitucional abriéndose.
import { easing, mezclar, progresoTramo } from '@motor/escenaBase.js';
import { reiniciarEscena } from '../utileria/estadoEscena.js';

export const beat05 = {
  id: 'beat_05',
  duracion: 6.1,
  actualizar(ctx, tLocal, progreso) {
    reiniciarEscena(ctx);
    ctx.configurarEntorno({ preset: 'blueprint_luminoso', fondoHex: 0xf4d2ae, mostrarCesped: false });

    const { tarjetas2d, diorama, libro2008, fxVisual } = ctx.objetos;
    fxVisual.mostrarVigneta(0.12);

    diorama.grupo.visible = true;
    libro2008.grupo.visible = true;
    libro2008.actualizar(progreso);

    tarjetas2d.mostrarFicha({
      titulo: 'MONTECRISTI (2008) · QUINTO PODER',
      subtitulo: 'Impulsado en el gobierno de Rafael Correa',
      colorAcento: '#1e3a8a',
      progreso: progresoTramo(progreso, 0.22, 0.52),
    });

    ctx.camaraRig.posicion.set(mezclar(0.8, 0.2, progreso), mezclar(4.6, 3.7, progreso), mezclar(6.8, 5.2, easing.easeInOutCubic(progreso)));
    ctx.camaraRig.objetivo.set(0, mezclar(1.2, 1.55, progreso), 0);
    ctx.camaraRig.zoom = mezclar(1.0, 1.16, easing.easeOutCubic(progreso));
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.35);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('NACIDO EN MONTECRISTI (2008)', 'negro', tLocal, 0.12);
  },
};
