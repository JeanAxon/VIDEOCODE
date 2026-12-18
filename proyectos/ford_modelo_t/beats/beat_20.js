import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';

const DURACION = 5.0;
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

export const beat20 = {
  id: 'beat_20',
  duracion: DURACION,

  actualizar(ctx, tLocal) {
    const { fabrica, ford, chica, personaje, bola } = ctx.objetos;

    // --- Estado determinista al inicio (frame aislado = render completo) ---
    ford.configurarEstadoArmado('todas');
    chica.configurarEstadoArmado('todas');
    ocultarFantasmas(ford);
    ocultarFantasmas(chica);
    chica.grupo.visible = false;
    personaje.grupo.position.set(0, fabrica.alturaBanda, 0);
    personaje.grupo.rotation.set(0, 0, 0);
    personaje.grupo.visible = true;
    personaje.actualizar(tLocal); // baile a 120 BPM con reloj local del beat

    ctx.configurarEntorno('estudio_oscuro');
    fabrica.cambiarModoFiesta(true);
    fabrica.fijarAlturaGancho(4.3, 0);
    fabrica.actualizar(ctx.tGlobal, 0); // banda detenida: dinamismo solo de cámara

    ford.grupo.visible = true;
    ford.grupo.position.set(6.2, fabrica.alturaBanda, 0); // T estacionado, sin avance lineal
    ford.grupo.rotation.set(0, 0, 0);
    ford.girarRuedas(0);

    bola.grupo.visible = true;
    bola.grupo.position.set(0.6, 3.25, 0);
    bola.actualizar(ctx.tGlobal, 1.0);

    ocultarGuias(ctx);

    // --- Cámara: órbita suave en 3 puntos alrededor de chica + Ford ---
    // Abre ligeramente el plano y centra el objetivo al cierre para dar aire a chica y coche.
    const p1 = progresoTramo(tLocal, 0, seg(0.5), easing.easeInOutCubic);
    const p2 = progresoTramo(tLocal, seg(0.5), DURACION, easing.easeInOutCubic);
    ctx.camaraRig.posicion.set(
      mezclar(mezclar(7.8, 10.4, p1), 9.2, p2),
      mezclar(mezclar(5.2, 5.8, p1), 5.5, p2),
      mezclar(mezclar(9.2, 8.6, p1), 10.6, p2)
    );
    const pTarget = progresoTramo(tLocal, 0, DURACION, easing.easeInOutCubic);
    ctx.camaraRig.objetivo.set(
      mezclar(2.6, 3.05, pTarget),
      mezclar(1.3, 1.35, pTarget),
      0
    );
    ctx.camaraRig.zoom = mezclar(1.16, 0.94, pTarget);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 1.0);

    // --- HUD + etiqueta 3D (t = 0.16–0.88) ---
    ctx.hud.mostrarTitularPop('¡LA MEJOR LÍNEA DE LA HISTORIA!', 'rojo', tLocal - 0.08, 0.12);

    if (tLocal >= seg(0.16) && tLocal <= seg(0.88)) {
      const pEnt = progresoTramo(tLocal, seg(0.16), seg(0.22), easing.easeOutCubic);
      const pSal = progresoTramo(tLocal, seg(0.82), seg(0.88), easing.easeOutCubic);
      const op = mezclar(0, 1, pEnt) * mezclar(1, 0, pSal);
      ctx.hud.etiqueta3D(
        new THREE.Vector3(6.2, 2.05, 0.0),
        'MODELO T · 1913',
        ctx.camara,
        { opacidad: op, desfaseX: -108, desfaseY: 120 }
      );
    }
  },
};
