import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { crearPersonajeBailando } from '@libreria/personajeBailando.js';

const T_INICIO = 75.6;
const T_SWAP = T_INICIO + 3.0; // t = 0.65 → 3.0 s: intercambio invisible
const DURACION = 4.6;
const seg = (f) => f * DURACION;

// Reloj de baile continuo y determinista entre beats 18 y 19.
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

export const beat18 = {
  id: 'beat_18',
  duracion: DURACION,

  preparar(ctx) {
    // Personaje de baile: misma escala y coordenada exacta que la chica ensamblada.
    const personaje = crearPersonajeBailando({ escala: 1.18 });
    personaje.grupo.visible = false;
    if (ctx.objetos.chica) {
      personaje.grupo.position.copy(ctx.objetos.chica.grupo.position);
      personaje.grupo.scale.copy(ctx.objetos.chica.grupo.scale);
    } else {
      personaje.grupo.position.set(0, 0.22, 0);
    }
    personaje.actualizar(0);
    ctx.escena.add(personaje.grupo);
    ctx.objetos.personaje = personaje;
  },

  actualizar(ctx, tLocal) {
    const { fabrica, ford, chica, personaje } = ctx.objetos;

    // --- Estado determinista al inicio (frame aislado = render completo) ---
    ford.configurarEstadoArmado('todas');
    chica.configurarEstadoArmado(['piernas', 'vestidoTorso', 'brazoIzq', 'brazoDer']);
    ocultarFantasmas(ford);
    ocultarFantasmas(chica);
    ctx.configurarEntorno({
      preset: 'estudio_claro',
      fondoHex: 0xd8dfe6,
      mostrarCesped: false,
    });
    fabrica.cambiarModoFiesta(false);

    ford.grupo.visible = true;
    ford.grupo.position.set(6.2, fabrica.alturaBanda, 0); // T estacionado fuera de acción
    ford.grupo.rotation.set(0, 0, 0);
    ford.girarRuedas(0);

    // Centra desde x = 0.2 y se queda en x = 0.0 para la última pieza.
    const pCentro = progresoTramo(tLocal, 0, seg(0.15), easing.easeInOutCubic);
    chica.grupo.position.set(mezclar(0.2, 0, pCentro), fabrica.alturaBanda, 0);
    chica.grupo.rotation.set(0, 0, 0);
    personaje.grupo.position.copy(chica.grupo.position);
    personaje.grupo.rotation.copy(chica.grupo.rotation);
    personaje.grupo.scale.copy(chica.grupo.scale); // intercambio invisible: misma escala

    if (ctx.objetos.bola) {
      ctx.objetos.bola.grupo.visible = false;
      ctx.objetos.bola.actualizar(ctx.tGlobal, 0);
    }

    ocultarGuias(ctx);

    // --- Cámara: plano medio con ligero pullback para revelar la grúa ---
    const pCam = progresoTramo(tLocal, 0, DURACION, easing.easeInOutCubic);
    ctx.camaraRig.posicion.set(
      mezclar(5.6, 6.4, pCam),
      mezclar(4.6, 4.9, pCam),
      mezclar(6.6, 7.4, pCam)
    );
    ctx.camaraRig.objetivo.set(
      mezclar(0, 0.1, pCam),
      mezclar(1.3, 1.35, pCam),
      0
    );
    ctx.camaraRig.zoom = mezclar(1.7, 1.52, pCam);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 1.0);

    // --- Cabeza/coleta con grúa: baja y encaja en t = 0.57 (2.62 s) ---
    const pCabeza = progresoTramo(tLocal, seg(0.09), seg(0.57), easing.easeOutBack);
    const posCabeza = chica.posicionesFinales.cabezaColeta;
    const cabeza = chica.partes.cabezaColeta;
    cabeza.visible = true;
    cabeza.position.set(
      posCabeza.x,
      mezclar(posCabeza.y + 2.2, posCabeza.y, pCabeza),
      posCabeza.z
    );
    cabeza.rotation.set(0, 0, 0);
    cabeza.scale.set(1, 1, 1);

    const yGancho =
      tLocal < seg(0.57)
        ? mezclar(
            3.7,
            1.9,
            progresoTramo(tLocal, seg(0.09), seg(0.57), easing.easeOutCubic)
          )
        : mezclar(1.9, 4.3, progresoTramo(tLocal, seg(0.6), seg(0.78), easing.easeInOutCubic));
    fabrica.fijarAlturaGancho(yGancho, 0);
    fabrica.actualizar(ctx.tGlobal, 0.8);

    // --- Preparación de pose para el intercambio invisible (0.57–0.65) ---
    const fPose = progresoTramo(tLocal, seg(0.57), seg(0.65), easing.easeInOutCubic);
    chica.partes.brazoIzq.rotation.set(0, mezclar(0, -0.09, fPose), mezclar(0, -1.875, fPose));
    chica.partes.brazoDer.rotation.set(0, mezclar(0, -0.09, fPose), mezclar(0, 1.875, fPose));
    chica.partes.piernas.rotation.x = mezclar(0, -0.18, fPose);
    chica.partes.cabezaColeta.rotation.z = mezclar(0, 0.038, fPose);

    // --- Swap invisible en t = 0.65 (3.0 s), misma posición y escala ---
    const swapped = tLocal >= seg(0.65);
    chica.grupo.visible = !swapped;
    personaje.grupo.visible = swapped;
    personaje.actualizar(swapped ? tiempoBaile(ctx.tGlobal) : 0);

    // --- HUD + etiqueta 3D (t = 0.61–0.93) ---
    ctx.hud.mostrarTitularPop('¡ÚLTIMA PIEZA CON GRÚA!', 'negro', tLocal - 0.08, 0.12);

    if (tLocal >= seg(0.61) && tLocal <= seg(0.93)) {
      const pEnt = progresoTramo(tLocal, seg(0.61), seg(0.67), easing.easeOutCubic);
      const pSal = progresoTramo(tLocal, seg(0.89), seg(0.93), easing.easeOutCubic);
      const op = mezclar(0, 1, pEnt) * mezclar(1, 0, pSal);
      ctx.hud.etiqueta3D(
        new THREE.Vector3(0.0, 1.65, 0.3),
        'CONTROL DE CALIDAD ✓',
        ctx.camara,
        { opacidad: op, desfaseX: -104, desfaseY: 120 }
      );
    }
  },
};
