// escenas/escena_01.js (0.00s – 6.90s | Shots 01–05)
// 0.00–1.40s: Constructor sobre el riel doblado martillando -> grúa hacia atrás revelando el bucle doblado sobre tierra
// 1.40–3.70s: Órbita alrededor de la torre de andamios de madera mientras sube el carrito
// 3.70–4.70s: Carrito rojo da la vuelta de cabeza en el bucle mientras el constructor sonríe en la plataforma
// 4.70–6.90s: Primer plano del constructor sonriendo -> abre su billetera vacía -> expresión de decepción
import { easing } from '@motor/escenaBase.js';
import { obtenerEscenaMaestra, activarEscena, camaraExacta, lerp3 } from '../utileria/escenaMaestra.js';

export const escena01 = {
  id: 'escena_01',
  duracion: 6.9,
  preparar(ctx) { obtenerEscenaMaestra(ctx); },
  actualizar(ctx, t, progreso) {
    const r = activarEscena(ctx, 'escena_01', {
      modo: 'dia',
      visibles: ['mundo', 'pistaDoblada', 'carrito', 'constructor', 'chispas'],
    });
    r.mundo.actualizar(t);
    const parp = Math.sin(t * 2.6) > 0.93 ? 1 : 0;

    if (t < 1.40) {
      // S01A–S01B: Constructor martillando sobre el riel -> grúa rápida hacia atrás revelando el bucle doblado
      const p = t / 1.40;
      const golpe = (p * 2.2) % 1;
      r.carrito.visible = false;
      r.chispas.grupo.visible = p < 0.65;
      r.chispas.grupo.position.set(-0.8, 1.0, 0.2);
      r.chispas.actualizar(golpe);

      r.constructor.grupo.position.set(-0.8, 0.4, 0.9);
      r.constructor.actualizar({
        expresion: 'esfuerzo',
        brazoIzqAng: -0.45 + Math.sin(golpe * Math.PI * 2) * 0.4,
        brazoDerAng: -1.0 + Math.sin(golpe * Math.PI * 2) * 1.1,
        prop: 'mazo',
      }, ctx.camara);

      const cam = lerp3([-0.8, 2.5, 5.2], [0.2, 6.2, 18.5], easing.easeInOutCubic(p));
      const obj = lerp3([-0.8, 2.0, 0.6], [0.0, 5.2, 0.0], easing.easeInOutCubic(p));
      camaraExacta(ctx, cam, obj, 44);
    } else if (t < 3.70) {
      // S01C–S02C: Órbita suave alrededor del andamio de madera + carrito subiendo por la pista
      const p = (t - 1.40) / 2.30;
      r.chispas.grupo.visible = false;
      r.carrito.visible = true;
      const u = 0.04 + easing.easeInOutCubic(p) * 0.34;
      r.pistaDoblada.posicionarEnPista(r.carrito, u, 0.56);

      r.constructor.grupo.position.set(-7.5, 5.5, 1.2);
      r.constructor.actualizar({
        expresion: 'feliz',
        parpadeo: parp,
        brazoIzqAng: 0.3,
        brazoDerAng: -0.7,
        prop: 'nada',
      }, ctx.camara);

      const cam = lerp3([0.2, 6.2, 18.5], [-11.8, 6.6, 8.8], easing.easeInOutCubic(p));
      const obj = lerp3([0.0, 5.2, 0.0], [-6.8, 5.6, 0.6], easing.easeInOutCubic(p));
      camaraExacta(ctx, cam, obj, 43);
    } else if (t < 4.90) {
      // S03A–S03B: Carrito dando la vuelta de cabeza en el bucle + constructor orgulloso abajo a la derecha
      const p = (t - 3.70) / 1.20;
      r.carrito.visible = true;
      const u = 0.38 + p * 0.32;
      r.pistaDoblada.posicionarEnPista(r.carrito, u, 0.56);

      r.constructor.grupo.position.set(2.4, 0.0, 4.6);
      r.constructor.actualizar({
        expresion: 'feliz',
        parpadeo: parp,
        brazoIzqAng: -0.5,
        brazoDerAng: -0.5,
        prop: 'nada',
      }, ctx.camara);

      const cam = lerp3([-1.5, 4.4, 13.8], [1.6, 2.6, 10.6], easing.easeInOutCubic(p));
      const obj = lerp3([-0.4, 5.6, 0.0], [1.2, 3.0, 2.2], easing.easeInOutCubic(p));
      camaraExacta(ctx, cam, obj, 43);
    } else {
      // S03C–S05C: Primer plano del constructor abriendo su billetera vacía -> sonrisa cae a decepción
      const p = (t - 4.90) / 2.00;
      r.carrito.visible = false;
      r.constructor.grupo.position.set(2.4, 0.0, 4.6);
      const abreBilletera = p > 0.25;
      const decepcion = p > 0.62;
      const cam = lerp3([2.4, 2.0, 9.2], [2.4, 1.9, 7.6], easing.easeOutCubic(p));
      camaraExacta(ctx, cam, [2.4, 1.75, 4.6], 36);
      r.constructor.actualizar({
        expresion: decepcion ? 'decepcion' : 'feliz',
        parpadeo: parp,
        brazoIzqAng: abreBilletera ? 0.45 : 0.2,
        brazoDerAng: abreBilletera ? 0.45 : 0.2,
        prop: abreBilletera ? 'billetera_abierta' : 'nada',
      }, ctx.camara);
    }
    void progreso;
  },
  destruir(ctx) { obtenerEscenaMaestra(ctx).recursos.fx.ocultarTodo(); },
};
