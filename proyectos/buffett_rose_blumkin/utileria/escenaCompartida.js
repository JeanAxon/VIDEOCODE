// utileria/escenaCompartida.js
// Gestor ÚNICO de la escena 3D para los 23 beats, con el patrón probado de
// `proyectos/babilonia_hombre_rico/utileria/escenaCompartida.js`: el mundo se
// construye UNA vez (5 escenarios, reparto completo y props permanentes) y
// cada beat solo activa sus visibles con mostrarSolo() al cambiar de beat.
// Clave de oro del patrón: las claves de `refs` coinciden EXACTAMENTE con los
// nombres registrados, para que el bucle de `construir` de estadoEscena no
// vuelva a registrar el mismo nodo con otra visibilidad (eso ocultaba el
// escenario D en el primer intento del piloto).
import { crearGestorEscena } from '@libreria/estadoEscena.js';
import { aplicarAtmosfera } from '@libreria/camara3d.js';
import { crearMundoCalle } from './mundoCalle.js';
import { crearMundoCamino } from './mundoCamino.js';
import { crearMundoSotano } from './mundoSotano.js';
import { crearMundoTienda } from './mundoTienda.js';
import { crearMundoRing } from './mundoRing.js';
import {
  crearRose, crearWarren, crearHijo, crearNieto, crearJuez,
  crearRivalTraje, crearSecundario,
} from './reparto.js';
import { crearScooter } from './props.js';

export function obtenerEscenaRose(ctx) {
  return crearGestorEscena(ctx, {
    clave: 'escenaRose3D',
    construir(c, gs) {
      // Escenarios (permanentes, ocultos hasta que un beat los activa).
      const mundo_calle_d = crearMundoCalle();
      gs.registrar('mundo_calle_d', mundo_calle_d.grupo, { agregarAEscena: true });
      const mundo_camino_a = crearMundoCamino();
      gs.registrar('mundo_camino_a', mundo_camino_a.grupo, { agregarAEscena: true });
      const mundo_sotano_b = crearMundoSotano();
      gs.registrar('mundo_sotano_b', mundo_sotano_b.grupo, { agregarAEscena: true });
      const mundo_tienda_c = crearMundoTienda();
      gs.registrar('mundo_tienda_c', mundo_tienda_c.grupo, { agregarAEscena: true });
      const mundo_ring_e = crearMundoRing();
      gs.registrar('mundo_ring_e', mundo_ring_e.grupo, { agregarAEscena: true });

      // Cartel rojo: objeto separado del escenario, permanente registrado
      // (su visibilidad/posición por beat la fijan estadoMundo + el beat).
      const cartel_rojo = mundo_calle_d.cartelRojo;
      gs.registrar('cartel_rojo', cartel_rojo, { agregarAEscena: true });

      // Reparto completo (una sola instancia de cada personaje, §6.3).
      const rose = crearRose();
      gs.registrar('rose', rose.grupo, { agregarAEscena: true });
      const warren = crearWarren();
      gs.registrar('warren', warren.grupo, { agregarAEscena: true });
      const hijo = crearHijo();
      gs.registrar('hijo', hijo.grupo, { agregarAEscena: true });
      const nieto_1 = crearNieto(0x2e5f7a, 31);
      gs.registrar('nieto_1', nieto_1.grupo, { agregarAEscena: true });
      const nieto_2 = crearNieto(0x8a6d2e, 37);
      gs.registrar('nieto_2', nieto_2.grupo, { agregarAEscena: true });
      const juez = crearJuez();
      gs.registrar('juez', juez.grupo, { agregarAEscena: true });
      const rival_1 = crearRivalTraje(51);
      gs.registrar('rival_1', rival_1.grupo, { agregarAEscena: true });
      const rival_2 = crearRivalTraje(57);
      gs.registrar('rival_2', rival_2.grupo, { agregarAEscena: true });
      const empleado_1 = crearSecundario('empleado_1', { semilla: 71, altura: 1.68, colorRopa: 0x5d6a72 });
      gs.registrar('empleado_1', empleado_1.grupo, { agregarAEscena: true });
      const empleado_2 = crearSecundario('empleado_2', { semilla: 75, altura: 1.68, colorRopa: 0x5d6a72 });
      gs.registrar('empleado_2', empleado_2.grupo, { agregarAEscena: true });

      // Scooter de Rose: una sola instancia, aparcado o en marcha según el beat.
      const scooter = crearScooter();
      gs.registrar('scooter', scooter.grupo, { agregarAEscena: true });

      const refs = {
        mundo_calle_d, mundo_camino_a, mundo_sotano_b, mundo_tienda_c, mundo_ring_e,
        cartel_rojo,
        rose, warren, hijo, nieto_1, nieto_2, juez, rival_1, rival_2, empleado_1, empleado_2,
        scooter,
      };
      gs.recursos = refs;
      return refs;
    },
  });
}

// Activa un beat: solo al cambiar de beat reinicia el gestor, aplica la
// atmósfera del escenario, muestra sus visibles y deja que el beat fije las
// posiciones base. Dentro del beat, la animación es función pura de tLocal.
export function activarBeatRose(ctx, idBeat, { visibles = [], atmosfera = 'calido', alActivar = null } = {}) {
  const g = obtenerEscenaRose(ctx);
  const r = g.recursos;
  if (g.__beatActivo !== idBeat) {
    g.reiniciar(ctx);
    if (ctx?.hud && typeof ctx.hud.ocultarTitular === 'function') ctx.hud.ocultarTitular();
    aplicarAtmosfera(ctx, atmosfera);
    g.mostrarSolo(visibles);
    if (typeof alActivar === 'function') alActivar(r, g);
    g.__beatActivo = idBeat;
  }
  r._gestor = g;
  return r;
}
