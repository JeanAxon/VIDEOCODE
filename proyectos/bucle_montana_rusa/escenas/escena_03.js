// escenas/escena_03.js (10.00s – 16.20s | Shots 07–08)
// Estación de madera techada con letrero "ABRE MAÑANA" y tocón con mazo.
// 0.00–3.90s: Carrito con maniquí aplastado rueda hacia la cámara; constructor en shock (pánico)
// 3.90–6.20s: Cámara avanza hacia el constructor bajo "ABRE MAÑANA"; expresión determinada y agarra el mazo
import { easing } from '@motor/escenaBase.js';
import { obtenerEscenaMaestra, activarEscena, camaraExacta, lerp3 } from '../utileria/escenaMaestra.js';

export const escena03 = {
  id: 'escena_03',
  duracion: 6.2,
  preparar(ctx) { obtenerEscenaMaestra(ctx); },
  actualizar(ctx, t, progreso) {
    const r = activarEscena(ctx, 'escena_03', {
      modo: 'dia',
      visibles: ['mundo', 'estacion', 'carritoAplastado', 'constructor'],
      alActivar(rec) {
        rec.estacion.position.set(0, 0, 0);
        rec.constructor.grupo.position.set(-1.55, 0.45, -0.3);
      },
    });
    r.mundo.actualizar(t + 10.0);

    // El carrito con el maniquí aplastado entra por los rieles derechos hacia el frente (S07A->S07C)
    const pRoll = easing.easeOutCubic(Math.min(1, t / 3.4));
    r.carritoAplastado.position.set(1.02, 0.36, -6.2 + pRoll * 7.6);
    r.carritoAplastado.rotation.set(0, Math.PI / 2, 0);

    if (t < 3.90) {
      const p = t / 3.90;
      const shock = p > 0.45;
      r.constructor.actualizar({
        expresion: shock ? 'panico' : 'neutral',
        mirada: 0.7,
        brazoIzqAng: shock ? -0.75 : 0.3,
        brazoDerAng: shock ? -0.75 : 0.3,
        prop: 'nada',
      }, ctx.camara);

      const cam = lerp3([0.35, 2.35, 6.2], [0.15, 2.25, 4.9], easing.easeInOutCubic(p));
      const obj = lerp3([0.1, 2.0, -1.2], [-0.25, 2.1, -0.4], easing.easeInOutCubic(p));
      camaraExacta(ctx, cam, obj, 46);
    } else {
      // S08A–S08C: Empuje hacia el constructor bajo "ABRE MAÑANA" -> determinado -> toma el mazo
      const p = (t - 3.90) / 2.30;
      const agarra = p > 0.42;
      r.constructor.actualizar({
        expresion: agarra ? 'determinado' : 'panico',
        mirada: 0,
        brazoIzqAng: agarra ? 0.35 : -0.6,
        brazoDerAng: agarra ? -0.35 : -0.6,
        prop: agarra ? 'mazo' : 'nada',
      }, ctx.camara);

      const cam = lerp3([0.15, 2.25, 4.9], [-1.35, 2.25, 3.6], easing.easeInOutCubic(p));
      const obj = lerp3([-0.25, 2.1, -0.4], [-1.5, 2.2, -0.3], easing.easeInOutCubic(p));
      camaraExacta(ctx, cam, obj, 44);
    }
    void progreso;
  },
  destruir(ctx) { obtenerEscenaMaestra(ctx).recursos.fx.ocultarTodo(); },
};
