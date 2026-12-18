import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { HOLGURA_MAX } from '../utileria/paletaTren.js';
import { aplicarCamaraSecuencia } from '../utileria/rutaCamara.js';
import {
  prepararFrameV3,
  anclaBeat,
} from '../utileria/escenaTrenV3.js';

// BEAT 12 — Travelling panorámico suave POSES[11] (vía recta) -> POSES[12] (Locomotora en curva) + Panel CTA Facebook
export const beat12 = {
  id: 'beat_12',
  duracion: 6.8,
  actualizar(ctx, tLocal, progreso) {
    const o = prepararFrameV3(ctx, 'beat_12', tLocal, progreso, { mostrarVelo: 0.76 });
    const { durReal, tReal } = o;

    // El par montado en vía recta mantiene su desplazamiento +X listo para beat_13 (permanencia!)
    o.parConico.posicionarSobreRieles(HOLGURA_MAX * 0.86, 0);

    // Locomotora rodando suave en cámara lenta sobre la curva al llegar la cámara
    const u = mezclar(0.32, 0.62, progreso);
    o.locomotora.fijarEnViaCurva(o.viaCurva, u, { desfaseRadial: 0.04, giroRad: progreso * 6.0 });

    // Travelling continuo POSES[11] -> POSES[12]
    aplicarCamaraSecuencia(ctx, 12, progreso, { deriva: 0.08 });

    const pPanel = progresoTramo(progreso, 0.08, 0.24, easing.easeOutCubic) *
      (1 - progresoTramo(progreso, 0.90, 0.99, easing.easeInCubic));
    o.fxPantalla.desaturarCanvas(0.34 * pPanel);
    o.fxPantalla.vigneta(0.24 * pPanel);

    ctx.hud.mostrarTitularPop('PAUSA RÁPIDA', 'negro', tReal, 0.12);
    o.capas2D.mostrarPanelCTA(tReal, durReal, anclaBeat('beat_12'));
  },
};
