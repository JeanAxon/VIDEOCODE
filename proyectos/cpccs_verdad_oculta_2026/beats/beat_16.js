// Beat 16 — Engranajes 3D trabados por cuña roja: concursos congelados y CNE prorrogado.
import { easing, mezclar, progresoTramo } from '@motor/escenaBase.js';
import { reiniciarEscena } from '../utileria/estadoEscena.js';

export const beat16 = {
  id: 'beat_16',
  duracion: 6.1,
  actualizar(ctx, tLocal, progreso) {
    reiniciarEscena(ctx);
    ctx.configurarEntorno({ preset: 'estudio_claro', fondoHex: 0xf4d2ae, mostrarCesped: false });

    const { tarjetas2d, diorama, engranajesTrabados, fxVisual } = ctx.objetos;
    fxVisual.mostrarVigneta(0.14);
    fxVisual.anilloPulso(progreso, { y: 0.08, color: 0xf97316, inicio: 0.12 });

    diorama.grupo.visible = true;
    engranajesTrabados.grupo.visible = true;
    engranajesTrabados.actualizar(progreso);

    tarjetas2d.mostrarFicha({
      titulo: 'CONCURSOS TRABADOS = PRÓRROGAS',
      subtitulo: 'Vocales del CNE siguen prorrogados cobrando sin relevo',
      colorAcento: '#b91c1c',
      progreso: progresoTramo(progreso, 0.18, 0.46),
    });

    ctx.camaraRig.posicion.set(mezclar(0.8, 0.2, progreso), mezclar(4.6, 3.7, progreso), mezclar(6.8, 5.2, easing.easeInOutCubic(progreso)));
    ctx.camaraRig.objetivo.set(0, mezclar(1.2, 1.55, progreso), 0);
    ctx.camaraRig.zoom = mezclar(1.0, 1.16, easing.easeOutCubic(progreso));
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.35);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('ENGRANAJES TRABADOS Y PRÓRROGAS', 'negro', tLocal, 0.12);
  },
};
