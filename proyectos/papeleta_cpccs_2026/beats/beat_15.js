// Beat 15 — Giro legal (clímax 60%): Artículo 147 del Código de la Democracia.
import { mezclar, progresoTramo } from '@motor/escenaBase.js';
import { reiniciarEscena } from '../utileria/estadoEscena.js';

export const beat15 = {
  id: 'beat_15',
  duracion: 6.1,
  actualizar(ctx, tLocal, progreso) {
    reiniciarEscena(ctx);
    ctx.configurarEntorno({ preset: 'estudio_claro', fondoHex: 0xf4d2ae, mostrarCesped: false });

    const { diorama, libroCodigo, visorMemes } = ctx.objetos;
    diorama.grupo.visible = true;
    libroCodigo.grupo.visible = true;
    libroCodigo.grupo.position.set(0, 0.04, 0);
    libroCodigo.actualizarApertura(progreso);

    visorMemes.mostrarFicha({
      titulo: 'ARTÍCULO 147 · CÓDIGO DE LA DEMOCRACIA',
      subtitulo: 'Define el efecto exacto de los votos nulos y válidos',
      colorAcento: '#ea580c',
      y: 1030,
      progreso: progresoTramo(progreso, 0.3, 0.6),
    });

    ctx.camaraRig.posicion.set(mezclar(0.6, -0.4, progreso), mezclar(4.8, 3.9, progreso), mezclar(5.4, 4.6, progreso));
    ctx.camaraRig.objetivo.set(0, 1.15, 0);
    ctx.camaraRig.zoom = mezclar(1.08, 1.24, progreso);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.85);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('ARTÍCULO 147: LA REGLA', 'rojo', tLocal, 0.12);
  },
};
