// Beat 07 — Quién vigila al poder: panel de 6 autoridades + red de flujos en arco desde CPCCS.
import { easing, mezclar, progresoTramo } from '@motor/escenaBase.js';
import { reiniciarEscena } from '../utileria/estadoEscena.js';

export const beat07 = {
  id: 'beat_07',
  duracion: 6.1,
  actualizar(ctx, tLocal, progreso) {
    reiniciarEscena(ctx);
    ctx.configurarEntorno({ preset: 'estudio_claro', fondoHex: 0xf4d2ae, mostrarCesped: false });

    const { tarjetas2d, diorama, panelAutoridades, redPoder, fxVisual } = ctx.objetos;
    fxVisual.mostrarVigneta(0.12);

    diorama.grupo.visible = true;
    panelAutoridades.grupo.visible = true;
    panelAutoridades.grupo.position.set(0, 0.25, -1.0);
    panelAutoridades.actualizar(progreso);

    redPoder.grupo.visible = true;
    redPoder.actualizar(progreso);

    tarjetas2d.mostrarFicha({
      titulo: 'QUIEN LO DOMINA CONTROLA A LOS ÁRBITROS',
      subtitulo: 'Fiscalía · Contraloría · CNE · TCE · Judicatura · Superintendencias',
      colorAcento: '#dc2626',
      progreso: progresoTramo(progreso, 0.16, 0.44),
    });

    const ang = mezclar(-0.35, 0.35, progreso);
    const r = mezclar(6.6, 5.8, easing.easeInOutCubic(progreso));
    ctx.camaraRig.posicion.set(Math.sin(ang) * r, mezclar(4.8, 4.0, progreso), Math.cos(ang) * r);
    ctx.camaraRig.objetivo.set(0, 1.4, 0);
    ctx.camaraRig.zoom = mezclar(0.98, 1.06, progreso);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.45);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('¿QUIÉN VIGILA AL PODER?', 'negro', tLocal, 0.12);
  },
};
