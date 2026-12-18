// Beat 21 — Repetir elecciones cuesta millones extras de tus impuestos + lluvia de monedas.
import { easing, mezclar, progresoTramo } from '@motor/escenaBase.js';
import { reiniciarEscena } from '../utileria/estadoEscena.js';

export const beat21 = {
  id: 'beat_21',
  duracion: 6.1,
  actualizar(ctx, tLocal, progreso) {
    reiniciarEscena(ctx);
    ctx.configurarEntorno({ preset: 'estudio_claro', fondoHex: 0xf4d2ae, mostrarCesped: false });

    const { tarjetas2d, diorama, urna, cheque3D, lluviaMonedas, fxVisual } = ctx.objetos;
    fxVisual.mostrarVigneta(0.12);

    diorama.grupo.visible = true;
    urna.grupo.visible = true;
    urna.grupo.position.set(-1.25, 0, -0.2);
    urna.grupo.scale.setScalar(0.86);
    urna.grupo.rotation.set(0, mezclar(-0.18, 0.18, progreso), 0);

    cheque3D.grupo.visible = true;
    cheque3D.grupo.position.set(1.22, 1.35, 0.45);
    cheque3D.grupo.scale.setScalar(0.82);

    lluviaMonedas.malla.visible = true;
    lluviaMonedas.actualizar(progreso * 3.2);

    tarjetas2d.mostrarFicha({
      titulo: 'REPETIR ELECCIONES CUESTA MILLONES',
      subtitulo: 'Sale de tus impuestos mientras el aparato estatal sigue igual',
      colorAcento: '#e5392e',
      progreso: progresoTramo(progreso, 0.18, 0.46),
    });

    ctx.camaraRig.posicion.set(mezclar(-2.8, 2.6, easing.easeInOutCubic(progreso)), 4.3, mezclar(6.0, 6.4, progreso));
    ctx.camaraRig.objetivo.set(mezclar(-0.15, 0.15, progreso), 1.4, 0);
    ctx.camaraRig.zoom = mezclar(0.98, 1.04, progreso);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.6);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('REPETIR CUESTA MILLONES', 'negro', tLocal, 0.12);
  },
};
