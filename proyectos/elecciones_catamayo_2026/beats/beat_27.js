import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { configurarEstadoEscena } from '../utileria/estadoEscena.js';

/**
 * Beat 27 (2:16–2:23 · 7.0 s): Regreso al Parque Central de Catamayo.
 * Bifurcación visual de los 2 escenarios decisivos:
 * - Izquierda (t < 0.52): Estructura > 50% -> ventaja Durán / Figueroa
 * - Derecha (t >= 0.52): Cambio + Antivoto > 40% -> ventaja Altamirano
 */
export const beat27 = {
  id: 'beat_27',
  duracion: 7.0,
  actualizar(ctx, tLocal, progreso) {
    configurarEstadoEscena(ctx, { fondo: 'parque', cintillo: true });

    const { candidatos, flechaA, flechaB, balanzaEscenarios } = ctx.objetos;
    const faseCambio = progreso >= 0.50;

    // Balanza 3D gigante en el Parque Central frente a la Iglesia
    balanzaEscenarios.grupo.visible = true;
    balanzaEscenarios.grupo.position.set(0, 0, -1.15);
    balanzaEscenarios.grupo.scale.setScalar(1.02);
    const pBal = progresoTramo(progreso, 0.42, 0.58, easing.easeInOutCubic);
    balanzaEscenarios.fijarInclinacion(mezclar(-1.0, 1.0, pBal));

    // Escenario A (izquierda): Durán y Figueroa juntos; Escenario B (derecha): Altamirano
    const fig = candidatos.armando_figueroa;
    const dur = candidatos.rommel_duran;
    const alt = candidatos.juan_altamirano;

    const escalaIzq = faseCambio ? 0.94 : 1.15;
    const escalaDer = faseCambio ? 1.18 : 0.94;

    fig.grupo.visible = true;
    fig.grupo.position.set(-1.90, 0, faseCambio ? -0.25 : 0.35);
    fig.grupo.scale.setScalar(escalaIzq);
    fig.actualizar(tLocal, faseCambio ? 'neutral' : 'lider', faseCambio ? 'neutral' : 'risa');

    dur.grupo.visible = true;
    dur.grupo.position.set(-0.68, 0, faseCambio ? -0.25 : 0.35);
    dur.grupo.scale.setScalar(escalaIzq);
    dur.actualizar(tLocal, faseCambio ? 'neutral' : 'lider', faseCambio ? 'neutral' : 'risa');

    alt.grupo.visible = true;
    alt.grupo.position.set(1.55, 0, faseCambio ? 0.40 : -0.25);
    alt.grupo.scale.setScalar(escalaDer);
    alt.actualizar(tLocal, faseCambio ? 'lider' : 'neutral', faseCambio ? 'risa' : 'neutral');

    const pCam = progresoTramo(progreso, 0.0, 1.0, easing.easeInOutCubic);
    ctx.camaraRig.posicion.set(mezclar(-0.75, 0.75, pCam), 3.15, 10.6);
    ctx.camaraRig.objetivo.set(mezclar(-0.25, 0.25, pCam), 1.75, 0);
    ctx.camaraRig.zoom = mezclar(1.00, 1.04, pCam);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.35);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop(
      faseCambio ? 'SI PESA CAMBIO Y MENOR RECHAZO' : 'SI PESA MÁS LA ESTRUCTURA',
      faseCambio ? 'rojo' : 'negro',
      faseCambio ? tLocal - 3.5 : tLocal,
      0.12
    );
  },
};
