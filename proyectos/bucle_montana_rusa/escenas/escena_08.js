// escenas/escena_08.js (41.40s – 46.30s | Shots 23–26)
// 0.00–3.00s (S23–S24): Sedán clásico turquesa 1950s toma la horquilla suavemente a 5 km/h
// 3.00–4.90s (S25–S26): Cámara persecución tras hot-rod rojo a 60 km/h -> humo blanco -> vuelco aéreo!
import { easing } from '@motor/escenaBase.js';
import { obtenerEscenaMaestra, activarEscena, camaraExacta, lerp3 } from '../utileria/escenaMaestra.js';

export const escena08 = {
  id: 'escena_08',
  duracion: 4.9,
  preparar(ctx) { obtenerEscenaMaestra(ctx); },
  actualizar(ctx, t, progreso) {
    const r = activarEscena(ctx, 'escena_08', {
      modo: 'dia',
      visibles: ['mundo', 'carretera'],
      alActivar(rec) {
        rec.mundo.parcheTierra.visible = false;
      },
    });
    r.mundo.actualizar(t + 41.4);

    if (t < 3.00) {
      // S23–S24: Sedán turquesa 1950s girando tranquilo por la curva cerrada hacia la cámara
      const p = t / 3.00;
      r.carretera.sedan.visible = true;
      r.carretera.hotRod.visible = false;
      r.carretera.actualizarHumo(r.carretera.sedan.position, 0);

      r.carretera.posicionarAuto(r.carretera.sedan, 0.16 + easing.easeInOutCubic(p) * 0.44);
      const aPos = r.carretera.sedan.position;

      const cam = lerp3([-8.8, 2.7, 7.8], [aPos.x + 4.8, 2.2, aPos.z + 7.2], easing.easeInOutCubic(p));
      camaraExacta(ctx, cam, [aPos.x, 1.1, aPos.z], 42);
    } else {
      // S25–S26: Hot-rod rojo a 60 km/h -> nube gigante de humo blanco -> despega y vuelca en el aire!
      const p = (t - 3.00) / 1.90;
      r.carretera.sedan.visible = false;
      r.carretera.hotRod.visible = true;

      if (p < 0.48) {
        const q = p / 0.48;
        r.carretera.posicionarAuto(r.carretera.hotRod, 0.14 + q * 0.40);
        const aPos = r.carretera.hotRod.position;
        const humoInt = q > 0.55 ? (q - 0.55) / 0.45 : 0;
        r.carretera.actualizarHumo(aPos, humoInt);

        // Cámara persecución baja justo detrás del hot-rod rojo (S25A–S26A!)
        const tan = r.carretera.curva.getTangentAt(0.14 + q * 0.40).normalize();
        const cam = [aPos.x - tan.x * 5.2, 2.35, aPos.z - tan.z * 5.2];
        camaraExacta(ctx, cam, [aPos.x + tan.x * 3, 1.0, aPos.z + tan.z * 3], 48);
      } else {
        // S26B: Vuelco espectacular en el aire sobre la ladera verde
        const q = (p - 0.48) / 0.52;
        const base = r.carretera.curva.getPointAt(0.54);
        r.carretera.hotRod.position.set(
          base.x - q * 7.2,
          0.5 + Math.sin(q * Math.PI) * 4.8,
          base.z - q * 4.5
        );
        r.carretera.hotRod.rotation.set(q * Math.PI * 2.4, q * Math.PI * 1.2, q * Math.PI * 3.0);
        r.carretera.actualizarHumo(base, Math.max(0, 1 - q * 1.6));

        const vib = q < 0.25 ? Math.sin(t * 60) * 0.15 : 0;
        const cam = lerp3([base.x + 2.8 + vib, 3.0, base.z + 5.8], [base.x - 0.5, 4.2, base.z + 7.4], easing.easeOutCubic(q));
        camaraExacta(ctx, cam, [
          r.carretera.hotRod.position.x,
          r.carretera.hotRod.position.y,
          r.carretera.hotRod.position.z,
        ], 46);
      }
    }
    void progreso;
  },
  destruir(ctx) {
    const r = obtenerEscenaMaestra(ctx).recursos;
    r.mundo.parcheTierra.visible = true;
    r.fx.ocultarTodo();
  },
};
