// beats/beat_04.js — Noche con luna: constructor martilla la base brillante en curva suave y se encoge de hombros
import { easing } from '@motor/escenaBase.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { obtenerEscenaParque, activarBeat, colocarCamara, interpolarVec3 } from '../utileria/escenaCompartida.js';

export const beat04 = {
  id: 'beat_04',
  duracion: ANCLAS.beat_04?.duracion || 6.73,
  preparar(ctx) {
    obtenerEscenaParque(ctx);
  },
  actualizar(ctx, tLocal, progreso) {
    const r = activarBeat(ctx, 'beat_04', {
      modo: 'noche',
      visibles: ['entorno', 'pistaSuave', 'constructor', 'chispas', 'pizarra', 'entrada'],
      alActivar(rec) {
        rec.pizarra.position.set(2.3, 0, 2.2);
        rec.pizarra.rotation.y = -0.35;
        rec.entrada.grupo.position.set(-1.5, 0, -6.5);
      },
    });
    r.entorno.actualizar(tLocal);
    r.entrada.actualizar(tLocal);
    r.subtitulos.actualizar(ANCLAS.beat_04, tLocal);

    // Pulso luminoso en la base caliente del bucle
    if (r.pistaSuave.mallaBrillo) {
      r.pistaSuave.mallaBrillo.material.opacity = 0.65 + Math.sin(tLocal * 10) * 0.25;
    }

    if (progreso < 0.68) {
      // Fase A y B: martilleo rítmico de noche deformando la base en curva suave
      const p = progreso / 0.68;
      const golpe = (p * 4.0) % 1;
      const impacto = golpe > 0.72 ? (golpe - 0.72) / 0.28 : 0;

      // Deformación visual progresiva de la base
      r.pistaSuave.grupo.scale.set(1.0 + p * 0.14, 1.0 - p * 0.04, 1.0);

      r.chispas.grupo.visible = true;
      r.chispas.grupo.position.set(0.4, 0.9, 0.4);
      r.chispas.actualizar(golpe);

      r.constructor.grupo.position.set(-1.0, 0.0, 1.6);
      r.constructor.actualizar({
        expresion: 'esfuerzo',
        parpadeo: 0,
        fase: tLocal,
        brazoIzqAng: -0.35 + Math.sin(golpe * Math.PI * 2) * 0.4,
        brazoDerAng: -1.1 + Math.sin(golpe * Math.PI * 2) * 1.15,
        prop: 'mazo',
      }, ctx.camara);

      const vib = Math.sin(tLocal * 45) * 0.12 * impacto;
      const camPos = interpolarVec3([-3.2 + vib, 3.0, 11.8], [2.4 + vib, 4.1, 13.8], easing.easeInOutCubic(p));
      colocarCamara(ctx, camPos, [0.2, 3.4, 0], 44);
      if (impacto > 0.65) r.fx.flash(0.35, { inicio: 0, duracion: 1 });
      else r.fx.ocultarTodo();
    } else {
      // Fase C: "¿Sabe lo que está haciendo? En realidad, no." -> confundido bajo la luna
      const p = (progreso - 0.68) / 0.32;
      r.chispas.grupo.visible = false;
      r.fx.ocultarTodo();
      r.constructor.grupo.position.set(0, 0, 4.2);
      r.constructor.actualizar({
        expresion: 'confundido',
        parpadeo: Math.sin(tLocal * 3) > 0.9 ? 1 : 0,
        mirada: Math.sin(p * Math.PI * 2) * 0.6,
        fase: tLocal,
        brazoIzqAng: -0.45,
        brazoDerAng: -0.45,
        prop: 'nada',
      }, ctx.camara);

      const camPos = interpolarVec3([1.8, 2.5, 10.8], [0.8, 2.3, 9.4], easing.easeOutCubic(p));
      colocarCamara(ctx, camPos, [0, 2.2, 2.5], 44);
      r.fx.insigniaLateral('¿SABE QUÉ HACE? NO.', Math.min(1, p * 3));
    }
  },
  destruir(ctx) {
    const r = obtenerEscenaParque(ctx).recursos;
    r.pistaSuave.grupo.scale.set(1, 1, 1);
    r.fx.ocultarTodo();
  },
};
