// Beat 07 — El CNE revisó cada expediente y descalificó a 39 de los 40 postulantes.
import { easing, mezclar, progresoTramo } from '@motor/escenaBase.js';
import { reiniciarEscena } from '../utileria/estadoEscena.js';

export const beat07 = {
  id: 'beat_07',
  duracion: 6.1,
  actualizar(ctx, tLocal, progreso) {
    reiniciarEscena(ctx);
    ctx.configurarEntorno({ preset: 'blueprint_luminoso', fondoHex: 0xf4d2ae, mostrarCesped: false });

    const { diorama, matriz40, visorMemes } = ctx.objetos;
    diorama.grupo.visible = true;
    matriz40.grupo.visible = true;
    matriz40.grupo.scale.setScalar(1);
    // Continuidad desde beat_06: fase de descalificación (0.26..1.0)
    matriz40.actualizar(mezclar(0.26, 1.0, progreso));

    const pCaida = progresoTramo(progreso, 0.05, 0.72, easing.lineal);
    const descalificados = Math.min(39, Math.round(pCaida * 39));
    const activos = 40 - descalificados;

    visorMemes.mostrarFicha({
      titulo: `40 INSCRITOS · ${descalificados} DESCALIFICADOS`,
      subtitulo: `En carrera tras filtro CNE: ${activos}`,
      colorAcento: activos === 1 ? '#ea580c' : '#e5392e',
      y: 1035,
      progreso: progresoTramo(progreso, 0.08, 0.25),
    });

    ctx.camaraRig.posicion.set(mezclar(2.4, 1.4, progreso), mezclar(6.6, 5.2, progreso), mezclar(5.8, 5.0, progreso));
    ctx.camaraRig.objetivo.set(0, 0.9, -0.1);
    ctx.camaraRig.zoom = mezclar(1.0, 1.1, progreso);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.85);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('39 FUERA EN EL CNE', 'rojo', tLocal, 0.12);
  },
};
