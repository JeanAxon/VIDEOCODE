// Beat 02 — Comparativa 3D: 9 bloques de salario básico apilándose vs 1 mes CPCCS ($4.283).
import { easing, mezclar, progresoTramo } from '@motor/escenaBase.js';
import { reiniciarEscena } from '../utileria/estadoEscena.js';

export const beat02 = {
  id: 'beat_02',
  duracion: 6.1,
  actualizar(ctx, tLocal, progreso) {
    reiniciarEscena(ctx);
    ctx.configurarEntorno({ preset: 'estudio_claro', fondoHex: 0xf4d2ae, mostrarCesped: false });

    const { tarjetas2d, diorama, lluviaMonedas, comparativa9SBU, fxVisual } = ctx.objetos;
    fxVisual.mostrarVigneta(0.12);

    diorama.grupo.visible = true;
    comparativa9SBU.grupo.visible = true;
    comparativa9SBU.actualizar(progreso);

    lluviaMonedas.malla.visible = true;
    lluviaMonedas.actualizar(progreso * 2.8 + 0.8);

    tarjetas2d.mostrarFicha({
      titulo: '1 MES DE VOCAL = +9 SALARIOS BÁSICOS',
      subtitulo: '$4.283 mensuales oficiales, sin contar décimos ni beneficios',
      colorAcento: '#ea580c',
      progreso: progresoTramo(progreso, 0.18, 0.46),
    });

    const ang = mezclar(-0.35, 0.35, progreso);
    const r = mezclar(6.6, 5.8, easing.easeInOutCubic(progreso));
    ctx.camaraRig.posicion.set(Math.sin(ang) * r, mezclar(4.8, 4.0, progreso), Math.cos(ang) * r);
    ctx.camaraRig.objetivo.set(0, 1.4, 0);
    ctx.camaraRig.zoom = mezclar(0.98, 1.06, progreso);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.45);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('$4.283 AL MES = 9 SALARIOS', 'negro', tLocal, 0.12);
  },
};
