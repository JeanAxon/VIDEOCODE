// Beat 17 — 2026: 40 inscritos -> 39 fuera -> 1 sola candidata (avatar cuerpo completo de Martha).
import { easing, mezclar, progresoTramo } from '@motor/escenaBase.js';
import { reiniciarEscena } from '../utileria/estadoEscena.js';

export const beat17 = {
  id: 'beat_17',
  duracion: 6.1,
  actualizar(ctx, tLocal, progreso) {
    reiniciarEscena(ctx);
    ctx.configurarEntorno({ preset: 'blueprint_luminoso', fondoHex: 0xf4d2ae, mostrarCesped: false });

    const { tarjetas2d, diorama, martha, matriz40, fxVisual } = ctx.objetos;
    fxVisual.mostrarVigneta(0.12);

    diorama.grupo.visible = true;
    matriz40.grupo.visible = true;
    matriz40.grupo.position.set(0, 0, -0.4);
    matriz40.actualizar(progreso);

    const pM = progresoTramo(progreso, 0.52, 0.88, easing.easeOutBack);
    martha.grupo.visible = pM > 0.01;
    martha.grupo.position.set(1.7, 0.08, 0.85);
    martha.grupo.rotation.set(0, -0.22, 0);
    martha.grupo.scale.setScalar(Math.max(0.01, pM) * 0.96);
    martha.actualizar(tLocal);

    tarjetas2d.mostrarFicha({
      titulo: '2026: 40 INSCRITOS · 39 FUERA · 1 SOLA',
      subtitulo: 'Martha Toapanta quedó única en firme en la papeleta naranja',
      colorAcento: '#ea580c',
      progreso: progresoTramo(progreso, 0.22, 0.5),
    });

    ctx.camaraRig.posicion.set(mezclar(2.4, -1.2, progreso), mezclar(5.4, 3.8, easing.easeOutCubic(progreso)), mezclar(5.8, 6.4, progreso));
    ctx.camaraRig.objetivo.set(0, mezclar(1.1, 1.55, progreso), 0);
    ctx.camaraRig.zoom = mezclar(0.94, 1.06, progreso);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.5);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('2026: 39 FUERA, 1 SOLA CANDIDATA', 'negro', tLocal, 0.12);
  },
};
