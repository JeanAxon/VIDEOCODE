import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { EST, aplicarCamaraSecuencia } from '../utileria/rutaCamara.js';
import {
  prepararFrameV3,
  ventanaOp,
} from '../utileria/escenaTrenV3.js';

// BEAT 23 — Travelling panorámico hacia la mesa encuadrando AMBOS pares de vasos A y B sin solapar ni chocar con la madera
export const beat23 = {
  id: 'beat_23',
  duracion: 7.2,
  actualizar(ctx, tLocal, progreso) {
    const o = prepararFrameV3(ctx, 'beat_23', tLocal, progreso, { mostrarVelo: 0.78 });

    const pAv = progresoTramo(progreso, 0.12, 0.92, easing.easeInOutCubic);
    const zAv = mezclar(-1.2, 1.25, pAv);
    const xA = EST.MESA_X + o.mesa.xPistaA;
    const xB = EST.MESA_X + o.mesa.xPistaB;

    // Izquierda: Opción A (boca con boca) rueda firme y centrada
    const yA = o.mesa.alturaTopeRielMesa + o.vasosBoca.radioEnRiel;
    o.vasosBoca.grupo.position.set(xA, yA, zAv);
    o.vasosBoca.grupo.rotation.set(0, 0, 0);
    o.vasosBoca.pivote.rotation.x = pAv * 4.2;

    // Derecha: Opción B (fondo con fondo) bambolea suavemente sin que los labios toquen el tablero de madera
    const yB = o.mesa.alturaTopeRielMesa + o.vasosFondo.radioEnRiel + 0.025;
    const tambaleo = Math.sin(progreso * Math.PI * 5.0) * 0.042 * progresoTramo(progreso, 0.30, 0.85);
    const despB = progresoTramo(progreso, 0.50, 0.95, easing.easeInCubic) * 0.14;
    o.vasosFondo.grupo.position.set(xB + despB, yB, zAv);
    o.vasosFondo.grupo.rotation.set(0, tambaleo * 1.8, -tambaleo);
    o.vasosFondo.pivote.rotation.x = pAv * 4.2;

    aplicarCamaraSecuencia(ctx, 23, progreso, { deriva: 0.05 });

    ctx.hud.mostrarTitularPop('RETO: ¿CUÁL SE CAE?', 'rojo', tLocal, 0.12);

    const resaltar = progreso < 0.5 ? 'A' : 'B';
    o.capas2D.mostrarTarjetaReto(ventanaOp(progreso, 0.18, 0.96), resaltar, 748);
  },
};
