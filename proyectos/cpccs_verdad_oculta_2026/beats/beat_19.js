// Beat 19 — Simulador 3D de 100 votantes: 60 anulan (grises) -> 15 organizados (naranjas) ganan!
import { easing, mezclar, progresoTramo } from '@motor/escenaBase.js';
import { reiniciarEscena } from '../utileria/estadoEscena.js';

export const beat19 = {
  id: 'beat_19',
  duracion: 6.1,
  actualizar(ctx, tLocal, progreso) {
    reiniciarEscena(ctx);
    ctx.configurarEntorno({ preset: 'blueprint_luminoso', fondoHex: 0xf4d2ae, mostrarCesped: false });

    const { tarjetas2d, diorama, matriz100, fxVisual } = ctx.objetos;
    fxVisual.mostrarVigneta(0.14);
    fxVisual.anilloPulso(progreso, { y: 0.08, color: 0xf97316, inicio: 0.12 });

    diorama.grupo.visible = true;
    matriz100.grupo.visible = true;
    matriz100.actualizar(progreso);

    tarjetas2d.mostrarFicha({
      titulo: '100 VOTANTES · 60 ANULAN · 15 GANAN',
      subtitulo: 'Cuando el independiente anula, el voto duro organizado se lleva el puesto',
      colorAcento: '#ea580c',
      progreso: progresoTramo(progreso, 0.18, 0.46),
    });

    const ang = mezclar(0.35, -0.35, progreso);
    const r = mezclar(6.4, 5.9, easing.easeInOutCubic(progreso));
    ctx.camaraRig.posicion.set(Math.sin(ang) * r, mezclar(4.2, 4.8, progreso), Math.cos(ang) * r);
    ctx.camaraRig.objetivo.set(0, 1.35, 0);
    ctx.camaraRig.zoom = mezclar(1.0, 1.08, progreso);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.45);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('GANAS CON SOLO 15 DE 100', 'rojo', tLocal, 0.12);
  },
};
