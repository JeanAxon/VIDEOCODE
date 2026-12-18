// utileria/escenaMaestra.js
// Gestor único de los activos de alta fidelidad para la réplica frame-a-frame
// de "This Shape Saved Roller Coasters" (63.20 s, 33 planos en 11 escenas maestras).

import { crearGestorEscena } from '@libreria/estadoEscena.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import {
  crearMundoParque,
  crearPizarraBlueprint,
  crearTelescopioConFarol,
  crearPlazaInauguracion,
} from './cieloYTerreno.js';
import {
  crearPistaCelosia,
  crearCarritoDetallado,
  crearEstacionTechada,
  crearPlataformaRival,
} from './pistasDetalladas.js';
import { crearPersonajeFiel } from './personajesFieles.js';
import { crearCarreteraHorquilla, crearExplosionVolumetrica } from './autosYExplosion.js';
import { crearChispasMartillo } from './fxParque.js';

export function obtenerEscenaMaestra(ctx) {
  return crearGestorEscena(ctx, {
    clave: 'escenaMaestraReplica',
    construir(c, gs) {
      const mundo = crearMundoParque();
      gs.registrar('mundo', mundo.grupo, { agregarAEscena: true });

      const pistaDoblada = crearPistaCelosia({
        modo: 'doblado',
        colorMetal: 0x2d343e,
        colorSoportes: 0x8c6d4c,
        conAndamio: true,
      });
      gs.registrar('pistaDoblada', pistaDoblada.grupo, { agregarAEscena: true });

      const pistaRivalObra = crearPistaCelosia({
        modo: 'circulo',
        colorMetal: 0xeaf0f6,
        colorSoportes: 0xb89364,
        conGrua: true,
      });
      gs.registrar('pistaRivalObra', pistaRivalObra.grupo, { agregarAEscena: true });

      const pistaRivalBrillo = crearPistaCelosia({
        modo: 'circulo',
        colorMetal: 0xeaf0f6,
        colorSoportes: 0xb89364,
        brilloZona: 'base',
        colorBrillo: 0xffc845,
      });
      gs.registrar('pistaRivalBrillo', pistaRivalBrillo.grupo, { agregarAEscena: true });

      const pistaSuaveNoche = crearPistaCelosia({
        modo: 'suave',
        colorMetal: 0x3b4452,
        colorSoportes: 0x6b5340,
        brilloZona: 'base',
        colorBrillo: 0xffd166,
      });
      gs.registrar('pistaSuaveNoche', pistaSuaveNoche.grupo, { agregarAEscena: true });

      const pistaClotoideNoche = crearPistaCelosia({
        modo: 'clotoide',
        colorMetal: 0x99c9ff,
        colorSoportes: 0x4d3c2e,
        brilloZona: 'todo',
        colorBrillo: 0xd0e8ff,
      });
      gs.registrar('pistaClotoideNoche', pistaClotoideNoche.grupo, { agregarAEscena: true });

      const pistaClotoideDia = crearPistaCelosia({
        modo: 'clotoide',
        colorMetal: 0x2d343e,
        colorSoportes: 0x7c5c3e,
        brilloZona: 'cima',
        colorBrillo: 0xffb732,
        colinaEntrada: 7.5,
      });
      gs.registrar('pistaClotoideDia', pistaClotoideDia.grupo, { agregarAEscena: true });

      const carrito = crearCarritoDetallado({ aplastado: false });
      gs.registrar('carrito', carrito, { agregarAEscena: true });

      const carritoAplastado = crearCarritoDetallado({ aplastado: true });
      gs.registrar('carritoAplastado', carritoAplastado, { agregarAEscena: true });

      const estacion = crearEstacionTechada();
      gs.registrar('estacion', estacion, { agregarAEscena: true });

      const plataformaRival = crearPlataformaRival();
      gs.registrar('plataformaRival', plataformaRival, { agregarAEscena: true });

      const pizarra = crearPizarraBlueprint();
      gs.registrar('pizarra', pizarra, { agregarAEscena: true });

      const telescopio = crearTelescopioConFarol();
      gs.registrar('telescopio', telescopio, { agregarAEscena: true });

      const plaza = crearPlazaInauguracion();
      gs.registrar('plaza', plaza.grupo, { agregarAEscena: true });

      const carretera = crearCarreteraHorquilla();
      gs.registrar('carretera', carretera.grupo, { agregarAEscena: true });

      const chispas = crearChispasMartillo();
      gs.registrar('chispas', chispas.grupo, { agregarAEscena: true });

      const explosion = crearExplosionVolumetrica();
      gs.registrar('explosion', explosion.grupo, { agregarAEscena: true });

      // Personajes 2D/3D fieles
      const constructor = crearPersonajeFiel({ rol: 'constructor', altura: 2.55 });
      gs.registrar('constructor', constructor.grupo, { agregarAEscena: true });

      const rival = crearPersonajeFiel({ rol: 'rival', altura: 2.6 });
      gs.registrar('rival', rival.grupo, { agregarAEscena: true });

      const papa = crearPersonajeFiel({ rol: 'papa', altura: 2.55, expresion: 'feliz' });
      gs.registrar('papa', papa.grupo, { agregarAEscena: true });

      const nina = crearPersonajeFiel({ rol: 'nina', altura: 1.65, expresion: 'feliz' });
      gs.registrar('nina', nina.grupo, { agregarAEscena: true });

      const fx = crearFXPantalla(null, { id: 'fx-maestra-replica', zIndex: 5600, ctx: c });

      const refs = {
        mundo,
        pistaDoblada,
        pistaRivalObra,
        pistaRivalBrillo,
        pistaSuaveNoche,
        pistaClotoideNoche,
        pistaClotoideDia,
        carrito,
        carritoAplastado,
        estacion,
        plataformaRival,
        pizarra,
        telescopio,
        plaza,
        carretera,
        chispas,
        explosion,
        constructor,
        rival,
        papa,
        nina,
        fx,
      };
      gs.recursos = refs;
      return refs;
    },
  });
}

export function activarEscena(ctx, idEscena, { modo = 'dia', visibles = ['mundo'], alActivar = null } = {}) {
  const g = obtenerEscenaMaestra(ctx);
  const r = g.recursos;
  if (g.__escenaActiva !== idEscena) {
    g.reiniciar(ctx);
    r.mundo.establecerModo(ctx, modo);
    g.mostrarSolo(visibles);
    r.fx.ocultarTodo();
    if (typeof alActivar === 'function') alActivar(r, g);
    g.__escenaActiva = idEscena;
  }
  return r;
}

export function camaraExacta(ctx, pos, obj, fov = 42, roll = 0) {
  if (!ctx?.camara) return;
  if (ctx.camara.isPerspectiveCamera && Math.abs(ctx.camara.fov - fov) > 0.05) {
    ctx.camara.fov = fov;
    ctx.camara.updateProjectionMatrix();
  }
  ctx.camara.position.set(pos[0], pos[1], pos[2]);
  ctx.camara.lookAt(obj[0], obj[1], obj[2]);
  if (roll !== 0) ctx.camara.rotateZ(roll);
}

export function lerp3(a, b, t) {
  const k = Math.max(0, Math.min(1, t));
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
}
