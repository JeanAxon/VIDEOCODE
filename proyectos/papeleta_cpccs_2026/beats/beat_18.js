// Beat 18 — Anulación puntual: no tumba el resto de elecciones, solo repite este puesto.
import { easing, mezclar, progresoTramo } from '@motor/escenaBase.js';
import { reiniciarEscena } from '../utileria/estadoEscena.js';

export const beat18 = {
  id: 'beat_18',
  duracion: 6.1,
  actualizar(ctx, tLocal, progreso) {
    reiniciarEscena(ctx);
    ctx.configurarEntorno({ preset: 'estudio_claro', fondoHex: 0xf4d2ae, mostrarCesped: false });

    const { diorama, balanza, selloNulo, visorMemes } = ctx.objetos;
    diorama.grupo.visible = true;
    balanza.grupo.visible = true;
    balanza.grupo.position.set(0, 0, -0.35);
    // Micro-vaivén físico continuo para que la balanza nunca quede congelada
    const vaiven = Math.sin(progreso * Math.PI * 3.0) * 0.016 * (1 - progreso * 0.4);
    balanza.fijarInclinacion(0.24 + vaiven, 1.38, 0.72);

    // Sello NULO aterriza limpiamente al frente-derecha, bajo el platillo alto, sin tocar la balanza
    selloNulo.grupo.visible = true;
    const pS = progresoTramo(progreso, 0.14, 0.48, easing.easeOutBounce);
    selloNulo.grupo.position.set(1.35, mezclar(1.2, 0.08, pS), 1.45);
    selloNulo.grupo.rotation.set(0, -0.35, 0);

    visorMemes.mostrarFicha({
      titulo: 'SOLO SE REPITE ESTA DIGNIDAD',
      subtitulo: 'No afecta a alcaldías, prefecturas ni las otras listas del CPCCS',
      colorAcento: '#e5392e',
      y: 1060,
      progreso: progresoTramo(progreso, 0.18, 0.45),
    });

    ctx.camaraRig.posicion.set(mezclar(-1.6, -2.0, progreso), 4.2, 6.4);
    ctx.camaraRig.objetivo.set(0, 1.65, -0.1);
    ctx.camaraRig.zoom = mezclar(1.02, 1.06, progreso);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.85);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('SOLO ESTA DIGNIDAD', 'negro', tLocal, 0.12);
  },
};
