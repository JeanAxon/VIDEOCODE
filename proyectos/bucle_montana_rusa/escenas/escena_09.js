// escenas/escena_09.js (46.30s – 52.40s | Shot 27)
// Plano general soleado del bucle circular blanco del rival con noria a la derecha ->
// acercamiento fluido mientras el carrito rojo entra a máxima velocidad en la base brillante
// (explicando por qué la curva cerrada abajo aplastó al maniquí).
import { easing } from '@motor/escenaBase.js';
import { obtenerEscenaMaestra, activarEscena, camaraExacta, lerp3 } from '../utileria/escenaMaestra.js';

export const escena09 = {
  id: 'escena_09',
  duracion: 6.1,
  preparar(ctx) { obtenerEscenaMaestra(ctx); },
  actualizar(ctx, t, progreso) {
    const r = activarEscena(ctx, 'escena_09', {
      modo: 'dia',
      visibles: ['mundo', 'pistaRivalBrillo', 'carritoAplastado'],
    });
    r.mundo.actualizar(t + 46.3);

    // Resplandor dorado-blanco intenso en la base del círculo perfecto (S27B–S27C!)
    if (r.pistaRivalBrillo.mallaBrillo) {
      r.pistaRivalBrillo.mallaBrillo.visible = progreso > 0.25;
      r.pistaRivalBrillo.mallaBrillo.material.opacity = 0.65 + Math.abs(Math.sin(t * 10)) * 0.35;
    }

    const u = 0.04 + easing.easeInOutCubic(Math.min(1, progreso * 1.1)) * 0.36;
    r.pistaRivalBrillo.posicionarEnPista(r.carritoAplastado, u, 0.56);

    // Zoom suave desde plano general (S27A) -> bucle llenando el encuadre (S27B) -> base brillante (S27C)
    if (progreso < 0.52) {
      const p = progreso / 0.52;
      const cam = lerp3([0.0, 5.2, 22.5], [0.8, 5.6, 14.2], easing.easeInOutCubic(p));
      const obj = lerp3([0.0, 4.8, 0.0], [0.2, 5.4, 0.0], easing.easeInOutCubic(p));
      camaraExacta(ctx, cam, obj, 44);
    } else {
      const p = (progreso - 0.52) / 0.48;
      const cam = lerp3([0.8, 5.6, 14.2], [3.6, 3.2, 10.6], easing.easeInOutCubic(p));
      const obj = lerp3([0.2, 5.4, 0.0], [1.2, 2.0, 0.0], easing.easeInOutCubic(p));
      camaraExacta(ctx, cam, obj, 42);
    }
  },
  destruir(ctx) { obtenerEscenaMaestra(ctx).recursos.fx.ocultarTodo(); },
};
