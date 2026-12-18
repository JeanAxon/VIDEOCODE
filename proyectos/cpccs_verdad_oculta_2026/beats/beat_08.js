// Beat 08 — 2018: Lenín Moreno y el Transitorio.
import { easing, mezclar, progresoTramo } from '@motor/escenaBase.js';
import { reiniciarEscena } from '../utileria/estadoEscena.js';

export const beat08 = {
  id: 'beat_08',
  duracion: 6.1,
  actualizar(ctx, tLocal, progreso) {
    reiniciarEscena(ctx);
    ctx.configurarEntorno({ preset: 'maqueta_diorama', fondoHex: 0xf4d2ae, mostrarCesped: false });

    const { tarjetas2d, diorama, urna, selloRojo, fxVisual } = ctx.objetos;
    fxVisual.mostrarVigneta(0.12);

    diorama.grupo.visible = true;
    urna.grupo.visible = true;
    urna.grupo.position.set(-0.75, 0, -0.2);
    urna.grupo.rotation.set(0, 0.25, 0);

    selloRojo.grupo.visible = true;
    selloRojo.fijarTexto('TRANSITORIO');
    const pS = progresoTramo(progreso, 0.22, 0.56, easing.easeOutBounce);
    selloRojo.grupo.position.set(1.25, mezclar(2.0, 0.08, pS), 0.7);
    selloRojo.grupo.rotation.set(0, -0.35, 0);

    tarjetas2d.mostrarFicha({
      titulo: '2018: LENÍN MORENO · TRANSITORIO',
      subtitulo: 'Consulta popular cesó vocales e instaló consejo transitorio',
      colorAcento: '#2563eb',
      progreso: progresoTramo(progreso, 0.18, 0.48),
    });

    const camBase = 1.0 + Math.sin(progreso * Math.PI) * 0.03;
    ctx.camaraRig.posicion.set(mezclar(2.8, 1.4, easing.easeInOutCubic(progreso)), mezclar(4.2, 3.8, progreso), mezclar(6.6, 5.9, progreso));
    ctx.camaraRig.objetivo.set(mezclar(0, 0.1, progreso), 1.45, 0);
    ctx.camaraRig.zoom = camBase;
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.55);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('2018: MORENO Y EL TRANSITORIO', 'negro', tLocal, 0.12);
  },
};
