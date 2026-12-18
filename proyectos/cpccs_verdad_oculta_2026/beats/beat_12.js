// Beat 12 — Fábrica de escándalos desde 2019: 4 sillas azules entrando en tensión.
import { easing, mezclar, progresoTramo } from '@motor/escenaBase.js';
import { reiniciarEscena } from '../utileria/estadoEscena.js';

export const beat12 = {
  id: 'beat_12',
  duracion: 6.1,
  actualizar(ctx, tLocal, progreso) {
    reiniciarEscena(ctx);
    ctx.configurarEntorno({ preset: 'estudio_claro', fondoHex: 0xf4d2ae, mostrarCesped: false });

    const { tarjetas2d, diorama, sillasLigaAzul, fxVisual } = ctx.objetos;
    fxVisual.mostrarVigneta(0.12);

    diorama.grupo.visible = true;
    sillasLigaAzul.grupo.visible = true;
    sillasLigaAzul.actualizar(progreso * 0.22);

    tarjetas2d.mostrarFicha({
      titulo: 'FÁBRICA DE ESCÁNDALOS (2019 – 2025)',
      subtitulo: 'Destituciones, sentencias penales y sanciones electorales',
      colorAcento: '#e5392e',
      progreso: progresoTramo(progreso, 0.16, 0.44),
    });

    ctx.camaraRig.posicion.set(mezclar(-2.8, 2.6, easing.easeInOutCubic(progreso)), 4.3, mezclar(6.0, 6.4, progreso));
    ctx.camaraRig.objetivo.set(mezclar(-0.15, 0.15, progreso), 1.4, 0);
    ctx.camaraRig.zoom = mezclar(0.98, 1.04, progreso);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.6);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('EL EXPEDIENTE MÁS POLÉMICO', 'rojo', tLocal, 0.12);
  },
};
