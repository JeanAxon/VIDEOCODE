// escenas/escena_07.js (34.20s – 41.40s | Shots 17–22)
// 0.00–1.00s (S17–S18): Constructor sube al carrito "GIRO TOTAL" en la estación techada
// 1.00–2.15s (S19–S20): Cámara sobre la nariz del carrito subiendo la colina y volcando sobre la cresta
// 2.15–7.20s (S21–S22): POV vertiginoso bajando la pendiente directo al bucle altísimo y flaco sobre tierra
import { easing } from '@motor/escenaBase.js';
import { obtenerEscenaMaestra, activarEscena, camaraExacta, lerp3 } from '../utileria/escenaMaestra.js';

export const escena07 = {
  id: 'escena_07',
  duracion: 7.2,
  preparar(ctx) { obtenerEscenaMaestra(ctx); },
  actualizar(ctx, t, progreso) {
    const r = activarEscena(ctx, 'escena_07', {
      modo: 'dia',
      visibles: ['mundo', 'estacion', 'pistaClotoideDia', 'carrito', 'constructor'],
      alActivar(rec) {
        if (rec.pistaClotoideDia.mallaBrillo) rec.pistaClotoideDia.mallaBrillo.visible = false;
      },
    });
    r.mundo.actualizar(t + 34.2);

    if (t < 1.05) {
      // S17–S18: Constructor sube al carrito rojo en la estación de madera
      const p = t / 1.05;
      r.estacion.visible = true;
      r.pistaClotoideDia.grupo.visible = false;
      r.carrito.position.set(1.0, 0.38, 1.4);
      r.carrito.rotation.set(0, 0, 0);

      const sentado = p > 0.48;
      r.constructor.grupo.visible = true;
      r.constructor.grupo.position.set(sentado ? 1.0 : -0.6 + (p / 0.48) * 1.4, sentado ? 0.85 : 0.48, 1.4);
      r.constructor.actualizar({
        expresion: 'feliz',
        brazoIzqAng: sentado ? 0.4 : -0.2,
        brazoDerAng: sentado ? 0.4 : -0.2,
      }, ctx.camara);

      const cam = lerp3([1.0, 2.2, 5.8], [1.0, 2.1, 4.9], easing.easeOutCubic(p));
      camaraExacta(ctx, cam, [0.8, 1.6, 1.4], 42);
    } else if (t < 2.15) {
      // S19–S20: Subiendo y asomándose por la cresta ("GIRO TOTAL" inclinado hacia adelante!)
      const p = (t - 1.05) / 1.10;
      r.estacion.visible = false;
      r.pistaClotoideDia.grupo.visible = true;
      r.constructor.grupo.visible = true;

      const u = 0.01 + p * 0.05;
      r.pistaClotoideDia.posicionarEnPista(r.carrito, u, 0.56);
      r.carrito.rotation.z = -0.15 - easing.easeInOutCubic(p) * 0.55;

      r.constructor.grupo.position.set(
        r.carrito.position.x - 0.1,
        r.carrito.position.y + 0.55,
        r.carrito.position.z
      );
      r.constructor.actualizar({ expresion: 'feliz', brazoIzqAng: -0.6, brazoDerAng: -0.6 }, ctx.camara);

      const cam = lerp3(
        [r.carrito.position.x + 2.4, r.carrito.position.y + 2.3, r.carrito.position.z + 2.6],
        [r.carrito.position.x + 2.9, r.carrito.position.y + 1.5, r.carrito.position.z + 2.2],
        p
      );
      camaraExacta(ctx, cam, [r.carrito.position.x, r.carrito.position.y + 0.6, r.carrito.position.z], 46, -p * 0.14);
    } else {
      // S21–S22: POV vertiginoso desde lo alto de la primera colina mirando abajo hacia el bucle flaco sobre la tierra
      const p = (t - 2.15) / 5.05;
      r.estacion.visible = false;
      r.pistaClotoideDia.grupo.visible = true;
      r.constructor.grupo.visible = false;

      const u = 0.03 + easing.easeInOutCubic(p) * 0.14;
      r.pistaClotoideDia.posicionarEnPista(r.carrito, u, 0.56);

      // Cámara alta sobre la cresta bajando en picada hacia el bucle altísimo y flaco (exacto S21B–S22B!)
      const cam = lerp3([-16.5, 13.8, 0.0], [-10.5, 9.2, 0.0], easing.easeInOutCubic(p));
      const obj = lerp3([0.0, 5.4, 0.0], [0.0, 4.8, 0.0], p);
      camaraExacta(ctx, cam, obj, 46 - p * 4);
    }
    void progreso;
  },
  destruir(ctx) {
    const r = obtenerEscenaMaestra(ctx).recursos;
    if (r.pistaClotoideDia.mallaBrillo) r.pistaClotoideDia.mallaBrillo.visible = true;
    r.fx.ocultarTodo();
  },
};
