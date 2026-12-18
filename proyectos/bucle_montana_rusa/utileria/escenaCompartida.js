// utileria/escenaCompartida.js
// Gestor único de la escena 3D/2D compartida entre los 12 beats de bucle_montana_rusa.
// Garantiza limpieza total entre beats, determinismo y 4 capas activas + FX de pantalla.

import { crearGestorEscena } from '@libreria/estadoEscena.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { crearCapa2D } from '@libreria/capas2d.js';
import {
  crearEntornoParque,
  crearPizarraPlanos,
  crearTelescopio,
  crearEstacionMadera,
  crearEntradaInauguracion,
} from './entornoParque.js';
import { crearMontanaRusa, crearCarrito } from './montanaRusa.js';
import { crearPersonaje2D3D } from './personajes2D3D.js';
import { crearEscenaCarretera } from './escenaAuto.js';
import { crearChispasMartillo, crearExplosionHongo } from './fxParque.js';
import { crearSubtitulosKaraoke } from './subtitulosKaraoke.js';

export function obtenerEscenaParque(ctx) {
  return crearGestorEscena(ctx, {
    clave: 'escenaBucleMontanaRusa',
    construir(c, gs) {
      const entorno = crearEntornoParque();
      gs.registrar('entorno', entorno.grupo, { agregarAEscena: true });

      const pistaCirculo = crearMontanaRusa({
        modo: 'circulo',
        colorRiel: 0xe6edf5,
        colorSoportes: 0xb88655,
      });
      gs.registrar('pistaCirculo', pistaCirculo.grupo, { agregarAEscena: true });

      const pistaCirculoPeligro = crearMontanaRusa({
        modo: 'circulo',
        colorRiel: 0xe6edf5,
        colorSoportes: 0xb88655,
        brilloZona: 'base',
        colorBrillo: 0xff3b30,
      });
      gs.registrar('pistaCirculoPeligro', pistaCirculoPeligro.grupo, { agregarAEscena: true });

      const pistaSuave = crearMontanaRusa({
        modo: 'suave',
        colorRiel: 0x3b4452,
        colorSoportes: 0x9c6b43,
        brilloZona: 'base',
        colorBrillo: 0xffb703,
      });
      gs.registrar('pistaSuave', pistaSuave.grupo, { agregarAEscena: true });

      const pistaClotoide = crearMontanaRusa({
        modo: 'clotoide',
        colorRiel: 0x36404e,
        colorSoportes: 0x8d5e37,
        brilloZona: 'cima',
        colorBrillo: 0xffae2b,
      });
      gs.registrar('pistaClotoide', pistaClotoide.grupo, { agregarAEscena: true });

      const pistaClotoideNoche = crearMontanaRusa({
        modo: 'clotoide',
        colorRiel: 0x9cc7ff,
        colorSoportes: 0x5c4433,
        brilloZona: 'todo',
        colorBrillo: 0x74c0fc,
      });
      gs.registrar('pistaClotoideNoche', pistaClotoideNoche.grupo, { agregarAEscena: true });

      // Carritos
      const carritoLimpio = crearCarrito({ conManiqui: false });
      gs.registrar('carritoLimpio', carritoLimpio, { agregarAEscena: true });

      const carritoPrimero = crearCarrito({ conManiqui: false, etiquetaFrente: '¡PRIMERO!' });
      gs.registrar('carritoPrimero', carritoPrimero, { agregarAEscena: true });

      const carritoAplastado = crearCarrito({ conManiqui: true, aplastado: true });
      gs.registrar('carritoAplastado', carritoAplastado, { agregarAEscena: true });

      // Personajes 2D/3D
      const constructor = crearPersonaje2D3D({ rol: 'constructor', altura: 2.7 });
      gs.registrar('constructor', constructor.grupo, { agregarAEscena: true });

      const rival = crearPersonaje2D3D({ rol: 'rival', altura: 2.75 });
      gs.registrar('rival', rival.grupo, { agregarAEscena: true });

      // Utilería de escenas específicas
      const pizarra = crearPizarraPlanos();
      gs.registrar('pizarra', pizarra, { agregarAEscena: true });

      const telescopio = crearTelescopio();
      gs.registrar('telescopio', telescopio, { agregarAEscena: true });

      const estacion = crearEstacionMadera('ABRE MAÑANA');
      gs.registrar('estacion', estacion, { agregarAEscena: true });

      const entrada = crearEntradaInauguracion();
      gs.registrar('entrada', entrada.grupo, { agregarAEscena: true });

      const carretera = crearEscenaCarretera();
      gs.registrar('carretera', carretera.grupo, { agregarAEscena: true });

      const chispas = crearChispasMartillo();
      gs.registrar('chispas', chispas.grupo, { agregarAEscena: true });

      const explosion = crearExplosionHongo();
      gs.registrar('explosion', explosion.grupo, { agregarAEscena: true });

      // Overlays 2D (FX pantalla + capa editorial + subtítulos karaoke)
      const fx = crearFXPantalla(null, { id: 'fx-bucle-montana', zIndex: 5600, ctx: c });
      const capa2d = crearCapa2D({ id: 'capa2d-bucle-montana', zIndex: 5000 });
      gs.registrarOverlay('capa2d', capa2d);
      const subtitulos = crearSubtitulosKaraoke(c.contenedor);
      gs.registrarOverlay('subtitulos', subtitulos);

      const refs = {
        entorno,
        pistaCirculo,
        pistaCirculoPeligro,
        pistaSuave,
        pistaClotoide,
        pistaClotoideNoche,
        carritoLimpio,
        carritoPrimero,
        carritoAplastado,
        constructor,
        rival,
        pizarra,
        telescopio,
        estacion,
        entrada,
        carretera,
        chispas,
        explosion,
        fx,
        capa2d,
        subtitulos,
      };
      gs.recursos = refs;
      return refs;
    },
  });
}

/**
 * Asegura la configuración exacta de visibilidad, modo día/noche y estado inicial
 * cada vez que se entra o salta a un beat (100% determinista en scrub aleatorio).
 */
export function activarBeat(ctx, idBeat, { modo = 'dia', visibles = ['entorno'], alActivar = null } = {}) {
  const g = obtenerEscenaParque(ctx);
  const r = g.recursos;
  if (g.__beatActivo !== idBeat) {
    g.reiniciar(ctx);
    r.entorno.establecerModo(ctx, modo);
    g.mostrarSolo(visibles);
    r.fx.ocultarTodo();
    if (typeof alActivar === 'function') alActivar(r, g);
    g.__beatActivo = idBeat;
  }
  return r;
}

/**
 * Helper determinista para cámara perspectiva limpia en cada beat.
 */
export function colocarCamara(ctx, pos, objetivo, fov = 42) {
  if (!ctx?.camara) return;
  if (ctx.camara.isPerspectiveCamera && Math.abs(ctx.camara.fov - fov) > 0.05) {
    ctx.camara.fov = fov;
    ctx.camara.updateProjectionMatrix();
  }
  ctx.camara.position.set(pos[0], pos[1], pos[2]);
  ctx.camara.lookAt(objetivo[0], objetivo[1], objetivo[2]);
}

export function interpolarVec3(a, b, p) {
  const t = Math.max(0, Math.min(1, p));
  return [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ];
}
