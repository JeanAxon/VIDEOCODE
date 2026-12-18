import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import {
  reiniciarEstadoFrame,
  configurarFondoClaro,
  etiquetaZonaSegura,
  fijarCamara,
  ventanaOpacidad,
} from '../utileria/estadoEscena.js';

// BEAT 24 — Aterrizaje ritual ("Felicidades..."): personaje bailando sobre plataforma con ruedas cónicas en curva
export const beat24 = {
  id: 'beat_24',
  duracion: 6.0,
  actualizar(ctx, tLocal, progreso) {
    const o = reiniciarEstadoFrame(ctx);
    configurarFondoClaro(ctx, 'verde');

    o.viaCurva.grupo.visible = true;
    o.vagon.grupo.visible = true;
    o.personaje.grupo.visible = true;

    // Plataforma vagón recorriendo la curva sola sin volante mientras el personaje celebra
    const u = mezclar(0.22, 0.78, progreso);
    const pt = o.viaCurva.puntoEnCurva(u, 0.08);
    o.vagon.grupo.position.set(pt.x, 0, pt.z);
    o.vagon.grupo.rotation.y = pt.anguloY;
    o.vagon.girarRuedas(progreso * 9.5);

    o.personaje.grupo.position.set(pt.x, o.vagon.alturaSuperficie, pt.z);
    o.personaje.grupo.rotation.y = pt.anguloY + 0.45;
    o.personaje.actualizar(tLocal);

    // Cámara 3/4 frontal limpia (sin órbita pasiva) acompañando el aterrizaje festivo
    const pCam = progresoTramo(progreso, 0, 1, easing.easeInOutCubic);
    fijarCamara(
      ctx,
      [pt.x + 5.8, 4.6, pt.z + 6.6],
      [pt.x, 1.55, pt.z],
      mezclar(0.95, 1.05, pCam),
      0.45
    );

    ctx.hud.mostrarTitularPop('FELICIDADES: SIN VOLANTE', 'rojo', tLocal, 0.12);

    etiquetaZonaSegura(
      ctx,
      new THREE.Vector3(pt.x, o.vagon.alturaSuperficie + 0.25, pt.z),
      'DOBLA SOLO',
      ventanaOpacidad(progreso, 0.20, 0.90),
      -70,
      125
    );
  },
};
