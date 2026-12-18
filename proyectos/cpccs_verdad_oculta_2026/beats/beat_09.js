// Beat 09 — Voto popular desde 2019, pero el organismo sobrevivió.
import { easing, mezclar, progresoTramo } from '@motor/escenaBase.js';
import { reiniciarEscena } from '../utileria/estadoEscena.js';

export const beat09 = {
  id: 'beat_09',
  duracion: 6.1,
  actualizar(ctx, tLocal, progreso) {
    reiniciarEscena(ctx);
    ctx.configurarEntorno({ preset: 'maqueta_diorama', fondoHex: 0xf4d2ae, mostrarCesped: false });

    const { tarjetas2d, diorama, urna, papeleta3D, fxVisual } = ctx.objetos;
    fxVisual.mostrarVigneta(0.12);

    diorama.grupo.visible = true;
    urna.grupo.visible = true;
    urna.grupo.position.set(0, 0, 0);
    urna.grupo.rotation.set(0, mezclar(-0.3, 0.3, progreso), 0);

    papeleta3D.grupo.visible = true;
    papeleta3D.cruz.visible = false;
    const pP = progresoTramo(progreso, 0.1, 0.65, easing.easeInOutCubic);
    papeleta3D.grupo.position.set(0, mezclar(3.0, 2.25, pP), 0.1);
    papeleta3D.grupo.scale.setScalar(0.95);

    tarjetas2d.mostrarFicha({
      titulo: 'DESDE 2019: ELECCIÓN EN URNAS',
      subtitulo: 'Cambió la forma de elegir vocales, pero el organismo siguió intacto',
      colorAcento: '#ea580c',
      progreso: progresoTramo(progreso, 0.18, 0.46),
    });

    ctx.camaraRig.posicion.set(mezclar(2.4, -1.2, progreso), mezclar(5.4, 3.8, easing.easeOutCubic(progreso)), mezclar(5.8, 6.4, progreso));
    ctx.camaraRig.objetivo.set(0, mezclar(1.1, 1.55, progreso), 0);
    ctx.camaraRig.zoom = mezclar(0.94, 1.06, progreso);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.5);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('PERO EL ORGANISMO SOBREVIVIÓ', 'negro', tLocal, 0.12);
  },
};
