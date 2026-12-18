import { mezclar } from '@motor/escenaBase.js';
import { EST, aplicarCamaraSecuencia } from '../utileria/rutaCamara.js';
import {
  prepararFrameV3,
  ventanaOp,
} from '../utileria/escenaTrenV3.js';

// BEAT 17 — Travelling panorámico hacia el Viaducto encuadrando TODO el Tren Bala 300 km/h (nariz + ruedas visibles)
export const beat17 = {
  id: 'beat_17',
  duracion: 6.7,
  actualizar(ctx, tLocal, progreso) {
    const o = prepararFrameV3(ctx, 'beat_17', tLocal, progreso, { mostrarVelo: 0.78 });
    o.lineasVel.grupo.visible = true;

    const zPos = mezclar(-0.8, 1.0, progreso);
    o.trenBala.grupo.position.set(EST.BALA_X, o.viaducto.yBaseRiel, zPos);
    o.trenBala.girarRuedas(progreso * 36.0);
    o.viaducto.desplazarPostes(o.tReal * 20.0);

    o.lineasVel.actualizar(o.tReal * 4.0, {
      activo: 1, velocidad: 7.5, eje: 'z', direccion: -1,
      origen: [EST.BALA_X, 2.35, zPos], intensidad: 0.9,
    });

    aplicarCamaraSecuencia(ctx, 17, progreso, { deriva: 0.05 });

    ctx.hud.mostrarTitularPop('TREN BALA: 1 EN 40', 'negro', tLocal, 0.12);
    o.capas2D.mostrarTarjetaDatos([
      { etiqueta: 'NORMAL', valor: '1 : 20', color: '#4B5563' },
      { etiqueta: 'TREN BALA', valor: '1 : 40', color: '#1E73BE' },
      { etiqueta: 'VELOCIDAD', valor: '300 KM/H', color: '#2E9C5F' },
    ], { opacidad: ventanaOp(progreso, 0.18, 0.92), y: 240 });

    o.fxPantalla.lineasImpacto(progreso, { inicio: 0.20, duracion: 0.36, color: '#1E73BE', intensidad: 0.26 });
  },
};
