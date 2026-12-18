// escenas/escena_06.js (28.70s – 34.20s | Shots 13–16)
// 0.00–3.00s: Mañana de GRAN INAUGURACIÓN — alfombra roja con confeti, papá y niña, globo rojo gigante,
//             noria a la derecha y bucle circular perfecto del rival al frente
// 3.00–5.50s: Plataforma de carga del rival con maniquí "¡PRIMERO!" — el rival sube al frente presumiendo
import { easing } from '@motor/escenaBase.js';
import { obtenerEscenaMaestra, activarEscena, camaraExacta, lerp3 } from '../utileria/escenaMaestra.js';

export const escena06 = {
  id: 'escena_06',
  duracion: 5.5,
  preparar(ctx) { obtenerEscenaMaestra(ctx); },
  actualizar(ctx, t, progreso) {
    const r = activarEscena(ctx, 'escena_06', {
      modo: 'dia',
      visibles: ['mundo', 'plaza', 'pistaRivalBrillo', 'plataformaRival', 'carrito', 'rival', 'papa', 'nina'],
      alActivar(rec) {
        rec.plaza.grupo.position.set(0, 0, 2);
        rec.pistaRivalBrillo.grupo.position.set(0, 0, -14);
        if (rec.pistaRivalBrillo.mallaBrillo) rec.pistaRivalBrillo.mallaBrillo.visible = false;
      },
    });
    r.mundo.actualizar(t + 28.7);
    r.plaza.actualizar(t);

    if (t < 3.00) {
      // S13A–S14C: Recorrido por la alfombra roja con papá y niña caminando hacia GRAN INAUGURACIÓN
      const p = t / 3.00;
      r.plaza.grupo.visible = true;
      r.plataformaRival.visible = false;
      r.carrito.visible = false;
      r.rival.grupo.visible = false;
      r.papa.grupo.visible = true;
      r.nina.grupo.visible = true;

      const zFam = 11.5 - p * 4.5;
      r.papa.grupo.position.set(-0.65, 0, zFam);
      r.papa.actualizar({ expresion: 'feliz', piernaPaso: t * 6.5 }, ctx.camara);
      r.nina.grupo.position.set(0.75, 0, zFam + 0.4);
      r.nina.actualizar({ expresion: 'feliz', piernaPaso: t * 8.0, brazoDerAng: -0.9 }, ctx.camara);

      const cam = lerp3([0.2, 2.7, 17.5], [0.0, 2.6, 8.8], easing.easeInOutCubic(p));
      const obj = lerp3([0.0, 2.6, 2.0], [0.0, 3.6, -6.0], easing.easeInOutCubic(p));
      camaraExacta(ctx, cam, obj, 46);
    } else {
      // S15A–S16C: Plataforma del rival con cartel "¡PRIMERO!" y rival subiendo al asiento delantero
      const p = (t - 3.00) / 2.50;
      r.plaza.grupo.visible = false;
      r.plataformaRival.visible = true;
      r.carrito.visible = true;
      r.rival.grupo.visible = true;
      r.papa.grupo.visible = true;
      r.nina.grupo.visible = true;

      r.plataformaRival.position.set(0, 0, 2);
      r.carrito.position.set(1.4, 0.52, 2.4);
      r.carrito.rotation.set(0, Math.PI / 2, 0);

      r.papa.grupo.position.set(-2.5, 0.5, -0.6);
      r.nina.grupo.position.set(-1.1, 0.5, -0.6);
      const subio = p > 0.45;
      const xRiv = subio ? 1.4 : -2.6 + (p / 0.45) * 4.0;
      const yRiv = subio ? 1.15 : 0.52;
      r.rival.grupo.position.set(xRiv, yRiv, 2.4);

      const cam = lerp3([0.0, 3.0, 10.2], [0.1, 2.6, 8.6], easing.easeOutCubic(p));
      camaraExacta(ctx, cam, [0.0, 2.1, 2.0], 45);
      r.papa.actualizar({ expresion: 'feliz', brazoIzqAng: -0.9, brazoDerAng: -0.9 }, ctx.camara);
      r.nina.actualizar({ expresion: 'feliz', brazoIzqAng: -1.0, brazoDerAng: -1.0 }, ctx.camara);
      r.rival.actualizar({
        expresion: subio ? 'risa' : 'orgulloso',
        brazoIzqAng: subio ? -1.15 + Math.sin(t * 10) * 0.25 : 0.3,
        brazoDerAng: subio ? -1.15 - Math.sin(t * 10) * 0.25 : -0.3,
        piernaPaso: subio ? 0 : t * 8,
      }, ctx.camara);
    }
    void progreso;
  },
  destruir(ctx) {
    const r = obtenerEscenaMaestra(ctx).recursos;
    r.pistaRivalBrillo.grupo.position.set(0, 0, 0);
    if (r.pistaRivalBrillo.mallaBrillo) r.pistaRivalBrillo.mallaBrillo.visible = true;
    r.fx.ocultarTodo();
  },
};
