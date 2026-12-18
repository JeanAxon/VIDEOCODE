// beats/beat_09.js — Analogía del auto: curva cerrada a 5 km/h (turquesa) vs 60 km/h volcando (rojo)
import { easing } from '@motor/escenaBase.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { obtenerEscenaParque, activarBeat, colocarCamara, interpolarVec3 } from '../utileria/escenaCompartida.js';

export const beat09 = {
  id: 'beat_09',
  duracion: ANCLAS.beat_09?.duracion || 6.47,
  preparar(ctx) {
    obtenerEscenaParque(ctx);
  },
  actualizar(ctx, tLocal, progreso) {
    const r = activarBeat(ctx, 'beat_09', {
      modo: 'dia',
      visibles: ['entorno', 'carretera'],
    });
    r.entorno.actualizar(tLocal);
    r.subtitulos.actualizar(ANCLAS.beat_09, tLocal);

    if (progreso < 0.48) {
      // Fase A: Auto turquesa toma la curva cerrada suavemente a 5 km/h
      const p = progreso / 0.48;
      r.carretera.autoTurquesa.visible = true;
      r.carretera.autoRojo.visible = false;
      r.carretera.posicionarAutoEnCurva(r.carretera.autoTurquesa, 0.18 + p * 0.52);

      const camPos = interpolarVec3([-7.8, 3.2, 6.2], [-3.8, 2.8, 5.4], easing.easeInOutCubic(p));
      colocarCamara(ctx, camPos, [-1.8, 1.1, -1.8], 42);
      r.fx.insigniaLateral('5 KM/H · CURVA SEGURA', Math.min(1, p * 4));
    } else {
      // Fase B-C: Auto rojo entra a 60 km/h, derrapa y sale volando dando vueltas
      const p = (progreso - 0.48) / 0.52;
      r.carretera.autoTurquesa.visible = false;
      r.carretera.autoRojo.visible = true;

      if (p < 0.36) {
        const q = p / 0.36;
        r.carretera.posicionarAutoEnCurva(r.carretera.autoRojo, 0.12 + q * 0.44);
        const camPos = interpolarVec3([3.2, 2.4, 7.6], [1.4, 2.2, 5.2], q);
        colocarCamara(ctx, camPos, [r.carretera.autoRojo.position.x, 1.0, r.carretera.autoRojo.position.z], 44);
        r.fx.insigniaLateral('60 KM/H · ¡PELIGRO!', 1);
      } else {
        // Vuelco en el aire
        const q = (p - 0.36) / 0.64;
        const base = r.carretera.curva.getPointAt(0.56);
        r.carretera.autoRojo.position.set(
          base.x - q * 5.8,
          0.4 + Math.sin(q * Math.PI) * 4.4,
          base.z - q * 3.2
        );
        r.carretera.autoRojo.rotation.set(q * Math.PI * 2.6, q * Math.PI * 1.4, q * Math.PI * 3.1);

        const vib = q < 0.3 ? Math.sin(tLocal * 50) * 0.16 : 0;
        const camPos = interpolarVec3([1.4 + vib, 2.8, 5.8], [-1.5, 4.2, 7.2], easing.easeOutCubic(q));
        colocarCamara(ctx, camPos, [
          r.carretera.autoRojo.position.x,
          r.carretera.autoRojo.position.y,
          r.carretera.autoRojo.position.z,
        ], 45);

        r.fx.lineasImpacto(q, { color: '#ff595e' });
        if (q < 0.16) r.fx.flash(1 - q / 0.16, { inicio: 0, duracion: 1 });
      }
    }
  },
  destruir(ctx) {
    obtenerEscenaParque(ctx).recursos.fx.ocultarTodo();
  },
};
