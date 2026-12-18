// Beat 01 — Gancho: Avatar cuerpo completo de Martha + lluvia de monedas + cheque $4.283/MES.
import { easing, mezclar, progresoTramo } from '@motor/escenaBase.js';
import { reiniciarEscena } from '../utileria/estadoEscena.js';

export const beat01 = {
  id: 'beat_01',
  duracion: 6.1,
  actualizar(ctx, tLocal, progreso) {
    reiniciarEscena(ctx);
    ctx.configurarEntorno({ preset: 'estudio_claro', fondoHex: 0xf4d2ae, mostrarCesped: false });

    const { tarjetas2d, diorama, martha, papeleta3D, cheque3D, lluviaMonedas, fxVisual } = ctx.objetos;
    fxVisual.mostrarVigneta(0.14);
    fxVisual.anilloPulso(progreso, { y: 0.08, color: 0xf97316, inicio: 0.12 });

    diorama.grupo.visible = true;
    lluviaMonedas.malla.visible = true;
    lluviaMonedas.actualizar(progreso * 3.0);

    martha.grupo.visible = true;
    const pM = progresoTramo(progreso, 0.04, 0.34, easing.easeOutBack);
    martha.grupo.position.set(-1.15, 0.08, 0.35);
    martha.grupo.rotation.set(0, 0.14, 0);
    martha.grupo.scale.setScalar(Math.max(0.01, pM) * 1.02);
    martha.actualizar(tLocal);

    papeleta3D.grupo.visible = true;
    papeleta3D.cruz.visible = false;
    const pP = progresoTramo(progreso, 0.14, 0.48, easing.easeOutCubic);
    papeleta3D.grupo.position.set(1.15, mezclar(1.0, 2.35, pP), -0.25);
    papeleta3D.grupo.rotation.set(-0.08, mezclar(-0.35, -0.15, progreso), 0);
    papeleta3D.grupo.scale.setScalar(Math.max(0.01, pP) * 0.9);

    cheque3D.grupo.visible = true;
    const pC = progresoTramo(progreso, 0.42, 0.76, easing.easeOutBack);
    cheque3D.grupo.position.set(0.95, mezclar(0.3, 1.05, pC), 0.75);
    cheque3D.grupo.rotation.set(-0.06, -0.1, 0);
    cheque3D.grupo.scale.setScalar(Math.max(0.01, pC) * 0.9);

    tarjetas2d.mostrarFicha({
      titulo: 'PAPELETA NARANJA: $4.283 / MES',
      subtitulo: 'Más de 9 salarios básicos cada mes sin rivales en la hoja',
      colorAcento: '#16a34a',
      progreso: progresoTramo(progreso, 0.4, 0.68),
    });

    const camBase = 1.0 + Math.sin(progreso * Math.PI) * 0.03;
    ctx.camaraRig.posicion.set(mezclar(2.8, 1.4, easing.easeInOutCubic(progreso)), mezclar(4.2, 3.8, progreso), mezclar(6.6, 5.9, progreso));
    ctx.camaraRig.objetivo.set(mezclar(0, 0.1, progreso), 1.45, 0);
    ctx.camaraRig.zoom = camBase;
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.55);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('¿9 SALARIOS BÁSICOS SIN RIVALES?', 'rojo', tLocal, 0.12);
  },
};
