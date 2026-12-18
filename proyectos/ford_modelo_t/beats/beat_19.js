import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { crearBolaDisco } from '@libreria/bolaDisco.js';

const T_SWAP = 78.6; // 75.6 + 3.0 s
const DURACION = 4.8;
const seg = (f) => f * DURACION;

// Mismo reloj de baile que beat_18: continuidad sin saltos de pose.
function tiempoBaile(tGlobal) {
  const dt = Math.max(0, tGlobal - T_SWAP);
  return dt <= 1.2 ? dt * 0.35 : 0.42 + (dt - 1.2);
}

function actualizarFlecha(flecha, origen, destino, escala) {
  if (!flecha) return;
  flecha.actualizar(origen, destino, escala);
  flecha.grupo.visible = escala > 0;
  if (escala <= 0) flecha.grupo.scale.set(0, 0, 0);
}

function ocultarGuias(ctx) {
  for (const nombre of [
    'flechaChica',
    'flechaPiernas',
    'flechaTorso',
    'flechaBrazoIzq',
    'flechaBrazoDer',
    'flechaCabeza',
  ]) {
    actualizarFlecha(ctx.objetos[nombre], { x: 0, y: 0, z: 0 }, { x: 0, y: 0.01, z: 0 }, 0);
  }
}

function ocultarFantasmas(obj) {
  if (!obj?.fantasmas) return;
  for (const fantasma of Object.values(obj.fantasmas)) {
    if (!fantasma) continue;
    fantasma.visible = false;
    fantasma.scale?.set(0, 0, 0);
  }
}

export const beat19 = {
  id: 'beat_19',
  duracion: DURACION,

  preparar(ctx) {
    const bola = crearBolaDisco({ radio: 0.42, semilla: 808 });
    bola.grupo.position.set(0.6, 5.0, 0);
    bola.grupo.visible = false;
    bola.actualizar(0, 0);
    ctx.escena.add(bola.grupo);
    ctx.objetos.bola = bola;
  },

  actualizar(ctx, tLocal) {
    const { fabrica, ford, chica, personaje, bola } = ctx.objetos;
    const fiesta = tLocal >= seg(0.46);

    // --- Estado determinista al inicio (frame aislado = render completo) ---
    ford.configurarEstadoArmado('todas');
    chica.configurarEstadoArmado('todas');
    ocultarFantasmas(ford);
    ocultarFantasmas(chica);
    chica.grupo.visible = false; // ya intercambiada por el personaje bailando
    personaje.grupo.position.set(0, fabrica.alturaBanda, 0);
    personaje.grupo.rotation.set(0, 0, 0);
    personaje.grupo.visible = true;
    personaje.actualizar(tiempoBaile(ctx.tGlobal));

    // Apagón seco en t = 0.46: sin fundidos grisáceos intermedios.
    if (fiesta) {
      ctx.configurarEntorno('estudio_oscuro');
    } else {
      ctx.configurarEntorno({
        preset: 'estudio_claro',
        fondoHex: 0xd8dfe6,
        luzSolIntensidad: 1.55,
        luzHemiIntensidad: 1.05,
        mostrarCesped: false,
      });
    }
    fabrica.cambiarModoFiesta(fiesta);
    fabrica.fijarAlturaGancho(4.3, 0);
    // La banda desacelera a vel = 0 entre t = 0.45 y t = 0.55.
    const velBanda = mezclar(
      2.2,
      0,
      progresoTramo(tLocal, seg(0.45), seg(0.55), easing.easeInOutCubic)
    );
    fabrica.actualizar(ctx.tGlobal, velBanda);

    ford.grupo.visible = true;
    ford.grupo.position.set(6.2, fabrica.alturaBanda, 0); // T estacionado, sin avance lineal
    ford.grupo.rotation.set(0, 0, 0);
    ford.girarRuedas(0);

    ocultarGuias(ctx);

    // --- Cámara: plano medio-alto con encuadre limpio de la bajada ---
    const pCam = progresoTramo(tLocal, 0, DURACION, easing.easeInOutCubic);
    ctx.camaraRig.posicion.set(
      mezclar(6.6, 7.8, pCam),
      mezclar(5.2, 5.6, pCam),
      mezclar(7.8, 9.0, pCam)
    );
    ctx.camaraRig.objetivo.set(
      mezclar(0.3, 0.8, pCam),
      mezclar(1.55, 1.45, pCam),
      0
    );
    ctx.camaraRig.zoom = mezclar(1.48, 1.3, pCam);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 1.0);

    // --- Bola disco: baja de (0.6, 5.0, 0) a (0.6, 3.25, 0) en t = 0.06–0.44 ---
    const pBola = progresoTramo(tLocal, seg(0.06), seg(0.44), easing.easeOutCubic);
    bola.grupo.visible = true;
    bola.grupo.position.set(0.6, mezclar(5.0, 3.25, pBola), 0);
    const intensidad = progresoTramo(tLocal, seg(0.46), seg(0.62), easing.easeOutCubic);
    bola.actualizar(ctx.tGlobal, intensidad);

    // --- HUD: titular blanco sobre el apagón ---
    if (fiesta) {
      ctx.hud.mostrarTitularPop('¡APAGÓN EN HIGHLAND PARK!', 'blanco', tLocal - seg(0.46), 0.12);
    } else {
      ctx.hud.fijarTitular('', 'blanco', 0);
    }

    // --- Etiqueta 3D (t = 0.54–0.94) ---
    if (tLocal >= seg(0.54) && tLocal <= seg(0.94)) {
      const pEnt = progresoTramo(tLocal, seg(0.54), seg(0.6), easing.easeOutCubic);
      const pSal = progresoTramo(tLocal, seg(0.9), seg(0.94), easing.easeOutCubic);
      const op = mezclar(0, 1, pEnt) * mezclar(1, 0, pSal);
      ctx.hud.etiqueta3D(
        new THREE.Vector3(0.6, 3.25, 0.45),
        'MODO DISCO · 1913',
        ctx.camara,
        { opacidad: op, desfaseX: -100, desfaseY: 122 }
      );
    }
  },
};
