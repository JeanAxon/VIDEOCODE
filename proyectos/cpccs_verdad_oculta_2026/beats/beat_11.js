// Beat 11 — Daniel Noboa vs. Corte Constitucional.
import { easing, mezclar, progresoTramo } from '@motor/escenaBase.js';
import { reiniciarEscena } from '../utileria/estadoEscena.js';

export const beat11 = {
  id: 'beat_11',
  duracion: 6.1,
  actualizar(ctx, tLocal, progreso) {
    reiniciarEscena(ctx);
    ctx.configurarEntorno({ preset: 'blueprint_luminoso', fondoHex: 0xf4d2ae, mostrarCesped: false });

    const { tarjetas2d, diorama, escudoCorte, fxVisual } = ctx.objetos;
    fxVisual.mostrarVigneta(0.12);

    diorama.grupo.visible = true;
    escudoCorte.grupo.visible = true;
    const pE = progresoTramo(progreso, 0.08, 0.46, easing.easeOutBack);
    escudoCorte.grupo.position.set(0, mezclar(0.2, 0.4, pE), 0);
    escudoCorte.grupo.rotation.set(0, mezclar(-0.28, 0.22, progreso), 0);
    escudoCorte.grupo.scale.setScalar(Math.max(0.01, pE));

    tarjetas2d.mostrarFicha({
      titulo: 'DANIEL NOBOA VS. CORTE CONSTITUCIONAL',
      subtitulo: 'Borrar un poder estatal exige reforma parcial o Constituyente',
      colorAcento: '#b91c1c',
      progreso: progresoTramo(progreso, 0.22, 0.5),
    });

    const ang = mezclar(0.35, -0.35, progreso);
    const r = mezclar(6.4, 5.9, easing.easeInOutCubic(progreso));
    ctx.camaraRig.posicion.set(Math.sin(ang) * r, mezclar(4.2, 4.8, progreso), Math.cos(ang) * r);
    ctx.camaraRig.objetivo.set(0, 1.35, 0);
    ctx.camaraRig.zoom = mezclar(1.0, 1.08, progreso);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.45);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('NOBOA VS. CORTE CONSTITUCIONAL', 'negro', tLocal, 0.12);
  },
};
