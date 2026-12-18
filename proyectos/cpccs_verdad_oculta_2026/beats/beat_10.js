// Beat 10 — 2023: Guillermo Lasso perdió en las urnas (NO > 54%).
import { easing, mezclar, progresoTramo } from '@motor/escenaBase.js';
import { reiniciarEscena } from '../utileria/estadoEscena.js';

export const beat10 = {
  id: 'beat_10',
  duracion: 6.1,
  actualizar(ctx, tLocal, progreso) {
    reiniciarEscena(ctx);
    ctx.configurarEntorno({ preset: 'estudio_claro', fondoHex: 0xf4d2ae, mostrarCesped: false });

    const { tarjetas2d, diorama, urna, selloRojo, fxVisual } = ctx.objetos;
    fxVisual.mostrarVigneta(0.12);

    diorama.grupo.visible = true;
    urna.grupo.visible = true;
    urna.grupo.position.set(0, 0, -0.7);
    urna.grupo.rotation.set(0, 0.14, 0);

    selloRojo.grupo.visible = true;
    selloRojo.fijarTexto('NO (>54%)');
    const pS = progresoTramo(progreso, 0.16, 0.52, easing.easeOutBounce);
    selloRojo.grupo.position.set(0, mezclar(2.4, 0.08, pS), 1.15);
    selloRojo.grupo.rotation.set(0, 0.18, 0);

    tarjetas2d.mostrarFicha({
      titulo: '2023: LASSO PERDIÓ EL REFERÉNDUM',
      subtitulo: 'El "NO" ganó con más del 54% y el CPCCS retuvo su poder',
      colorAcento: '#e5392e',
      progreso: progresoTramo(progreso, 0.18, 0.48),
    });

    const slam = progreso < 0.2 ? mezclar(7.2, 5.8, easing.easeOutCubic(progreso/0.2)) : mezclar(5.8, 6.2, (progreso-0.2)/0.8);
    ctx.camaraRig.posicion.set(mezclar(1.8, 0.8, progreso), mezclar(5.0, 3.9, progreso), slam);
    ctx.camaraRig.objetivo.set(0, 1.35, 0);
    ctx.camaraRig.zoom = progreso < 0.2 ? mezclar(0.92, 1.08, progreso/0.2) : 1.08;
    ctx.camaraRig.derivaSutil(ctx.tGlobal, progreso < 0.2 ? 0.1 : 0.45);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('2023: LASSO PERDIÓ EN URNAS', 'rojo', tLocal, 0.12);
  },
};
