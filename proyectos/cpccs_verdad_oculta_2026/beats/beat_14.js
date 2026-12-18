// Beat 14 — 2023: Alembert Vera duró 5 meses -> escudo Corte + reloj rápido.
import { easing, mezclar, progresoTramo } from '@motor/escenaBase.js';
import { reiniciarEscena } from '../utileria/estadoEscena.js';

export const beat14 = {
  id: 'beat_14',
  duracion: 6.1,
  actualizar(ctx, tLocal, progreso) {
    reiniciarEscena(ctx);
    ctx.configurarEntorno({ preset: 'estudio_claro', fondoHex: 0xf4d2ae, mostrarCesped: false });

    const { tarjetas2d, diorama, escudoCorte, relojProrroga, fxVisual } = ctx.objetos;
    fxVisual.mostrarVigneta(0.12);

    diorama.grupo.visible = true;
    escudoCorte.grupo.visible = true;
    const p = progresoTramo(progreso, 0.08, 0.46, easing.easeOutBack);
    escudoCorte.grupo.position.set(0.85, 0.3, 0);
    escudoCorte.grupo.rotation.set(0, -0.22, 0);
    escudoCorte.grupo.scale.setScalar(Math.max(0.01, p) * 0.96);

    relojProrroga.grupo.visible = true;
    relojProrroga.grupo.position.set(-1.35, 0, 0.35);
    relojProrroga.grupo.scale.setScalar(0.76);
    relojProrroga.manecilla.rotation.z = -progreso * Math.PI * 3.5;

    tarjetas2d.mostrarFicha({
      titulo: '2023: ALEMBERT VERA · SOLO 5 MESES',
      subtitulo: 'Destituido por la Corte Constitucional por desacato directo',
      colorAcento: '#b91c1c',
      progreso: progresoTramo(progreso, 0.18, 0.46),
    });

    const camBase = 1.0 + Math.sin(progreso * Math.PI) * 0.03;
    ctx.camaraRig.posicion.set(mezclar(2.8, 1.4, easing.easeInOutCubic(progreso)), mezclar(4.2, 3.8, progreso), mezclar(6.6, 5.9, progreso));
    ctx.camaraRig.objetivo.set(mezclar(0, 0.1, progreso), 1.45, 0);
    ctx.camaraRig.zoom = camBase;
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.55);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('2023: VERA DURÓ 5 MESES', 'rojo', tLocal, 0.12);
  },
};
