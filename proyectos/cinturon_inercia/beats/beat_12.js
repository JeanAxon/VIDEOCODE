import * as THREE from 'three';
import { easing, progresoTramo } from '@motor/escenaBase.js';
import {
  prepararFrameVivo,
  reboteAmortiguado,
  camaraContinua,
  etiquetaZonaSegura,
  ventanaOpacidad,
} from '../utileria/estadoEscena.js';
import { obtenerTramoCamara } from '../utileria/rutaCamara.js';

const TRAMO = obtenerTramoCamara(12);

// BEAT 12 — Regreso continuo al retractor: frenado brusco -> bolita empuja la uña -> rebote elástico real
export const beat12 = {
  id: 'beat_12',
  duracion: 6.3,
  preparar(ctx) {
    prepararFrameVivo(ctx);
  },
  actualizar(ctx, tLocal, progreso) {
    const o = prepararFrameVivo(ctx);
    // Etapa 4 ya instalada: trinquete + uña roja + péndulo (aún sin centrífugo; cinta recogida al ras)
    o.retractor.fijarEtapaConstruccion({ trinquete: 1, una: 1, pendulo: 1, centrifugo: 0 });
    o.retractor.fijarExtensionCinta(0.64);

    // El carrete gira libre y se detiene EXACTAMENTE en el ángulo de valle abierto del trinquete!
    const anguloParada = o.retractor.alinearAValleTrinquete(2.2);
    const pLibre = progresoTramo(progreso, 0.14, 0.48, easing.lineal);
    const pImpacto = progresoTramo(progreso, 0.46, 0.56, easing.easeOutCubic);
    const tImp = Math.max(0, (progreso - 0.52) * 3.0);
    const reb = reboteAmortiguado(tImp, 34, 9.5);

    // Acople mecánico real: bolita se inclina -> levanta físicamente la uña 1:1 -> diente calza en valle sin traspasar!
    o.retractor.fijarAnguloCarrete(pLibre * anguloParada + reb * 0.045);
    o.retractor.fijarAcoplePenduloYUna(Math.min(1, pImpacto + Math.max(0, reb * 0.05)));

    if (progreso >= 0.50 && progreso <= 0.86) {
      o.polvoClic.grupo.visible = true;
      o.polvoClic.actualizar((progreso - 0.50) * 1.6);
    }

    const pCam = progresoTramo(progreso, 0, 0.14, easing.easeOutCubic) * 0.90 +
      progresoTramo(progreso, 0.14, 1.0, easing.easeOutCubic) * 0.10;
    camaraContinua(ctx, TRAMO.inicio, TRAMO.fin, pCam, easing.lineal);

    // Flecha roja flotando limpiamente afuera y delante del péndulo (x = +1.85, z = +1.15 -> cero penetración)
    const escF = progresoTramo(progreso, 0.44, 0.56, easing.easeOutBack) *
      (1 - progresoTramo(progreso, 0.86, 0.96, easing.easeOutCubic));
    o.flechaRoja.actualizar(
      new THREE.Vector3(1.85, 0.82, 0.35),
      new THREE.Vector3(1.85, 0.82, 1.15),
      escF
    );

    ctx.hud.mostrarTitularPop('FRENADO BRUSCO = TRABA', 'rojo', tLocal, 0.12);
    etiquetaZonaSegura(
      ctx,
      new THREE.Vector3(0.84, 1.48, 0.25),
      '¡CLIC! TRINQUETE BLOQUEADO',
      ventanaOpacidad(progreso, 0.48, 0.92),
      -105,
      115
    );
  },
};
