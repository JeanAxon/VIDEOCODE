// escenas/escena_04.js (16.20s – 21.00s | Shots 09–10)
// Noche con luna llena: constructor martilla la base con brillo dorado intenso en curva larga
// y suave (pull-back épico con la luna en el centro), luego plano medio confundido ("En realidad, no").
import { easing } from '@motor/escenaBase.js';
import { obtenerEscenaMaestra, activarEscena, camaraExacta, lerp3 } from '../utileria/escenaMaestra.js';

export const escena04 = {
  id: 'escena_04',
  duracion: 4.8,
  preparar(ctx) { obtenerEscenaMaestra(ctx); },
  actualizar(ctx, t, progreso) {
    const r = activarEscena(ctx, 'escena_04', {
      modo: 'noche',
      visibles: ['mundo', 'pistaSuaveNoche', 'constructor', 'chispas'],
    });
    r.mundo.actualizar(t + 16.2);

    if (r.pistaSuaveNoche.mallaBrillo) {
      r.pistaSuaveNoche.mallaBrillo.material.opacity = 0.72 + Math.sin(t * 14) * 0.25;
    }

    if (t < 2.40) {
      // S09A–S09B: Golpe de mazo con destello dorado y pull-back que muestra el gran arco dorado con la luna
      const p = t / 2.40;
      const golpe = (p * 3.0) % 1;
      r.pistaSuaveNoche.grupo.scale.set(1.0 + p * 0.18, 1.0 - p * 0.04, 1.0);

      r.chispas.grupo.visible = true;
      r.chispas.grupo.position.set(0.0, 0.9, 0.4);
      r.chispas.actualizar(golpe);

      r.constructor.grupo.position.set(-0.3, 0.0, 1.2);
      r.constructor.actualizar({
        expresion: 'esfuerzo',
        brazoIzqAng: -0.4 + Math.sin(golpe * Math.PI * 2) * 0.4,
        brazoDerAng: -1.1 + Math.sin(golpe * Math.PI * 2) * 1.15,
        prop: 'mazo',
      }, ctx.camara);

      const cam = lerp3([0.0, 2.8, 9.2], [0.0, 4.2, 18.8], easing.easeInOutCubic(p));
      const obj = lerp3([0.0, 1.8, 0.4], [0.0, 5.2, 0.0], easing.easeInOutCubic(p));
      camaraExacta(ctx, cam, obj, 46);
    } else {
      // S09C–S10C: Acercamiento al constructor descansando el mazo: sonrisa inocente -> encogimiento confundido
      const p = (t - 2.40) / 2.40;
      r.chispas.grupo.visible = false;
      r.constructor.grupo.position.set(0.0, 0.0, 2.2);
      const dudando = p > 0.48;
      const cam = lerp3([0.0, 2.4, 9.4], [0.0, 2.15, 7.2], easing.easeOutCubic(p));
      camaraExacta(ctx, cam, [0.0, 2.0, 2.2], 40);
      r.constructor.actualizar({
        expresion: dudando ? 'confundido' : 'feliz',
        mirada: dudando ? -0.5 : 0,
        brazoIzqAng: 0.35,
        brazoDerAng: dudando ? -0.35 : 0.35,
        prop: 'mazo_reposo',
      }, ctx.camara);
    }
    void progreso;
  },
  destruir(ctx) {
    const r = obtenerEscenaMaestra(ctx).recursos;
    r.pistaSuaveNoche.grupo.scale.set(1, 1, 1);
    r.fx.ocultarTodo();
  },
};
