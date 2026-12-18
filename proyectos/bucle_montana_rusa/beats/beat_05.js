// beats/beat_05.js — El rival espía con telescopio, se cuela de noche y aprieta los lados del bucle
import { easing } from '@motor/escenaBase.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { obtenerEscenaParque, activarBeat, colocarCamara, interpolarVec3 } from '../utileria/escenaCompartida.js';

export const beat05 = {
  id: 'beat_05',
  duracion: ANCLAS.beat_05?.duracion || 7.73,
  preparar(ctx) {
    obtenerEscenaParque(ctx);
  },
  actualizar(ctx, tLocal, progreso) {
    const r = activarBeat(ctx, 'beat_05', {
      modo: 'noche',
      visibles: ['entorno', 'pistaClotoideNoche', 'telescopio', 'rival'],
    });
    r.entorno.actualizar(tLocal);
    r.subtitulos.actualizar(ANCLAS.beat_05, tLocal);

    if (progreso < 0.34) {
      // Fase A: Rival riéndose junto al telescopio con el bucle brillante detrás
      const p = progreso / 0.34;
      r.telescopio.visible = true;
      r.telescopio.position.set(-1.35, 0, 5.2);
      r.rival.grupo.position.set(0.65, 0, 5.4);
      r.pistaClotoideNoche.grupo.scale.set(1.22, 0.94, 1.0);

      r.rival.actualizar({
        expresion: 'risa',
        parpadeo: 0,
        fase: tLocal,
        brazoIzqAng: -0.25,
        brazoDerAng: 0.4 + Math.sin(tLocal * 11) * 0.2,
        prop: 'nada',
      }, ctx.camara);

      const camPos = interpolarVec3([1.8, 2.2, 10.0], [0.5, 2.1, 8.8], easing.easeOutCubic(p));
      colocarCamara(ctx, camPos, [-0.1, 2.1, 4.5], 40);
    } else if (progreso < 0.64) {
      // Fase B: Rival se cuela caminando sigilosamente hacia el bucle
      const p = (progreso - 0.34) / 0.30;
      r.telescopio.visible = false;
      const xRival = -5.5 + p * 4.5;
      r.rival.grupo.position.set(xRival, 0, 2.2);
      r.pistaClotoideNoche.grupo.scale.set(1.22, 0.94, 1.0);

      r.rival.actualizar({
        expresion: 'malvado',
        parpadeo: 0,
        mirada: 0.6,
        fase: tLocal,
        brazoIzqAng: 0.3 + Math.sin(tLocal * 10) * 0.4,
        brazoDerAng: 0.3 - Math.sin(tLocal * 10) * 0.4,
        piernaPaso: tLocal * 9.0,
        prop: 'nada',
      }, ctx.camara);

      const camPos = interpolarVec3([-2.5, 2.8, 12.2], [0.4, 3.2, 11.4], easing.easeInOutCubic(p));
      colocarCamara(ctx, camPos, [xRival * 0.5, 2.6, 1.0], 42);
    } else {
      // Fase C: Aprieta los lados del bucle -> se vuelve alto y muy delgado
      const p = (progreso - 0.64) / 0.36;
      const k = easing.easeInOutCubic(p);
      r.telescopio.visible = false;
      r.pistaClotoideNoche.grupo.scale.set(1.22 - k * 0.46, 0.94 + k * 0.24, 1.0);

      r.rival.grupo.position.set(2.4 - k * 0.7, 0, 1.8);
      r.rival.actualizar({
        expresion: 'esfuerzo',
        parpadeo: 0,
        fase: tLocal,
        brazoIzqAng: -0.15,
        brazoDerAng: -0.15,
        prop: 'nada',
      }, ctx.camara);

      const camPos = interpolarVec3([0.0, 4.5, 14.5], [0.0, 6.2, 16.5], k);
      colocarCamara(ctx, camPos, [0, 5.8, 0], 45);
      r.fx.lineasImpacto(p, { color: '#74c0fc' });
    }
  },
  destruir(ctx) {
    const r = obtenerEscenaParque(ctx).recursos;
    r.pistaClotoideNoche.grupo.scale.set(1, 1, 1);
    r.fx.ocultarTodo();
  },
};
