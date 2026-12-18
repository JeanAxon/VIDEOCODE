import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';

const DURACION = 4.5;
const seg = (f) => f * DURACION;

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

export const beat17 = {
  id: 'beat_17',
  duracion: DURACION,

  actualizar(ctx, tLocal) {
    const { fabrica, ford, chica } = ctx.objetos;

    // --- Estado determinista al inicio (frame aislado = render completo) ---
    ford.configurarEstadoArmado('todas');
    chica.configurarEstadoArmado(['piernas', 'vestidoTorso']);
    ocultarFantasmas(ford);
    ocultarFantasmas(chica);
    ctx.configurarEntorno({
      preset: 'estudio_claro',
      fondoHex: 0xd8dfe6,
      mostrarCesped: false,
    });
    fabrica.cambiarModoFiesta(false);
    fabrica.fijarAlturaGancho(4.3, 0);
    fabrica.actualizar(ctx.tGlobal, 0.8);

    ford.grupo.visible = true;
    ford.grupo.position.set(6.2, fabrica.alturaBanda, 0); // T estacionado fuera de acción
    ford.grupo.rotation.set(0, 0, 0);
    ford.girarRuedas(0);

    // Fija en x = 0 durante el ensamblaje; micro-avance a x = 0.2 en t = 0.88–1.00.
    const pMicro = progresoTramo(tLocal, seg(0.88), DURACION, easing.easeInOutCubic);
    chica.grupo.visible = true;
    chica.grupo.position.set(mezclar(0, 0.2, pMicro), fabrica.alturaBanda, 0);
    chica.grupo.rotation.set(0, 0, 0);

    if (ctx.objetos.personaje) {
      ctx.objetos.personaje.grupo.visible = false;
      ctx.objetos.personaje.actualizar(0);
    }
    if (ctx.objetos.bola) {
      ctx.objetos.bola.grupo.visible = false;
      ctx.objetos.bola.actualizar(ctx.tGlobal, 0);
    }

    ocultarGuias(ctx);

    // --- Cámara: plano detalle de brazos (ficha beat_17) ---
    const pCam = progresoTramo(tLocal, 0, DURACION, easing.easeInOutCubic);
    ctx.camaraRig.posicion.set(
      mezclar(4.8, 4.4, pCam),
      mezclar(4.0, 4.2, pCam),
      mezclar(5.4, 5.0, pCam)
    );
    ctx.camaraRig.objetivo.set(0, mezclar(1.18, 1.2, pCam), 0);
    ctx.camaraRig.zoom = mezclar(1.78, 1.92, pCam);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 1.0);

    // --- Brazo izquierdo: entra desde -X y encaja en t = 0.40 (1.80 s) ---
    const pIzq = progresoTramo(tLocal, seg(0.09), seg(0.4), easing.easeOutBack);
    const posIzq = chica.posicionesFinales.brazoIzq;
    const brazoIzq = chica.partes.brazoIzq;
    brazoIzq.visible = true;
    brazoIzq.position.set(
      mezclar(posIzq.x - 1.4, posIzq.x, pIzq),
      posIzq.y,
      posIzq.z
    );

    // --- Brazo derecho: entra desde +X y encaja en t = 0.69 (3.11 s) ---
    const pDer = progresoTramo(tLocal, seg(0.38), seg(0.69), easing.easeOutBack);
    const posDer = chica.posicionesFinales.brazoDer;
    const brazoDer = chica.partes.brazoDer;
    brazoDer.visible = true;
    brazoDer.position.set(
      mezclar(posDer.x + 1.4, posDer.x, pDer),
      posDer.y,
      posDer.z
    );

    // --- Saludo leve al encajar (t = 0.71–0.93), vuelve a pose neutra ---
    const saludo = Math.sin(
      progresoTramo(tLocal, seg(0.71), seg(0.93), easing.lineal) * Math.PI
    );
    brazoIzq.rotation.set(0, 0, -0.5 * saludo);
    brazoDer.rotation.set(0, 0, 0.5 * saludo);

    // --- HUD + etiqueta 3D (t = 0.70–0.93) ---
    ctx.hud.mostrarTitularPop('BRAZOS CON PRECISIÓN FORD', 'negro', tLocal - 0.08, 0.12);

    if (tLocal >= seg(0.7) && tLocal <= seg(0.93)) {
      const pEnt = progresoTramo(tLocal, seg(0.7), seg(0.76), easing.easeOutCubic);
      const pSal = progresoTramo(tLocal, seg(0.89), seg(0.93), easing.easeOutCubic);
      const op = mezclar(0, 1, pEnt) * mezclar(1, 0, pSal);
      ctx.hud.etiqueta3D(
        new THREE.Vector3(0.38, 1.18, 0.1),
        'AJUSTE DE FÁBRICA',
        ctx.camara,
        { opacidad: op, desfaseX: -100, desfaseY: 118 }
      );
    }
  },
};
