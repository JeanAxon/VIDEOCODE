// escenas/escena_05.js (21.00s – 28.70s | Shots 11–12)
// 0.00–1.30s: Rival con telescopio y farol colgando riendo frente al bucle iluminado
// 1.30–3.30s: Constructor dormido en silla plegable (izquierda) mientras el rival se cuela al fondo
// 3.30–5.60s: El rival aprieta los lados del bucle azul-blanco hasta volverlo altísimo y flaco
// 5.60–7.70s: Rival bajo el bucle gigante parte una rama seca en dos con risa malvada
import { easing } from '@motor/escenaBase.js';
import { obtenerEscenaMaestra, activarEscena, camaraExacta, lerp3 } from '../utileria/escenaMaestra.js';

export const escena05 = {
  id: 'escena_05',
  duracion: 7.7,
  preparar(ctx) { obtenerEscenaMaestra(ctx); },
  actualizar(ctx, t, progreso) {
    const r = activarEscena(ctx, 'escena_05', {
      modo: 'noche',
      visibles: ['mundo', 'pistaClotoideNoche', 'telescopio', 'rival', 'constructor'],
    });
    r.mundo.actualizar(t + 21.0);

    if (t < 1.35) {
      // S11A–S11C: Rival mirando por el telescopio con farol brillante -> suelta carcajada
      const p = t / 1.35;
      r.telescopio.visible = true;
      r.constructor.grupo.visible = false;
      r.pistaClotoideNoche.grupo.scale.set(1.25, 0.92, 1.0);
      r.telescopio.position.set(-1.05, 0, 5.4);
      r.rival.grupo.position.set(0.55, 0, 5.5);

      const cam = lerp3([0.0, 2.5, 11.8], [0.0, 2.3, 10.6], easing.easeOutCubic(p));
      camaraExacta(ctx, cam, [0.0, 3.0, 2.0], 44);
      r.rival.actualizar({
        expresion: p > 0.35 ? 'risa' : 'malvado',
        mirada: -0.7,
        brazoIzqAng: -0.2,
        brazoDerAng: 0.35 + Math.sin(t * 14) * 0.25,
        prop: 'nada',
      }, ctx.camara);
    } else if (t < 3.40) {
      // S12A: Constructor dormido en silla plegable en primer plano izq; rival se cuela al fondo
      const p = (t - 1.35) / 2.05;
      r.telescopio.visible = false;
      r.constructor.grupo.visible = true;
      r.pistaClotoideNoche.grupo.scale.set(1.25, 0.92, 1.0);

      r.constructor.grupo.position.set(-2.3, 0, 5.4);
      r.constructor.actualizar({
        expresion: 'dormido',
        brazoIzqAng: 0.55,
        brazoDerAng: 0.55,
        prop: 'silla_plegable',
      }, ctx.camara);

      const xR = 3.2 - p * 4.2;
      r.rival.grupo.position.set(xR, 0, 1.2);
      r.rival.actualizar({
        expresion: 'malvado',
        mirada: -0.6,
        brazoIzqAng: 0.3 + Math.sin(t * 11) * 0.45,
        brazoDerAng: 0.3 - Math.sin(t * 11) * 0.45,
        piernaPaso: t * 10,
        prop: 'nada',
      }, ctx.camara);

      const cam = lerp3([-0.5, 2.1, 10.8], [0.0, 3.2, 13.8], easing.easeInOutCubic(p));
      camaraExacta(ctx, cam, [-0.4, 2.4, 2.5], 44);
    } else if (t < 5.60) {
      // S12B: Apretón lateral del bucle luminoso -> se estira altísimo y muy flaco junto a la luna
      const p = (t - 3.40) / 2.20;
      const k = easing.easeInOutCubic(p);
      r.telescopio.visible = false;
      r.constructor.grupo.visible = true;
      r.constructor.grupo.position.set(-2.2, 0, 5.0);
      r.constructor.actualizar({ expresion: 'dormido', prop: 'silla_plegable' }, ctx.camara);

      r.pistaClotoideNoche.grupo.scale.set(1.25 - k * 0.58, 0.92 + k * 0.36, 1.0);
      r.rival.grupo.position.set(1.8 - k * 0.8, 0, 1.5);
      r.rival.actualizar({
        expresion: 'esfuerzo',
        brazoIzqAng: -0.2,
        brazoDerAng: -0.2,
        prop: 'nada',
      }, ctx.camara);

      const cam = lerp3([0.0, 4.2, 14.8], [0.0, 6.8, 18.8], k);
      camaraExacta(ctx, cam, [0.0, 6.4, 0.0], 46);
    } else {
      // S12B-C: Rival parte la rama seca en dos bajo el bucle flaco gigante
      const p = (t - 5.60) / 2.10;
      r.telescopio.visible = false;
      r.constructor.grupo.visible = false;
      r.pistaClotoideNoche.grupo.scale.set(0.67, 1.28, 1.0);
      const rota = p > 0.42;
      const vib = rota && p < 0.60 ? Math.sin(t * 58) * 0.14 : 0;

      r.rival.grupo.position.set(0.0, 0, 5.4);
      r.rival.actualizar({
        expresion: rota ? 'risa' : 'malvado',
        brazoIzqAng: rota ? 0.55 : 0.25,
        brazoDerAng: rota ? 0.55 : 0.25,
        prop: rota ? 'rama_rota' : 'rama',
      }, ctx.camara);

      const cam = lerp3([0.2 + vib, 2.2, 10.6], [0.0 + vib, 2.1, 8.8], easing.easeOutCubic(p));
      camaraExacta(ctx, cam, [0.0, 2.9, 3.0], 42);
      if (rota && p < 0.56) r.fx.flash(1 - (p - 0.42) / 0.14, { inicio: 0, duracion: 1 });
      else r.fx.ocultarTodo();
    }
    void progreso;
  },
  destruir(ctx) {
    const r = obtenerEscenaMaestra(ctx).recursos;
    r.pistaClotoideNoche.grupo.scale.set(1, 1, 1);
    r.fx.ocultarTodo();
  },
};
