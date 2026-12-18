// escenas/escena_11.js (59.20s – 63.20s | Shots 31–33)
// 0.00–2.00s (S31): Paneo horizontal sobre la pradera hacia el bucle blanco del rival al fondo (visto de perfil)
// 2.00–4.00s (S32–S33): Estallido cegador -> bola de fuego gigante -> nube de hongo oscura mientras el
//             carrito del constructor entra por abajo-izquierda y mira a cámara con sonrisa smug!
import { easing } from '@motor/escenaBase.js';
import { obtenerEscenaMaestra, activarEscena, camaraExacta, lerp3 } from '../utileria/escenaMaestra.js';

export const escena11 = {
  id: 'escena_11',
  duracion: 4.0,
  preparar(ctx) { obtenerEscenaMaestra(ctx); },
  actualizar(ctx, t, progreso) {
    const r = activarEscena(ctx, 'escena_11', {
      modo: 'dia',
      visibles: ['mundo', 'pistaClotoideDia', 'pistaRivalBrillo', 'carrito', 'constructor', 'explosion'],
      alActivar(rec) {
        rec.pistaRivalBrillo.grupo.position.set(-6, 0, -36);
        rec.pistaRivalBrillo.grupo.rotation.y = Math.PI * 0.45;
        rec.pistaRivalBrillo.grupo.scale.setScalar(0.85);
        if (rec.pistaRivalBrillo.mallaBrillo) rec.pistaRivalBrillo.mallaBrillo.visible = false;
        rec.explosion.grupo.position.set(-6, 0.4, -36);
        rec.explosion.grupo.scale.setScalar(0.82);
      },
    });
    r.mundo.actualizar(t + 59.2);

    // La explosión arranca en t = 1.85s (61.05s del video) y crece hasta 63.20s (S31C–S33C!)
    const pExp = t > 1.85 ? Math.min(1, (t - 1.85) / 2.15) : 0;
    r.explosion.actualizar(pExp);

    if (t < 1.90) {
      // S31A–B: Paneo desde el bucle oscuro del constructor hasta el bucle blanco del rival al fondo despejado
      const p = t / 1.90;
      r.carrito.visible = false;
      r.constructor.grupo.visible = false;
      const cam = lerp3([3.2, 3.6, 11.5], [0.0, 2.8, -1.5], easing.easeInOutCubic(p));
      const obj = lerp3([1.0, 5.2, -4.0], [-6.0, 4.6, -36.0], easing.easeInOutCubic(p));
      camaraExacta(ctx, cam, obj, 44);
    } else {
      // S32–S33: Bola de fuego -> nube de hongo gigante despejada; carrito del constructor entra por abajo-izquierda
      const p = (t - 1.90) / 2.10;
      r.carrito.visible = true;
      r.constructor.grupo.visible = true;

      const xCart = -3.4 + easing.easeOutCubic(Math.min(1, p * 1.15)) * 1.55;
      r.carrito.position.set(xCart, 0.35, -7.2);
      r.carrito.rotation.set(0, 0.28, 0);

      const vib = p < 0.22 ? Math.sin(t * 62) * 0.22 * (1 - p / 0.22) : 0;
      const cam = [0.0 + vib, 2.8 + vib * 0.5, -1.5];
      camaraExacta(ctx, cam, [-5.5, 5.4 + p * 1.6, -36.0], 45);

      r.constructor.grupo.position.set(xCart + 0.1, 1.05, -7.2);
      r.constructor.actualizar({
        expresion: p > 0.55 ? 'smug' : 'feliz',
        mirada: p > 0.55 ? 0.35 : 0.7,
        brazoIzqAng: 0.35,
        brazoDerAng: 0.35,
      }, ctx.camara);

      if (p < 0.14) r.fx.flash(1 - p / 0.14, { inicio: 0, duracion: 1 });
      else r.fx.ocultarTodo();
    }
    void progreso;
  },
  destruir(ctx) {
    const r = obtenerEscenaMaestra(ctx).recursos;
    r.pistaRivalBrillo.grupo.position.set(0, 0, 0);
    r.pistaRivalBrillo.grupo.rotation.y = 0;
    r.pistaRivalBrillo.grupo.scale.setScalar(1);
    if (r.pistaRivalBrillo.mallaBrillo) r.pistaRivalBrillo.mallaBrillo.visible = true;
    r.explosion.actualizar(0);
    r.fx.ocultarTodo();
  },
};
