// Beat 20 — Por qué conviene al Gobierno y aparatos: balanza 3D sin traspasos (NULO vs APARATO).
import { easing, mezclar, progresoTramo } from '@motor/escenaBase.js';
import { reiniciarEscena } from '../utileria/estadoEscena.js';

export const beat20 = {
  id: 'beat_20',
  duracion: 6.1,
  actualizar(ctx, tLocal, progreso) {
    reiniciarEscena(ctx);
    ctx.configurarEntorno({ preset: 'estudio_claro', fondoHex: 0xf4d2ae, mostrarCesped: false });

    const { tarjetas2d, diorama, balanza, fxVisual } = ctx.objetos;
    fxVisual.mostrarVigneta(0.12);

    diorama.grupo.visible = true;
    balanza.grupo.visible = true;
    balanza.grupo.position.set(0, 0, -0.2);

    const p = progresoTramo(progreso, 0.12, 0.68, easing.easeInOutCubic);
    const vaiven = Math.sin(progreso * Math.PI * 3) * 0.015;
    balanza.fijarInclinacion(mezclar(0.18, -0.22, p) + vaiven, mezclar(1.25, 0.82, p), mezclar(0.85, 1.35, p));

    tarjetas2d.mostrarFicha({
      titulo: 'LO QUE ADVIERTEN LOS CRÍTICOS',
      subtitulo: 'Baja la barrera para aparatos y refuerza pedir eliminar el consejo',
      colorAcento: '#1d4ed8',
      progreso: progresoTramo(progreso, 0.18, 0.48),
    });

    ctx.camaraRig.posicion.set(mezclar(-2.6, 2.2, easing.easeInOutCubic(progreso)), mezclar(4.0, 4.8, progreso), 6.2);
    ctx.camaraRig.objetivo.set(mezclar(-0.1, 0.1, progreso), 1.45, 0);
    ctx.camaraRig.zoom = 1.02 + Math.sin(progreso * Math.PI) * 0.04;
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.5);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('¿POR QUÉ CONVIENE AL GOBIERNO?', 'rojo', tLocal, 0.12);
  },
};
