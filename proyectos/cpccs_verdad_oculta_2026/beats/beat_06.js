// Beat 06 — El superpoder oculto: 5 columnas estatales + red de flujos en arco.
import { easing, mezclar, progresoTramo } from '@motor/escenaBase.js';
import { reiniciarEscena } from '../utileria/estadoEscena.js';

export const beat06 = {
  id: 'beat_06',
  duracion: 6.1,
  actualizar(ctx, tLocal, progreso) {
    reiniciarEscena(ctx);
    ctx.configurarEntorno({ preset: 'blueprint_luminoso', fondoHex: 0xf4d2ae, mostrarCesped: false });

    const { tarjetas2d, diorama, cincoPoderes, fxVisual } = ctx.objetos;
    fxVisual.mostrarVigneta(0.12);

    diorama.grupo.visible = true;
    cincoPoderes.grupo.visible = true;
    cincoPoderes.actualizar(progreso);

    tarjetas2d.mostrarFicha({
      titulo: 'DESIGNA A +70 AUTORIDADES CLAVE',
      subtitulo: 'Nació para quitar poder a los partidos, pero concentró nombramientos',
      colorAcento: '#ea580c',
      progreso: progresoTramo(progreso, 0.18, 0.46),
    });

    ctx.camaraRig.posicion.set(mezclar(-2.6, 2.2, easing.easeInOutCubic(progreso)), mezclar(4.0, 4.8, progreso), 6.2);
    ctx.camaraRig.objetivo.set(mezclar(-0.1, 0.1, progreso), 1.45, 0);
    ctx.camaraRig.zoom = 1.02 + Math.sin(progreso * Math.PI) * 0.04;
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.5);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('EL SUPERPODER OCULTO', 'rojo', tLocal, 0.12);
  },
};
