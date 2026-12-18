import { mezclar } from '@motor/escenaBase.js';
import { HOLGURA_MAX } from '../utileria/paletaTren.js';
import { aplicarCamaraSecuencia } from '../utileria/rutaCamara.js';
import {
  prepararFrameV3,
  ventanaOp,
} from '../utileria/escenaTrenV3.js';

// BEAT 16 — Vuelo en grúa POR ENCIMA de la locomotora -> cenital vía recta con oscilación de caza acotada
export const beat16 = {
  id: 'beat_16',
  duracion: 7.2,
  actualizar(ctx, tLocal, progreso) {
    const o = prepararFrameV3(ctx, 'beat_16', tLocal, progreso, { mostrarVelo: 0.84 });
    o.estelaCaza.visible = progreso > 0.14;

    const zPos = mezclar(-2.2, 2.2, progreso);
    const amp = HOLGURA_MAX * 0.88;
    const xPos = Math.sin(zPos * 1.25) * amp;
    const dxDz = Math.cos(zPos * 1.25) * amp * 1.25;

    o.parConico.posicionarSobreRieles(xPos, zPos);
    o.parConico.grupo.rotation.y = Math.atan(dxDz);
    o.parConico.girar(zPos * 1.65);

    aplicarCamaraSecuencia(ctx, 16, progreso, { deriva: 0.05 });

    ctx.hud.mostrarTitularPop('OSCILACIÓN DE CAZA', 'negro', tLocal, 0.12);
    o.capas2D.mostrarBadge('VAIVÉN LATERAL EN RECTA', {
      opacidad: ventanaOp(progreso, 0.28, 0.90),
      fondo: '#1E73BE',
      y: 238,
    });
  },
};
