// beat_23 — «YA PUEDES CONTARLO» · esqueleto híbrido (3D+2D) generado por scripts/generar_esqueleto_beat.mjs
// GUION: "Rose murió en mil novecientos noventa y ocho, a los ciento cuatro años. Entonces, si alguien te dice que ya es tarde, ya puedes contarle esta historia."
// TAREA IA: rellena solo la utilería y animación del beat; escena, cámara y zona segura ya están cableadas.
import { crearGestorEscena } from '@libreria/estadoEscena.js';
import { aplicarAtmosfera, fijarCamara3D, coreografiaCamara3D } from '@libreria/camara3d.js';
import { ventanaOpacidad } from '@libreria/ritmo.js';
import { proyectarEtiquetaSegura } from '@libreria/zonaSegura.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { crearCapa2D } from '@libreria/capas2d.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';


export const beat23 = {
  id: 'beat_23',
  duracion: ANCLAS.beat_23.duracion,
  actualizar(ctx, tLocal, progreso) {
    const gestor = crearGestorEscena(ctx);
    gestor.reiniciar(ctx);
    aplicarAtmosfera(ctx, 'estudio_claro');
    const fx = crearFXPantalla(null, { ctx });
    const capa2d = gestor.obtener('capa2d') || gestor.registrarOverlay('capa2d', crearCapa2D());
    void fx; void capa2d;
    coreografiaCamara3D(ctx, { tipo: 'dolly', progreso, tLocal, pos: [0, 3.2, 9.5], objetivo: [0, 1.0, 0], zoom: 1.05 });
    ctx.hud.mostrarTitularPop('YA PUEDES CONTARLO', 'negro', tLocal, 0.12);

    // TODO escena 3D + overlays 2D: activa tus props en gestor y anima como función pura de tLocal/progreso.
    void fijarCamara3D; void ventanaOpacidad; void proyectarEtiquetaSegura;
  },
};
