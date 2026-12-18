// escenas/escena_02.js (6.90s – 10.00s | Shot 06)
// Bucle circular blanco del rival en obra con grúa amarilla, noria a la derecha,
// pizarra blueprint en caballete blanco a la izquierda y rival sonriendo a la derecha.
import { easing } from '@motor/escenaBase.js';
import { obtenerEscenaMaestra, activarEscena, camaraExacta, lerp3 } from '../utileria/escenaMaestra.js';

export const escena02 = {
  id: 'escena_02',
  duracion: 3.1,
  preparar(ctx) { obtenerEscenaMaestra(ctx); },
  actualizar(ctx, t, progreso) {
    const r = activarEscena(ctx, 'escena_02', {
      modo: 'dia',
      visibles: ['mundo', 'pistaRivalObra', 'pizarra', 'rival'],
      alActivar(rec) {
        rec.pistaRivalObra.grupo.position.set(0.0, 0, -5.5);
        rec.pizarra.position.set(-1.35, 0, 4.8);
        rec.pizarra.rotation.y = 0.14;
        rec.rival.grupo.position.set(1.15, 0, 5.0);
      },
    });
    r.mundo.actualizar(t + 6.9);

    // Push-in suave encuadrando bucle circular completo + grúa amarilla + pizarra + rival (S06!)
    const cam = lerp3([0.2, 3.8, 16.5], [0.1, 3.2, 13.4], easing.easeInOutCubic(progreso));
    const obj = lerp3([0.0, 4.2, -1.5], [0.0, 3.6, 1.0], easing.easeInOutCubic(progreso));
    camaraExacta(ctx, cam, obj, 45);
    r.rival.actualizar({
      expresion: progreso > 0.55 ? 'smug' : 'malvado',
      parpadeo: Math.sin(t * 3.1) > 0.92 ? 1 : 0,
      mirada: -0.5,
      brazoIzqAng: -0.2 + Math.sin(t * 4.5) * 0.15,
      brazoDerAng: 0.45,
      prop: 'nada',
    }, ctx.camara);
  },
  destruir(ctx) {
    const r = obtenerEscenaMaestra(ctx).recursos;
    r.pistaRivalObra.grupo.position.set(0, 0, 0);
    r.fx.ocultarTodo();
  },
};
