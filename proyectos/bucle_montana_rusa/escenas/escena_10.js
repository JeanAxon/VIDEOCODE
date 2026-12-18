// escenas/escena_10.js (52.40s – 59.20s | Shots 28–30)
// 0.00–2.85s (S28A–B): Base suave del bucle clotoide del constructor -> inclinación hacia la cima dorada brillante
// 2.85–6.80s (S28C–S30C): Primer plano siguiendo a "GIRO TOTAL" pasando lento de cabeza por la cima
//             con el constructor sonriendo tranquilo, y bajando sin un rasguño!
import { easing } from '@motor/escenaBase.js';
import { obtenerEscenaMaestra, activarEscena, camaraExacta, lerp3 } from '../utileria/escenaMaestra.js';

export const escena10 = {
  id: 'escena_10',
  duracion: 6.8,
  preparar(ctx) { obtenerEscenaMaestra(ctx); },
  actualizar(ctx, t, progreso) {
    const r = activarEscena(ctx, 'escena_10', {
      modo: 'dia',
      visibles: ['mundo', 'pistaClotoideDia', 'carrito', 'constructor'],
    });
    r.mundo.actualizar(t + 52.4);

    if (r.pistaClotoideDia.mallaBrillo) {
      r.pistaClotoideDia.mallaBrillo.visible = true;
      r.pistaClotoideDia.mallaBrillo.material.opacity = 0.72 + Math.sin(t * 11) * 0.25;
    }

    // Física real: rápido en la base suave (0.14 -> 0.44), casi detenido en la cima (0.44 -> 0.58), acelera al bajar (0.58 -> 0.76)
    let u;
    if (t < 2.85) {
      u = 0.14 + easing.easeOutCubic(t / 2.85) * 0.30;
    } else if (t < 5.30) {
      u = 0.44 + ((t - 2.85) / 2.45) * 0.15;
    } else {
      u = 0.59 + easing.easeInOutCubic((t - 5.30) / 1.50) * 0.18;
    }

    r.pistaClotoideDia.posicionarEnPista(r.carrito, u, 0.56);
    const deCabeza = u > 0.39 && u < 0.61;
    r.constructor.grupo.position.copy(r.carrito.position);
    r.constructor.grupo.position.y += deCabeza ? -0.95 : 0.48;
    r.constructor.actualizar({
      expresion: 'feliz',
      brazoIzqAng: -0.95,
      brazoDerAng: -0.95,
    }, ctx.camara);

    if (t < 2.85) {
      // S28A–B: Desde la base suave subiendo la mirada hacia el arco dorado de la cima
      const p = t / 2.85;
      const cam = lerp3([-1.2, 3.2, 13.5], [1.6, 11.4, 11.8], easing.easeInOutCubic(p));
      const obj = lerp3([0.0, 3.4, 0.0], [0.0, 12.2, 0.0], easing.easeInOutCubic(p));
      camaraExacta(ctx, cam, obj, 44);
    } else if (t < 5.30) {
      // S28C–S29C: Primer plano icónico en la cima con "GIRO TOTAL" de cabeza y el constructor sonriendo
      const p = (t - 2.85) / 2.45;
      const cam = lerp3([1.8, 12.4, 8.2], [-1.8, 12.6, 7.6], easing.easeInOutCubic(p));
      camaraExacta(ctx, cam, [r.carrito.position.x, r.carrito.position.y, r.carrito.position.z], 38);
    } else {
      // S30A–S30C: El carrito baja limpio por el lado derecho de la clotoide sin un rasguño
      const p = (t - 5.30) / 1.50;
      const cam = lerp3([-1.8, 12.6, 7.6], [2.4, 7.8, 12.6], easing.easeInOutCubic(p));
      camaraExacta(ctx, cam, [r.carrito.position.x, r.carrito.position.y, r.carrito.position.z], 42);
    }
    void progreso;
  },
  destruir(ctx) { obtenerEscenaMaestra(ctx).recursos.fx.ocultarTodo(); },
};
