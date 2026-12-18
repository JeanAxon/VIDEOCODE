// Beat 23 — Se define hasta 2031: calendario 3D 2027-2031.
import { easing, mezclar, progresoTramo } from '@motor/escenaBase.js';
import { reiniciarEscena } from '../utileria/estadoEscena.js';

export const beat23 = {
  id: 'beat_23',
  duracion: 6.1,
  actualizar(ctx, tLocal, progreso) {
    reiniciarEscena(ctx);
    ctx.configurarEntorno({ preset: 'estudio_claro', fondoHex: 0xf4d2ae, mostrarCesped: false });

    const { tarjetas2d, diorama, calendario2031, fxVisual } = ctx.objetos;
    fxVisual.mostrarVigneta(0.12);

    diorama.grupo.visible = true;
    calendario2031.grupo.visible = true;
    const p = progresoTramo(progreso, 0.08, 0.44, easing.easeOutBack);
    calendario2031.grupo.position.set(0, 0.25, 0);
    calendario2031.grupo.rotation.set(0, mezclar(-0.28, 0.24, progreso), 0);
    calendario2031.grupo.scale.setScalar(Math.max(0.01, p) * 1.05);

    tarjetas2d.mostrarFicha({
      titulo: 'EL BLANCO NO ANULA · SOLO EL NULO',
      subtitulo: 'Este CPCCS influirá en concursos clave hasta 2031',
      colorAcento: '#ea580c',
      progreso: progresoTramo(progreso, 0.18, 0.46),
    });

    ctx.camaraRig.posicion.set(mezclar(2.4, -1.2, progreso), mezclar(5.4, 3.8, easing.easeOutCubic(progreso)), mezclar(5.8, 6.4, progreso));
    ctx.camaraRig.objetivo.set(0, mezclar(1.1, 1.55, progreso), 0);
    ctx.camaraRig.zoom = mezclar(0.94, 1.06, progreso);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.5);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('SE DEFINE HASTA 2031', 'negro', tLocal, 0.12);
  },
};
