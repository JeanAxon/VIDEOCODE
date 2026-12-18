// Beat 13 — 2019: José Tuárez sentenciado -> rejas 3D cayendo sobre el sillón + sello DESTITUIDO.
import { easing, mezclar, progresoTramo } from '@motor/escenaBase.js';
import { reiniciarEscena } from '../utileria/estadoEscena.js';

export const beat13 = {
  id: 'beat_13',
  duracion: 6.1,
  actualizar(ctx, tLocal, progreso) {
    reiniciarEscena(ctx);
    ctx.configurarEntorno({ preset: 'estudio_claro', fondoHex: 0xf4d2ae, mostrarCesped: false });

    const { tarjetas2d, diorama, sillasLigaAzul, selloRojo, rejasEscandalo, fxVisual } = ctx.objetos;
    fxVisual.mostrarVigneta(0.14);
    fxVisual.anilloPulso(progreso, { y: 0.08, color: 0xf97316, inicio: 0.12 });

    diorama.grupo.visible = true;
    sillasLigaAzul.grupo.visible = true;
    sillasLigaAzul.actualizar(0.25);

    rejasEscandalo.grupo.visible = true;
    const pR = progresoTramo(progreso, 0.18, 0.56, easing.easeOutBounce);
    rejasEscandalo.grupo.position.set(0, mezclar(1.6, 0, pR), 0.1);
    rejasEscandalo.grupo.scale.set(1, mezclar(0.15, 1, progresoTramo(progreso, 0.12, 0.42)), 1);

    selloRojo.grupo.visible = progreso > 0.48;
    selloRojo.fijarTexto('DESTITUIDO');
    const pS = progresoTramo(progreso, 0.48, 0.78, easing.easeOutBounce);
    selloRojo.grupo.position.set(0, mezclar(2.0, 0.08, pS), 1.55);

    tarjetas2d.mostrarFicha({
      titulo: '2019: JOSÉ TUÁREZ · SENTENCIADO',
      subtitulo: 'Destituido y condenado por asociación ilícita y tráfico de influencias',
      colorAcento: '#e5392e',
      progreso: progresoTramo(progreso, 0.18, 0.46),
    });

    const slam = progreso < 0.2 ? mezclar(7.2, 5.8, easing.easeOutCubic(progreso/0.2)) : mezclar(5.8, 6.2, (progreso-0.2)/0.8);
    ctx.camaraRig.posicion.set(mezclar(1.8, 0.8, progreso), mezclar(5.0, 3.9, progreso), slam);
    ctx.camaraRig.objetivo.set(0, 1.35, 0);
    ctx.camaraRig.zoom = progreso < 0.2 ? mezclar(0.92, 1.08, progreso/0.2) : 1.08;
    ctx.camaraRig.derivaSutil(ctx.tGlobal, progreso < 0.2 ? 0.1 : 0.45);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('2019: TUÁREZ SENTENCIADO', 'negro', tLocal, 0.12);
  },
};
