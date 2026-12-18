// beats/beat_01.js — Hook: constructor dobla el bucle, carrito de cabeza y le costó todo
import { easing } from '@motor/escenaBase.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { obtenerEscenaParque, activarBeat, colocarCamara, interpolarVec3 } from '../utileria/escenaCompartida.js';

export const beat01 = {
  id: 'beat_01',
  duracion: ANCLAS.beat_01?.duracion || 6.27,
  preparar(ctx) {
    obtenerEscenaParque(ctx);
  },
  actualizar(ctx, tLocal, progreso) {
    const r = activarBeat(ctx, 'beat_01', {
      modo: 'dia',
      visibles: ['entorno', 'pistaSuave', 'carritoLimpio', 'constructor', 'chispas', 'entrada'],
      alActivar(rec) {
        rec.entrada.grupo.position.set(0.5, 0, -5.5);
      },
    });
    r.entorno.actualizar(tLocal);
    r.entrada.actualizar(tLocal);
    r.subtitulos.actualizar(ANCLAS.beat_01, tLocal);
    ctx.hud.mostrarTitularPop('DOBLÓ EL BUCLE', 'naranja', tLocal, 0.14);

    const parp = Math.sin(tLocal * 2.7) > 0.92 ? 1 : 0;

    if (progreso < 0.34) {
      // Fase A: Constructor martillando el bucle doblado con chispas
      const p = progreso / 0.34;
      const golpe = (p * 2.5) % 1;
      r.pistaSuave.grupo.visible = true;
      r.carritoLimpio.visible = false;
      r.chispas.grupo.visible = true;
      r.chispas.grupo.position.set(-1.5, 1.0, 0.2);
      r.chispas.actualizar(golpe);

      r.constructor.grupo.position.set(-2.3, 0.0, 1.4);
      r.constructor.grupo.scale.setScalar(1.0);
      r.constructor.actualizar({
        expresion: 'esfuerzo',
        parpadeo: 0,
        fase: tLocal,
        brazoIzqAng: -0.4 + Math.sin(golpe * Math.PI * 2) * 0.45,
        brazoDerAng: -0.9 + Math.sin(golpe * Math.PI * 2) * 0.9,
        prop: 'mazo',
      }, ctx.camara);

      const camPos = interpolarVec3([-5.8, 3.2, 7.2], [-4.2, 3.6, 5.8], easing.easeOutCubic(p));
      colocarCamara(ctx, camPos, [-0.8, 2.2, 0.2], 42);
    } else if (progreso < 0.68) {
      // Fase B: Carrito rojo dando la vuelta de cabeza en el bucle
      const p = (progreso - 0.34) / 0.34;
      r.chispas.grupo.visible = false;
      r.carritoLimpio.visible = true;
      const u = 0.24 + p * 0.48;
      r.pistaSuave.posicionarEnPista(r.carritoLimpio, u, 0.56);

      r.constructor.grupo.position.set(4.2, 0.0, 2.4);
      r.constructor.actualizar({
        expresion: 'feliz',
        parpadeo: parp,
        fase: tLocal,
        brazoIzqAng: -0.8,
        brazoDerAng: -1.1 + Math.sin(tLocal * 8) * 0.25,
        prop: 'nada',
      }, ctx.camara);

      const camPos = interpolarVec3([1.5, 4.2, 13.5], [3.5, 5.4, 11.2], easing.easeInOutCubic(p));
      colocarCamara(ctx, camPos, [0.5, 5.0, 0], 44);
      if (p < 0.14) r.fx.flash(1 - p / 0.14, { inicio: 0, duracion: 1 });
      else r.fx.ocultarTodo();
    } else {
      // Fase C: Primer plano del constructor con la caja vacía ($0)
      const p = (progreso - 0.68) / 0.32;
      r.chispas.grupo.visible = false;
      r.carritoLimpio.visible = false;
      r.fx.ocultarTodo();

      r.constructor.grupo.position.set(0, 0.0, 5.0);
      const triste = p > 0.32;
      r.constructor.actualizar({
        expresion: triste ? 'triste' : 'feliz',
        parpadeo: parp,
        fase: tLocal,
        brazoIzqAng: triste ? 0.55 : -0.3,
        brazoDerAng: triste ? 0.55 : -0.3,
        prop: triste ? 'caja_vacia' : 'nada',
      }, ctx.camara);

      const camPos = interpolarVec3([1.2, 2.2, 10.6], [0.4, 2.0, 9.2], easing.easeOutCubic(p));
      colocarCamara(ctx, camPos, [0, 1.85, 3.2], 42);
      r.fx.insigniaLateral('LE COSTÓ TODO · $0', Math.min(1, p * 3));
    }
  },
  destruir(ctx) {
    obtenerEscenaParque(ctx).recursos.fx.ocultarTodo();
  },
};
