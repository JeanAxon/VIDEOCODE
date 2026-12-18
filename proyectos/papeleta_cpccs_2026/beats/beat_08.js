// Beat 08 — Por qué cayeron: certificados, avales válidos y trayectoria social comprobable.
import { easing, mezclar, progresoTramo } from '@motor/escenaBase.js';
import { reiniciarEscena } from '../utileria/estadoEscena.js';

export const beat08 = {
  id: 'beat_08',
  duracion: 6.1,
  actualizar(ctx, tLocal, progreso) {
    reiniciarEscena(ctx);
    ctx.configurarEntorno({ preset: 'estudio_claro', fondoHex: 0xf4d2ae, mostrarCesped: false });

    const { diorama, matriz40, selloNulo, visorMemes } = ctx.objetos;
    diorama.grupo.visible = true;
    matriz40.grupo.visible = true;
    matriz40.actualizar(1.0);

    selloNulo.grupo.visible = true;
    const pS = progresoTramo(progreso, 0.2, 0.55, easing.easeOutBounce);
    selloNulo.grupo.position.set(-1.9, mezclar(2.2, 0.08, pS), 1.1);
    selloNulo.grupo.rotation.set(0, 0.45, 0);

    visorMemes.mostrarFicha({
      titulo: 'REQUISITOS QUE FALLARON',
      subtitulo: 'Certificados UAFE · Avales válidos · Trayectoria social comprobada',
      colorAcento: '#1e3a8a',
      y: 1035,
      progreso: progresoTramo(progreso, 0.14, 0.42),
    });

    ctx.camaraRig.posicion.set(mezclar(-3.2, -2.0, progreso), 4.8, 5.4);
    ctx.camaraRig.objetivo.set(0, 1.0, 0.2);
    ctx.camaraRig.zoom = mezclar(1.08, 1.16, progreso);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.85);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('¿POR QUÉ CAYERON?', 'negro', tLocal, 0.12);
  },
};
