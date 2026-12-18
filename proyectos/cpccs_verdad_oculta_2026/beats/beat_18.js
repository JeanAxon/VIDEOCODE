// Beat 18 — La trampa del voto nulo: papeleta tachada con X roja en primer plano.
import { easing, mezclar, progresoTramo } from '@motor/escenaBase.js';
import { reiniciarEscena } from '../utileria/estadoEscena.js';

export const beat18 = {
  id: 'beat_18',
  duracion: 6.1,
  actualizar(ctx, tLocal, progreso) {
    reiniciarEscena(ctx);
    ctx.configurarEntorno({ preset: 'estudio_claro', fondoHex: 0xf4d2ae, mostrarCesped: false });

    const { tarjetas2d, diorama, papeleta3D, fxVisual } = ctx.objetos;
    fxVisual.mostrarVigneta(0.12);

    diorama.grupo.visible = true;
    papeleta3D.grupo.visible = true;
    papeleta3D.grupo.position.set(0, 1.85, 0);
    papeleta3D.grupo.rotation.set(-0.08, mezclar(-0.28, 0.25, progreso), 0);
    papeleta3D.grupo.scale.setScalar(1.25);

    const pX = progresoTramo(progreso, 0.18, 0.46, easing.easeOutBack);
    papeleta3D.cruz.visible = pX > 0.01;
    papeleta3D.cruz.scale.setScalar(Math.max(0.01, pX));

    tarjetas2d.mostrarFicha({
      titulo: 'LA TRAMPA MATEMÁTICA DEL VOTO NULO',
      subtitulo: 'Lo que casi nadie explicó antes de rayar la papeleta',
      colorAcento: '#e5392e',
      progreso: progresoTramo(progreso, 0.2, 0.48),
    });

    const camBase = 1.0 + Math.sin(progreso * Math.PI) * 0.03;
    ctx.camaraRig.posicion.set(mezclar(2.8, 1.4, easing.easeInOutCubic(progreso)), mezclar(4.2, 3.8, progreso), mezclar(6.6, 5.9, progreso));
    ctx.camaraRig.objetivo.set(mezclar(0, 0.1, progreso), 1.45, 0);
    ctx.camaraRig.zoom = camBase;
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.55);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('LA TRAMPA DEL VOTO NULO', 'rojo', tLocal, 0.12);
  },
};
