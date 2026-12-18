// Beat 03 — $205.000 en 4 años (= 36 años de sueldo básico) junto a avatar Martha.
import { easing, mezclar, progresoTramo } from '@motor/escenaBase.js';
import { reiniciarEscena } from '../utileria/estadoEscena.js';

export const beat03 = {
  id: 'beat_03',
  duracion: 6.1,
  actualizar(ctx, tLocal, progreso) {
    reiniciarEscena(ctx);
    ctx.configurarEntorno({ preset: 'estudio_claro', fondoHex: 0xf4d2ae, mostrarCesped: false });

    const { tarjetas2d, diorama, martha, pilasSueldo, fxVisual } = ctx.objetos;
    fxVisual.mostrarVigneta(0.12);

    diorama.grupo.visible = true;
    pilasSueldo.grupo.visible = true;
    pilasSueldo.grupo.position.set(0.45, 0, -0.2);
    pilasSueldo.actualizar(progreso);

    martha.grupo.visible = true;
    martha.grupo.position.set(-2.15, 0.08, 0.55);
    martha.grupo.rotation.set(0, 0.25, 0);
    martha.grupo.scale.setScalar(0.92);
    martha.actualizar(tLocal);

    tarjetas2d.mostrarFicha({
      titulo: '+$205.000 EN 4 AÑOS DE MANDATO',
      subtitulo: 'Equivale a casi 36 años trabajando por sueldo básico',
      colorAcento: '#ea580c',
      progreso: progresoTramo(progreso, 0.18, 0.46),
    });

    ctx.camaraRig.posicion.set(mezclar(2.4, -1.2, progreso), mezclar(5.4, 3.8, easing.easeOutCubic(progreso)), mezclar(5.8, 6.4, progreso));
    ctx.camaraRig.objetivo.set(0, mezclar(1.1, 1.55, progreso), 0);
    ctx.camaraRig.zoom = mezclar(0.94, 1.06, progreso);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.5);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('$205.000 = 36 AÑOS TUYOS', 'rojo', tLocal, 0.12);
  },
};
