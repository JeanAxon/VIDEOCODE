import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { PALETA_V3 } from '../utileria/paletaTren.js';
import { aplicarCamaraSecuencia } from '../utileria/rutaCamara.js';
import {
  prepararFrameV3,
  instantePalabra,
} from '../utileria/escenaTrenV3.js';

// BEAT 06 — Descenso fluido en grúa POSES[5] -> POSES[6] viendo el par cilíndrico plano montarse sobre el riel y descarrilar sin hundirse
export const beat06 = {
  id: 'beat_06',
  duracion: 7.0,
  actualizar(ctx, tLocal, progreso) {
    const o = prepararFrameV3(ctx, 'beat_06', tLocal, progreso, { mostrarVelo: 0.80 });
    const { durReal, tReal } = o;

    // Locomotora apartada en el extremo lejano de la vía curva para despejar totalmente el par cilíndrico en prueba
    o.locomotora.fijarEnViaCurva(o.viaCurva, 0.99, { desfaseRadial: 0.04, giroRad: 0 });
    o.parCilindrico.grupo.visible = true;

    const tDesc = instantePalabra('beat_06', 'DESCARRILANDO', 0.62, durReal);
    const pDescInicio = Math.max(0.32, Math.min(0.54, tDesc / Math.max(1, durReal) - 0.16));

    const u = mezclar(0.14, 0.48, progreso);
    const pFalla = progresoTramo(progreso, pDescInicio, Math.min(0.95, pDescInicio + 0.42), easing.easeInOutCubic);
    // Se sube al riel exterior (+0.11 y), bascula hacia afuera y derrapa por el riel sin hundirse en los durmientes!
    const desfaseSalida = mezclar(0, 0.42, pFalla);
    const ySaltoRiel = Math.sin(pFalla * Math.PI) * 0.13 - pFalla * 0.04;
    const pt = o.viaCurva.puntoEnCurva(u, desfaseSalida);

    o.parCilindrico.grupo.position.set(pt.x, o.parCilindrico.alturaCentroY + Math.max(0.02, ySaltoRiel), pt.z);
    o.parCilindrico.grupo.rotation.set(0, pt.anguloY + pFalla * 0.34, -pFalla * 0.16);
    o.parCilindrico.girar(progreso * 11.5);
    o.parCilindrico.fijarColorRuedas(pFalla > 0.10 ? PALETA_V3.alertaRojo : PALETA_V3.acero);
    o.parCilindrico.resaltarPestanas(true);

    if (pFalla > 0.06 && pFalla < 0.95) {
      o.polvoImpacto.grupo.visible = true;
      o.polvoImpacto.grupo.position.set(pt.x + pt.normalX * 0.95, 0.25, pt.z + pt.normalZ * 0.95);
      o.polvoImpacto.actualizar(pFalla * 1.15);

      o.estallido.actualizar(pFalla, {
        inicio: 0.05, duracion: 0.85,
        origen: [pt.x + pt.normalX * 0.95, 0.55, pt.z + pt.normalZ * 0.95],
        intensidad: 0.9,
      });
    }

    const sac = pFalla > 0.22 && pFalla < 0.72 ? 0.12 * (1 - pFalla) : 0;
    aplicarCamaraSecuencia(ctx, 6, progreso, { deriva: 0.06, sacudida: sac });

    // Flecha fina roja indicando la fuerza centrífuga que saca el eje cilíndrico del riel exterior
    const escA = progresoTramo(progreso, pDescInicio - 0.04, pDescInicio + 0.10, easing.easeOutBack) *
      (1 - progresoTramo(progreso, 0.88, 0.97, easing.easeOutCubic));
    o.flechaEscenaRoja.actualizar(
      new THREE.Vector3(pt.x - pt.normalX * 0.15, 1.55, pt.z - pt.normalZ * 0.15),
      new THREE.Vector3(pt.x + pt.normalX * 0.95, 1.55, pt.z + pt.normalZ * 0.95),
      escA
    );

    ctx.hud.mostrarTitularPop('RUEDA PLANA = DESCARRILA', 'rojo', tReal, 0.12);
    o.fxPantalla.flash(progreso, { inicio: pDescInicio + 0.10, duracion: 0.09, color: '#FF5A4E', intensidad: 0.34 });
    o.fxPantalla.lineasImpacto(progreso, { inicio: pDescInicio + 0.06, duracion: 0.28, color: '#E5392E', intensidad: 0.40 });
  },
};
