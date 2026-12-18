import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { TROCHA } from '../utileria/entornoFerroviario.js';
import {
  reiniciarEstadoFrame,
  configurarFondoClaro,
  etiquetaZonaSegura,
  fijarCamara,
  ventanaOpacidad,
} from '../utileria/estadoEscena.js';

// BEAT 03 — CORTE TRANSVERSAL #1: Ensamblaje de dos ruedas sobre un eje sólido + plano de corte
export const beat03 = {
  id: 'beat_03',
  duracion: 6.2,
  actualizar(ctx, tLocal, progreso) {
    const o = reiniciarEstadoFrame(ctx);
    configurarFondoClaro(ctx, 'arena');

    o.viaRecta.grupo.visible = true;
    o.parConico.grupo.visible = true;

    // Fase 1 (0..0.42): ensamblaje físico axial de ambas ruedas hacia el eje sólido
    const pEnsamble = progresoTramo(progreso, 0.04, 0.42, easing.easeOutBack);
    const separacion = mezclar(1.15, 0.0, pEnsamble);
    o.parConico.fijarSeparacionAxial(separacion);

    // Polvo al encajar las ruedas en el eje
    if (progreso >= 0.38 && progreso <= 0.65) {
      o.polvoImpacto.grupo.visible = true;
      o.polvoImpacto.grupo.position.set(0, o.parConico.alturaCentroY - 0.35, 0);
      o.polvoImpacto.actualizar((progreso - 0.38) * 2.4);
    }

    // Fase 2 (0.48..1.0): CORTE TRANSVERSAL con crearPlanoCorte() revelando el núcleo sólido continuo
    const pCorte = progresoTramo(progreso, 0.48, 0.72, easing.easeInOutCubic);
    if (pCorte > 0.02) {
      const zPlano = mezclar(0.85, 0.0, pCorte);
      const planoCorte = ctx.crearPlanoCorte({ x: 0, y: 0, z: -1 }, zPlano);
      o.parConico.aplicarPlanoCorte(planoCorte);
      o.viaRecta.aplicarPlanoCorteRieles(planoCorte);
    }

    // Cámara: vista frontal-picada directa al eje (sin órbita pasiva)
    const pCam = progresoTramo(progreso, 0.45, 0.75, easing.easeInOutCubic);
    fijarCamara(
      ctx,
      [mezclar(1.6, 0.0, pCam), mezclar(3.6, 2.2, pCam), mezclar(7.8, 7.2, pCam)],
      [0, o.parConico.alturaCentroY, 0],
      mezclar(1.05, 1.38, pCam),
      0.4
    );

    // Dos flechas técnicas de empuje durante el ensamblaje (desaparecen al encajar)
    const escEmpuje = progresoTramo(progreso, 0.05, 0.16, easing.easeOutCubic) *
      (1 - progresoTramo(progreso, 0.36, 0.44, easing.easeOutCubic));
    o.flechaTecnica1.actualizar(
      new THREE.Vector3(-TROCHA * 0.5 - 1.5, o.parConico.alturaCentroY, 0),
      new THREE.Vector3(-TROCHA * 0.5 - 0.4, o.parConico.alturaCentroY, 0),
      escEmpuje
    );
    o.flechaTecnica2.actualizar(
      new THREE.Vector3(TROCHA * 0.5 + 1.5, o.parConico.alturaCentroY, 0),
      new THREE.Vector3(TROCHA * 0.5 + 0.4, o.parConico.alturaCentroY, 0),
      escEmpuje
    );

    ctx.hud.mostrarTitularPop('UN SOLO EJE SÓLIDO', 'negro', tLocal, 0.12);

    const opEtiq = ventanaOpacidad(progreso, 0.55, 0.92);
    etiquetaZonaSegura(
      ctx,
      new THREE.Vector3(0, o.parConico.alturaCentroY, 0),
      'EJE RÍGIDO SOLDADO',
      opEtiq,
      0,
      -125
    );
  },
};
